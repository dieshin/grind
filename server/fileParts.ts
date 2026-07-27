import JSZip from "jszip";

// Turns arbitrary uploaded files into something Gemini can actually read.
//
// Three routes:
//   - text-like (txt, md, csv, json, code)  -> decoded as text
//   - natively supported binaries (images,
//     pdf, audio, video)                    -> passed through as inlineData
//   - OOXML office docs (docx/pptx/xlsx)    -> unzipped, XML stripped to text
//   - anything else                         -> best-effort UTF-8 decode, and
//                                              rejected if it decodes to binary noise

export interface IncomingFile {
  name?: string;
  mimeType?: string;
  /** base64 payload, with or without a `data:...;base64,` prefix */
  data?: string;
  /** already-plain text, if the client read it that way */
  text?: string;
}

export interface GeminiPart {
  text?: string;
  inlineData?: { data: string; mimeType: string };
}

export interface ConversionResult {
  parts: GeminiPart[];
  /** Files we could not read at all, for reporting back to the user. */
  skipped: { name: string; reason: string }[];
  /** Human-readable note on how each usable file was handled. */
  handled: { name: string; how: string }[];
}

const TEXT_LIKE =
  /^(text\/|application\/(json|ld\+json|xml|xhtml\+xml|javascript|ecmascript|x-sh|x-httpd-php|sql|graphql|x-yaml|yaml|toml|rtf))/i;

// Formats the Gemini API accepts directly as inlineData.
const NATIVE_INLINE = /^(image\/(png|jpe?g|webp|heic|heif|gif)|application\/pdf|audio\/|video\/)/i;

const OOXML_MIMES: Record<string, "word" | "slides" | "sheet"> = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "word",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "slides",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "sheet",
};

const EXT_KIND: Record<string, "word" | "slides" | "sheet"> = {
  docx: "word",
  pptx: "slides",
  xlsx: "sheet",
};

const EXT_TEXT = new Set([
  "txt", "md", "markdown", "csv", "tsv", "json", "xml", "yml", "yaml", "toml", "ini",
  "log", "html", "htm", "css", "js", "jsx", "ts", "tsx", "py", "java", "c", "cpp", "cs",
  "go", "rs", "rb", "php", "sh", "sql", "r", "m", "swift", "kt", "srt", "vtt",
]);

function extensionOf(name?: string): string {
  if (!name) return "";
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx + 1).toLowerCase();
}

function stripDataUrlPrefix(data: string): string {
  // Handles any media type, not just images — the original code only stripped
  // `data:image/...`, which silently corrupted every non-image upload.
  return data.replace(/^data:[^;,]*;base64,/, "").replace(/\s/g, "");
}

/** Strips XML tags and collapses whitespace, for OOXML part documents. */
function xmlToText(xml: string): string {
  return xml
    .replace(/<\/(w:p|a:p|w:tr|row)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractOoxml(buffer: Buffer, kind: "word" | "slides" | "sheet"): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const wanted: string[] = [];

  zip.forEach((relPath) => {
    if (kind === "word" && /^word\/(document|header\d*|footer\d*)\.xml$/i.test(relPath)) wanted.push(relPath);
    if (kind === "slides" && /^ppt\/(slides\/slide\d+|notesSlides\/notesSlide\d+)\.xml$/i.test(relPath)) wanted.push(relPath);
    if (kind === "sheet" && /^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/i.test(relPath)) wanted.push(relPath);
  });

  wanted.sort();
  const chunks: string[] = [];
  for (const rel of wanted) {
    const file = zip.file(rel);
    if (!file) continue;
    chunks.push(xmlToText(await file.async("string")));
  }
  return chunks.filter(Boolean).join("\n\n");
}

/** Rough check that a decoded buffer is readable text rather than binary noise. */
function looksLikeText(sample: string): boolean {
  if (!sample.trim()) return false;
  let printable = 0;
  for (let i = 0; i < sample.length; i++) {
    const c = sample.charCodeAt(i);
    if (c === 9 || c === 10 || c === 13 || (c >= 32 && c !== 65533)) printable++;
  }
  return printable / sample.length > 0.85;
}

export async function buildPartsFromFiles(files: IncomingFile[]): Promise<ConversionResult> {
  const parts: GeminiPart[] = [];
  const skipped: ConversionResult["skipped"] = [];
  const handled: ConversionResult["handled"] = [];

  for (const file of files) {
    const name = file.name || "untitled";
    const mime = (file.mimeType || "").toLowerCase();
    const ext = extensionOf(name);

    // Client already gave us text.
    if (file.text && file.text.trim()) {
      parts.push({ text: `--- FILE: ${name} ---\n${file.text.trim()}` });
      handled.push({ name, how: "text" });
      continue;
    }

    if (!file.data) {
      skipped.push({ name, reason: "no file content received" });
      continue;
    }

    const base64 = stripDataUrlPrefix(file.data);
    if (!base64) {
      skipped.push({ name, reason: "empty file" });
      continue;
    }

    // Native formats go straight to Gemini as binary.
    if (NATIVE_INLINE.test(mime)) {
      parts.push({ inlineData: { data: base64, mimeType: mime } });
      handled.push({ name, how: `sent as ${mime}` });
      continue;
    }

    let buffer: Buffer;
    try {
      buffer = Buffer.from(base64, "base64");
    } catch {
      skipped.push({ name, reason: "could not decode file payload" });
      continue;
    }

    // Office documents: unzip and pull the text out.
    const ooxmlKind = OOXML_MIMES[mime] || EXT_KIND[ext];
    if (ooxmlKind) {
      try {
        const text = await extractOoxml(buffer, ooxmlKind);
        if (text.trim()) {
          parts.push({ text: `--- FILE: ${name} (${ooxmlKind} document) ---\n${text}` });
          handled.push({ name, how: `extracted text from ${ext || ooxmlKind}` });
        } else {
          skipped.push({ name, reason: "office document contained no readable text" });
        }
      } catch {
        skipped.push({ name, reason: "office document could not be opened (corrupt or password-protected)" });
      }
      continue;
    }

    // Text-like by mime or extension.
    if (TEXT_LIKE.test(mime) || EXT_TEXT.has(ext)) {
      const text = buffer.toString("utf8");
      parts.push({ text: `--- FILE: ${name} ---\n${text}` });
      handled.push({ name, how: "text" });
      continue;
    }

    // Unknown type: try reading it as text anyway before giving up.
    const decoded = buffer.toString("utf8");
    if (looksLikeText(decoded.slice(0, 4000))) {
      parts.push({ text: `--- FILE: ${name} ---\n${decoded}` });
      handled.push({ name, how: "decoded as plain text" });
    } else {
      skipped.push({
        name,
        reason: `unsupported binary format${mime ? ` (${mime})` : ""} — convert it to PDF, an image, or text`,
      });
    }
  }

  return { parts, skipped, handled };
}

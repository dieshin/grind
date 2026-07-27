import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { buildPartsFromFiles, IncomingFile, GeminiPart } from "./server/fileParts";

dotenv.config();

const app = express();
const PORT = 3000;

// Base64 inflates payloads by ~33%, and uploads may now be multi-file
// documents rather than single screenshots.
app.use(express.json({ limit: "50mb" }));

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      "GEMINI_API_KEY is not configured on the server, so AI parsing is unavailable. " +
        "Set it in your environment (see .env.example) and restart."
    );
  }
}

function requireApiKey(): void {
  if (!process.env.GEMINI_API_KEY) throw new MissingApiKeyError();
}

// Initialize Gemini client lazily/safely
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is missing.");
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey || "dummy-key-for-dev",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAI;
}

// -------------------------------------------------------------
// 1. AI Syllabus & Screenshot Workload Parsing Endpoint
// -------------------------------------------------------------
app.post("/api/parse-syllabus", async (req, res) => {
  try {
    const { text, imageBase64, mimeType, files } = req.body;

    // Accepts any mix of files (any type) plus free text. `imageBase64` is the
    // original single-image field, kept so older callers keep working.
    const incoming: IncomingFile[] = Array.isArray(files) ? files.slice(0, 10) : [];
    if (imageBase64) {
      incoming.push({ name: "upload", mimeType: mimeType || "image/png", data: imageBase64 });
    }

    if (!text?.trim() && incoming.length === 0) {
      return res.status(400).json({ error: "Drop at least one file or paste some text to parse." });
    }

    const { parts: fileParts, skipped, handled } = await buildPartsFromFiles(incoming);

    if (fileParts.length === 0 && !text?.trim()) {
      return res.status(422).json({
        error:
          skipped.length > 0
            ? `Could not read ${skipped.map((s) => `"${s.name}" (${s.reason})`).join("; ")}.`
            : "Nothing readable was found in the upload.",
        skipped,
      });
    }

    requireApiKey();
    const ai = getGenAI();

    const systemInstruction = `You are GRIT AI, an expert academic workload parser specialized in Republic Polytechnic (RP) module syllabi, LEO (Learning Environment Online) dashboards, and assessment briefs.
Extract structured assignment tasks and break down heavy continuous assessments into daily bite-sized study subtasks.
You may receive several files at once (screenshots, PDFs, Word/PowerPoint documents, spreadsheets, notes). Treat them as one body of source material and return a SINGLE consolidated result: merge duplicate assignments that appear in more than one file, and order tasks by urgency.
If the sources clearly span more than one module, use the module that carries the most assessments for moduleCode/moduleName and note the others in the relevant task's notes field.
Return JSON adhering strictly to the schema provided.
Task Types allowed: 'RJ' (Daily Reflection), 'CA' (Continuous Assessment), 'Lab', 'Quiz', 'Group'.
Priorities: 'critical', 'high', 'normal'.`;

    const instruction =
      incoming.length > 1
        ? `Parse ALL ${incoming.length} attached sources and consolidate them into one merged set of module deadlines, weights, and daily tasks.`
        : "Parse all module assignment deadlines, weights, and daily tasks from the attached source.";

    const promptParts: GeminiPart[] = [...fileParts];
    if (text?.trim()) promptParts.push({ text: `Additional context from the student:\n${text.trim()}` });
    promptParts.push({ text: instruction });

    const promptContents = { parts: promptParts };

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptContents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moduleCode: { type: Type.STRING, description: "e.g. C235 or C208" },
            moduleName: { type: Type.STRING, description: "e.g. IT Security & Architecture" },
            extractedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Clear, concise title of task" },
                  type: { type: Type.STRING, description: "RJ, CA, Lab, Quiz, or Group" },
                  dueDateOffsetHours: { type: Type.NUMBER, description: "Approximate hours from now (e.g., 24 for 1 day)" },
                  estimatedMinutes: { type: Type.NUMBER, description: "Total minutes estimated" },
                  weight: { type: Type.NUMBER, description: "Grade weight percentage e.g. 15" },
                  priority: { type: Type.STRING, description: "critical, high, or normal" },
                  notes: { type: Type.STRING, description: "Key instructions or rubric advice" },
                  subtasks: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING, description: "Bite-sized daily subtask step" }
                  }
                },
                required: ["title", "type", "dueDateOffsetHours", "estimatedMinutes", "subtasks"]
              }
            }
          },
          required: ["moduleCode", "moduleName", "extractedTasks"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const parsedData = JSON.parse(jsonText);
    // `skipped` and `handled` let the UI say which files made it in and which
    // did not, instead of silently dropping them.
    return res.json({ success: true, data: parsedData, skipped, handled });
  } catch (error: any) {
    console.error("Error in /api/parse-syllabus:", error);
    const status = error instanceof MissingApiKeyError ? 503 : 500;
    return res.status(status).json({ error: error.message || "Failed to parse syllabus" });
  }
});

// -------------------------------------------------------------
// 2. Nexus Group AI Task Delegation Endpoint
// -------------------------------------------------------------
app.post("/api/nexus-delegate", async (req, res) => {
  try {
    const { projectName, projectBrief, members } = req.body;

    if (!projectBrief) {
      return res.status(400).json({ error: "Project brief is required for AI task delegation." });
    }

    const ai = getGenAI();

    const systemInstruction = `You are GRIT Nexus AI. Your goal is to analyze project briefs for RP student teams and divide the work cleanly among team members based on their specific roles (e.g. Researcher, Slides, Presenter, Code Lead). Eliminate ambiguity so no one says 'I didn't know that was due today'.`;

    const prompt = `Project Title: ${projectName || "Group Project"}\nTeam Members with Roles: ${JSON.stringify(members || [])}\n\nProject Brief:\n${projectBrief}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            kanbanTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  assigneeName: { type: Type.STRING },
                  assigneeRole: { type: Type.STRING },
                  status: { type: Type.STRING, description: "backlog, in_progress, review, or done" },
                  dueDateOffsetHours: { type: Type.NUMBER },
                  weight: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                },
                required: ["title", "assigneeName", "assigneeRole", "status", "dueDateOffsetHours"]
              }
            }
          },
          required: ["summary", "kanbanTasks"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const parsedData = JSON.parse(jsonText);
    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error("Error in /api/nexus-delegate:", error);
    return res.status(500).json({ error: error.message || "Failed to delegate tasks" });
  }
});

// -------------------------------------------------------------
// 3. AI Daily Reflection (RJ) Draft Helper Endpoint
// -------------------------------------------------------------
app.post("/api/ai-rj-draft", async (req, res) => {
  try {
    const { moduleCode, topic, keyLearnings, difficulties } = req.body;

    const ai = getGenAI();

    const systemInstruction = `You are GRIT RJ Coach. Help RP students structure high-scoring Daily Reflections (RJs) following the Republic Polytechnic 6D Reflection Framework:
1. Define the Problem statement
2. Key Concepts & Methodology used in class
3. Challenges encountered & how they were overcome
4. Personal Key Takeaway & Future Application.
Keep tone crisp, academic, concise, and structured with clean markdown headers.`;

    const prompt = `Module Code: ${moduleCode || "C235"}\nTopic / Lesson: ${topic}\nKey Learnings: ${keyLearnings}\nChallenges / Difficulties: ${difficulties || "None"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return res.json({ success: true, draft: response.text });
  } catch (error: any) {
    console.error("Error in /api/ai-rj-draft:", error);
    return res.status(500).json({ error: error.message || "Failed to draft reflection" });
  }
});

// -------------------------------------------------------------
// 4. [Add-on Pack] AI Flashcard Generator Endpoint
//    Turns Daily Reflection (RJ) text / lesson notes into spaced-repetition
//    quiz cards for the Flashcards add-on. Purely additive — no existing
//    endpoint above is modified.
// -------------------------------------------------------------
app.post("/api/generate-flashcards", async (req, res) => {
  try {
    const { moduleCode, sourceText } = req.body;

    if (!sourceText) {
      return res.status(400).json({ error: "Missing sourceText for flashcard generation." });
    }

    const ai = getGenAI();

    const systemInstruction = `You are GRIT Recall Coach. Convert RP student Daily Reflections (RJs) and lesson notes into concise active-recall flashcards.
Rules: each card tests ONE concept; fronts are specific questions (not "explain everything"); backs are 1-3 sentence precise answers; 5-12 cards per deck depending on source length.
Return JSON adhering strictly to the schema provided.`;

    const prompt = `Module Code: ${moduleCode || "GEN"}\n\nSource reflection / notes:\n${sourceText}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            deckTitle: { type: Type.STRING, description: "Short deck title, e.g. 'C235 — RSA & JWT Security'" },
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: "Question side of the card" },
                  back: { type: Type.STRING, description: "Answer side, 1-3 sentences" }
                },
                required: ["front", "back"]
              }
            }
          },
          required: ["deckTitle", "cards"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const parsedData = JSON.parse(jsonText);
    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error("Error in /api/generate-flashcards:", error);
    return res.status(500).json({ error: error.message || "Failed to generate flashcards" });
  }
});

// -------------------------------------------------------------
// Vite Server / Static Server Setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GRIT HUD] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

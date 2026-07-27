import React, { useState } from 'react';
import { Upload, Sparkles, FileText, X, AlertCircle, Check, Loader2, Image as ImageIcon } from 'lucide-react';
import { Task } from '../types';

interface DropZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTasksParsed: (parsedTasks: Task[]) => void;
}

interface PickedFile {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

const MAX_FILES = 10;
const MAX_BYTES = 20 * 1024 * 1024;

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });

const prettySize = (bytes: number): string =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const DropZoneModal: React.FC<DropZoneModalProps> = ({
  isOpen,
  onClose,
  onTasksParsed,
}) => {
  const [inputText, setInputText] = useState<string>('');
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [skippedMsg, setSkippedMsg] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<any | null>(null);

  if (!isOpen) return null;

  const addFiles = async (incoming: FileList | File[]) => {
    setErrorMsg(null);
    const list = Array.from(incoming);
    const accepted: PickedFile[] = [];
    const rejected: string[] = [];

    for (const file of list) {
      if (files.length + accepted.length >= MAX_FILES) {
        rejected.push(`${file.name} (limit is ${MAX_FILES} files)`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        rejected.push(`${file.name} (over ${prettySize(MAX_BYTES)})`);
        continue;
      }
      try {
        accepted.push({
          name: file.name,
          // Browsers leave `type` empty for unrecognised extensions; the
          // server falls back to the filename extension in that case.
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          dataUrl: await readAsDataUrl(file),
        });
      } catch {
        rejected.push(`${file.name} (unreadable)`);
      }
    }

    if (accepted.length) setFiles((prev) => [...prev, ...accepted]);
    if (rejected.length) setErrorMsg(`Skipped: ${rejected.join(', ')}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) addFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const removeFile = (idx: number) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handleParseSyllabus = async () => {
    if (!inputText.trim() && files.length === 0) {
      setErrorMsg("Drop a file of any type, or paste syllabus text.");
      return;
    }

    setErrorMsg(null);
    setSkippedMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/parse-syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          files: files.map((f) => ({ name: f.name, mimeType: f.mimeType, data: f.dataUrl })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to parse syllabus");
      }

      if (result.skipped?.length) {
        setSkippedMsg(
          `Couldn't read ${result.skipped.map((s: any) => `${s.name} — ${s.reason}`).join('; ')}. The rest were parsed.`
        );
      }
      setParsedPreview(result.data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while parsing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmInject = () => {
    if (!parsedPreview || !parsedPreview.extractedTasks) return;

    const newTasks: Task[] = parsedPreview.extractedTasks.map((t: any, idx: number) => {
      const now = new Date();
      const dueDate = new Date(now.getTime() + (t.dueDateOffsetHours || 24) * 3600 * 1000).toISOString();

      return {
        id: `parsed-${Date.now()}-${idx}`,
        moduleCode: parsedPreview.moduleCode || "C235",
        moduleName: parsedPreview.moduleName || "RP Module",
        title: t.title,
        type: (t.type as any) || 'CA',
        dueDate,
        estimatedMinutes: t.estimatedMinutes || 40,
        completed: false,
        priority: (t.priority as any) || 'high',
        weight: t.weight || 10,
        notes: t.notes || "Auto-parsed from syllabus drop zone",
        subtasks: (t.subtasks || []).map((st: string, stIdx: number) => ({
          id: `st-${Date.now()}-${stIdx}`,
          title: st,
          completed: false,
        })),
      };
    });

    onTasksParsed(newTasks);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-md border border-[#38BDF8]/50 bg-[#0E1017] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
          <div className="flex items-center gap-2 font-mono-tactical text-base font-bold text-slate-100">
            <Sparkles className="h-5 w-5 text-[#38BDF8]" />
            <span>THE DROP ZONE — AI SYLLABUS & WORKLOAD PARSER</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-xs font-mono-tactical"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!parsedPreview ? (
          <div className="mt-4 space-y-4">
            <p className="text-xs text-slate-300 font-mono-tactical leading-relaxed">
              Drop any files from your <span className="text-[#38BDF8] font-bold">RP LEO Dashboard</span> — screenshots, PDFs, Word or PowerPoint briefs, spreadsheets, notes. GRIT AI reads them all and returns one consolidated set of assignments, weights, and daily bite-sized study subtasks.
            </p>

            {/* File Dropzone — any file type, multiple at once */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-md p-6 text-center transition-all ${
                isDragging ? 'border-[#38BDF8] bg-[#182232]' : 'border-[#2A3245] hover:border-[#38BDF8]/60 bg-[#13161F]'
              }`}
            >
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                <Upload className="h-8 w-8 text-[#38BDF8]" />
                <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                  {isDragging ? 'Release to add files' : 'Click or Drag & Drop — any file type'}
                </span>
                <span className="text-[11px] text-slate-500 font-mono-tactical">
                  Images, PDF, DOCX, PPTX, XLSX, TXT, CSV, code — up to {MAX_FILES} files, {prettySize(MAX_BYTES)} each
                </span>
              </div>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} className="flex items-center gap-2.5 rounded-md border border-[#2A3245] bg-[#13161F] p-2.5">
                    {f.mimeType.startsWith('image/') ? (
                      <img src={f.dataUrl} alt="" className="h-9 w-9 shrink-0 rounded-md object-cover border border-[#2A3245]" />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#2A3245] bg-[#1C2333]">
                        <FileText className="h-4 w-4 text-[#38BDF8]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-mono-tactical font-semibold text-slate-200">{f.name}</p>
                      <p className="text-[10px] font-mono-tactical text-slate-500">
                        {prettySize(f.size)}{f.mimeType && f.mimeType !== 'application/octet-stream' ? ` · ${f.mimeType}` : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${f.name}`}
                      className="shrink-0 rounded-md p-1 text-slate-500 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <p className="text-[10px] font-mono-tactical text-slate-500">
                  {files.length} file{files.length === 1 ? '' : 's'} ready — they'll be parsed together into one timeline.
                </p>
              </div>
            )}

            {/* Or Paste Text Option */}
            <div>
              <label className="block text-xs font-mono-tactical font-medium text-slate-300 mb-1">
                OR Paste Brief Text / Assignment Description:
              </label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="e.g. C235 CA2 Phase 1 due next Friday 23:59. Weight 20%. Requirements: RSA algorithm diagram, vulnerability report, 6D reflection..."
                rows={4}
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-3 text-xs font-mono-tactical text-slate-100 placeholder-slate-600 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 rounded-md border border-red-900/60 bg-red-950/40 p-2.5 text-xs text-red-300 font-mono-tactical">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleParseSyllabus}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] py-2.5 text-xs font-mono-tactical font-bold text-[#38BDF8] hover:bg-[#2B3958] transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" />
                  <span>PARSING WORKLOAD & GENERATING DAILY SUBTASKS...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                  <span>PARSE & GENERATE STUDY TIMELINE</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Parsed Output Preview */
          <div className="mt-4 space-y-4">
            <div className="rounded-md border border-emerald-800/60 bg-emerald-950/30 p-3">
              <div className="flex items-center gap-2 text-xs font-mono-tactical font-bold text-emerald-400">
                <Check className="h-4 w-4" />
                <span>PARSED MODULE: {parsedPreview.moduleCode} — {parsedPreview.moduleName}</span>
              </div>
            </div>

            {skippedMsg && (
              <div className="flex items-start gap-2 rounded-md border border-amber-900/60 bg-amber-950/30 p-2.5 text-[11px] text-amber-300 font-mono-tactical">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-px text-amber-400" />
                <span>{skippedMsg}</span>
              </div>
            )}

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {parsedPreview.extractedTasks?.map((t: any, idx: number) => (
                <div key={idx} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] font-mono-tactical font-bold text-[#38BDF8] border border-[#2A3245]">
                          {t.type}
                        </span>
                        <span className="text-xs font-mono-tactical font-bold text-slate-100">{t.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono-tactical mt-1">{t.notes}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono-tactical font-bold text-slate-300">{t.weight}% Weight</span>
                      <p className="text-[10px] text-slate-500 font-mono-tactical">Est: {t.estimatedMinutes}m</p>
                    </div>
                  </div>

                  {t.subtasks && t.subtasks.length > 0 && (
                    <div className="border-t border-[#1E2638] pt-2 space-y-1">
                      <span className="text-[10px] font-mono-tactical text-slate-400 font-semibold">Generated Daily Subtasks:</span>
                      {t.subtasks.map((st: string, stIdx: number) => (
                        <div key={stIdx} className="flex items-center gap-2 text-[11px] font-mono-tactical text-slate-300">
                          <span className="text-[#38BDF8]">•</span>
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setParsedPreview(null)}
                className="w-1/3 rounded-md border border-slate-700 bg-[#181B26] py-2 text-xs font-mono-tactical text-slate-300 hover:bg-slate-800"
              >
                RE-PARSE
              </button>
              <button
                onClick={handleConfirmInject}
                className="w-2/3 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] py-2 text-xs font-mono-tactical font-bold text-[#38BDF8] hover:bg-[#2A3855]"
              >
                INJECT INTO THE GRIT TIMELINE
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

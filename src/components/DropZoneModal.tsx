import React, { useState } from 'react';
import { Upload, Sparkles, FileText, X, AlertCircle, Check, Loader2 } from 'lucide-react';
import { Task } from '../types';

interface DropZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTasksParsed: (parsedTasks: Task[]) => void;
}

export const DropZoneModal: React.FC<DropZoneModalProps> = ({
  isOpen,
  onClose,
  onTasksParsed,
}) => {
  const [inputText, setInputText] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<any | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleParseSyllabus = async () => {
    if (!inputText.trim() && !selectedImage) {
      setErrorMsg("Please upload a LEO brief screenshot or paste syllabus text.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/parse-syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          imageBase64: selectedImage,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to parse syllabus");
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
              Upload a screenshot of your <span className="text-[#38BDF8] font-bold">RP LEO Dashboard</span>, Continuous Assessment brief, or module syllabus. GRIND AI will instantly extract assignments, weights, and generate daily bite-sized study subtasks.
            </p>

            {/* File Dropzone */}
            <div className="relative border-2 border-dashed border-[#2A3245] hover:border-[#38BDF8]/60 bg-[#13161F] rounded-md p-6 text-center transition-all">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center gap-2">
                <Upload className="h-8 w-8 text-[#38BDF8]" />
                <span className="text-xs font-mono-tactical font-semibold text-slate-200">
                  {fileName ? `File Selected: ${fileName}` : "Click or Drag & Drop LEO Brief Screenshot"}
                </span>
                <span className="text-[11px] text-slate-500 font-mono-tactical">
                  Supports PNG, JPG, WebP screenshots up to 10MB
                </span>
              </div>
            </div>

            {selectedImage && (
              <div className="relative max-h-36 overflow-hidden rounded-md border border-slate-800 bg-[#181B26] p-2 text-center">
                <img src={selectedImage} alt="Uploaded Brief" className="mx-auto max-h-32 object-contain rounded-md" />
                <button
                  onClick={() => { setSelectedImage(null); setFileName(''); }}
                  className="absolute top-2 right-2 rounded-md bg-red-900/80 p-1 text-red-200 hover:bg-red-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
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
                INJECT INTO THE GRIND TIMELINE
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

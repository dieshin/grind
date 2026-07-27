import React, { useState } from 'react';
import { FileText, Sparkles, X, Copy, Check, Loader2, BookOpen } from 'lucide-react';

interface RJDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultModuleCode?: string;
  defaultTopic?: string;
}

export const RJDraftModal: React.FC<RJDraftModalProps> = ({
  isOpen,
  onClose,
  defaultModuleCode = 'C235',
  defaultTopic = '',
}) => {
  const [moduleCode, setModuleCode] = useState<string>(defaultModuleCode);
  const [topic, setTopic] = useState<string>(defaultTopic);
  const [keyLearnings, setKeyLearnings] = useState<string>('');
  const [difficulties, setDifficulties] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    setGeneratedDraft(null);

    try {
      const response = await fetch('/api/ai-rj-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleCode,
          topic,
          keyLearnings,
          difficulties,
        }),
      });

      const data = await response.json();
      if (data.success && data.draft) {
        setGeneratedDraft(data.draft);
      } else {
        setGeneratedDraft("Failed to generate reflection draft. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setGeneratedDraft("Server error generating reflection draft.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (generatedDraft) {
      navigator.clipboard.writeText(generatedDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
          <div className="flex items-center gap-2 font-mono-tactical text-sm font-bold text-slate-100">
            <BookOpen className="h-4 w-4 text-[#38BDF8]" />
            <span>RP 6D DAILY REFLECTION (RJ) COACH</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-tactical text-slate-300 mb-1">Module Code:</label>
              <input
                type="text"
                value={moduleCode}
                onChange={(e) => setModuleCode(e.target.value)}
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs font-mono-tactical text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono-tactical text-slate-300 mb-1">Lesson Topic / Problem:</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. RSA Key Exchange & Vulnerabilities"
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs font-mono-tactical text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono-tactical text-slate-300 mb-1">Key Takeaways / Concepts Learned Today:</label>
            <textarea
              value={keyLearnings}
              onChange={(e) => setKeyLearnings(e.target.value)}
              placeholder="e.g. Asymmetric encryption uses public/private keys. Learned how Euler's totient function works in key generation."
              rows={3}
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs font-mono-tactical text-slate-100 placeholder-slate-600 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono-tactical text-slate-300 mb-1">Challenges / What Was Difficult:</label>
            <input
              type="text"
              value={difficulties}
              onChange={(e) => setDifficulties(e.target.value)}
              placeholder="e.g. Initially confused by modular exponentiation step, but solved with 6D framework."
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs font-mono-tactical text-slate-100 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full flex items-center justify-center gap-2 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] py-2 text-xs font-mono-tactical font-bold text-[#38BDF8] hover:bg-[#2A3855] transition-all disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#38BDF8]" />
                <span>GENERATING 6D REFLECTION OUTLINE...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#38BDF8]" />
                <span>GENERATE 6D REFLECTION DRAFT</span>
              </>
            )}
          </button>

          {generatedDraft && (
            <div className="mt-4 rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#1E2638] pb-2">
                <span className="text-xs font-mono-tactical font-bold text-[#38BDF8]">
                  GENERATED 6D REFLECTION (RP RUBRIC FORMATTED)
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded-md bg-[#1E2638] px-2 py-1 text-[11px] font-mono-tactical text-slate-200 hover:bg-[#28344A]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
                  <span>{copied ? "COPIED" : "COPY TEXT"}</span>
                </button>
              </div>

              <div className="text-xs font-mono-tactical text-slate-200 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto pr-1">
                {generatedDraft}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

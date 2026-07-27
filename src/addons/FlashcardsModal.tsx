import React, { useMemo, useState } from 'react';
import { Layers, Sparkles, RotateCcw, Trash2, BookOpen, Loader2, AlertTriangle } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';
import { useLocalStorage } from './useLocalStorage';
import { Flashcard, FlashcardDeck } from './addonTypes';
import { SEED_DECK_CARDS } from './addonData';

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'review' | 'decks' | 'generate';
type ReviewGrade = 'again' | 'good' | 'easy';

// Spaced-repetition flashcards generated from reflection notes: the AI turns
// RJ / lesson text into Q&A cards, and an SM-2-style scheduler decides when
// each card comes back — so revision happens before the quiz, not the night of.
const applyReview = (card: Flashcard, grade: ReviewGrade): Flashcard => {
  const now = Date.now();
  if (grade === 'again') {
    return {
      ...card,
      reps: 0,
      intervalDays: 0,
      ease: Math.max(1.3, card.ease - 0.2),
      dueISO: new Date(now + 10 * 60 * 1000).toISOString(), // back in 10 minutes
    };
  }

  const reps = card.reps + 1;
  let intervalDays: number;
  let ease = card.ease;

  if (grade === 'easy') {
    ease = Math.min(3.0, ease + 0.1);
    intervalDays = Math.max(2, Math.round(Math.max(1, card.intervalDays) * ease * 1.3));
  } else {
    intervalDays = reps === 1 ? 1 : Math.max(1, Math.round(Math.max(1, card.intervalDays) * ease));
  }

  return {
    ...card,
    reps,
    ease,
    intervalDays,
    dueISO: new Date(now + intervalDays * 86400000).toISOString(),
  };
};

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({ isOpen, onClose }) => {
  const [decks, setDecks] = useLocalStorage<FlashcardDeck[]>('grind-addon-decks', []);
  const [activeTab, setActiveTab] = useState<TabId>('review');
  const [flipped, setFlipped] = useState<boolean>(false);
  const [reviewedCount, setReviewedCount] = useState<number>(0);

  // Generate tab state
  const [genModule, setGenModule] = useState<string>('C235');
  const [genText, setGenText] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  const dueQueue = useMemo(() => {
    const now = Date.now();
    const queue: { deckId: string; card: Flashcard }[] = [];
    decks.forEach((deck) => {
      deck.cards.forEach((card) => {
        if (new Date(card.dueISO).getTime() <= now) {
          queue.push({ deckId: deck.id, card });
        }
      });
    });
    return queue.sort((a, b) => new Date(a.card.dueISO).getTime() - new Date(b.card.dueISO).getTime());
  }, [decks]);

  const currentReview = dueQueue[0];
  const currentDeck = currentReview ? decks.find((d) => d.id === currentReview.deckId) : undefined;

  const handleGrade = (grade: ReviewGrade) => {
    if (!currentReview) return;
    setDecks((prev) =>
      prev.map((deck) =>
        deck.id === currentReview.deckId
          ? {
              ...deck,
              cards: deck.cards.map((c) =>
                c.id === currentReview.card.id ? applyReview(c, grade) : c
              ),
            }
          : deck
      )
    );
    setFlipped(false);
    setReviewedCount((n) => n + 1);
  };

  const addDeck = (title: string, moduleCode: string, cards: { front: string; back: string }[]) => {
    const nowISO = new Date().toISOString();
    const deck: FlashcardDeck = {
      id: `deck-${Date.now()}`,
      title,
      moduleCode,
      createdISO: nowISO,
      cards: cards.map((c, i) => ({
        id: `card-${Date.now()}-${i}`,
        front: c.front,
        back: c.back,
        reps: 0,
        ease: 2.5,
        intervalDays: 0,
        dueISO: nowISO,
      })),
    };
    setDecks((prev) => [deck, ...prev]);
  };

  const handleGenerate = async () => {
    if (!genText.trim()) {
      setGenError('Paste your RJ text or lesson notes first.');
      return;
    }
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleCode: genModule, sourceText: genText }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Generation failed');
      const cards: { front: string; back: string }[] = json.data?.cards || [];
      if (cards.length === 0) throw new Error('No cards could be extracted from that text.');
      addDeck(json.data?.deckTitle || `${genModule} — Generated Deck`, genModule, cards);
      setGenText('');
      setActiveTab('decks');
    } catch (err: any) {
      setGenError(`${err.message || 'AI endpoint unreachable'}. You can load the offline sample deck below instead.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLoadSeedDeck = () => {
    addDeck('C235 — Crypto & JWT Sample Deck', 'C235', SEED_DECK_CARDS.map((c) => ({ front: c.front, back: c.back })));
    setGenError(null);
    setActiveTab('review');
  };

  const totalCards = decks.reduce((sum, d) => sum + d.cards.length, 0);

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'review', label: 'REVIEW DUE', count: dueQueue.length },
    { id: 'decks', label: 'DECKS', count: decks.length },
    { id: 'generate', label: 'AI GENERATE' },
  ];

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<Layers className="h-4 w-4" />}
      title="RJ FLASHCARDS — SPACED REVISION"
      subtitle="AI turns reflections into quiz cards; spaced repetition schedules the reviews"
      badge={`${totalCards} CARDS`}
      maxWidthClass="max-w-2xl"
    >
      {/* Tabs */}
      <div className="flex gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setFlipped(false); }}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition-colors ${
              activeTab === tab.id
                ? 'border-[#38BDF8]/60 bg-[#182235] text-[#38BDF8]'
                : 'border-[#2A3245] bg-[#13161F] text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className={`flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-black ${
                activeTab === tab.id ? 'bg-[#38BDF8] text-[#0E1017]' : 'bg-[#1E2638] text-slate-300'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* REVIEW TAB */}
      {activeTab === 'review' && (
        currentReview ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                <span className="rounded-md bg-[#1E283D] px-1.5 py-0.5 font-bold text-[#38BDF8] border border-[#38BDF8]/30 mr-1.5">
                  {currentDeck?.moduleCode}
                </span>
                {currentDeck?.title}
              </span>
              <span>{dueQueue.length} due · {reviewedCount} reviewed this session</span>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-6 min-h-[160px] flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#161A26] transition-colors select-none"
            >
              <span className="text-[10px] font-bold text-slate-500 uppercase mb-2">
                {flipped ? 'ANSWER' : 'QUESTION — tap card to flip'}
              </span>
              <span className={`text-sm leading-relaxed ${flipped ? 'text-emerald-300' : 'text-slate-100 font-bold'}`}>
                {flipped ? currentReview.card.back : currentReview.card.front}
              </span>
            </div>

            {flipped ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleGrade('again')}
                  className="rounded-md border border-red-800 bg-red-950/50 px-3 py-2.5 text-xs font-bold text-red-400 hover:bg-red-950"
                >
                  AGAIN
                  <span className="block text-[9px] font-normal text-slate-500">back in 10 min</span>
                </button>
                <button
                  onClick={() => handleGrade('good')}
                  className="rounded-md border border-[#38BDF8]/50 bg-[#182235] px-3 py-2.5 text-xs font-bold text-[#38BDF8] hover:bg-[#1E2B45]"
                >
                  GOOD
                  <span className="block text-[9px] font-normal text-slate-500">spaced ahead</span>
                </button>
                <button
                  onClick={() => handleGrade('easy')}
                  className="rounded-md border border-emerald-800 bg-emerald-950/50 px-3 py-2.5 text-xs font-bold text-emerald-400 hover:bg-emerald-950"
                >
                  EASY
                  <span className="block text-[9px] font-normal text-slate-500">long interval</span>
                </button>
              </div>
            ) : (
              <p className="text-center text-[11px] text-slate-500">
                Recall the answer first, then tap the card to check yourself.
              </p>
            )}
          </div>
        ) : (
          <div className="py-10 text-center space-y-2">
            <BookOpen className="h-8 w-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">
              {totalCards === 0
                ? 'No decks yet — generate one from your RJ notes, or load the sample deck.'
                : `All caught up! ${reviewedCount > 0 ? `${reviewedCount} cards reviewed this session. ` : ''}Next reviews unlock as intervals expire.`}
            </p>
            {totalCards === 0 && (
              <button
                onClick={handleLoadSeedDeck}
                className="rounded-md border border-[#38BDF8]/60 bg-[#182235] px-3 py-2 text-xs font-bold text-[#38BDF8] hover:bg-[#1E2B45]"
              >
                LOAD C235 SAMPLE DECK
              </button>
            )}
          </div>
        )
      )}

      {/* DECKS TAB */}
      {activeTab === 'decks' && (
        <div className="space-y-2.5">
          {decks.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No decks yet.</p>
          ) : (
            decks.map((deck) => {
              const due = deck.cards.filter((c) => new Date(c.dueISO).getTime() <= Date.now()).length;
              const mastered = deck.cards.filter((c) => c.intervalDays >= 7).length;
              return (
                <div key={deck.id} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#1E283D] px-1.5 py-0.5 text-[10px] font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                        {deck.moduleCode}
                      </span>
                      <span className="text-xs font-bold text-slate-100">{deck.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      {deck.cards.length} cards · {due} due now · {mastered} on 7d+ intervals
                    </span>
                  </div>
                  <button
                    onClick={() => setDecks((prev) => prev.filter((d) => d.id !== deck.id))}
                    className="text-slate-500 hover:text-red-400 p-1"
                    title="Delete deck"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* GENERATE TAB */}
      {activeTab === 'generate' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Module Code:</label>
            <input
              type="text"
              value={genModule}
              onChange={(e) => setGenModule(e.target.value.toUpperCase())}
              className="w-32 rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
              placeholder="C235"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Paste your Daily Reflection (RJ) or lesson notes:
            </label>
            <textarea
              value={genText}
              onChange={(e) => setGenText(e.target.value)}
              rows={6}
              className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2.5 text-xs text-slate-100 leading-relaxed resize-none"
              placeholder="e.g. Today we covered RSA key exchange. The main problem it solves is sharing a secret over an insecure channel..."
            />
          </div>

          {genError && (
            <div className="rounded-md border border-amber-800 bg-amber-950/40 p-2.5 flex items-start gap-2 text-[11px] text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{genError}</span>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-1.5 rounded-md border border-[#38BDF8]/60 bg-[#182235] px-3.5 py-2 text-xs font-bold text-[#38BDF8] hover:bg-[#1E2B45] disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{isGenerating ? 'GENERATING…' : 'GENERATE CARDS WITH AI'}</span>
            </button>
            <button
              onClick={handleLoadSeedDeck}
              className="flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#13161F] px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-[#38BDF8] hover:border-[#38BDF8]/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>LOAD OFFLINE SAMPLE DECK</span>
            </button>
          </div>

          <p className="text-[10px] text-slate-500 leading-snug">
            Cards start due immediately, then space out (1d → interval × ease) as you grade them GOOD/EASY —
            so key concepts resurface right before quizzes instead of being crammed.
          </p>
        </div>
      )}
    </AddonModalShell>
  );
};

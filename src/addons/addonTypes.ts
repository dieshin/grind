// GRIND Add-on Pack — types for the six bolt-on features.
// Lives entirely in src/addons/ and never modifies core app types.

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  reps: number;
  ease: number; // SM-2 style ease factor, starts at 2.5
  intervalDays: number;
  dueISO: string;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  moduleCode: string;
  createdISO: string;
  cards: Flashcard[];
}

export interface StudySession {
  id: string;
  moduleCode: string;
  minutes: number;
  dateISO: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: 'flame' | 'zap' | 'shield' | 'target' | 'trophy' | 'crosshair' | 'sunrise' | 'gem';
}

export interface BusyBlock {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startMin: number; // minutes from midnight
  endMin: number;
  label: string;
}

export interface FreeSlot {
  day: BusyBlock['day'];
  startMin: number;
  endMin: number;
}

export interface TaskRisk {
  taskId: string;
  moduleCode: string;
  title: string;
  dueDate: string;
  score: number; // 0 - 100
  level: 'SAFE' | 'WATCH' | 'CRITICAL' | 'OVERDUE';
  hoursLeft: number;
  remainingWorkMinutes: number;
  advice: string;
}

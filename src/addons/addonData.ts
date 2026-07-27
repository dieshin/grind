import { ClassScheduleSlot } from '../types';
import { BadgeDef, BusyBlock, Flashcard } from './addonTypes';

// ---------- Time helpers ----------

// Parses "08:30 AM - 12:30 PM" into minutes-from-midnight [510, 750].
export const parseTimeRange = (range: string): [number, number] | null => {
  const match = range.match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return null;
  const toMin = (h: string, m: string, ap: string) => {
    let hour = parseInt(h, 10) % 12;
    if (ap.toUpperCase() === 'PM') hour += 12;
    return hour * 60 + parseInt(m, 10);
  };
  return [toMin(match[1], match[2], match[3]), toMin(match[4], match[5], match[6])];
};

export const formatMin = (min: number): string => {
  const h24 = Math.floor(min / 60);
  const m = min % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`;
};

export const scheduleToBusyBlocks = (schedule: ClassScheduleSlot[]): BusyBlock[] =>
  schedule
    .map((slot) => {
      const range = parseTimeRange(slot.time);
      if (!range) return null;
      return { day: slot.day, startMin: range[0], endMin: range[1], label: `${slot.code} class` } as BusyBlock;
    })
    .filter((b): b is BusyBlock => b !== null);

// ---------- Teammate availability (mock — replaces future LEO timetable sync) ----------

export const MEMBER_BUSY: Record<string, BusyBlock[]> = {
  'Sarah Lim': [
    { day: 'Monday', startMin: 510, endMin: 750, label: 'C235 class' },
    { day: 'Monday', startMin: 840, endMin: 960, label: 'CCA — Media Club' },
    { day: 'Tuesday', startMin: 810, endMin: 1050, label: 'A103 Seminar' },
    { day: 'Wednesday', startMin: 810, endMin: 1050, label: 'B216 class' },
    { day: 'Thursday', startMin: 510, endMin: 750, label: 'E101 class' },
    { day: 'Friday', startMin: 840, endMin: 960, label: 'PBL Mentorship' },
  ],
  'Darren Ong': [
    { day: 'Monday', startMin: 510, endMin: 750, label: 'C235 class' },
    { day: 'Tuesday', startMin: 510, endMin: 750, label: 'C208 class' },
    { day: 'Wednesday', startMin: 810, endMin: 1050, label: 'B216 class' },
    { day: 'Wednesday', startMin: 1080, endMin: 1170, label: 'Part-time shift' },
    { day: 'Thursday', startMin: 810, endMin: 1050, label: 'D204 Elective' },
    { day: 'Friday', startMin: 510, endMin: 690, label: 'Futsal training' },
  ],
  'Marcus Roy': [
    { day: 'Monday', startMin: 810, endMin: 1050, label: 'A201 Elective' },
    { day: 'Tuesday', startMin: 510, endMin: 750, label: 'C208 class' },
    { day: 'Wednesday', startMin: 810, endMin: 1050, label: 'B216 class' },
    { day: 'Thursday', startMin: 510, endMin: 750, label: 'E101 class' },
    { day: 'Friday', startMin: 600, endMin: 720, label: 'Debate CCA' },
  ],
  'Chloe Teo': [
    { day: 'Monday', startMin: 600, endMin: 810, label: 'D110 class' },
    { day: 'Tuesday', startMin: 510, endMin: 750, label: 'C208 class' },
    { day: 'Wednesday', startMin: 510, endMin: 690, label: 'Design studio' },
    { day: 'Thursday', startMin: 840, endMin: 1020, label: 'UX research lab' },
    { day: 'Friday', startMin: 840, endMin: 960, label: 'PBL Mentorship' },
  ],
};

// Fallback pattern for teammates without a synced timetable yet.
export const DEFAULT_MEMBER_BUSY: BusyBlock[] = [
  { day: 'Monday', startMin: 510, endMin: 750, label: 'Morning class' },
  { day: 'Wednesday', startMin: 810, endMin: 1050, label: 'Afternoon class' },
  { day: 'Friday', startMin: 510, endMin: 690, label: 'Morning class' },
];

// ---------- Badge catalogue ----------

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'streak-sentinel', title: 'STREAK SENTINEL', description: 'Hold a 7-day study streak', icon: 'flame' },
  { id: 'fully-charged', title: 'FULLY CHARGED', description: 'Reach 85%+ charge level in a day', icon: 'zap' },
  { id: 'attendance-ace', title: 'ATTENDANCE ACE', description: 'Keep attendance rate at 95% or above', icon: 'shield' },
  { id: 'task-crusher', title: 'TASK CRUSHER', description: 'Complete 5 tracked tasks', icon: 'trophy' },
  { id: 'subtask-sniper', title: 'SUBTASK SNIPER', description: 'Clear 5 bite-sized subtasks', icon: 'crosshair' },
  { id: 'deans-radar', title: "DEAN'S RADAR", description: 'Hold a semester GPA of 3.50+', icon: 'gem' },
  { id: 'early-riser', title: 'EARLY RISER', description: 'Mark attendance before 08:45 AM', icon: 'sunrise' },
  { id: 'sharp-shooter', title: 'SHARP SHOOTER', description: 'Hit every daily goal for 14 days straight', icon: 'target' },
];

// ---------- Seed flashcards (offline fallback when the AI endpoint is unreachable) ----------

const seedCard = (id: string, front: string, back: string): Flashcard => ({
  id,
  front,
  back,
  reps: 0,
  ease: 2.5,
  intervalDays: 0,
  dueISO: new Date().toISOString(),
});

export const SEED_DECK_CARDS: Flashcard[] = [
  seedCard('seed-1', 'What problem does RSA key exchange solve?', 'Securely sharing a symmetric session key over an untrusted channel using asymmetric public/private key pairs.'),
  seedCard('seed-2', 'Name the 3 parts of a JWT.', 'Header (algorithm + type), Payload (claims), Signature (HMAC or RSA over header.payload).'),
  seedCard('seed-3', 'Why is "alg: none" a JWT vulnerability?', 'Servers that accept it skip signature verification entirely, letting attackers forge arbitrary tokens.'),
  seedCard('seed-4', 'Symmetric vs asymmetric encryption — key difference?', 'Symmetric uses one shared secret key for both encrypt/decrypt; asymmetric uses a public key to encrypt and a private key to decrypt.'),
  seedCard('seed-5', 'What does the 6D framework start with?', 'Defining the problem statement clearly before exploring concepts, methodology, and reflection.'),
];

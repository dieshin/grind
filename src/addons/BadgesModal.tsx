import React, { useMemo } from 'react';
import { StudentProfile, Task } from '../types';
import { Medal, Flame, Zap, Shield, Target, Trophy, Crosshair, Sunrise, Gem, Snowflake, Lock } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';
import { useLocalStorage } from './useLocalStorage';
import { BADGE_DEFS } from './addonData';
import { BadgeDef } from './addonTypes';

interface BadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  tasks: Task[];
}

interface FreezeState {
  tokens: number;
  lastClaimISO: string | null;
}

const BADGE_ICONS: Record<BadgeDef['icon'], React.ReactNode> = {
  flame: <Flame className="h-5 w-5" />,
  zap: <Zap className="h-5 w-5" />,
  shield: <Shield className="h-5 w-5" />,
  target: <Target className="h-5 w-5" />,
  trophy: <Trophy className="h-5 w-5" />,
  crosshair: <Crosshair className="h-5 w-5" />,
  sunrise: <Sunrise className="h-5 w-5" />,
  gem: <Gem className="h-5 w-5" />,
};

// Achievement badges + streak-freeze tokens layered on top of the existing
// streak counter and charge meter — extends the gamification loop without
// changing how streaks and charge are earned.
export const BadgesModal: React.FC<BadgesModalProps> = ({ isOpen, onClose, profile, tasks }) => {
  const [freeze, setFreeze] = useLocalStorage<FreezeState>('grind-addon-freeze', {
    tokens: 1,
    lastClaimISO: null,
  });

  const progress = useMemo(() => {
    const completedTasks = tasks.filter((t) => t.completed).length;
    const completedSubtasks = tasks.reduce(
      (sum, t) => sum + t.subtasks.filter((st) => st.completed).length,
      0
    );

    const map: Record<string, { unlocked: boolean; detail: string }> = {
      'streak-sentinel': {
        unlocked: profile.streakDays >= 7,
        detail: `${Math.min(profile.streakDays, 7)}/7 days`,
      },
      'fully-charged': {
        unlocked: profile.chargeLevel >= 85,
        detail: `${profile.chargeLevel}% charge`,
      },
      'attendance-ace': {
        unlocked: profile.attendanceRate >= 95,
        detail: `${profile.attendanceRate.toFixed(1)}% attendance`,
      },
      'task-crusher': {
        unlocked: completedTasks >= 5,
        detail: `${Math.min(completedTasks, 5)}/5 tasks`,
      },
      'subtask-sniper': {
        unlocked: completedSubtasks >= 5,
        detail: `${Math.min(completedSubtasks, 5)}/5 subtasks`,
      },
      'deans-radar': {
        unlocked: profile.gpa >= 3.5,
        detail: `GPA ${profile.gpa.toFixed(2)}`,
      },
      'early-riser': {
        unlocked: profile.todaysClass.attendanceMarked,
        detail: profile.todaysClass.attendanceMarked ? 'Marked today' : 'Not yet today',
      },
      'sharp-shooter': {
        unlocked: profile.streakDays >= 14,
        detail: `${Math.min(profile.streakDays, 14)}/14 days`,
      },
    };
    return map;
  }, [profile, tasks]);

  const unlockedCount = BADGE_DEFS.filter((b) => progress[b.id]?.unlocked).length;

  const canClaimFreeze = useMemo(() => {
    if (profile.chargeLevel < 85) return false;
    if (!freeze.lastClaimISO) return true;
    const daysSince = (Date.now() - new Date(freeze.lastClaimISO).getTime()) / 86400000;
    return daysSince >= 7;
  }, [profile.chargeLevel, freeze.lastClaimISO]);

  const handleClaimFreeze = () => {
    if (!canClaimFreeze) return;
    setFreeze((prev) => ({ tokens: prev.tokens + 1, lastClaimISO: new Date().toISOString() }));
  };

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<Medal className="h-4 w-4" />}
      title="BADGES & STREAK SHIELD"
      subtitle="Achievements earned from your grind, plus streak-freeze protection"
      badge={`${unlockedCount}/${BADGE_DEFS.length} UNLOCKED`}
      maxWidthClass="max-w-2xl"
    >
      {/* Streak freeze vault */}
      <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#12233A] border border-[#38BDF8]/30 text-[#38BDF8]">
            <Snowflake className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-100 block">
              STREAK FREEZE × {freeze.tokens}
            </span>
            <span className="text-[11px] text-slate-400">
              Auto-protects your {profile.streakDays}-day streak if you miss a day. Earn 1 per week by ending it at 85%+ charge.
            </span>
          </div>
        </div>
        <button
          onClick={handleClaimFreeze}
          disabled={!canClaimFreeze}
          className="rounded-md border border-[#38BDF8]/60 bg-[#182235] px-3 py-2 text-xs font-bold text-[#38BDF8] hover:bg-[#1E2B45] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {canClaimFreeze ? 'CLAIM WEEKLY FREEZE' : 'NEXT CLAIM LOCKED'}
        </button>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {BADGE_DEFS.map((badge) => {
          const state = progress[badge.id] || { unlocked: false, detail: '' };
          return (
            <div
              key={badge.id}
              className={`rounded-md border p-3 text-center space-y-1.5 transition-all ${
                state.unlocked
                  ? 'border-[#38BDF8]/50 bg-[#12233A] heat-glow-cyan-subtle'
                  : 'border-[#2A3245] bg-[#13161F] opacity-60'
              }`}
            >
              <div
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full border ${
                  state.unlocked
                    ? 'border-[#38BDF8]/60 bg-[#182030] text-[#38BDF8]'
                    : 'border-[#2A3245] bg-[#0E1017] text-slate-600'
                }`}
              >
                {state.unlocked ? BADGE_ICONS[badge.icon] : <Lock className="h-4 w-4" />}
              </div>
              <span className={`text-[10px] font-extrabold block leading-tight ${state.unlocked ? 'text-slate-100' : 'text-slate-500'}`}>
                {badge.title}
              </span>
              <span className="text-[9px] text-slate-500 block leading-tight">{badge.description}</span>
              <span className={`text-[9px] font-bold block ${state.unlocked ? 'text-emerald-400' : 'text-slate-400'}`}>
                {state.unlocked ? 'UNLOCKED' : state.detail}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 leading-snug">
        Badges are computed live from your streak, charge level, attendance, GPA and completed tasks.
        Freeze tokens persist on this device.
      </p>
    </AddonModalShell>
  );
};

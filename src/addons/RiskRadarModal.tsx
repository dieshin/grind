import React, { useMemo } from 'react';
import { Task } from '../types';
import { Siren, AlertTriangle, ShieldCheck, Skull } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';
import { TaskRisk } from './addonTypes';

interface RiskRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
}

// Deadline risk scoring: instead of alerting on "due soon", each task is
// scored on remaining work vs realistically available focus hours, so tasks
// that are quietly becoming impossible surface before they explode.
const PRODUCTIVE_HOURS_PER_DAY = 5;

export const computeRisks = (tasks: Task[]): TaskRisk[] => {
  const now = Date.now();

  return tasks
    .filter((t) => !t.completed)
    .map((t) => {
      const hoursLeft = (new Date(t.dueDate).getTime() - now) / 3600000;
      const remainingFrac = t.subtasks.length > 0
        ? t.subtasks.filter((st) => !st.completed).length / t.subtasks.length
        : 1;
      const remainingWorkMinutes = Math.round(t.estimatedMinutes * remainingFrac);

      let score: number;
      let advice: string;

      if (hoursLeft <= 0) {
        score = 100;
        advice = 'Past due. Submit whatever is done now — partial marks beat zero.';
      } else {
        // Focus hours realistically available before the deadline
        const availableFocusHours = Math.max(0.1, hoursLeft * (PRODUCTIVE_HOURS_PER_DAY / 24));
        const ratio = remainingWorkMinutes / 60 / availableFocusHours;
        let base = Math.min(88, ratio * 55);
        if (t.priority === 'critical') base += 12;
        else if (t.priority === 'high') base += 6;
        if ((t.weight ?? 0) >= 20) base += 4;
        score = Math.round(Math.min(99, base));

        if (score >= 65) {
          advice = `Needs ${remainingWorkMinutes} min but only ~${Math.round(availableFocusHours * 60)} focus-min realistically left. Start in your next free gap.`;
        } else if (score >= 35) {
          advice = `On pace if you slot ${remainingWorkMinutes} min within the next ${Math.round(hoursLeft)}h. Don't let it slide a day.`;
        } else {
          advice = 'Comfortable buffer. A single focus block clears it.';
        }
      }

      const level: TaskRisk['level'] =
        hoursLeft <= 0 ? 'OVERDUE' : score >= 65 ? 'CRITICAL' : score >= 35 ? 'WATCH' : 'SAFE';

      return {
        taskId: t.id,
        moduleCode: t.moduleCode,
        title: t.title,
        dueDate: t.dueDate,
        score,
        level,
        hoursLeft,
        remainingWorkMinutes,
        advice,
      };
    })
    .sort((a, b) => b.score - a.score);
};

export const RiskRadarModal: React.FC<RiskRadarModalProps> = ({ isOpen, onClose, tasks }) => {
  const risks = useMemo(() => computeRisks(tasks), [tasks]);

  const levelStyle = (level: TaskRisk['level']) => {
    switch (level) {
      case 'OVERDUE':
        return { border: 'border-red-700', chip: 'bg-red-950 text-red-400 border-red-800', bar: 'bg-red-500', icon: <Skull className="h-4 w-4 text-red-400" /> };
      case 'CRITICAL':
        return { border: 'border-amber-700/70', chip: 'bg-amber-950 text-amber-400 border-amber-800', bar: 'bg-amber-400', icon: <Siren className="h-4 w-4 text-amber-400" /> };
      case 'WATCH':
        return { border: 'border-[#2A3245]', chip: 'bg-[#1E2638] text-[#38BDF8] border-[#38BDF8]/30', bar: 'bg-[#38BDF8]', icon: <AlertTriangle className="h-4 w-4 text-[#38BDF8]" /> };
      default:
        return { border: 'border-[#2A3245]', chip: 'bg-emerald-950 text-emerald-400 border-emerald-800', bar: 'bg-emerald-500', icon: <ShieldCheck className="h-4 w-4 text-emerald-400" /> };
    }
  };

  const fmtCountdown = (hoursLeft: number) => {
    if (hoursLeft <= 0) return 'OVERDUE';
    if (hoursLeft < 48) return `${Math.round(hoursLeft)}H LEFT`;
    return `${Math.round(hoursLeft / 24)}D LEFT`;
  };

  const criticalCount = risks.filter((r) => r.level === 'CRITICAL' || r.level === 'OVERDUE').length;

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<Siren className="h-4 w-4" />}
      title="DEADLINE RISK RADAR"
      subtitle="Remaining work vs realistic focus hours — not just 'due soon' pings"
      badge={criticalCount > 0 ? `${criticalCount} AT RISK` : 'ALL CLEAR'}
      maxWidthClass="max-w-2xl"
    >
      {risks.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">
          Every tracked task is completed. Radar is silent.
        </div>
      ) : (
        <div className="space-y-2.5">
          {risks.map((r) => {
            const style = levelStyle(r.level);
            return (
              <div key={r.taskId} className={`rounded-md border ${style.border} bg-[#13161F] p-3.5 space-y-2`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">{style.icon}</div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="rounded-md bg-[#1E283D] px-1.5 py-0.5 text-[10px] font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                          {r.moduleCode}
                        </span>
                        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold border ${style.chip}`}>
                          {r.level}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">{fmtCountdown(r.hoursLeft)}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-100 block mt-1 leading-snug">{r.title}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-extrabold text-slate-100">{r.score}</span>
                    <span className="text-[10px] text-slate-400 block -mt-0.5">RISK</span>
                  </div>
                </div>

                <div className="h-1.5 rounded-full bg-[#0E1017] overflow-hidden">
                  <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${r.score}%` }} />
                </div>

                <p className="text-[11px] text-slate-400 leading-snug">{r.advice}</p>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[10px] text-slate-500 leading-snug">
        Risk = remaining work (estimate × unfinished subtask share) vs ~{PRODUCTIVE_HOURS_PER_DAY} productive hours per
        day until the deadline, escalated by task priority and grade weight.
      </p>
    </AddonModalShell>
  );
};

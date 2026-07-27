import React, { useMemo, useState } from 'react';
import { Task } from '../types';
import { BarChart3, Plus, Trash2, Timer } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';
import { useLocalStorage } from './useLocalStorage';
import { StudySession } from './addonTypes';

interface TimeAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
}

// Logs real study sessions and charts them against the workload the parser
// estimated — so "where did my week actually go?" has a data answer.
export const TimeAnalyticsModal: React.FC<TimeAnalyticsModalProps> = ({ isOpen, onClose, tasks }) => {
  const [sessions, setSessions] = useLocalStorage<StudySession[]>('grind-addon-sessions', []);

  const moduleCodes = useMemo(
    () => Array.from(new Set(tasks.map((t) => t.moduleCode))).sort(),
    [tasks]
  );

  const [logModule, setLogModule] = useState<string>('');
  const [logMinutes, setLogMinutes] = useState<number>(25);

  const activeModule = logModule || moduleCodes[0] || 'C235';

  const handleLog = (minutes: number) => {
    const session: StudySession = {
      id: `sess-${Date.now()}`,
      moduleCode: activeModule,
      minutes,
      dateISO: new Date().toISOString(),
    };
    setSessions((prev) => [session, ...prev]);
  };

  const stats = useMemo(() => {
    const perModule = moduleCodes.map((code) => {
      const logged = sessions
        .filter((s) => s.moduleCode === code)
        .reduce((sum, s) => sum + s.minutes, 0);
      const estimatedRemaining = tasks
        .filter((t) => t.moduleCode === code && !t.completed)
        .reduce((sum, t) => sum + t.estimatedMinutes, 0);
      return { code, logged, estimatedRemaining };
    });

    // Include modules that only exist in the log (e.g. tasks since completed & cleared)
    sessions.forEach((s) => {
      if (!perModule.some((p) => p.code === s.moduleCode)) {
        perModule.push({
          code: s.moduleCode,
          logged: sessions.filter((x) => x.moduleCode === s.moduleCode).reduce((sum, x) => sum + x.minutes, 0),
          estimatedRemaining: 0,
        });
      }
    });

    const last7: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const key = day.toISOString().slice(0, 10);
      const total = sessions
        .filter((s) => s.dateISO.slice(0, 10) === key)
        .reduce((sum, s) => sum + s.minutes, 0);
      last7.push({ label: day.toLocaleDateString('en-SG', { weekday: 'short' }), total });
    }

    const totalLogged = sessions.reduce((sum, s) => sum + s.minutes, 0);
    return { perModule, last7, totalLogged };
  }, [sessions, tasks, moduleCodes]);

  const maxBar = Math.max(
    60,
    ...stats.perModule.map((p) => Math.max(p.logged, p.estimatedRemaining))
  );
  const maxDay = Math.max(30, ...stats.last7.map((d) => d.total));

  const fmtHours = (min: number) =>
    min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min}m`;

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<BarChart3 className="h-4 w-4" />}
      title="STUDY TIME ANALYTICS"
      subtitle="Logged focus minutes vs estimated remaining workload per module"
      badge={`${fmtHours(stats.totalLogged)} LOGGED`}
      maxWidthClass="max-w-2xl"
    >
      {/* Session logger */}
      <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8]">
          <Timer className="h-4 w-4" />
          <span>LOG A STUDY SESSION</span>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[120px]">
            <label className="block text-[11px] text-slate-400 mb-1">Module</label>
            <select
              value={activeModule}
              onChange={(e) => setLogModule(e.target.value)}
              className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
            >
              {moduleCodes.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
          <div className="w-24">
            <label className="block text-[11px] text-slate-400 mb-1">Minutes</label>
            <input
              type="number"
              min={5}
              max={480}
              value={logMinutes}
              onChange={(e) => setLogMinutes(Math.max(5, Math.min(480, Number(e.target.value) || 5)))}
              className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
            />
          </div>
          <button
            onClick={() => handleLog(logMinutes)}
            className="flex items-center gap-1 rounded-md border border-[#38BDF8]/60 bg-[#182235] px-3 py-2 text-xs font-bold text-[#38BDF8] hover:bg-[#1E2B45]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>LOG</span>
          </button>
          <button
            onClick={() => handleLog(25)}
            className="rounded-md border border-[#2A3245] bg-[#13161F] px-3 py-2 text-xs font-bold text-slate-300 hover:text-[#38BDF8] hover:border-[#38BDF8]/30"
            title="Quick-log one 25-minute Pomodoro"
          >
            +25M POMODORO
          </button>
        </div>
      </div>

      {/* Per-module bars: logged vs estimated remaining */}
      <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">ACTUAL VS ESTIMATED (PER MODULE)</span>
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#38BDF8] inline-block" /> Logged</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#2A3245] border border-slate-600 inline-block" /> Est. remaining</span>
          </div>
        </div>

        {stats.perModule.length === 0 ? (
          <p className="text-[11px] text-slate-500 py-4 text-center">No modules tracked yet.</p>
        ) : (
          stats.perModule.map((p) => (
            <div key={p.code} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-200">{p.code}</span>
                <span className="text-slate-400">
                  {fmtHours(p.logged)} logged · {fmtHours(p.estimatedRemaining)} est. left
                </span>
              </div>
              <div className="space-y-0.5">
                <div className="h-2.5 rounded-sm bg-[#0E1017] overflow-hidden">
                  <div
                    className="h-full bg-[#38BDF8] rounded-sm transition-all"
                    style={{ width: `${Math.min(100, (p.logged / maxBar) * 100)}%` }}
                  />
                </div>
                <div className="h-2.5 rounded-sm bg-[#0E1017] overflow-hidden">
                  <div
                    className="h-full bg-[#2A3245] border-r border-slate-600 rounded-sm transition-all"
                    style={{ width: `${Math.min(100, (p.estimatedRemaining / maxBar) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 7-day rhythm */}
      <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">LAST 7 DAYS RHYTHM</span>
        <div className="flex items-end gap-1.5 h-20">
          {stats.last7.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[9px] text-slate-400">{d.total > 0 ? fmtHours(d.total) : ''}</span>
              <div
                className={`w-full rounded-t-sm ${d.total > 0 ? 'bg-[#38BDF8]' : 'bg-[#1A1F2C]'}`}
                style={{ height: `${Math.max(4, (d.total / maxDay) * 56)}px` }}
              />
              <span className="text-[9px] text-slate-500 uppercase">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent log */}
      {sessions.length > 0 && (
        <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase">RECENT SESSIONS</span>
            <button
              onClick={() => setSessions([])}
              className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-red-400"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear log</span>
            </button>
          </div>
          {sessions.slice(0, 5).map((s) => (
            <div key={s.id} className="flex items-center justify-between text-[11px] text-slate-300">
              <span><span className="font-bold text-[#38BDF8]">{s.moduleCode}</span> · {s.minutes} min</span>
              <span className="text-slate-500">{new Date(s.dateISO).toLocaleString('en-SG', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
        </div>
      )}
    </AddonModalShell>
  );
};

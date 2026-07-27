import React, { useMemo, useState } from 'react';
import { ProjectGroup, ClassScheduleSlot } from '../types';
import { CalendarClock, Users, Star } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';
import { MEMBER_BUSY, DEFAULT_MEMBER_BUSY, scheduleToBusyBlocks, formatMin } from './addonData';
import { BusyBlock, FreeSlot } from './addonTypes';

interface MeetingSlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: ProjectGroup[];
  weeklySchedule: ClassScheduleSlot[];
}

const DAYS: BusyBlock['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAY_START = 8 * 60; // 08:00
const DAY_END = 20 * 60; // 20:00

// Intersects every team member's timetable to surface common free windows —
// no more "when is everyone free?" spam in the group chat.
export const MeetingSlotModal: React.FC<MeetingSlotModalProps> = ({ isOpen, onClose, groups, weeklySchedule }) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');
  const [minDuration, setMinDuration] = useState<number>(60);

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  const freeSlots = useMemo(() => {
    if (!selectedGroup) return [] as FreeSlot[];

    // "You" are busy during your own class schedule; teammates use their
    // synced (mock) timetables, falling back to a default pattern.
    const allBusy: BusyBlock[] = [...scheduleToBusyBlocks(weeklySchedule)];
    selectedGroup.members.forEach((member) => {
      if (member.name.includes('(You)')) return;
      allBusy.push(...(MEMBER_BUSY[member.name] || DEFAULT_MEMBER_BUSY));
    });

    const slots: FreeSlot[] = [];
    DAYS.forEach((day) => {
      const dayBusy = allBusy
        .filter((b) => b.day === day)
        .sort((a, b) => a.startMin - b.startMin);

      // Merge overlapping busy intervals, then walk the gaps.
      const merged: [number, number][] = [];
      dayBusy.forEach((b) => {
        const last = merged[merged.length - 1];
        if (last && b.startMin <= last[1]) {
          last[1] = Math.max(last[1], b.endMin);
        } else {
          merged.push([b.startMin, b.endMin]);
        }
      });

      let cursor = DAY_START;
      merged.forEach(([start, end]) => {
        if (start - cursor >= minDuration) {
          slots.push({ day, startMin: cursor, endMin: start });
        }
        cursor = Math.max(cursor, end);
      });
      if (DAY_END - cursor >= minDuration) {
        slots.push({ day, startMin: cursor, endMin: DAY_END });
      }
    });

    return slots;
  }, [selectedGroup, weeklySchedule, minDuration]);

  const bestSlot = useMemo(() => {
    if (freeSlots.length === 0) return null;
    // Longest window wins; earlier in the week breaks ties.
    return [...freeSlots].sort((a, b) => {
      const durDiff = (b.endMin - b.startMin) - (a.endMin - a.startMin);
      if (durDiff !== 0) return durDiff;
      return DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
    })[0];
  }, [freeSlots]);

  const formatDuration = (min: number) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h${m > 0 ? ` ${m}m` : ''}` : `${m}m`;
  };

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<CalendarClock className="h-4 w-4" />}
      title="TEAM MEETING SLOT FINDER"
      subtitle="Intersects every member's timetable to find common free windows"
      badge={selectedGroup ? `${selectedGroup.members.length} MEMBERS` : undefined}
      maxWidthClass="max-w-2xl"
    >
      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-300 mb-1">Project Group:</label>
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.moduleCode} — {g.projectName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">Minimum meeting length:</label>
          <div className="flex gap-1.5">
            {[30, 60, 90].map((d) => (
              <button
                key={d}
                onClick={() => setMinDuration(d)}
                className={`flex-1 rounded-md border px-2 py-1.5 text-xs font-bold transition-colors ${
                  minDuration === d
                    ? 'border-[#38BDF8]/60 bg-[#182235] text-[#38BDF8]'
                    : 'border-[#2A3245] bg-[#13161F] text-slate-400 hover:text-slate-200'
                }`}
              >
                {d} MIN
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Members considered */}
      {selectedGroup && (
        <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
          <Users className="h-3.5 w-3.5 text-[#38BDF8]" />
          {selectedGroup.members.map((m) => (
            <span key={m.id} className="rounded-md bg-[#13161F] border border-[#2A3245] px-1.5 py-0.5">
              {m.avatar} {m.name.replace(' (You)', '')}
            </span>
          ))}
        </div>
      )}

      {/* Best pick */}
      {bestSlot && (
        <div className="rounded-md border border-emerald-700/60 bg-emerald-950/40 p-3 flex items-center gap-3">
          <Star className="h-5 w-5 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-emerald-300 block uppercase">
              Best window: {bestSlot.day} {formatMin(bestSlot.startMin)} – {formatMin(bestSlot.endMin)}
            </span>
            <span className="text-slate-300">
              {formatDuration(bestSlot.endMin - bestSlot.startMin)} where all {selectedGroup?.members.length} members are free. Longest common window this week.
            </span>
          </div>
        </div>
      )}

      {/* Per-day free windows */}
      <div className="space-y-2">
        {DAYS.map((day) => {
          const daySlots = freeSlots.filter((s) => s.day === day);
          return (
            <div key={day} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">{day}</span>
              {daySlots.length === 0 ? (
                <span className="text-[11px] text-slate-500">No common window of {minDuration}+ minutes.</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {daySlots.map((s, i) => {
                    const isBest = bestSlot && s.day === bestSlot.day && s.startMin === bestSlot.startMin;
                    return (
                      <span
                        key={i}
                        className={`rounded-md px-2 py-1 text-[11px] font-bold border ${
                          isBest
                            ? 'border-emerald-700 bg-emerald-950/60 text-emerald-300'
                            : 'border-[#38BDF8]/30 bg-[#182030] text-[#38BDF8]'
                        }`}
                      >
                        {formatMin(s.startMin)} – {formatMin(s.endMin)} · {formatDuration(s.endMin - s.startMin)}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 leading-snug">
        Search window 08:00 AM – 08:00 PM, Mon–Fri. Your busy blocks come from your class timetable;
        teammate timetables are demo data until LEO timetable sync is connected.
      </p>
    </AddonModalShell>
  );
};

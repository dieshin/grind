import React, { useMemo, useState } from 'react';
import { Task, ModuleGrade, ProjectGroup, StudentProfile, ClassScheduleSlot } from '../types';
import { Rocket, X, TrendingUp, CalendarClock, BarChart3, Siren, Medal, Layers } from 'lucide-react';
import { GpaForecastModal } from './GpaForecastModal';
import { MeetingSlotModal } from './MeetingSlotModal';
import { TimeAnalyticsModal } from './TimeAnalyticsModal';
import { RiskRadarModal, computeRisks } from './RiskRadarModal';
import { BadgesModal } from './BadgesModal';
import { FlashcardsModal } from './FlashcardsModal';

interface AddonsHubProps {
  tasks: Task[];
  modules: ModuleGrade[];
  groups: ProjectGroup[];
  profile: StudentProfile;
  weeklySchedule: ClassScheduleSlot[];
}

type AddonId = 'flashcards' | 'gpa' | 'badges' | 'meeting' | 'analytics' | 'risk';

// Floating launcher for the GRIND Add-on Pack. Mounts from a single line in
// App.tsx and keeps all six bolt-on features (and their modal state) fully
// self-contained so the core app components stay untouched.
export const AddonsHub: React.FC<AddonsHubProps> = ({ tasks, modules, groups, profile, weeklySchedule }) => {
  const [isDockOpen, setIsDockOpen] = useState<boolean>(false);
  const [openAddon, setOpenAddon] = useState<AddonId | null>(null);

  const atRiskCount = useMemo(
    () => computeRisks(tasks).filter((r) => r.level === 'CRITICAL' || r.level === 'OVERDUE').length,
    [tasks]
  );

  const launchers: { id: AddonId; label: string; sublabel: string; icon: React.ReactNode; alert?: number }[] = [
    { id: 'risk', label: 'RISK RADAR', sublabel: 'Deadline risk scores', icon: <Siren className="h-4 w-4" />, alert: atRiskCount > 0 ? atRiskCount : undefined },
    { id: 'flashcards', label: 'FLASHCARDS', sublabel: 'Spaced RJ revision', icon: <Layers className="h-4 w-4" /> },
    { id: 'gpa', label: 'GPA FORECAST', sublabel: 'Semester what-if', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'meeting', label: 'SLOT FINDER', sublabel: 'Team free windows', icon: <CalendarClock className="h-4 w-4" /> },
    { id: 'analytics', label: 'TIME ANALYTICS', sublabel: 'Actual vs estimated', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'badges', label: 'BADGES', sublabel: 'Achievements & freeze', icon: <Medal className="h-4 w-4" /> },
  ];

  const handleLaunch = (id: AddonId) => {
    setOpenAddon(id);
    setIsDockOpen(false);
  };

  return (
    <>
      {/* Floating dock — sits above the bottom nav, right side */}
      <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 font-mono-tactical">
        {isDockOpen &&
          launchers.map((l) => (
            <button
              key={l.id}
              onClick={() => handleLaunch(l.id)}
              className="flex items-center gap-2.5 rounded-md border border-[#38BDF8]/30 bg-[#0E1017]/95 backdrop-blur-md px-3 py-2 text-left shadow-xl hover:border-[#38BDF8] hover:bg-[#13161F] transition-all"
            >
              <div className="relative flex h-7 w-7 items-center justify-center rounded-md bg-[#182030] border border-[#38BDF8]/30 text-[#38BDF8]">
                {l.icon}
                {l.alert !== undefined && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-0.5 text-[9px] font-black text-black">
                    {l.alert}
                  </span>
                )}
              </div>
              <div>
                <span className="text-[11px] font-extrabold text-slate-100 block leading-tight">{l.label}</span>
                <span className="text-[9px] text-slate-400 block leading-tight">{l.sublabel}</span>
              </div>
            </button>
          ))}

        <button
          onClick={() => setIsDockOpen((v) => !v)}
          className={`relative flex items-center gap-2 rounded-full border px-4 py-2.5 shadow-xl transition-all ${
            isDockOpen
              ? 'border-[#38BDF8] bg-[#182235] text-[#38BDF8]'
              : 'border-[#38BDF8]/50 bg-[#0E1017]/95 backdrop-blur-md text-[#38BDF8] hover:border-[#38BDF8] heat-glow-cyan-subtle'
          }`}
          title="GRIND Add-on Pack"
        >
          {isDockOpen ? <X className="h-4 w-4" /> : <Rocket className="h-4 w-4" />}
          <span className="text-xs font-extrabold tracking-wider">{isDockOpen ? 'CLOSE' : 'ADD-ONS'}</span>
          {!isDockOpen && atRiskCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-black">
              {atRiskCount}
            </span>
          )}
        </button>
      </div>

      {/* Add-on modals */}
      <FlashcardsModal isOpen={openAddon === 'flashcards'} onClose={() => setOpenAddon(null)} />
      <GpaForecastModal isOpen={openAddon === 'gpa'} onClose={() => setOpenAddon(null)} modules={modules} profile={profile} />
      <BadgesModal isOpen={openAddon === 'badges'} onClose={() => setOpenAddon(null)} profile={profile} tasks={tasks} />
      <MeetingSlotModal isOpen={openAddon === 'meeting'} onClose={() => setOpenAddon(null)} groups={groups} weeklySchedule={weeklySchedule} />
      <TimeAnalyticsModal isOpen={openAddon === 'analytics'} onClose={() => setOpenAddon(null)} tasks={tasks} />
      <RiskRadarModal isOpen={openAddon === 'risk'} onClose={() => setOpenAddon(null)} tasks={tasks} />
    </>
  );
};

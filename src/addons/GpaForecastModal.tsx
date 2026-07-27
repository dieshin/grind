import React, { useMemo, useState } from 'react';
import { ModuleGrade, StudentProfile } from '../types';
import { TrendingUp, Lock } from 'lucide-react';
import { AddonModalShell } from './AddonModalShell';

interface GpaForecastModalProps {
  isOpen: boolean;
  onClose: () => void;
  modules: ModuleGrade[];
  profile: StudentProfile;
}

// Semester-wide GPA forecaster. The Vault's built-in simulator projects one
// module at a time; this rolls every module's pending components into a
// single projected semester GPA weighted by credit units.
export const GpaForecastModal: React.FC<GpaForecastModalProps> = ({ isOpen, onClose, modules, profile }) => {
  // pendingPct[componentId] = assumed % score (0-100) on a not-yet-graded component
  const [pendingPct, setPendingPct] = useState<Record<string, number>>({});

  const gradeFromPct = (pct: number): { letter: string; point: number } => {
    if (pct >= 80) return { letter: 'A', point: 4.0 };
    if (pct >= 75) return { letter: 'B+', point: 3.5 };
    if (pct >= 70) return { letter: 'B', point: 3.0 };
    if (pct >= 65) return { letter: 'C+', point: 2.5 };
    if (pct >= 60) return { letter: 'C', point: 2.0 };
    return { letter: 'D', point: 1.0 };
  };

  const forecast = useMemo(() => {
    const perModule = modules.map((mod) => {
      let earned = 0;
      let totalWeight = 0;
      mod.components.forEach((comp) => {
        totalWeight += comp.weight;
        const fraction = comp.score !== null
          ? comp.score / comp.maxScore
          : (pendingPct[comp.id] ?? 80) / 100;
        earned += fraction * comp.weight;
      });
      const pct = Math.round((earned / (totalWeight || 1)) * 1000) / 10;
      const grade = gradeFromPct(pct);
      return { mod, pct, grade };
    });

    const totalCU = perModule.reduce((sum, r) => sum + r.mod.creditUnits, 0);
    const semGpa = perModule.reduce((sum, r) => sum + r.grade.point * r.mod.creditUnits, 0) / (totalCU || 1);
    return { perModule, semGpa: Math.round(semGpa * 100) / 100 };
  }, [modules, pendingPct]);

  const delta = Math.round((forecast.semGpa - profile.gpa) * 100) / 100;

  return (
    <AddonModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={<TrendingUp className="h-4 w-4" />}
      title="SEMESTER GPA FORECAST"
      subtitle="All-module what-if: pending scores → projected semester GPA (CU-weighted)"
      badge={`${modules.length} MODULES`}
      maxWidthClass="max-w-3xl"
    >
      {/* Headline projection */}
      <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-slate-400 uppercase block">PROJECTED SEMESTER GPA</span>
          <span className="text-3xl font-extrabold text-[#38BDF8]">{forecast.semGpa.toFixed(2)}</span>
          <span className={`ml-2 text-xs font-bold ${delta >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {delta >= 0 ? '+' : ''}{delta.toFixed(2)} vs current {profile.gpa.toFixed(2)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 uppercase block">CUMULATIVE GPA ON RECORD</span>
          <span className="text-xl font-bold text-slate-100">{profile.cumulativeGpa.toFixed(2)}</span>
        </div>
      </div>

      {/* Per-module sliders */}
      <div className="space-y-3">
        {forecast.perModule.map(({ mod, pct, grade }) => {
          const pendingComps = mod.components.filter((c) => c.score === null);
          return (
            <div key={mod.code} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-[#1E283D] px-2 py-1 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                    {mod.code}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-slate-100 block">{mod.name}</span>
                    <span className="text-[10px] text-slate-400">{mod.creditUnits} CU · locked-in {mod.currentPercentage}%</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-extrabold text-slate-100">{pct.toFixed(1)}%</span>
                  <span className="ml-1.5 rounded-md bg-emerald-950 px-1.5 py-0.5 text-xs text-emerald-400 border border-emerald-800">
                    {grade.letter}
                  </span>
                  <span className="block text-[10px] text-slate-400">{grade.point.toFixed(1)} pts × {mod.creditUnits} CU</span>
                </div>
              </div>

              {pendingComps.length === 0 ? (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Lock className="h-3 w-3" />
                  <span>All components graded — nothing left to simulate for this module.</span>
                </div>
              ) : (
                pendingComps.map((comp) => {
                  const val = pendingPct[comp.id] ?? 80;
                  return (
                    <div key={comp.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300">{comp.name} · pending ({comp.weight}% weight)</span>
                        <span className="font-bold text-[#38BDF8]">{val}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={val}
                        onChange={(e) => setPendingPct((prev) => ({ ...prev, [comp.id]: Number(e.target.value) }))}
                        className="w-full accent-[#38BDF8]"
                      />
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 leading-snug">
        Grade boundaries follow the Vault's mapping (A ≥ 80%, B+ ≥ 75%, B ≥ 70%, C+ ≥ 65%, C ≥ 60%).
        Semester GPA = Σ(grade point × credit units) ÷ total credit units.
      </p>
    </AddonModalShell>
  );
};

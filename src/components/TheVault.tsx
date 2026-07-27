import React, { useState } from 'react';
import { ModuleGrade, StudentProfile } from '../types';
import { ShieldCheck, Target, TrendingUp, Award, HelpCircle, ChevronDown, ChevronUp, Calculator } from 'lucide-react';

interface TheVaultProps {
  modules: ModuleGrade[];
  profile: StudentProfile;
}

export const TheVault: React.FC<TheVaultProps> = ({ modules, profile }) => {
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>(modules[0]?.code || 'C235');
  const [simulatedScores, setSimulatedScores] = useState<Record<string, number>>({});
  const [expandedModule, setExpandedModule] = useState<string | null>(modules[0]?.code || 'C235');

  const selectedModule = modules.find((m) => m.code === selectedModuleCode) || modules[0];

  const handleSimulateChange = (componentId: string, score: number) => {
    setSimulatedScores((prev) => ({ ...prev, [componentId]: score }));
  };

  // Calculate simulated percentage for selected module
  const calculateSimulatedPercentage = (mod: ModuleGrade): number => {
    let totalScore = 0;
    let totalWeight = 0;

    mod.components.forEach((comp) => {
      totalWeight += comp.weight;
      const score = simulatedScores[comp.id] !== undefined ? simulatedScores[comp.id] : (comp.score ?? comp.maxScore * 0.8);
      totalScore += (score / comp.maxScore) * comp.weight;
    });

    return Math.round((totalScore / (totalWeight || 1)) * 1000) / 10;
  };

  const calculateGradeFromPercentage = (pct: number): { letter: string; gpaPoint: number } => {
    if (pct >= 80) return { letter: 'A', gpaPoint: 4.0 };
    if (pct >= 75) return { letter: 'B+', gpaPoint: 3.5 };
    if (pct >= 70) return { letter: 'B', gpaPoint: 3.0 };
    if (pct >= 65) return { letter: 'C+', gpaPoint: 2.5 };
    if (pct >= 60) return { letter: 'C', gpaPoint: 2.0 };
    return { letter: 'D', gpaPoint: 1.0 };
  };

  const activeSimPct = calculateSimulatedPercentage(selectedModule);
  const activeSimGrade = calculateGradeFromPercentage(activeSimPct);

  // SVG Radar chart calculations for selected module
  const renderRadarChart = (stats: ModuleGrade['radarStats']) => {
    const categories = [
      { key: 'rjQuality', label: 'RJs' },
      { key: 'ca1Score', label: 'CA1' },
      { key: 'ca2Score', label: 'CA2' },
      { key: 'teamParticipation', label: 'Teamwork' },
      { key: 'attendance', label: 'Attendance' },
    ];

    const center = 100;
    const radius = 70;
    const total = categories.length;

    const points = categories.map((cat, index) => {
      const angle = (Math.PI * 2 / total) * index - Math.PI / 2;
      const val = (stats[cat.key as keyof typeof stats] || 80) / 100;
      const x = center + radius * val * Math.cos(angle);
      const y = center + radius * val * Math.sin(angle);
      return { x, y, label: cat.label, val: stats[cat.key as keyof typeof stats] };
    });

    const polygonPath = points.map((p) => `${p.x},${p.y}`).join(' ');

    return (
      <svg viewBox="0 0 200 200" className="w-full max-w-[220px] mx-auto overflow-visible">
        {/* Background Grid Rings */}
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <circle
            key={r}
            cx={center}
            cy={center}
            r={radius * r}
            fill="none"
            stroke="#2A3245"
            strokeWidth="1"
            strokeDasharray={r === 1 ? 'none' : '2,2'}
          />
        ))}

        {/* Category Axes */}
        {categories.map((_, i) => {
          const angle = (Math.PI * 2 / total) * i - Math.PI / 2;
          const x = center + radius * Math.cos(angle);
          const y = center + radius * Math.sin(angle);
          return (
            <line key={i} x1={center} y1={center} x2={x} y2={y} stroke="#2A3245" strokeWidth="1" />
          );
        })}

        {/* Data Polygon */}
        <polygon
          points={polygonPath}
          fill="rgba(56, 189, 248, 0.25)"
          stroke="#38BDF8"
          strokeWidth="2"
        />

        {/* Data Points & Labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3" fill="#38BDF8" />
            <text
              x={p.x}
              y={p.y < center ? p.y - 8 : p.y + 12}
              textAnchor="middle"
              className="text-[9px] font-mono-tactical fill-slate-300 font-bold"
            >
              {p.label} ({p.val}%)
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Overall GPA HUD Header */}
      <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#38BDF8]" />
              <h3 className="font-mono-tactical text-sm font-bold text-slate-100 uppercase tracking-wider">
                ACADEMIC VAULT — VISUAL GPA HUD
              </h3>
            </div>
            <p className="text-xs font-mono-tactical text-slate-400 mt-1">
              Republic Polytechnic Grade Milestones & Exact Target Calculations
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="text-[10px] font-mono-tactical text-slate-400 block uppercase">CURRENT SEMESTER GPA</span>
              <span className="font-mono-tactical text-3xl font-extrabold text-[#38BDF8]">{profile.gpa.toFixed(2)}</span>
            </div>
            <div className="h-8 w-[1px] bg-[#2A3245]" />
            <div className="text-right">
              <span className="text-[10px] font-mono-tactical text-slate-400 block uppercase">CUMULATIVE GPA</span>
              <span className="font-mono-tactical text-3xl font-extrabold text-slate-100">{profile.cumulativeGpa.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Target Calculations HUD Readouts */}
      <div className="rounded-md border border-[#2A3245] bg-[#0E1017] p-4 space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono-tactical font-bold text-[#38BDF8]">
          <Target className="h-4 w-4" />
          <span>STARK TARGET READOUTS (EXACT MARGINS)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {modules.map((mod) => (
            <div key={mod.code} className="rounded-md border border-[#2A3245] bg-[#13161F] p-3 flex items-start gap-2.5">
              <div className="flex h-6 w-10 shrink-0 items-center justify-center rounded-md bg-[#1C2333] border border-[#38BDF8]/30 text-xs font-mono-tactical font-bold text-[#38BDF8]">
                {mod.code}
              </div>
              <div className="text-xs font-mono-tactical">
                <div className="flex items-center gap-2 text-slate-200 font-bold">
                  <span>Current: {mod.currentPercentage}% ({mod.letterGrade})</span>
                  <span className="text-slate-500">→</span>
                  <span className="text-[#38BDF8]">Target: {mod.targetGrade}</span>
                </div>
                <p className="text-slate-400 text-[11px] mt-1 leading-snug">
                  "{mod.targetMessage}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Module Breakdowns + Grade Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Module Breakdowns List (2 cols on lg) */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="font-mono-tactical text-xs font-bold text-slate-300 uppercase tracking-wider">
            MODULE ASSESSMENT COMPONENTS
          </h4>

          {modules.map((mod) => {
            const isExpanded = expandedModule === mod.code;

            return (
              <div
                key={mod.code}
                className="rounded-md border border-[#2A3245] bg-[#13161F] transition-all overflow-hidden"
              >
                {/* Module Header Bar */}
                <div
                  onClick={() => {
                    setExpandedModule(isExpanded ? null : mod.code);
                    setSelectedModuleCode(mod.code);
                  }}
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#181C28] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-[#1E283D] px-2 py-1 font-mono-tactical text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                      {mod.code}
                    </span>
                    <div>
                      <h5 className="font-mono-tactical text-sm font-bold text-slate-100">{mod.name}</h5>
                      <span className="text-[11px] font-mono-tactical text-slate-400">{mod.creditUnits} Credit Units</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right font-mono-tactical">
                      <span className="text-sm font-bold text-slate-100">{mod.currentPercentage}%</span>
                      <span className="ml-1.5 rounded-md bg-emerald-950 px-1.5 py-0.5 text-xs text-emerald-400 border border-emerald-800">
                        {mod.letterGrade}
                      </span>
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Components Details */}
                {isExpanded && (
                  <div className="border-t border-[#2A3245] bg-[#0E1017] p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Left: Components list */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono-tactical text-slate-400 uppercase font-semibold">
                          ASSESSMENT WEIGHTAGE & SCORES
                        </span>
                        {mod.components.map((comp) => (
                          <div key={comp.id} className="rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 flex items-center justify-between">
                            <div>
                              <span className="text-xs font-mono-tactical font-semibold text-slate-200 block">{comp.name}</span>
                              <span className="text-[10px] font-mono-tactical text-slate-400">Weight: {comp.weight}%</span>
                            </div>
                            <span className="font-mono-tactical text-xs font-bold text-[#38BDF8]">
                              {comp.score !== null ? `${comp.score} / ${comp.maxScore}` : "PENDING"}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Right: Radar Chart visualization */}
                      <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3 text-center">
                        <span className="text-[10px] font-mono-tactical text-slate-400 uppercase font-semibold block mb-2">
                          6D PERFORMANCE RADAR
                        </span>
                        {renderRadarChart(mod.radarStats)}
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Interactive "What-If" Grade Simulator */}
        <div className="space-y-3">
          <h4 className="font-mono-tactical text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Calculator className="h-4 w-4 text-[#38BDF8]" />
            <span>"WHAT-IF" SCENARIO SIMULATOR</span>
          </h4>

          <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-4 space-y-4">
            <div>
              <label className="block text-xs font-mono-tactical text-slate-300 mb-1">Select Module to Simulate:</label>
              <select
                value={selectedModuleCode}
                onChange={(e) => setSelectedModuleCode(e.target.value)}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs font-mono-tactical text-slate-100"
              >
                {modules.map((m) => (
                  <option key={m.code} value={m.code}>{m.code} - {m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-mono-tactical text-slate-400 uppercase font-semibold block">
                ADJUST PENDING COMPONENT SCORES:
              </span>

              {selectedModule.components.map((comp) => {
                const currentVal = simulatedScores[comp.id] !== undefined ? simulatedScores[comp.id] : (comp.score ?? comp.maxScore * 0.8);

                return (
                  <div key={comp.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-tactical">
                      <span className="text-slate-300">{comp.name} ({comp.weight}%)</span>
                      <span className="font-bold text-[#38BDF8]">{Math.round(currentVal)} / {comp.maxScore}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={comp.maxScore}
                      value={currentVal}
                      onChange={(e) => handleSimulateChange(comp.id, Number(e.target.value))}
                      className="w-full accent-[#38BDF8] bg-[#0E1017]"
                    />
                  </div>
                );
              })}
            </div>

            {/* Simulation Result */}
            <div className="rounded-md border border-[#2A3245] bg-[#0E1017] p-3 text-center space-y-1">
              <span className="text-[10px] font-mono-tactical text-slate-400 uppercase">PROJECTED MODULE GRADE</span>
              <div className="font-mono-tactical text-2xl font-extrabold text-[#38BDF8]">
                {activeSimPct}% ({activeSimGrade.letter})
              </div>
              <p className="text-[11px] font-mono-tactical text-slate-400">
                Gives <span className="text-slate-200 font-bold">{activeSimGrade.gpaPoint.toFixed(1)}</span> grade point contribution.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

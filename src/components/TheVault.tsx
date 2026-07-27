import React, { useState } from 'react';
import { ModuleGrade, AssessmentComponent, StudentProfile } from '../types';
import { ShieldCheck, Target, ChevronDown, ChevronUp, Calculator, Plus, Trash2, X, BookPlus } from 'lucide-react';

interface TheVaultProps {
  modules: ModuleGrade[];
  profile: StudentProfile;
  onUpdateModules: (updated: ModuleGrade[]) => void;
}

export const TheVault: React.FC<TheVaultProps> = ({ modules, profile, onUpdateModules }) => {
  const [selectedModuleCode, setSelectedModuleCode] = useState<string>(modules[0]?.code || 'C235');
  const [simulatedScores, setSimulatedScores] = useState<Record<string, number>>({});
  const [expandedModule, setExpandedModule] = useState<string | null>(modules[0]?.code || 'C235');

  // Add-module modal
  const [showAddModule, setShowAddModule] = useState<boolean>(false);
  const [newModCode, setNewModCode] = useState<string>('');
  const [newModName, setNewModName] = useState<string>('');
  const [newModCredits, setNewModCredits] = useState<string>('4');
  const [newModTarget, setNewModTarget] = useState<string>('A');
  const [modError, setModError] = useState<string | null>(null);

  // Inline add-component form, keyed by the module it belongs to
  const [addingComponentFor, setAddingComponentFor] = useState<string | null>(null);
  const [newCompName, setNewCompName] = useState<string>('');
  const [newCompWeight, setNewCompWeight] = useState<string>('20');
  const [newCompMax, setNewCompMax] = useState<string>('100');
  const [newCompScore, setNewCompScore] = useState<string>('');
  const [compError, setCompError] = useState<string | null>(null);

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

  // Recomputes the headline percentage/grade from whatever components a module
  // now has, counting only the ones that have actually been marked. Without
  // this, adding or removing a component leaves the module showing a stale
  // figure that no longer matches its own breakdown.
  const recalcModule = (mod: ModuleGrade): ModuleGrade => {
    const graded = mod.components.filter((c) => c.score !== null && c.maxScore > 0);
    if (graded.length === 0) {
      return { ...mod, currentPercentage: 0, letterGrade: '—' };
    }
    const earned = graded.reduce((sum, c) => sum + ((c.score as number) / c.maxScore) * c.weight, 0);
    const weight = graded.reduce((sum, c) => sum + c.weight, 0);
    const pct = Math.round((earned / (weight || 1)) * 1000) / 10;
    return { ...mod, currentPercentage: pct, letterGrade: calculateGradeFromPercentage(pct).letter };
  };

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newModCode.trim().toUpperCase();
    const name = newModName.trim();
    if (!code || !name) {
      setModError('Module code and name are both required.');
      return;
    }
    if (modules.some((m) => m.code.toUpperCase() === code)) {
      setModError(`Module ${code} already exists.`);
      return;
    }

    const credits = Number(newModCredits);
    const newModule: ModuleGrade = {
      code,
      name,
      creditUnits: Number.isFinite(credits) && credits > 0 ? credits : 4,
      currentPercentage: 0,
      letterGrade: '—',
      targetGrade: newModTarget.trim() || 'A',
      targetMessage: 'Add assessment components to start tracking this module.',
      components: [],
      radarStats: { rjQuality: 0, ca1Score: 0, ca2Score: 0, teamParticipation: 0, attendance: 0 },
    };

    onUpdateModules([...modules, newModule]);
    setExpandedModule(code);
    setSelectedModuleCode(code);
    setNewModCode('');
    setNewModName('');
    setNewModCredits('4');
    setNewModTarget('A');
    setModError(null);
    setShowAddModule(false);
  };

  const handleDeleteModule = (code: string) => {
    const remaining = modules.filter((m) => m.code !== code);
    onUpdateModules(remaining);
    if (selectedModuleCode === code) setSelectedModuleCode(remaining[0]?.code || '');
    if (expandedModule === code) setExpandedModule(remaining[0]?.code || null);
  };

  const resetComponentForm = () => {
    setNewCompName('');
    setNewCompWeight('20');
    setNewCompMax('100');
    setNewCompScore('');
    setCompError(null);
  };

  const handleAddComponent = (e: React.FormEvent, modCode: string) => {
    e.preventDefault();
    const name = newCompName.trim();
    const weight = Number(newCompWeight);
    const maxScore = Number(newCompMax);
    const scoreRaw = newCompScore.trim();

    if (!name) {
      setCompError('Component name is required.');
      return;
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      setCompError('Weight must be a number above 0.');
      return;
    }
    if (!Number.isFinite(maxScore) || maxScore <= 0) {
      setCompError('Max score must be a number above 0.');
      return;
    }
    // Blank score means the component is still pending, which is a valid state.
    const score = scoreRaw === '' ? null : Number(scoreRaw);
    if (score !== null && (!Number.isFinite(score) || score < 0 || score > maxScore)) {
      setCompError(`Score must be between 0 and ${maxScore}, or left blank if pending.`);
      return;
    }

    const component: AssessmentComponent = {
      id: `comp-${modCode}-${Date.now()}`,
      name,
      weight,
      score,
      maxScore,
    };

    onUpdateModules(
      modules.map((m) => (m.code === modCode ? recalcModule({ ...m, components: [...m.components, component] }) : m))
    );
    resetComponentForm();
    setAddingComponentFor(null);
  };

  const handleDeleteComponent = (modCode: string, componentId: string) => {
    onUpdateModules(
      modules.map((m) =>
        m.code === modCode ? recalcModule({ ...m, components: m.components.filter((c) => c.id !== componentId) }) : m
      )
    );
    setSimulatedScores((prev) => {
      const next = { ...prev };
      delete next[componentId];
      return next;
    });
  };

  const totalWeightFor = (mod: ModuleGrade) => mod.components.reduce((sum, c) => sum + c.weight, 0);

  // Guard the simulator against an empty vault — every module can be deleted.
  const activeSimPct = selectedModule ? calculateSimulatedPercentage(selectedModule) : 0;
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
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-mono-tactical text-xs font-bold text-slate-300 uppercase tracking-wider">
              MODULE ASSESSMENT COMPONENTS
            </h4>
            <button
              onClick={() => { setShowAddModule(true); setModError(null); }}
              className="flex items-center gap-1.5 rounded-md border border-[#38BDF8]/50 bg-[#1E283D] px-2.5 py-1.5 font-mono-tactical text-[11px] font-bold text-[#38BDF8] hover:bg-[#2A3958] transition-all"
            >
              <BookPlus className="h-3.5 w-3.5" />
              <span>ADD MODULE</span>
            </button>
          </div>

          {modules.length === 0 && (
            <div className="rounded-md border border-dashed border-[#2A3245] bg-[#13161F] p-8 text-center">
              <p className="font-mono-tactical text-xs text-slate-400">No modules yet.</p>
              <p className="font-mono-tactical text-[11px] text-slate-500 mt-1">
                Use ADD MODULE to start tracking your assessment components.
              </p>
            </div>
          )}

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

                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono-tactical">
                      <span className="text-sm font-bold text-slate-100">{mod.currentPercentage}%</span>
                      <span className="ml-1.5 rounded-md bg-emerald-950 px-1.5 py-0.5 text-xs text-emerald-400 border border-emerald-800">
                        {mod.letterGrade}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete module ${mod.code} and its ${mod.components.length} component(s)? This cannot be undone.`)) {
                          handleDeleteModule(mod.code);
                        }
                      }}
                      aria-label={`Delete module ${mod.code}`}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Components Details */}
                {isExpanded && (
                  <div className="border-t border-[#2A3245] bg-[#0E1017] p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Left: Components list */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono-tactical text-slate-400 uppercase font-semibold">
                            ASSESSMENT WEIGHTAGE & SCORES
                          </span>
                          <span className={`text-[10px] font-mono-tactical font-bold ${
                            totalWeightFor(mod) === 100 ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {totalWeightFor(mod)}% total
                          </span>
                        </div>

                        {mod.components.length === 0 && (
                          <p className="rounded-md border border-dashed border-[#2A3245] bg-[#13161F] p-3 text-center text-[11px] font-mono-tactical text-slate-500">
                            No components yet — add one below.
                          </p>
                        )}

                        {mod.components.map((comp) => (
                          <div key={comp.id} className="rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-xs font-mono-tactical font-semibold text-slate-200 block truncate">{comp.name}</span>
                              <span className="text-[10px] font-mono-tactical text-slate-400">Weight: {comp.weight}%</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono-tactical text-xs font-bold text-[#38BDF8]">
                                {comp.score !== null ? `${comp.score} / ${comp.maxScore}` : "PENDING"}
                              </span>
                              <button
                                onClick={() => handleDeleteComponent(mod.code, comp.id)}
                                aria-label={`Delete component ${comp.name}`}
                                className="rounded-md p-1 text-slate-500 hover:bg-red-950/60 hover:text-red-300 transition-colors"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {addingComponentFor === mod.code ? (
                          <form
                            onSubmit={(e) => handleAddComponent(e, mod.code)}
                            className="rounded-md border border-[#38BDF8]/40 bg-[#13161F] p-2.5 space-y-2"
                          >
                            <input
                              type="text"
                              value={newCompName}
                              onChange={(e) => setNewCompName(e.target.value)}
                              placeholder="Component name, e.g. CA2 Report"
                              autoFocus
                              className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-[11px] font-mono-tactical text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
                            />
                            <div className="grid grid-cols-3 gap-1.5">
                              <div>
                                <label className="block text-[9px] font-mono-tactical text-slate-500 mb-0.5">WEIGHT %</label>
                                <input
                                  type="number" min="0" step="any"
                                  value={newCompWeight}
                                  onChange={(e) => setNewCompWeight(e.target.value)}
                                  className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-1.5 text-[11px] font-mono-tactical text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-mono-tactical text-slate-500 mb-0.5">MAX</label>
                                <input
                                  type="number" min="1" step="any"
                                  value={newCompMax}
                                  onChange={(e) => setNewCompMax(e.target.value)}
                                  className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-1.5 text-[11px] font-mono-tactical text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] font-mono-tactical text-slate-500 mb-0.5">SCORE</label>
                                <input
                                  type="number" min="0" step="any"
                                  value={newCompScore}
                                  onChange={(e) => setNewCompScore(e.target.value)}
                                  placeholder="—"
                                  className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-1.5 text-[11px] font-mono-tactical text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
                                />
                              </div>
                            </div>
                            <p className="text-[9px] font-mono-tactical text-slate-500">Leave SCORE blank if the component is still pending.</p>

                            {compError && (
                              <p className="rounded-md border border-red-900/60 bg-red-950/40 p-1.5 text-[10px] font-mono-tactical text-red-300">{compError}</p>
                            )}

                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => { setAddingComponentFor(null); resetComponentForm(); }}
                                className="w-1/3 rounded-md border border-slate-700 bg-[#181B26] py-1.5 text-[10px] font-mono-tactical text-slate-300 hover:bg-slate-800"
                              >
                                CANCEL
                              </button>
                              <button
                                type="submit"
                                className="w-2/3 rounded-md border border-[#38BDF8]/50 bg-[#1E283D] py-1.5 text-[10px] font-mono-tactical font-bold text-[#38BDF8] hover:bg-[#2A3958]"
                              >
                                SAVE COMPONENT
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            onClick={() => { setAddingComponentFor(mod.code); resetComponentForm(); }}
                            className="w-full flex items-center justify-center gap-1.5 rounded-md border border-dashed border-[#2A3245] bg-[#13161F] py-2 text-[11px] font-mono-tactical font-semibold text-slate-400 hover:border-[#38BDF8]/60 hover:text-[#38BDF8] transition-all"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>ADD COMPONENT</span>
                          </button>
                        )}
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
                disabled={modules.length === 0}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs font-mono-tactical text-slate-100 disabled:opacity-50"
              >
                {modules.length === 0 && <option value="">No modules yet</option>}
                {modules.map((m) => (
                  <option key={m.code} value={m.code}>{m.code} - {m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-mono-tactical text-slate-400 uppercase font-semibold block">
                ADJUST PENDING COMPONENT SCORES:
              </span>

              {(!selectedModule || selectedModule.components.length === 0) && (
                <p className="text-[11px] font-mono-tactical text-slate-500">
                  {modules.length === 0
                    ? 'Add a module to run what-if scenarios.'
                    : 'This module has no components to simulate yet.'}
                </p>
              )}

              {(selectedModule?.components ?? []).map((comp) => {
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

      {/* Add Module Modal */}
      {showAddModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddModule}
            className="w-full max-w-md rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-3.5 font-mono-tactical"
          >
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <BookPlus className="h-4 w-4 text-[#38BDF8]" />
                <span>ADD MODULE TO VAULT</span>
              </div>
              <button type="button" onClick={() => setShowAddModule(false)} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Module Code</label>
                <input
                  type="text"
                  value={newModCode}
                  onChange={(e) => setNewModCode(e.target.value)}
                  placeholder="e.g. C346"
                  autoFocus
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Credit Units</label>
                <input
                  type="number" min="1" step="any"
                  value={newModCredits}
                  onChange={(e) => setNewModCredits(e.target.value)}
                  className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Module Name</label>
              <input
                type="text"
                value={newModName}
                onChange={(e) => setNewModName(e.target.value)}
                placeholder="e.g. Cloud Infrastructure & Services"
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Target Grade</label>
              <select
                value={newModTarget}
                onChange={(e) => setNewModTarget(e.target.value)}
                className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              >
                {['A', 'B+', 'B', 'C+', 'C'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {modError && (
              <p className="rounded-md border border-red-900/60 bg-red-950/40 p-2 text-[11px] text-red-300">{modError}</p>
            )}

            <p className="text-[10px] text-slate-500">
              The module starts empty — add its assessment components afterwards to begin tracking.
            </p>

            <button
              type="submit"
              className="w-full rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3855] transition-all"
            >
              ADD MODULE
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

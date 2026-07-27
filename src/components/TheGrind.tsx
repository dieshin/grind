import React, { useState } from 'react';
import { Task, TaskType, ContextualNudge } from '../types';
import { Clock, CheckCircle2, Circle, AlertTriangle, Plus, BookOpen, Sparkles, ArrowRight, ShieldAlert, Zap, Filter, Calendar, Headphones, FileText } from 'lucide-react';

interface TheGrindProps {
  tasks: Task[];
  nudges: ContextualNudge[];
  onToggleTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onOpenRJDraft: (moduleCode: string, topic: string) => void;
  onOpenDropZone: () => void;
  onAcknowledgeNudge: (nudgeId: string) => void;
  onAddTask: (newTask: Task) => void;
  onOpenSchedule?: () => void;
  onOpenFocusHub?: () => void;
}

export const TheGrind: React.FC<TheGrindProps> = ({
  tasks,
  nudges,
  onToggleTask,
  onToggleSubtask,
  onOpenRJDraft,
  onOpenDropZone,
  onAcknowledgeNudge,
  onAddTask,
  onOpenSchedule,
  onOpenFocusHub,
}) => {
  const [activeFilter, setActiveFilter] = useState<'48h' | 'RJ' | 'CA' | 'Lab' | 'All'>('48h');
  const [showNewTaskForm, setShowNewTaskForm] = useState<boolean>(false);

  // New Task form state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newModuleCode, setNewModuleCode] = useState<string>('C235');
  const [newType, setNewType] = useState<TaskType>('RJ');
  const [newHours, setNewHours] = useState<number>(12);
  const [newMinutes, setNewMinutes] = useState<number>(30);
  const [newWeight, setNewWeight] = useState<number>(5);

  const getHoursRemaining = (dueDateStr: string): number => {
    const diffMs = new Date(dueDateStr).getTime() - new Date().getTime();
    return Math.max(0, Math.round(diffMs / (1000 * 3600)));
  };

  const formatCountdown = (dueDateStr: string): string => {
    const diffMs = new Date(dueDateStr).getTime() - new Date().getTime();
    if (diffMs <= 0) return "OVERDUE";
    const totalMins = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hours.toString().padStart(2, '0')}H ${mins.toString().padStart(2, '0')}M`;
  };

  const filteredTasks = tasks.filter((t) => {
    const hoursLeft = getHoursRemaining(t.dueDate);
    if (activeFilter === '48h') return hoursLeft <= 48;
    if (activeFilter === 'RJ') return t.type === 'RJ';
    if (activeFilter === 'CA') return t.type === 'CA';
    if (activeFilter === 'Lab') return t.type === 'Lab' || t.type === 'Quiz';
    return true;
  });

  const dueIn48hCount = tasks.filter((t) => !t.completed && getHoursRemaining(t.dueDate) <= 48).length;
  const criticalCount = tasks.filter((t) => !t.completed && t.priority === 'critical').length;

  const activeNudge = nudges.find((n) => !n.acknowledged);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const dueDate = new Date(new Date().getTime() + newHours * 3600 * 1000).toISOString();

    const created: Task = {
      id: `task-${Date.now()}`,
      moduleCode: newModuleCode,
      moduleName: `${newModuleCode} RP Module`,
      title: newTitle,
      type: newType,
      dueDate,
      estimatedMinutes: newMinutes,
      completed: false,
      priority: newHours <= 12 ? 'critical' : 'high',
      weight: newWeight,
      subtasks: [
        { id: `st-${Date.now()}-1`, title: "Review lesson problem statement & 6D rubric", completed: false },
        { id: `st-${Date.now()}-2`, title: "Draft submission & verify on LEO portal", completed: false }
      ]
    };

    onAddTask(created);
    setNewTitle('');
    setShowNewTaskForm(false);
  };

  return (
    <div className="space-y-6 font-mono-tactical">
      
      {/* High Visibility Quick Action Launchpad */}
      <div className="rounded-lg border border-[#38BDF8]/30 bg-[#13161F] p-4 space-y-3 shadow-md">
        <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
          ⚡ INSTANT QUICK ACTIONS & TOOLS (CLICK TO LAUNCH)
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          <button
            onClick={onOpenDropZone}
            className="flex items-center gap-2.5 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] p-3 text-left hover:bg-[#2A3958] transition-all group"
          >
            <Sparkles className="h-5 w-5 text-[#38BDF8] shrink-0" />
            <div>
              <span className="text-xs font-bold text-[#38BDF8] block">PARSE SYLLABUS PDF</span>
              <span className="text-[10px] text-slate-300">Auto-extract dates & tasks</span>
            </div>
          </button>

          <button
            onClick={() => onOpenRJDraft('C235', 'Daily Reflection 4: RSA Security')}
            className="flex items-center gap-2.5 rounded-md border border-slate-700 bg-[#181C28] p-3 text-left hover:border-[#38BDF8] transition-all group"
          >
            <BookOpen className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-100 block">DRAFT DAILY REFLECTION (RJ)</span>
              <span className="text-[10px] text-slate-400">RP 6D framework helper</span>
            </div>
          </button>

          <button
            onClick={onOpenSchedule}
            className="flex items-center gap-2.5 rounded-md border border-slate-700 bg-[#181C28] p-3 text-left hover:border-[#38BDF8] transition-all group"
          >
            <Calendar className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-100 block">TIMETABLE & VENUE</span>
              <span className="text-[10px] text-slate-400">View schedule & change room</span>
            </div>
          </button>

          <button
            onClick={onOpenFocusHub}
            className="flex items-center gap-2.5 rounded-md border border-slate-700 bg-[#181C28] p-3 text-left hover:border-[#38BDF8] transition-all group"
          >
            <Headphones className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-slate-100 block">ALL-IN-ONE FOCUS HUB</span>
              <span className="text-[10px] text-slate-400">Timer, study music & notes</span>
            </div>
          </button>
        </div>
      </div>

      {/* HUD Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              DUE IN NEXT 48 HOURS
            </span>
            <span className="text-2xl font-bold text-[#38BDF8]">
              {dueIn48hCount} <span className="text-xs text-slate-400 font-normal">tasks</span>
            </span>
          </div>
          <Clock className="h-6 w-6 text-[#38BDF8] opacity-80" />
        </div>

        <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              CRITICAL DEADLINES
            </span>
            <span className={`text-2xl font-bold ${criticalCount > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
              {criticalCount} <span className="text-xs text-slate-400 font-normal">urgent</span>
            </span>
          </div>
          <AlertTriangle className={`h-6 w-6 ${criticalCount > 0 ? 'text-amber-400' : 'text-slate-500'}`} />
        </div>

        <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-3.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              SYLLABUS AI IMPORT
            </span>
            <button
              onClick={onOpenDropZone}
              className="mt-1 flex items-center gap-1.5 text-xs text-[#38BDF8] font-bold hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Launch Drop Zone →</span>
            </button>
          </div>
          <BookOpen className="h-6 w-6 text-[#38BDF8] opacity-80" />
        </div>
      </div>

      {/* Contextual Nudge Banner */}
      {activeNudge && (
        <div className="rounded-md border border-[#38BDF8]/30 bg-[#131B2A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#18253B] text-[#38BDF8] border border-[#38BDF8]/30">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#38BDF8]">
                  SMART GAP RECOMMENDATION ({activeNudge.timeWindow})
                </span>
                <span className="rounded-md bg-[#1A283D] px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-700 font-semibold">
                  {activeNudge.context}
                </span>
              </div>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                "{activeNudge.recommendation}"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onAcknowledgeNudge(activeNudge.id)}
              className="flex items-center gap-1 rounded-md border border-[#38BDF8]/60 bg-[#1E2C44] px-3 py-1.5 text-xs font-bold text-[#38BDF8] hover:bg-[#283C5E] transition-all"
            >
              <span>COMPLETE NOW (+{activeNudge.minutesSaved}m)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Controls Bar: Filter Tabs & Add Task */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#2A3245] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: '48h', label: 'NEXT 48 HOURS' },
            { id: 'RJ', label: 'DAILY REFLECTIONS (RJ)' },
            { id: 'CA', label: 'CONTINUOUS ASSESSMENTS' },
            { id: 'Lab', label: 'LABS & QUIZZES' },
            { id: 'All', label: 'ALL SEMESTER' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                activeFilter === tab.id
                  ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'bg-[#13161F] text-slate-400 border border-[#2A3245] hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowNewTaskForm(!showNewTaskForm)}
          className="flex items-center gap-1.5 rounded-md border border-[#38BDF8]/30 bg-[#13161F] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#1C202C] transition-all"
        >
          <Plus className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>MANUAL TASK</span>
        </button>
      </div>

      {/* Manual Add Task Form */}
      {showNewTaskForm && (
        <form onSubmit={handleCreateTask} className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E2638] pb-2">
            <span className="text-xs font-bold text-[#38BDF8]">ADD CUSTOM RP WORKLOAD TASK</span>
            <button type="button" onClick={() => setShowNewTaskForm(false)} className="text-xs text-slate-400">CANCEL</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Module Code:</label>
              <input
                type="text"
                value={newModuleCode}
                onChange={(e) => setNewModuleCode(e.target.value)}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Task Type:</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as any)}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
              >
                <option value="RJ">Daily Reflection (RJ)</option>
                <option value="CA">Continuous Assessment (CA)</option>
                <option value="Lab">Lab Exercise</option>
                <option value="Quiz">Quiz</option>
                <option value="Group">Group Deliverable</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Due in (Hours):</label>
              <input
                type="number"
                value={newHours}
                onChange={(e) => setNewHours(Number(e.target.value))}
                className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Task Title:</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. RJ 5: Cloud Architecture Security Groups & IAM"
              className="w-full rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-[#1E283D] py-2 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3855]"
          >
            ADD TASK TO TIMELINE
          </button>
        </form>
      )}

      {/* Task Cards Timeline Grid */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-8 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
            <p className="text-sm font-bold text-slate-200">
              CLEAR TIMELINE FOR THIS FILTER
            </p>
            <p className="text-xs text-slate-400">
              No pending tasks matching selected category. Use "Parse Syllabus" to import new module briefs.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const hoursLeft = getHoursRemaining(task.dueDate);
            const isUrgent = hoursLeft <= 6 && !task.completed;

            return (
              <div
                key={task.id}
                className={`rounded-md border transition-all p-4 space-y-3 ${
                  task.completed
                    ? 'border-slate-800 bg-[#0E1017]/60 opacity-60'
                    : isUrgent
                    ? 'border-amber-500/60 bg-[#17141A] shadow-sm'
                    : 'border-[#2A3245] bg-[#13161F] hover:border-slate-700'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1E2638] pb-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-md bg-[#1E2638] px-2 py-0.5 text-xs font-bold text-[#38BDF8] border border-[#2A3245]">
                      {task.moduleCode}
                    </span>
                    <span className="rounded-md bg-[#181E2C] px-1.5 py-0.5 text-[10px] text-slate-300 border border-slate-700 uppercase font-semibold">
                      {task.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      {task.moduleName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {task.weight && (
                      <span className="text-[11px] text-slate-400 font-semibold">
                        Weight: <strong className="text-slate-200">{task.weight}%</strong>
                      </span>
                    )}

                    {/* Countdown Badge */}
                    <div className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                      task.completed
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : isUrgent
                        ? 'bg-amber-950/80 text-amber-400 border border-amber-700 animate-pulse'
                        : 'bg-[#182030] text-[#38BDF8] border border-[#38BDF8]/30'
                    }`}>
                      <Clock className="h-3 w-3" />
                      <span>{task.completed ? "COMPLETED" : `DUE IN ${formatCountdown(task.dueDate)}`}</span>
                    </div>
                  </div>
                </div>

                {/* Main Task Title & Toggle */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-[#38BDF8] transition-colors"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div>
                      <h4 className={`text-sm font-bold ${task.completed ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                        {task.title}
                      </h4>
                      {task.notes && (
                        <p className="text-xs text-slate-400 mt-1">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Daily Reflection Helper Quick Button */}
                  {task.type === 'RJ' && !task.completed && (
                    <button
                      onClick={() => onOpenRJDraft(task.moduleCode, task.title)}
                      className="flex items-center gap-1 rounded-md border border-[#38BDF8]/30 bg-[#1A2538] px-2.5 py-1 text-[11px] text-[#38BDF8] hover:bg-[#23334E] shrink-0 font-bold"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>6D REFLECTION HELP</span>
                    </button>
                  )}
                </div>

                {/* Subtasks Section */}
                {task.subtasks && task.subtasks.length > 0 && (
                  <div className="rounded-md bg-[#0E1017] p-2.5 border border-[#1E2638] space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-semibold">
                      <span>DAILY BITE-SIZED SUBTASKS:</span>
                      <span>
                        {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} COMPLETED
                      </span>
                    </div>

                    {task.subtasks.map((sub) => (
                      <div
                        key={sub.id}
                        onClick={() => onToggleSubtask(task.id, sub.id)}
                        className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer hover:text-slate-100 py-0.5 select-none"
                      >
                        {sub.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                        )}
                        <span className={sub.completed ? 'line-through text-slate-500' : ''}>
                          {sub.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

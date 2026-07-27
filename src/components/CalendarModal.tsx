import React, { useState } from 'react';
import { Task, ClassScheduleSlot, ProjectGroup } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Clock, Plus, BookOpen, MapPin, Sparkles, Filter, CheckCircle2 } from 'lucide-react';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  weeklySchedule: ClassScheduleSlot[];
  groups: ProjectGroup[];
  onAddTaskToDate?: (dateStr: string, title: string, moduleCode: string) => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  tasks,
  weeklySchedule,
  groups,
  onAddTaskToDate,
}) => {
  // Current view date state (default July 2026)
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 6, 26)); // July 26, 2026
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-07-26');
  const [viewMode, setViewMode] = useState<'month' | 'day'>('month');

  // Quick Event Creation state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newEventTitle, setNewEventTitle] = useState<string>('');
  const [newEventModule, setNewEventModule] = useState<string>('C235');

  if (!isOpen) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];

  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  // Days in month calculation
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const formatDateStr = (y: number, m: number, d: number) => {
    const mm = (m + 1).toString().padStart(2, '0');
    const dd = d.toString().padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  // Get weekday name from date YYYY-MM-DD
  const getDayName = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  // Get tasks matching date YYYY-MM-DD
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter((t) => {
      const tDate = t.dueDate.split('T')[0];
      return tDate === dateStr;
    });
  };

  // Get project deadlines matching date
  const getProjectsForDate = (dateStr: string) => {
    return groups.filter((g) => {
      const gDate = g.finalDueDate.split('T')[0];
      return gDate === dateStr;
    });
  };

  // Get classes for date's weekday
  const getClassesForDate = (dateStr: string) => {
    const dayName = getDayName(dateStr);
    return weeklySchedule.filter((s) => s.day.toLowerCase() === dayName.toLowerCase());
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    if (onAddTaskToDate) {
      onAddTaskToDate(selectedDateStr, newEventTitle.trim(), newEventModule);
    }
    setNewEventTitle('');
    setShowAddForm(false);
  };

  const selectedDayTasks = getTasksForDate(selectedDateStr);
  const selectedDayProjects = getProjectsForDate(selectedDateStr);
  const selectedDayClasses = getClassesForDate(selectedDateStr);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-xs font-mono-tactical">
      <div className="w-full max-w-5xl rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        
        {/* Header Navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#2A3245] pb-3 gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#182030] border border-[#38BDF8]/30 text-[#38BDF8]">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-slate-100">ACADEMIC TIMELINE & CALENDAR</span>
                <span className="rounded-md bg-[#1E2638] px-2 py-0.5 text-[10px] text-[#38BDF8] border border-[#38BDF8]/30 font-bold">
                  {monthNames[month]} {year}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Visual deadline mapping, daily reflection deadlines & weekly timetable
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex rounded-md bg-[#13161F] p-1 border border-[#2A3245]">
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  viewMode === 'month'
                    ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                MONTH GRID
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  viewMode === 'day'
                    ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                DAY AGENDA
              </button>
            </div>

            <button
              onClick={onClose}
              className="rounded-md bg-[#13161F] p-2 text-slate-400 hover:text-slate-100 border border-[#2A3245]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* View Mode 1: Month Grid */}
        {viewMode === 'month' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2 Columns: Interactive Month Calendar */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center justify-between bg-[#13161F] p-2.5 rounded-md border border-[#2A3245]">
                <button
                  onClick={handlePrevMonth}
                  className="flex items-center gap-1 rounded-md bg-[#0E1017] px-2.5 py-1 text-xs text-slate-300 hover:text-white border border-[#2A3245]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>PREV</span>
                </button>
                <span className="text-xs font-bold text-[#38BDF8]">
                  {monthNames[month]} {year}
                </span>
                <button
                  onClick={handleNextMonth}
                  className="flex items-center gap-1 rounded-md bg-[#0E1017] px-2.5 py-1 text-xs text-slate-300 hover:text-white border border-[#2A3245]"
                >
                  <span>NEXT</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 py-1">
                {daysOfWeek.map((d) => (
                  <div key={d} className="p-1">{d}</div>
                ))}
              </div>

              {/* Calendar Days Grid */}
              <div className="grid grid-cols-7 gap-1.5">
                {/* Empty cells before month start */}
                {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-20 rounded-md bg-[#0E1017]/40 border border-slate-900/40 opacity-30" />
                ))}

                {/* Days of current month */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const dateStr = formatDateStr(year, month, dayNum);
                  const isToday = dateStr === '2026-07-26'; // Today in prototype
                  const isSelected = dateStr === selectedDateStr;

                  const dayTasks = getTasksForDate(dateStr);
                  const dayProjects = getProjectsForDate(dateStr);
                  const dayClasses = getClassesForDate(dateStr);

                  const totalItems = dayTasks.length + dayProjects.length + dayClasses.length;

                  return (
                    <button
                      key={dateStr}
                      onClick={() => {
                        setSelectedDateStr(dateStr);
                        setViewMode('day');
                      }}
                      className={`h-20 rounded-md border p-1.5 text-left transition-all relative flex flex-col justify-between overflow-hidden ${
                        isSelected
                          ? 'border-[#38BDF8] bg-[#1A2538]'
                          : isToday
                          ? 'border-cyan-500/80 bg-[#131926]'
                          : 'border-[#2A3245] bg-[#13161F] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${
                          isToday ? 'text-[#38BDF8] underline' : isSelected ? 'text-white' : 'text-slate-300'
                        }`}>
                          {dayNum}
                        </span>
                        {totalItems > 0 && (
                          <span className="rounded-md bg-[#1E2638] px-1 py-0.2 text-[9px] font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                            {totalItems}
                          </span>
                        )}
                      </div>

                      {/* Micro Indicators */}
                      <div className="space-y-0.5 overflow-hidden">
                        {dayClasses.map((c) => (
                          <div key={c.id} className="truncate text-[9px] font-semibold text-cyan-300 bg-cyan-950/60 rounded-md px-1">
                            {c.code} {c.time.split(' - ')[0]}
                          </div>
                        ))}
                        {dayTasks.map((t) => (
                          <div
                            key={t.id}
                            className={`truncate text-[9px] font-semibold rounded-md px-1 ${
                              t.type === 'RJ' ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                            }`}
                          >
                            {t.type}: {t.moduleCode}
                          </div>
                        ))}
                        {dayProjects.map((p) => (
                          <div key={p.id} className="truncate text-[9px] font-semibold bg-purple-950 text-purple-300 rounded-md px-1">
                            Project: {p.moduleCode}
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Selected Date Sidebar Agenda */}
            <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A3245] pb-2">
                <div>
                  <span className="text-xs font-bold text-[#38BDF8] uppercase block">
                    AGENDA FOR {selectedDateStr}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {getDayName(selectedDateStr)}
                  </span>
                </div>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="flex items-center gap-1 rounded-md bg-[#1E283D] px-2.5 py-1 text-xs text-[#38BDF8] font-bold border border-[#38BDF8]/30 hover:bg-[#2A3855]"
                >
                  <Plus className="h-3 w-3" />
                  <span>ADD EVENT</span>
                </button>
              </div>

              {/* Quick Add Form */}
              {showAddForm && (
                <form onSubmit={handleCreateEvent} className="rounded-md bg-[#0E1017] p-3 border border-[#38BDF8]/30 space-y-2">
                  <span className="text-[10px] font-bold text-[#38BDF8] uppercase block">ADD TASK TO {selectedDateStr}</span>
                  <input
                    type="text"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="Event or task title..."
                    className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2 text-xs text-slate-100"
                  />
                  <div className="flex justify-between items-center gap-2">
                    <input
                      type="text"
                      value={newEventModule}
                      onChange={(e) => setNewEventModule(e.target.value)}
                      placeholder="Module Code (e.g. C235)"
                      className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-1.5 text-xs text-slate-100"
                    />
                    <button
                      type="submit"
                      className="rounded-md bg-[#1E283D] px-3 py-1.5 text-xs text-[#38BDF8] font-bold shrink-0 border border-[#38BDF8]/30"
                    >
                      SAVE
                    </button>
                  </div>
                </form>
              )}

              {/* Day Agenda Items */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {selectedDayClasses.length === 0 && selectedDayTasks.length === 0 && selectedDayProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No tasks or classes scheduled on this date.</p>
                ) : (
                  <>
                    {/* Classes */}
                    {selectedDayClasses.map((cls) => (
                      <div key={cls.id} className="rounded-md border border-cyan-800/60 bg-cyan-950/30 p-2.5 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                          <span>{cls.code} — {cls.name}</span>
                          <span className="text-[10px] bg-cyan-900/60 px-1.5 py-0.5 rounded-md">{cls.time}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-cyan-400 shrink-0" />
                          <span>Venue: {cls.venue} ({cls.lecturer})</span>
                        </p>
                      </div>
                    ))}

                    {/* Tasks */}
                    {selectedDayTasks.map((t) => (
                      <div key={t.id} className="rounded-md border border-[#2A3245] bg-[#0E1017] p-2.5 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-100">{t.title}</span>
                          <span className="text-[10px] font-bold text-[#38BDF8] bg-[#1E2638] px-1.5 py-0.5 rounded-md">
                            {t.type} ({t.moduleCode})
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">Estimated: {t.estimatedMinutes} mins • Priority: {t.priority}</p>
                      </div>
                    ))}

                    {/* Projects */}
                    {selectedDayProjects.map((p) => (
                      <div key={p.id} className="rounded-md border border-purple-800/60 bg-purple-950/30 p-2.5 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-purple-300">
                          <span>PROJECT DELIVERABLE DUE</span>
                          <span className="text-[10px] bg-purple-900/60 px-1.5 py-0.5 rounded-md">{p.moduleCode}</span>
                        </div>
                        <p className="text-xs text-slate-200 font-semibold">{p.projectName}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>

            </div>

          </div>
        )}

        {/* View Mode 2: Full Day Detailed Agenda */}
        {viewMode === 'day' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-[#13161F] p-3 rounded-md border border-[#2A3245]">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-[#38BDF8]">{selectedDateStr} ({getDayName(selectedDateStr)})</span>
                <span className="text-xs text-slate-400 font-semibold">
                  {selectedDayClasses.length} Classes • {selectedDayTasks.length} Assignments
                </span>
              </div>
              <button
                onClick={() => setViewMode('month')}
                className="text-xs text-slate-300 bg-[#0E1017] px-3 py-1.5 rounded-md border border-[#2A3245] hover:text-white"
              >
                ← BACK TO MONTH GRID
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Classes Card */}
              <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-3">
                <span className="text-xs font-bold text-[#38BDF8] block border-b border-[#2A3245] pb-2">
                  SCHEDULED CLASSROOMS ({selectedDayClasses.length})
                </span>
                {selectedDayClasses.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No scheduled RP classes for this day.</p>
                ) : (
                  selectedDayClasses.map((cls) => (
                    <div key={cls.id} className="rounded-md border border-[#2A3245] bg-[#0E1017] p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-100">
                        <span>{cls.code} — {cls.name}</span>
                        <span className="text-[#38BDF8]">{cls.time}</span>
                      </div>
                      <p className="text-xs text-slate-300">Venue: {cls.venue}</p>
                      <p className="text-[11px] text-slate-400">Lecturer: {cls.lecturer}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Tasks Card */}
              <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-4 space-y-3">
                <span className="text-xs font-bold text-[#38BDF8] block border-b border-[#2A3245] pb-2">
                  ASSIGNMENTS & DELIVERABLES ({selectedDayTasks.length + selectedDayProjects.length})
                </span>
                {selectedDayTasks.length === 0 && selectedDayProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No homework or reflections due on this date.</p>
                ) : (
                  <>
                    {selectedDayTasks.map((t) => (
                      <div key={t.id} className="rounded-md border border-[#2A3245] bg-[#0E1017] p-3 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-100">
                          <span>{t.title}</span>
                          <span className="text-emerald-400 text-[10px] bg-emerald-950 px-2 py-0.5 rounded-md">{t.type}</span>
                        </div>
                        <p className="text-xs text-slate-400">Module: {t.moduleCode} • Priority: {t.priority}</p>
                      </div>
                    ))}
                    {selectedDayProjects.map((p) => (
                      <div key={p.id} className="rounded-md border border-purple-800 bg-purple-950/40 p-3 space-y-1">
                        <span className="text-xs font-bold text-purple-300">PROJECT DELIVERABLE</span>
                        <p className="text-xs text-slate-100">{p.projectName} ({p.moduleCode})</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

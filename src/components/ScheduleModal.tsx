import React, { useState } from 'react';
import { ClassScheduleSlot, StudentProfile } from '../types';
import { Calendar, MapPin, Clock, User, CheckCircle2, Edit3, X, Sparkles } from 'lucide-react';

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  weeklySchedule: ClassScheduleSlot[];
  currentProfile: StudentProfile;
  onSelectActiveVenue: (slot: ClassScheduleSlot) => void;
}

export const ScheduleModal: React.FC<ScheduleModalProps> = ({
  isOpen,
  onClose,
  weeklySchedule,
  currentProfile,
  onSelectActiveVenue,
}) => {
  const [selectedDay, setSelectedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [customVenue, setCustomVenue] = useState<string>('');
  const [showCustomInput, setShowCustomInput] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentClass = currentProfile.todaysClass;

  const handleApplyCustomVenue = () => {
    if (!customVenue.trim()) return;

    onSelectActiveVenue({
      id: 'custom-slot',
      day: selectedDay,
      code: currentClass.code,
      name: currentClass.name,
      venue: customVenue.trim(),
      time: currentClass.time,
      lecturer: 'Assigned Lecturer',
    });

    setCustomVenue('');
    setShowCustomInput(false);
  };

  const daySlots = weeklySchedule.filter((s) => s.day === selectedDay);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs font-mono-tactical">
      <div className="w-full max-w-2xl rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Calendar className="h-4 w-4 text-[#38BDF8]" />
            <span>RP WEEKLY CLASS TIMETABLE & VENUE SELECTOR</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Current Active Venue Display Banner */}
        <div className="rounded-md border border-emerald-800/60 bg-emerald-950/30 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
              CURRENTLY ACTIVE CLASSROOM VENUE FOR ATTENDANCE:
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-bold text-slate-100">{currentClass.code} — {currentClass.name}</span>
            </div>
            <p className="text-xs text-emerald-300 flex items-center gap-1.5 mt-1">
              <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>{currentClass.venue} ({currentClass.time})</span>
            </p>
          </div>

          <button
            onClick={() => setShowCustomInput(!showCustomInput)}
            className="flex items-center gap-1.5 rounded-md border border-emerald-700/60 bg-emerald-900/40 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-900/80 shrink-0"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{showCustomInput ? 'CLOSE EDIT' : 'CUSTOM VENUE'}</span>
          </button>
        </div>

        {/* Custom Venue Input */}
        {showCustomInput && (
          <div className="rounded-md border border-[#38BDF8]/30 bg-[#13161F] p-3 space-y-2">
            <label className="block text-xs font-bold text-slate-200">Type Custom Classroom / Lab Venue:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customVenue}
                onChange={(e) => setCustomVenue(e.target.value)}
                placeholder="e.g. W402 Seminar Room, E62A Lab 4, or Agora Hall 2"
                className="flex-1 rounded-md border border-[#2A3245] bg-[#0E1017] p-2 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                onClick={handleApplyCustomVenue}
                disabled={!customVenue.trim()}
                className="rounded-md bg-[#1E283D] px-4 py-2 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3958] disabled:opacity-50"
              >
                APPLY VENUE
              </button>
            </div>
          </div>
        )}

        {/* Day Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#2A3245] pb-2">
          {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const).map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                selectedDay === day
                  ? 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/50 shadow-sm'
                  : 'bg-[#13161F] text-slate-400 hover:text-slate-200 border border-[#2A3245]'
              }`}
            >
              {day.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Timetable Cards for Selected Day */}
        <div className="space-y-3">
          <span className="text-[11px] text-slate-400 block font-semibold">
            {selectedDay.toUpperCase()} SCHEDULED CLASSES ({daySlots.length} LESSON)
          </span>

          {daySlots.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No classes scheduled for {selectedDay}.</p>
          ) : (
            daySlots.map((slot) => {
              const isSelected = currentClass.code === slot.code && currentClass.venue === slot.venue;

              return (
                <div
                  key={slot.id}
                  className={`rounded-md border p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#182438] border-[#38BDF8] shadow-md'
                      : 'bg-[#13161F] border-[#2A3245] hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#1E2638] px-2 py-0.5 text-xs font-extrabold text-[#38BDF8] border border-[#38BDF8]/30">
                        {slot.code}
                      </span>
                      <span className="text-xs font-bold text-slate-100">{slot.name}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
                      <span className="flex items-center gap-1 font-semibold text-[#38BDF8]">
                        <MapPin className="h-3.5 w-3.5" />
                        {slot.venue}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {slot.time}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <User className="h-3.5 w-3.5 text-slate-500" />
                        {slot.lecturer}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onSelectActiveVenue(slot);
                      onClose();
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-all shrink-0 ${
                      isSelected
                        ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-600/60'
                        : 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#2A3958]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>ACTIVE VENUE</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="h-3.5 w-3.5" />
                        <span>SET AS CLASS VENUE</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};

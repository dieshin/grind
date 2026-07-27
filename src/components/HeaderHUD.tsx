import React, { useState, useEffect } from 'react';
import { StudentProfile } from '../types';
import { Shield, Zap, QrCode, CheckCircle2, Clock, MapPin, Sparkles, Calendar, Headphones, User, Bell } from 'lucide-react';

interface HeaderHUDProps {
  profile: StudentProfile;
  unreadNotificationsCount?: number;
  onOpenDropZone: () => void;
  onMarkAttendance: () => void;
  onOpenSchedule: () => void;
  onOpenFocusHub: () => void;
  onOpenAuth: () => void;
  onOpenCalendar: () => void;
  onOpenNotifications: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  profile,
  unreadNotificationsCount = 0,
  onOpenDropZone,
  onMarkAttendance,
  onOpenSchedule,
  onOpenFocusHub,
  onOpenAuth,
  onOpenCalendar,
  onOpenNotifications,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [marked, setMarked] = useState<boolean>(profile.todaysClass.attendanceMarked);

  useEffect(() => {
    setMarked(profile.todaysClass.attendanceMarked);
  }, [profile.todaysClass.attendanceMarked]);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-SG', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSimulateScan = () => {
    setMarked(true);
    onMarkAttendance();
    setShowQrModal(false);
  };

  return (
    <header className="border-b border-[#2A3245] bg-[#0E1017] px-4 py-3 sm:px-6 font-mono-tactical">
      <div className="mx-auto flex max-w-7xl flex-col gap-3">
        
        {/* Top Row: Branding, Profile Switcher, Notifications & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Brand & Student Account Button */}
          <div className="flex flex-wrap items-center justify-between md:justify-start gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#38BDF8]/50 bg-[#13161F] text-[#38BDF8] font-black text-base shadow-sm">
                G
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black tracking-wider text-slate-100">
                    GRIND
                  </span>
                  <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] uppercase text-[#38BDF8] border border-[#2A3245] font-bold">
                    RP ALL-IN-ONE
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Daily Timeline, GPA Vault & Team Sync
                </p>
              </div>
            </div>

            {/* Clickable Student Profile Selector */}
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 rounded-md border border-[#2A3245] bg-[#13161F] px-3 py-1.5 hover:border-[#38BDF8] transition-all text-left group"
              title="Click to edit or switch student login"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1C2538] text-[#38BDF8] font-bold text-xs">
                <User className="h-3.5 w-3.5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block group-hover:text-[#38BDF8] transition-colors">
                  {profile.name}
                </span>
                <span className="text-[10px] text-slate-400 block font-semibold">
                  ID: {profile.studentId} • Profile
                </span>
              </div>
            </button>
          </div>

          {/* Quick Hub Navigation Bar & Notification Bell */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Notification Bell Icon */}
            <button
              onClick={onOpenNotifications}
              className="relative flex items-center justify-center h-8 w-8 rounded-md border border-[#2A3245] bg-[#13161F] text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-[10px] font-bold text-black">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Calendar Button */}
            <button
              onClick={onOpenCalendar}
              className="flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#13161F] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
            >
              <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>CALENDAR</span>
            </button>

            {/* Timetable Button */}
            <button
              onClick={onOpenSchedule}
              className="flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#13161F] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
            >
              <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>TIMETABLE</span>
            </button>

            {/* All-in-One Focus Hub Button */}
            <button
              onClick={onOpenFocusHub}
              className="flex items-center gap-1.5 rounded-md border border-[#2A3245] bg-[#13161F] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
            >
              <Headphones className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>FOCUS HUB</span>
            </button>

            {/* Syllabus Upload Dropzone */}
            <button
              onClick={onOpenDropZone}
              className="flex items-center gap-1.5 rounded-md border border-[#38BDF8]/60 bg-[#1E283D] px-3 py-1.5 text-xs font-bold text-[#38BDF8] hover:bg-[#283755] transition-all shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>PARSE SYLLABUS PDF</span>
            </button>
          </div>

        </div>

        {/* Second Row: Attendance Scanner & Daily Goal Streak Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-[#2A3245]/60">
          
          {/* Classroom Attendance Bar */}
          <div className="flex items-center justify-between rounded-md border border-[#2A3245] bg-[#13161F] p-2 px-3 gap-3 flex-1">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#181C28] border border-slate-700 text-[#38BDF8]">
                <MapPin className="h-3.5 w-3.5" />
              </div>
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 truncate">
                  <span>ACTIVE CLASS: {profile.todaysClass.code}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-[#38BDF8] font-bold truncate">{profile.todaysClass.venue}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Window: {profile.todaysClass.time}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowQrModal(true)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                marked
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700'
                  : 'bg-[#1E283D] text-[#38BDF8] border border-[#38BDF8]/60 hover:bg-[#283550]'
              }`}
            >
              {marked ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>ATTENDANCE RECORDED</span>
                </>
              ) : (
                <>
                  <QrCode className="h-3.5 w-3.5" />
                  <span>MARK ATTENDANCE AT {profile.todaysClass.code}</span>
                </>
              )}
            </button>
          </div>

          {/* Plain English Streak & Daily Completion Rate */}
          <div className="flex items-center justify-between sm:justify-end gap-3 rounded-md border border-[#2A3245] bg-[#13161F] p-2 px-3 shrink-0">
            <Zap className="h-4 w-4 text-[#38BDF8]" />
            <div className="text-left sm:text-right">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-100">
                <span>7-DAY STUDY STREAK: {profile.streakDays} DAYS</span>
                <span className="text-[#38BDF8]">({profile.chargeLevel}% DAILY GOAL)</span>
              </div>
              <div className="h-1.5 w-36 rounded-full bg-[#1A202C] overflow-hidden border border-slate-800 mt-0.5">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-[#38BDF8] transition-all duration-500"
                  style={{ width: `${profile.chargeLevel}%` }}
                />
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Attendance QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <QrCode className="h-4 w-4 text-[#38BDF8]" />
                <span>RP CLASSROOM ATTENDANCE SCANNER</span>
              </div>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                [CLOSE]
              </button>
            </div>

            <div className="space-y-3 text-center">
              <p className="text-xs text-slate-300">
                Active Classroom: <span className="text-[#38BDF8] font-bold">{profile.todaysClass.code} — {profile.todaysClass.name}</span>
              </p>
              
              <div className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-md border-2 border-dashed border-[#38BDF8]/60 bg-[#13161F] p-4">
                <div className="absolute inset-x-2 top-2 h-0.5 bg-[#38BDF8] animate-pulse shadow-[0_0_8px_#38BDF8]" />
                <QrCode className="h-24 w-24 text-slate-500 opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <span className="bg-[#182030] px-2 py-1 text-[10px] font-bold text-[#38BDF8] border border-[#38BDF8]/30">
                    MATCHING VENUE BEACON...
                  </span>
                </div>
              </div>

              <div className="rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-300 text-left space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Classroom Venue:</span>
                  <span className="font-bold text-[#38BDF8]">{profile.todaysClass.venue}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Time Schedule:</span>
                  <span className="font-bold text-slate-200">{profile.todaysClass.time}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSimulateScan}
              className="w-full rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3958] transition-all"
            >
              CONFIRM PRESENT AT {profile.todaysClass.venue.toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

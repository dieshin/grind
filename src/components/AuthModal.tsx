import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { User, ShieldCheck, LogOut, X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: StudentProfile;
  onUpdateProfile: (updated: StudentProfile) => void;
  onLogout: () => void;
}

// Profile settings for an already signed-in student. Signing in and
// registering are handled by LoginPage, which gates the whole app.
export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onUpdateProfile,
  onLogout,
}) => {
  const [name, setName] = useState<string>(currentProfile.name);
  const [studentId, setStudentId] = useState<string>(currentProfile.studentId);
  const [diploma, setDiploma] = useState<string>(currentProfile.diploma);
  const [institution, setInstitution] = useState<string>(currentProfile.institution || 'Republic Polytechnic');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !studentId.trim()) return;

    onUpdateProfile({
      ...currentProfile,
      name: name.trim(),
      studentId: studentId.trim(),
      diploma: diploma.trim() || "Diploma in Information Technology",
      institution: institution.trim() || "Republic Polytechnic",
      isLoggedIn: true,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-6 shadow-2xl space-y-4">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3">
          <div className="flex items-center gap-2 font-mono-tactical text-sm font-bold text-slate-100">
            <User className="h-4 w-4 text-[#38BDF8]" />
            <span>STUDENT PROFILE SETTINGS</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 font-mono-tactical">
          Customize your student profile details to keep all your RP daily reflections, GPA tracking, and team projects synced in one place.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 font-mono-tactical">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Full Student Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Johnathan Tan"
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1 font-semibold">RP Student ID:</label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. 24019283"
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Diploma Program:</label>
            <input
              type="text"
              value={diploma}
              onChange={(e) => setDiploma(e.target.value)}
              placeholder="e.g. Diploma in Information Technology"
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Polytechnic / Institution:</label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Republic Polytechnic"
              className="w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-100 focus:border-[#38BDF8] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3958] transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>SAVE PROFILE</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 rounded-md bg-transparent py-2.5 text-xs font-bold text-slate-400 border border-[#2A3245] hover:border-red-900/70 hover:text-red-300 transition-all"
            >
              <LogOut className="h-4 w-4" />
              <span>LOG OUT</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

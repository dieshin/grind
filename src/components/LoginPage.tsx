import React, { useState } from 'react';
import { ShieldCheck, LogIn, UserPlus, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { StoredAccount, createAccount, verifyCredentials, writeSession } from '../auth/authStorage';

interface LoginPageProps {
  existingAccount: StoredAccount | null;
  onAuthenticated: (account: StoredAccount) => void;
}

// Full-screen sign-in gate for GRIT. Renders in place of the app until the
// student authenticates. See authStorage.ts — this is a local gate, not
// server-backed security.
export const LoginPage: React.FC<LoginPageProps> = ({ existingAccount, onAuthenticated }) => {
  // No account on this device yet? Registration is the only sensible landing.
  const [mode, setMode] = useState<'login' | 'register'>(existingAccount ? 'login' : 'register');
  const [studentId, setStudentId] = useState<string>(existingAccount?.studentId ?? '');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [diploma, setDiploma] = useState<string>('');
  const [institution, setInstitution] = useState<string>('Republic Polytechnic');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const isRegister = mode === 'register';

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const id = studentId.trim();
    if (!id || !password) {
      setError('Student ID and password are both required.');
      return;
    }

    setBusy(true);
    try {
      if (isRegister) {
        if (!name.trim()) {
          setError('Full student name is required to register.');
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const account = await createAccount({
          name: name.trim(),
          studentId: id,
          diploma: diploma.trim() || 'Diploma in Information Technology',
          institution: institution.trim() || 'Republic Polytechnic',
          password,
        });
        writeSession({ studentId: account.studentId, loggedInAt: new Date().toISOString() });
        onAuthenticated(account);
      } else {
        const result = await verifyCredentials(id, password);
        if (!result.ok || !result.account) {
          setError(result.reason || 'Could not sign in.');
          return;
        }
        const authed = result.account;
        writeSession({ studentId: authed.studentId, loggedInAt: new Date().toISOString() });
        onAuthenticated(authed);
      }
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full rounded-md border border-[#2A3245] bg-[#13161F] p-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none transition-colors';
  const labelClass = 'block text-[11px] text-slate-400 mb-1 font-semibold';

  return (
    <div className="min-h-screen bg-[#0A0C10] text-slate-100 font-sans flex items-center justify-center p-4 selection:bg-[#38BDF8] selection:text-[#0A0C10]">
      <div className="w-full max-w-md space-y-5">

        {/* Brand lockup — mirrors the in-app HeaderHUD identity */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-md border border-[#38BDF8]/40 bg-[#13161F] text-2xl font-black text-[#38BDF8] heat-glow-cyan-subtle">
            G
          </div>
          <div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-black tracking-wider text-slate-100">GRIT</span>
              <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] uppercase text-[#38BDF8] border border-[#2A3245] font-bold">
                RP ALL-IN-ONE
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400 font-mono-tactical">
              Tactical academic HUD — timelines, GPA vault, team nexus
            </p>
          </div>
        </div>

        {/* Auth card */}
        <div className="rounded-md border border-[#38BDF8]/30 bg-[#0E1017] p-6 shadow-2xl space-y-4">

          <div className="flex items-center gap-2 border-b border-[#2A3245] pb-3 font-mono-tactical text-sm font-bold text-slate-100">
            {isRegister ? <UserPlus className="h-4 w-4 text-[#38BDF8]" /> : <LogIn className="h-4 w-4 text-[#38BDF8]" />}
            <span>{isRegister ? 'REGISTER STUDENT ACCOUNT' : 'STUDENT LOGIN'}</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 font-mono-tactical">
            {isRegister && (
              <div>
                <label className={labelClass} htmlFor="grit-name">Full Student Name</label>
                <input
                  id="grit-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Johnathan Tan"
                  className={inputClass}
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label className={labelClass} htmlFor="grit-student-id">RP Student ID</label>
              <input
                id="grit-student-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 24019283"
                className={inputClass}
                autoComplete="username"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="grit-password">Password</label>
              <div className="relative">
                <input
                  id="grit-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? 'Minimum 6 characters' : '••••••••'}
                  className={`${inputClass} pr-9`}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-[#38BDF8] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <>
                <div>
                  <label className={labelClass} htmlFor="grit-diploma">Diploma Program</label>
                  <input
                    id="grit-diploma"
                    type="text"
                    value={diploma}
                    onChange={(e) => setDiploma(e.target.value)}
                    placeholder="e.g. Diploma in Information Technology"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="grit-institution">Polytechnic / Institution</label>
                  <input
                    id="grit-institution"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Republic Polytechnic"
                    className={inputClass}
                  />
                </div>
              </>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-900/60 bg-red-950/40 p-2.5 text-[11px] text-red-300"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-px" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-md bg-[#1E283D] py-2.5 text-xs font-bold text-[#38BDF8] border border-[#38BDF8]/50 hover:bg-[#2A3958] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              <span>{isRegister ? 'CREATE ACCOUNT & ENTER' : 'LOG IN'}</span>
            </button>

            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="w-full text-[11px] text-slate-400 hover:text-[#38BDF8] underline text-center"
            >
              {isRegister
                ? 'Already registered on this device? Log in instead'
                : 'Need to register a new student profile?'}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] leading-relaxed text-slate-500 font-mono-tactical px-2">
          Credentials are stored locally in this browser only — there is no GRIT
          server account. Clearing site data removes them.
        </p>
      </div>
    </div>
  );
};

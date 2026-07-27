// Local-only credential storage for the GRIT login gate.
//
// IMPORTANT: this is a UI gate, not security. Everything lives in the
// browser's localStorage, so anyone with devtools can read the stored
// account or flip the session flag. It exists to give GRIT a real sign-in
// flow and to persist the student profile across refreshes — it does not
// protect anything. Swapping this file for real server-side auth is the
// upgrade path.

export const ACCOUNT_KEY = 'grit-auth-account';
export const SESSION_KEY = 'grit-auth-session';

export interface StoredAccount {
  name: string;
  studentId: string;
  diploma: string;
  institution: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface StoredSession {
  studentId: string;
  loggedInAt: string;
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Non-cryptographic fallback for insecure contexts (plain http on a LAN IP),
// where crypto.subtle is undefined. Weaker, but keeps the gate working
// instead of throwing — and the whole scheme is client-side regardless.
function weakHash(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `w${((h2 >>> 0) * 4294967296 + (h1 >>> 0)).toString(16)}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `grit:${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(payload);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return weakHash(payload);
    }
  }
  return weakHash(payload);
}

export function readAccount(): StoredAccount | null {
  try {
    const raw = window.localStorage.getItem(ACCOUNT_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount) : null;
  } catch {
    return null;
  }
}

export function writeAccount(account: StoredAccount): void {
  try {
    window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    // Storage blocked (private mode / quota) — the in-memory session still works
    // for this tab, it just won't survive a refresh.
  }
}

export function readSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function writeSession(session: StoredSession): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // See writeAccount.
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to do — logout still clears in-memory state.
  }
}

export async function createAccount(input: {
  name: string;
  studentId: string;
  diploma: string;
  institution: string;
  password: string;
}): Promise<StoredAccount> {
  const salt = randomSalt();
  const account: StoredAccount = {
    name: input.name,
    studentId: input.studentId,
    diploma: input.diploma,
    institution: input.institution,
    salt,
    passwordHash: await hashPassword(input.password, salt),
    createdAt: new Date().toISOString(),
  };
  writeAccount(account);
  return account;
}

// Flat result shape rather than a discriminated union: this project compiles
// with `strict` off, where narrowing on an `ok: true | false` discriminant is
// unreliable.
export interface VerifyResult {
  ok: boolean;
  account?: StoredAccount;
  reason?: string;
}

export async function verifyCredentials(studentId: string, password: string): Promise<VerifyResult> {
  const account = readAccount();
  if (!account) return { ok: false, reason: 'No account registered on this device yet.' };
  if (account.studentId.toLowerCase() !== studentId.trim().toLowerCase()) {
    return { ok: false, reason: 'Student ID not recognised on this device.' };
  }
  const hash = await hashPassword(password, account.salt);
  if (hash !== account.passwordHash) return { ok: false, reason: 'Incorrect password.' };
  return { ok: true, account };
}

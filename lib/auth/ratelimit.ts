interface Entry {
  failures: number[]; // timestamps (ms)
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

const g = globalThis as unknown as { loginLimiter?: Map<string, Entry> };
const attempts: Map<string, Entry> = g.loginLimiter ?? (g.loginLimiter = new Map());

function key(ip: string, email: string) {
  return `${ip}|${email.toLowerCase().trim()}`;
}

function prune(e: Entry, now: number) {
  e.failures = e.failures.filter((t) => now - t < WINDOW_MS);
}

/** Returns seconds to wait if blocked, else 0. */
export function loginBlockedFor(ip: string, email: string): number {
  const now = Date.now();
  const e = attempts.get(key(ip, email));
  if (!e) return 0;
  prune(e, now);
  if (e.failures.length < MAX_FAILURES) {
    if (e.failures.length === 0) attempts.delete(key(ip, email));
    return 0;
  }
  return Math.max(1, Math.ceil((e.failures[0] + WINDOW_MS - now) / 1000));
}

export function recordLoginFailure(ip: string, email: string): void {
  if (attempts.size > 5000) attempts.clear(); // crude memory bound
  const k = key(ip, email);
  const e = attempts.get(k) ?? { failures: [] };
  prune(e, Date.now());
  e.failures.push(Date.now());
  attempts.set(k, e);
}

export function clearLoginFailures(ip: string, email: string): void {
  attempts.delete(key(ip, email));
}

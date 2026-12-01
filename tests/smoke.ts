// Smoke test: BASE_URL=http://localhost:3000 npx tsx tests/smoke.ts
// Optional SMOKE_COOKIE="name=value" to send a session cookie.
const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const COOKIE = process.env.SMOKE_COOKIE;

type Check = { path: string; expect: number[] };
const REDIRECT = [301, 302, 303, 307, 308];

const pages: Check[] = [
  '/', '/about', '/apply', '/login',
].map((path) => ({ path, expect: [200] }));
// Dashboards may redirect to /login once auth is enforced.
pages.push(
  ...['/dashboard', '/dashboard/admin', '/dashboard/director', '/dashboard/staff',
    '/dashboard/student', '/dashboard/teacher'].map((path) => ({ path, expect: [200, ...REDIRECT] }))
);

const apis: Check[] = [
  '/api/health', '/api/auth/session', '/api/users', '/api/programs', '/api/courses',
  '/api/schedules', '/api/blocks', '/api/requirements', '/api/assessments',
  '/api/enrollments', '/api/applicants', '/api/admissions',
].map((path) => ({ path, expect: path === '/api/health' ? [200] : [200, 401, 403] }));
apis.push(
  { path: '/api/grades', expect: [401, 403, 405] },
  { path: '/api/cor', expect: [401, 403, 405] },
  { path: '/api/audit', expect: [400, 401, 403] }
);

async function main() {
  let failed = 0;
  for (const { path, expect } of [...pages, ...apis]) {
    let status = 0;
    try {
      const res = await fetch(BASE + path, {
        redirect: 'manual',
        headers: COOKIE ? { cookie: COOKIE } : {},
      });
      status = res.status;
    } catch (e) {
      console.log(`FAIL ${path} -> ${(e as Error).message}`);
      failed++;
      continue;
    }
    const ok = expect.includes(status);
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${path} -> ${status} (expected ${expect.join('/')})`);
  }
  console.log(failed ? `\n${failed} check(s) failed` : '\nAll smoke checks passed');
  process.exit(failed ? 1 : 0);
}

main();

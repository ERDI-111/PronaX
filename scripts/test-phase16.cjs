// scripts/test-phase16.cjs
// Faza 16: Hosting Readiness, Dockerfile Config & Health Endpoint Verification
'use strict';

const fs = require('fs');
const path = require('path');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`         ${err.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const ROOT = path.join(__dirname, '..');

console.log('===============================================================');
console.log(' PronaX Kosovo — TESTIMI I FAZËS 16: HOSTING & DOCKER VERIFICATION');
console.log('===============================================================\n');

// ─── 1. Dockerfile Runner Integrity ──────────────────────────────────────────
console.log('[1] Dockerfile production runner integrity');

const dockerfileSrc = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8');

test('1.1 Dockerfile uses Node 22 Alpine base', () => {
  assert(dockerfileSrc.includes('FROM node:22-alpine'), 'Dockerfile must use node:22-alpine');
});

test('1.2 Dockerfile copies next.config.ts and tsconfig.json to runner stage', () => {
  const runnerSection = dockerfileSrc.split('# 4. Runner stage')[1] || '';
  assert(
    runnerSection.includes('COPY --from=builder /app/next.config.ts ./next.config.ts'),
    'Runner stage must copy next.config.ts so poweredByHeader:false and config apply at runtime'
  );
  assert(
    runnerSection.includes('COPY --from=builder /app/tsconfig.json ./tsconfig.json'),
    'Runner stage should copy tsconfig.json for Next.js config transpilation'
  );
});

test('1.3 Dockerfile prepares /app/data with nextjs:nodejs ownership before USER nextjs', () => {
  const runnerSection = dockerfileSrc.split('# 4. Runner stage')[1] || '';
  const mkdirIdx = runnerSection.indexOf('mkdir -p /app/data');
  const chownIdx = runnerSection.indexOf('chown -R nextjs:nodejs /app/data');
  const userIdx = runnerSection.indexOf('USER nextjs');
  assert(mkdirIdx !== -1 && chownIdx !== -1 && userIdx !== -1, 'Missing /app/data setup or USER nextjs');
  assert(mkdirIdx < userIdx && chownIdx < userIdx, '/app/data permissions must be set BEFORE USER nextjs');
});

// ─── 2. Public Runtime Health Endpoint (/api/health) ─────────────────────────
console.log('\n[2] Public health endpoint (/api/health)');

const healthRoutePath = path.join(ROOT, 'app/api/health/route.ts');
assert(fs.existsSync(healthRoutePath), 'app/api/health/route.ts must exist');
const healthSrc = fs.readFileSync(healthRoutePath, 'utf8');

test('2.1 /api/health uses connection() and no-store caching', () => {
  assert(healthSrc.includes('connection()'), '/api/health must await connection() for dynamic checks');
  assert(healthSrc.includes('no-store'), '/api/health must set Cache-Control: no-store');
});

test('2.2 /api/health checks writable storage via ensureDataDir', () => {
  assert(healthSrc.includes('ensureDataDir()'), '/api/health must verify data directory writability');
  assert(healthSrc.includes('storageWritable'), '/api/health must report storageWritable boolean');
});

test('2.3 /api/health never leaks env vars, secret flags, or filesystem paths', () => {
  assert(!healthSrc.includes('process.env.'), '/api/health should not expose process.env details');
  assert(!healthSrc.includes('process.cwd'), '/api/health should not expose process.cwd paths');
  const jsonBodyMatch = healthSrc.match(/NextResponse\.json\(\s*\{([\s\S]*?)\}/);
  assert(jsonBodyMatch, 'NextResponse.json payload not found');
  const payloadBlock = jsonBodyMatch[1];
  assert(
    !/\b(dir|path|dataDir|secret|key|env|token)\b/i.test(payloadBlock),
    '/api/health JSON payload must not expose paths, env, or secret fields'
  );
});

// ─── 3. Admin Health Readiness (/api/admin/health) ───────────────────────────
console.log('\n[3] Admin health hostingReadiness');

const adminHealthSrc = fs.readFileSync(path.join(ROOT, 'app/api/admin/health/route.ts'), 'utf8');

test('3.1 /api/admin/health enforces requireAdmin', () => {
  assert(adminHealthSrc.includes('requireAdmin(req)'), '/api/admin/health must require admin authentication');
});

test('3.2 /api/admin/health checks critical hosting environment readiness booleans', () => {
  const expectedKeys = [
    'AUTH_SECRET',
    'CONFIG_ENCRYPTION_KEY',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'PRONAX_DATA_DIR',
    'NEXT_PUBLIC_APP_URL',
    'CRON_SECRET',
  ];
  for (const key of expectedKeys) {
    assert(adminHealthSrc.includes(key), `/api/admin/health missing readiness check for ${key}`);
  }
});

// ─── 4. Render Environment Template (.env.render.example) ────────────────────
console.log('\n[4] .env.render.example completeness & zero secrets');

const renderEnvSrc = fs.readFileSync(path.join(ROOT, '.env.render.example'), 'utf8');

test('4.1 .env.render.example documents all required Render production variables', () => {
  const requiredDocs = [
    'NEXT_PUBLIC_APP_URL=https://pronax.onrender.com',
    'AUTH_SECRET=',
    'CONFIG_ENCRYPTION_KEY=',
    'CRON_SECRET=',
    'PRONAX_DATA_DIR=',
    'GOOGLE_CLIENT_ID=',
    'GOOGLE_CLIENT_SECRET=',
    'PAYMENT_PROVIDER=',
  ];
  for (const item of requiredDocs) {
    assert(renderEnvSrc.includes(item), `.env.render.example missing ${item}`);
  }
});

test('4.2 .env.render.example contains no real secret values', () => {
  assert(!renderEnvSrc.includes('GOCSPX-'), 'Real Google secret token pattern found in template');
  assert(!/sk-ant-api03-[A-Za-z0-9_-]{20,}/.test(renderEnvSrc), 'Real Anthropic key found in template');
  assert(!renderEnvSrc.includes('PronaxAdmin'), 'Hardcoded admin password found in template');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log('\n===============================================================');
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');
process.exit(failed > 0 ? 1 : 0);

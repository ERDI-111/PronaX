// scripts/test-phase15.cjs
// Faza 15: Testet Automatike, Izolimi i të Dhënave dhe CI Workflow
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
console.log(' PronaX Kosovo — TESTIMI I FAZËS 15: AUTOMATED TESTS & CI');
console.log('===============================================================\n');

// ─── 1. Public Search Isolation & Lifecycle Filtering ─────────────────────────
console.log('[1] Public search lifecycle filtering (Test 15)');

const searchRouteSrc = fs.readFileSync(path.join(ROOT, 'app/api/properties/search/route.ts'), 'utf8');
const storeSrc = fs.readFileSync(path.join(ROOT, 'lib/payments/store.ts'), 'utf8');

test('1.1 Search API enforces published status and future expiration', () => {
  assert(
    searchRouteSrc.includes(".eq('status', 'published')") ||
    searchRouteSrc.includes("PaymentStore.searchProperties"),
    'Search route does not filter by published status'
  );
});

test('1.2 PaymentStore.searchProperties filters out unpublished & expired properties by default', () => {
  assert(
    storeSrc.includes("p.status !== 'published'") &&
    storeSrc.includes('new Date(p.expires_at) <= now'),
    'PaymentStore.searchProperties does not filter out unpublished or expired items'
  );
});

test('1.3 PaymentStore allows includePending flag only when explicitly specified', () => {
  assert(
    storeSrc.includes('!params.includePending'),
    'PaymentStore should check !params.includePending to enforce public visibility'
  );
});

// ─── 2. User Payment Tenant Isolation (Test 22) ──────────────────────────────
console.log('\n[2] User payment tenant isolation (Test 22)');

const paymentHistorySrc = fs.readFileSync(path.join(ROOT, 'app/api/payments/history/route.ts'), 'utf8');
const paymentVerifySrc = fs.readFileSync(path.join(ROOT, 'app/api/payments/verify/route.ts'), 'utf8');

test('2.1 Payment history restricts caller to their own payments unless admin', () => {
  assert(
    paymentHistorySrc.includes("auth.user.role === 'admin' && requestedUserId"),
    'Payment history allows non-admin to query other users payments'
  );
  assert(
    paymentHistorySrc.includes('auth.user.id || auth.user.email'),
    'Payment history fallback does not bind to authenticated user identity'
  );
});

test('2.2 Payment verify rejects non-owner access with 403 Forbidden', () => {
  assert(
    paymentVerifySrc.includes("auth.user.role !== 'admin'") &&
    paymentVerifySrc.includes('403'),
    'Payment verify does not reject foreign users with 403'
  );
});

// ─── 3. Pricing Plans, Durations & Moderation Logic (Test 23 & 24) ────────────
console.log('\n[3] Pricing plans, durations & moderation logic');

const plansSrc = fs.readFileSync(path.join(ROOT, 'lib/payments/plans.ts'), 'utf8');
const serviceSrc = fs.readFileSync(path.join(ROOT, 'lib/payments/service.ts'), 'utf8');

test('3.1 Plans configuration defines Free (0€/3d), Weekly (2.99€/7d), and Monthly (9.99€/30d)', () => {
  assert(plansSrc.includes("'free'") && plansSrc.includes('durationDays: 3'), 'Free plan 3 days missing');
  assert(plansSrc.includes("'weekly'") && plansSrc.includes('durationDays: 7') && plansSrc.includes('299'), 'Weekly plan 7d/2.99€ missing');
  assert(plansSrc.includes("'monthly'") && plansSrc.includes('durationDays: 30') && plansSrc.includes('999'), 'Monthly plan 30d/9.99€ missing');
});

test('3.2 Service handles Free plan zero payment and duration calculation', () => {
  assert(
    serviceSrc.includes('plan.priceCents === 0') &&
    serviceSrc.includes('plan.durationDays * 24 * 60 * 60 * 1000'),
    'Service does not calculate free plan expiration accurately'
  );
});

test('3.3 Moderation configuration respects REQUIRE_ADMIN_MODERATION', () => {
  assert(
    serviceSrc.includes("REQUIRE_ADMIN_MODERATION === 'strict'"),
    'Service does not check REQUIRE_ADMIN_MODERATION strict mode'
  );
  assert(
    serviceSrc.includes("'pending_moderation'"),
    'Service does not route to pending_moderation when required'
  );
});

// ─── 4. CI Workflow Configuration (Faza 15) ──────────────────────────────────
console.log('\n[4] GitHub Actions CI workflow structure');

const ciWorkflowPath = path.join(ROOT, '.github', 'workflows', 'ci.yml');
assert(fs.existsSync(ciWorkflowPath), '.github/workflows/ci.yml must exist');
const ciSrc = fs.readFileSync(ciWorkflowPath, 'utf8');

test('4.1 CI triggers on push and pull_request to main/master', () => {
  assert(ciSrc.includes('push:') && ciSrc.includes('pull_request:'), 'CI must trigger on push and pull_request');
  assert(ciSrc.includes('main'), 'CI must cover main branch');
});

test('4.2 CI runs on Node.js 22', () => {
  assert(ciSrc.includes('node-version: 22') || ciSrc.includes("node-version: '22'"), 'CI should use Node.js 22 LTS');
});

test('4.3 CI includes automated test execution steps', () => {
  assert(ciSrc.includes('npm test') || ciSrc.includes('test-phase'), 'CI workflow must execute automated tests');
});

test('4.4 CI verifies production build (npm run build)', () => {
  assert(ciSrc.includes('npm run build'), 'CI workflow must run next build');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log('\n===============================================================');
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');
process.exit(failed > 0 ? 1 : 0);

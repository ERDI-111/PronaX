// scripts/test-phase17.cjs
// Faza 17: Final Production Audit & Handover Report Verification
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
const REPORT_PATH = path.join(ROOT, 'docs', 'FINAL_AUDIT_REPORT.md');

console.log('===============================================================');
console.log(' PronaX Kosovo — TESTIMI I FAZËS 17: FINAL REPORT VERIFICATION');
console.log('===============================================================\n');

assert(fs.existsSync(REPORT_PATH), 'docs/FINAL_AUDIT_REPORT.md must exist');
const report = fs.readFileSync(REPORT_PATH, 'utf8');

test('1. Report covers all phases 1 through 17 and EACCES fix', () => {
  for (let i = 1; i <= 17; i++) {
    assert(report.includes(`Faza ${i}`), `Missing coverage for Faza ${i}`);
  }
  assert(report.includes('EACCES'), 'Missing coverage for /app/data EACCES fix');
});

test('2. Report includes production configuration checklist without real secrets', () => {
  const requiredEnvNames = [
    'AUTH_SECRET',
    'CONFIG_ENCRYPTION_KEY',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'PRONAX_DATA_DIR',
    'CRON_SECRET',
    'PAYMENT_PROVIDER',
  ];
  for (const name of requiredEnvNames) {
    assert(report.includes(name), `Checklist missing ${name}`);
  }
  assert(!report.includes('GOCSPX-'), 'Real Google client secret pattern leaked in report');
  assert(!/sk-ant-api03-[A-Za-z0-9_-]{20,}/.test(report), 'Real Anthropic API key leaked in report');
  assert(!report.includes('PronaxAdmin'), 'Old hardcoded credential leaked in report');
});

test('3. Report documents remaining operational risks and manual actions', () => {
  assert(report.includes('Persistent Disk'), 'Missing Persistent Disk note');
  assert(report.includes('/api/health'), 'Missing /api/health verification note');
  assert(report.includes('OTP'), 'Missing cross-instance OTP scaling note');
});

test('4. Referenced phase test scripts and production files exist in repo', () => {
  const referencedFiles = [
    'lib/auth/guards.ts',
    'lib/auth/session.ts',
    'lib/email/transporter.ts',
    'lib/payments/store.ts',
    'lib/storage/data-dir.ts',
    'app/api/health/route.ts',
    'app/api/admin/health/route.ts',
    'public/sw.js',
    '.github/workflows/ci.yml',
    'Dockerfile',
  ];
  for (const rel of referencedFiles) {
    assert(fs.existsSync(path.join(ROOT, rel)), `Referenced file missing: ${rel}`);
  }
});

console.log('\n===============================================================');
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');
process.exit(failed > 0 ? 1 : 0);

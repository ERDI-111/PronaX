// test-phase14.cjs  — Faza 14: Service Worker + next.config.ts audit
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

function assert(condition, msg) {
  if (!condition) throw new Error(msg);
}

// ─── Read files ───────────────────────────────────────────────────────────────
const SW_PATH   = path.join(__dirname, '..', 'public', 'sw.js');
const CFG_PATH  = path.join(__dirname, '..', 'next.config.ts');
const MAN_PATH  = path.join(__dirname, '..', 'public', 'manifest.json');

const sw  = fs.readFileSync(SW_PATH, 'utf8');
const cfg = fs.readFileSync(CFG_PATH, 'utf8');
const man = JSON.parse(fs.readFileSync(MAN_PATH, 'utf8'));

// ─── 1. Service Worker — cache version ───────────────────────────────────────
console.log('\n[1] Service Worker — versioning');

test('1.1 CACHE_VERSION constant exists', () => {
  assert(sw.includes('CACHE_VERSION'), 'CACHE_VERSION not defined in sw.js');
});

test('1.2 CACHE_NAME references CACHE_VERSION', () => {
  assert(
    /CACHE_NAME\s*=\s*['"]pronax-cache-v['"]\s*\+\s*CACHE_VERSION/.test(sw) ||
    /CACHE_NAME\s*=\s*`pronax-cache-v\$\{CACHE_VERSION\}`/.test(sw),
    'CACHE_NAME does not use CACHE_VERSION'
  );
});

test('1.3 skipWaiting called in install', () => {
  assert(sw.includes('self.skipWaiting()'), 'skipWaiting() not found in install');
});

test('1.4 clients.claim called in activate', () => {
  assert(sw.includes('self.clients.claim()'), 'clients.claim() not found in activate');
});

// ─── 2. Service Worker — OFFLINE_URLS use PNG not SVG ────────────────────────
console.log('\n[2] Service Worker — OFFLINE_URLS icons');

test('2.1 icon-192.png in OFFLINE_URLS', () => {
  assert(sw.includes('/icon-192.png'), 'OFFLINE_URLS still references svg for icon-192');
});

test('2.2 icon-512.png in OFFLINE_URLS', () => {
  assert(sw.includes('/icon-512.png'), 'OFFLINE_URLS still references svg for icon-512');
});

test('2.3 icon-192.svg NOT in OFFLINE_URLS cache list', () => {
  // Allow it in comments but not as a quoted cache URL
  const lines = sw.split('\n').filter(l => !l.trim().startsWith('//'));
  const hasOldSvg = lines.some(l => l.includes("'/icon-192.svg'") || l.includes('"/icon-192.svg"'));
  assert(!hasOldSvg, 'icon-192.svg still present as a cache URL');
});

// ─── 3. Service Worker — private route bypass ────────────────────────────────
console.log('\n[3] Service Worker — private route bypass');

const PRIVATE_ROUTES = [
  '/api/',
  '/kycu',
  '/regjistrohu',
  '/fjalekalimi-harruar',
  '/admin',
  '/dashboard',
  '/pagesa',
];

for (const route of PRIVATE_ROUTES) {
  test(`3.x SW blocks caching of "${route}"`, () => {
    assert(
      sw.includes(route),
      `Pattern "${route}" not found in sw.js — it may be cached unintentionally`
    );
  });
}

test('3.8 isPrivate helper function exists', () => {
  assert(sw.includes('isPrivate') || sw.includes('PRIVATE_PATTERNS'), 'No private-route guard helper found');
});

// ─── 4. next.config.ts — experimental options ────────────────────────────────
console.log('\n[4] next.config.ts — experimental block');

test('4.1 cacheComponents is a top-level NextConfig key', () => {
  // cacheComponents is a top-level key in Next.js 16, not inside experimental
  assert(cfg.includes('cacheComponents: true'), 'cacheComponents: true not found in next.config.ts');
});

test('4.2 partialPrefetching absent (not a valid Next.js 16 key)', () => {
  // partialPrefetching does not exist in Next.js 16 ExperimentalConfig — must be removed
  assert(!cfg.includes('partialPrefetching'), 'partialPrefetching still present — invalid key causes TS build failure');
});

test('4.3 agentFeedback removed from config (unknown experimental)', () => {
  assert(!cfg.includes('agentFeedback'), 'agentFeedback still present in next.config.ts — unknown experimental flag');
});

test('4.4 poweredByHeader: false present', () => {
  assert(cfg.includes('poweredByHeader: false'), 'poweredByHeader: false missing');
});

test('4.5 X-Frame-Options: SAMEORIGIN header present', () => {
  assert(cfg.includes('SAMEORIGIN'), 'X-Frame-Options SAMEORIGIN header missing');
});

test('4.6 HSTS header present', () => {
  assert(cfg.includes('Strict-Transport-Security'), 'HSTS header missing from next.config.ts headers');
});

test('4.7 X-Robots-Tag noindex for private routes', () => {
  assert(cfg.includes('X-Robots-Tag'), 'X-Robots-Tag noindex not configured for private routes');
});

// ─── 5. manifest.json — icons reference PNG ──────────────────────────────────
console.log('\n[5] manifest.json — icon files');

test('5.1 icon-192.png entry exists in manifest', () => {
  const has = man.icons && man.icons.some(i => i.src === '/icon-192.png');
  assert(has, 'icon-192.png not in manifest.json icons');
});

test('5.2 icon-512.png entry exists in manifest', () => {
  const has = man.icons && man.icons.some(i => i.src === '/icon-512.png');
  assert(has, 'icon-512.png not in manifest.json icons');
});

test('5.3 maskable icon defined', () => {
  const has = man.icons && man.icons.some(i => i.purpose && i.purpose.includes('maskable'));
  assert(has, 'No maskable icon in manifest.json');
});

test('5.4 manifest start_url is "/"', () => {
  assert(man.start_url === '/', `start_url is "${man.start_url}" not "/"`);
});

// ─── 6. SW file exists and registered in layout ──────────────────────────────
console.log('\n[6] SW registration');

test('6.1 public/sw.js file exists', () => {
  assert(fs.existsSync(SW_PATH), 'public/sw.js not found');
});

test('6.2 SW registration code exists somewhere in the project', () => {
  // Search in app directory for serviceWorker.register
  const layoutPath = path.join(__dirname, '..', 'app', 'layout.tsx');
  const swCompPath = path.join(__dirname, '..', 'components', 'ServiceWorkerRegistrar.tsx');
  const swComp2Path = path.join(__dirname, '..', 'components', 'sw-registrar.tsx');
  const hasInLayout = fs.existsSync(layoutPath) && fs.readFileSync(layoutPath, 'utf8').includes('serviceWorker');
  const hasInComp = (fs.existsSync(swCompPath) && fs.readFileSync(swCompPath, 'utf8').includes('serviceWorker')) ||
                    (fs.existsSync(swComp2Path) && fs.readFileSync(swComp2Path, 'utf8').includes('serviceWorker'));
  // Also check any file in components for sw registration
  let found = hasInLayout || hasInComp;
  if (!found) {
    const compDir = path.join(__dirname, '..', 'components');
    if (fs.existsSync(compDir)) {
      const files = fs.readdirSync(compDir).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));
      for (const f of files) {
        const content = fs.readFileSync(path.join(compDir, f), 'utf8');
        if (content.includes('serviceWorker')) { found = true; break; }
      }
    }
  }
  assert(found, 'serviceWorker.register() call not found in layout or components');
});

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log('\n===============================================================');
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('===============================================================');
process.exit(failed > 0 ? 1 : 0);

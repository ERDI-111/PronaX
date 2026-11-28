/**
 * PronaX Phase 6 — Security & Persistence Regression Suite (CI-Runnable)
 *
 * Runs without a live HTTP server by transpiling core TypeScript modules in-memory
 * and verifying Phase 1–5 security invariants:
 *   1. HMAC session signing, tampering rejection, and provider support
 *   2. Fail-closed requireUser / requireAdmin guards (ignoring plain-text cookies)
 *   3. OTP purpose isolation (login vs password_reset vs registration)
 *   4. PaymentStore disk persistence round-trip (createPayment + recordEvent)
 *   5. Static security invariants across all admin, auth, and payment routes
 *
 * Usage:
 *   node scripts/test-phase6-security.cjs
 */

'use strict';

const fs     = require('fs');
const path   = require('path');
const Module = require('module');
const ts     = require('typescript');

const ROOT     = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

let passed = 0;
let failed = 0;

function assert(condition, name, details = '') {
  if (condition) {
    passed++;
    console.log(`  ✓ PASS: ${name}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${name}${details ? ` (${details})` : ''}`);
  }
}

// ---------------------------------------------------------------------------
// Module loader: register '@/' alias and TypeScript transpilation
// ---------------------------------------------------------------------------
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    const resolved = path.join(ROOT, request.slice(2));
    return originalResolve.call(this, resolved, parent, isMain, options);
  }
  return originalResolve.call(this, request, parent, isMain, options);
};

require.extensions['.ts'] = function (mod, filename) {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module:            ts.ModuleKind.CommonJS,
      target:            ts.ScriptTarget.ES2022,
      esModuleInterop:   true,
      resolveJsonModule: true,
    },
  });
  return mod._compile(outputText, filename);
};

// ---------------------------------------------------------------------------
// Minimal NextRequest mock (no actual HTTP needed)
// ---------------------------------------------------------------------------
function makeMockRequest(cookiesMap = {}) {
  return {
    cookies: {
      get(name) {
        return name in cookiesMap ? { name, value: cookiesMap[name] } : undefined;
      },
    },
    headers: new Headers(),
  };
}

// ---------------------------------------------------------------------------
// File-tree walker
// ---------------------------------------------------------------------------
function walkFiles(dir, predicate) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full, predicate));
    else if (!predicate || predicate(full)) results.push(full);
  }
  return results;
}

// ---------------------------------------------------------------------------
// Main test runner
// ---------------------------------------------------------------------------
async function runTests() {
  console.log('===============================================================');
  console.log('   PRONAX PHASE 6 — SECURITY & PERSISTENCE REGRESSION SUITE');
  console.log('===============================================================\n');

  const prevAuthSecret = process.env.AUTH_SECRET;
  process.env.AUTH_SECRET = 'phase6_test_hmac_secret_32_bytes_minimum_length';

  try {

    // -----------------------------------------------------------------------
    // 1. Session Token Integrity
    // -----------------------------------------------------------------------
    console.log('[1] Session token signing & tampering resistance');
    const sessionMod = require(path.join(ROOT, 'lib/auth/session.ts'));

    for (const provider of ['google', 'password', 'supabase']) {
      const token = await sessionMod.createSessionToken({
        email: `test.${provider}@pronax.test`,
        role: 'user',
        name: 'Test User',
        provider,
      });
      const verified = await sessionMod.verifySessionToken(token);
      assert(
        verified && verified.email === `test.${provider}@pronax.test` && verified.provider === provider,
        `1.${provider} Valid ${provider} session token signs and verifies`
      );
    }

    const adminToken = await sessionMod.createSessionToken({
      email: 'admin@pronax.test', role: 'admin', name: 'Admin', provider: 'password',
    });

    // Tamper payload, keep original signature → must be rejected
    const [payloadB64, sigB64] = adminToken.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({
        ...JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')),
        email: 'attacker@pronax.test',
      })
    ).toString('base64url');
    const tampered = await sessionMod.verifySessionToken(`${tamperedPayload}.${sigB64}`);
    assert(tampered === null, '1.4 Tampered session payload is rejected');

    // -----------------------------------------------------------------------
    // 2. Auth Guards (requireUser & requireAdmin) — fail-closed
    // -----------------------------------------------------------------------
    console.log('\n[2] Auth guards fail-closed behavior');
    const guardsMod = require(path.join(ROOT, 'lib/auth/guards.ts'));

    const anonRes = await guardsMod.requireUser(makeMockRequest({}));
    assert(
      anonRes.user == null && anonRes.response != null && anonRes.response.status === 401,
      '2.1 Unauthenticated request returns 401',
      `user=${JSON.stringify(anonRes.user)} status=${anonRes.response?.status}`
    );

    const plainRes = await guardsMod.requireUser(
      makeMockRequest({ pronax_verified_login: 'pronaxestate@outlook.com' })
    );
    assert(
      plainRes.user == null && plainRes.response != null && plainRes.response.status === 401,
      '2.2 Plain-text pronax_verified_login cookie is ignored (401)',
      `user=${JSON.stringify(plainRes.user)} status=${plainRes.response?.status}`
    );

    const userToken = await sessionMod.createSessionToken({
      email: 'regular@pronax.test', role: 'user', name: 'Regular', provider: 'password',
    });
    const validUserRes = await guardsMod.requireUser(makeMockRequest({ pronax_session: userToken }));
    assert(
      validUserRes.user?.email === 'regular@pronax.test' && validUserRes.user?.role === 'user',
      '2.3 Valid signed session passes requireUser',
      JSON.stringify(validUserRes.user)
    );

    const nonAdminRes = await guardsMod.requireAdmin(makeMockRequest({ pronax_session: userToken }));
    assert(
      nonAdminRes.user == null && nonAdminRes.response != null && nonAdminRes.response.status === 403,
      '2.4 Non-admin user receives 403 on requireAdmin',
      `status=${nonAdminRes.response?.status}`
    );

    const validAdminRes = await guardsMod.requireAdmin(makeMockRequest({ pronax_session: adminToken }));
    assert(
      validAdminRes.user?.role === 'admin' && validAdminRes.response == null,
      '2.5 Admin user passes requireAdmin',
      JSON.stringify(validAdminRes.user)
    );

    // -----------------------------------------------------------------------
    // 3. OTP Purpose Isolation
    // -----------------------------------------------------------------------
    console.log('\n[3] OTP purpose isolation');
    const { VerificationService } = require(path.join(ROOT, 'lib/auth/verification.ts'));

    const otpEmail = `otp.test.${Date.now()}@pronax.test`;

    const created = await VerificationService.createCode(otpEmail, 'login');
    assert(
      /^\d{6}$/.test(created.code) && Boolean(created.challengeId),
      '3.1 createCode returns 6-digit code and challengeId'
    );

    // Cross-purpose: 'login' OTP must not verify for 'password_reset'
    const crossPurpose = await VerificationService.verifyCode(otpEmail, created.code, 'password_reset');
    assert(crossPurpose.success === false, '3.2 Login OTP is rejected for password_reset purpose');

    // Wrong code is rejected for the correct purpose
    const wrongCode = await VerificationService.verifyCode(otpEmail, '000000', 'login');
    assert(wrongCode.success === false, '3.3 Incorrect OTP is rejected');

    // Correct code + correct purpose succeeds
    const validOtp = await VerificationService.verifyCode(otpEmail, created.code, 'login');
    assert(validOtp.success === true, '3.4 Correct OTP verifies for matching purpose');

    // Replay of a used code is rejected
    const replayOtp = await VerificationService.verifyCode(otpEmail, created.code, 'login');
    assert(replayOtp.success === false, '3.5 Reused OTP is rejected (single-use enforcement)');

    // -----------------------------------------------------------------------
    // 4. PaymentStore Disk Persistence Round-Trip
    // -----------------------------------------------------------------------
    console.log('\n[4] PaymentStore disk persistence');

    const paymentsFile = path.join(DATA_DIR, 'payments.json');
    const eventsFile   = path.join(DATA_DIR, 'payment-events.json');
    const backupPay    = fs.existsSync(paymentsFile) ? fs.readFileSync(paymentsFile) : null;
    const backupEvt    = fs.existsSync(eventsFile)   ? fs.readFileSync(eventsFile)   : null;

    try {
      const { PaymentStore } = require(path.join(ROOT, 'lib/payments/store.ts'));

      const testId = `pay_phase6_${Date.now()}`;

      // PaymentRecord uses snake_case field names (matches the TypeScript type)
      const record = {
        id:              testId,
        property_id:     'prop_phase6_test',
        user_id:         'usr_phase6_test',
        amount_cents:    299,
        currency:        'EUR',
        purpose:         'listing',
        provider:        'sandbox',
        plan_id:         'weekly',
        status:          'pending',
        payment_method:  'sandbox',
        idempotency_key: `idem_${testId}`,
        created_at:      new Date().toISOString(),
        updated_at:      new Date().toISOString(),
      };
      await PaymentStore.createPayment(record);

      // recordEvent uses: { payment_id, event_type, provider, raw_payload }
      await PaymentStore.recordEvent({
        payment_id:  testId,
        event_type:  'checkout_initiated',
        provider:    'sandbox',
        raw_payload: { test: true },
      });

      // payments.json is a Record<string, PaymentRecord> (map), not an array
      const diskPaymentsRaw = fs.existsSync(paymentsFile)
        ? JSON.parse(fs.readFileSync(paymentsFile, 'utf8'))
        : {};
      const diskPaymentsHasRecord =
        typeof diskPaymentsRaw === 'object' &&
        !Array.isArray(diskPaymentsRaw) &&
        diskPaymentsRaw[testId] != null;
      assert(diskPaymentsHasRecord, '4.1 Payment record is persisted to data/payments.json');

      // payment-events.json is an array
      const diskEvents = fs.existsSync(eventsFile)
        ? JSON.parse(fs.readFileSync(eventsFile, 'utf8'))
        : [];
      assert(
        Array.isArray(diskEvents) && diskEvents.some(e => e.payment_id === testId),
        '4.2 Payment event is persisted to data/payment-events.json'
      );

      // Read-back via store to confirm round-trip
      const fetched = await PaymentStore.getPayment(testId);
      assert(
        fetched?.id === testId && fetched?.amount_cents === 299,
        '4.3 Payment record round-trips correctly through store API'
      );

      const events = await PaymentStore.listEventsForPayment(testId);
      assert(
        Array.isArray(events) && events.some(e => e.event_type === 'checkout_initiated'),
        '4.4 Payment events round-trip correctly through store API'
      );

    } finally {
      if (backupPay) fs.writeFileSync(paymentsFile, backupPay);
      else fs.rmSync(paymentsFile, { force: true });
      if (backupEvt) fs.writeFileSync(eventsFile, backupEvt);
      else fs.rmSync(eventsFile, { force: true });
    }

    // -----------------------------------------------------------------------
    // 5. Static Security Invariants
    // -----------------------------------------------------------------------
    console.log('\n[5] Static security invariants');

    const sourceFiles = [
      ...walkFiles(path.join(ROOT, 'lib'), f => /\.(ts|tsx)$/.test(f)),
      ...walkFiles(path.join(ROOT, 'app'), f => /\.(ts|tsx)$/.test(f)),
    ];

    const hasDefaultAdminPass = sourceFiles.some(f =>
      fs.readFileSync(f, 'utf8').includes('PronaxAdmin2026!')
    );
    assert(!hasDefaultAdminPass, '5.1 No hardcoded PronaxAdmin2026! credential in app/ or lib/');

    const sendVerifSrc = fs.readFileSync(path.join(ROOT, 'app/api/auth/send-verification/route.ts'), 'utf8');
    assert(!sendVerifSrc.includes('simulatedCode'), '5.2 send-verification never leaks simulatedCode');

    const transporterSrc = fs.readFileSync(path.join(ROOT, 'lib/email/transporter.ts'), 'utf8');
    assert(
      !transporterSrc.includes('rejectUnauthorized: false'),
      '5.3 SMTP transporter does not hardcode rejectUnauthorized: false'
    );

    const adminRoutes = [
      ...walkFiles(path.join(ROOT, 'app/api/admin'),    f => f.endsWith('route.ts')),
      ...walkFiles(path.join(ROOT, 'app/api/ai/admin'), f => f.endsWith('route.ts')),
    ];
    const allAdminGuarded = adminRoutes.every(f =>
      fs.readFileSync(f, 'utf8').includes('requireAdmin')
    );
    assert(
      allAdminGuarded && adminRoutes.length >= 10,
      `5.4 All ${adminRoutes.length} admin API routes enforce requireAdmin`
    );

    const userRoutes = [
      'app/api/payments/checkout/route.ts',
      'app/api/payments/verify/route.ts',
      'app/api/payments/history/route.ts',
      'app/api/properties/my-properties/route.ts',
      'app/api/properties/route.ts',
    ];
    const allUserGuarded = userRoutes.every(rel =>
      fs.readFileSync(path.join(ROOT, rel), 'utf8').includes('requireUser')
    );
    assert(allUserGuarded, '5.5 Payment and property mutation/private routes enforce requireUser');

    // verify-code route uses SESSION_COOKIE constant (from session.ts = 'pronax_session')
    // and sets httpOnly. It must NOT reference the old plain-text cookie.
    const verifyCodeSrc = fs.readFileSync(path.join(ROOT, 'app/api/auth/verify-code/route.ts'), 'utf8');
    const sessionTs     = fs.readFileSync(path.join(ROOT, 'lib/auth/session.ts'), 'utf8');
    assert(
      (verifyCodeSrc.includes('SESSION_COOKIE') || verifyCodeSrc.includes('pronax_session')) &&
      verifyCodeSrc.includes('httpOnly') &&
      sessionTs.includes("SESSION_COOKIE = 'pronax_session'") &&
      !verifyCodeSrc.includes('pronax_verified_login'),
      '5.6 verify-code sets HttpOnly pronax_session and no longer issues plain-text cookie'
    );

    const verificationSrc = fs.readFileSync(path.join(ROOT, 'lib/auth/verification.ts'), 'utf8');
    assert(
      verificationSrc.includes('VerificationPurpose') && verificationSrc.includes('purpose'),
      '5.7 Verification service enforces OTP purpose scoping'
    );

    // -----------------------------------------------------------------------
    // 6. Phase 10 Email Security, Encrypted Config & Log Redaction
    // -----------------------------------------------------------------------
    console.log('\n[6] Email security, secret encryption & log redaction');
    const emailConfigFile = path.join(DATA_DIR, 'email-config.json');
    const emailLogsFile   = path.join(DATA_DIR, 'email-logs.json');
    const backupEmailCfg  = fs.existsSync(emailConfigFile) ? fs.readFileSync(emailConfigFile) : null;
    const backupEmailLogs = fs.existsSync(emailLogsFile)   ? fs.readFileSync(emailLogsFile)   : null;

    try {
      const { EmailTransporter, sanitizeErrorMessage } = require(path.join(ROOT, 'lib/email/transporter.ts'));

      const secretPass = 'SuperSecretSmtpPass_Phase10!';
      EmailTransporter.saveConfig({ provider: 'simulated', smtpPass: secretPass, resendApiKey: 're_phase10_secret_key' });
      const rawCfgOnDisk = fs.readFileSync(emailConfigFile, 'utf8');
      assert(
        !rawCfgOnDisk.includes(secretPass) &&
        !rawCfgOnDisk.includes('re_phase10_secret_key') &&
        rawCfgOnDisk.includes('enc:v1:'),
        '6.1 Email secrets are encrypted (enc:v1:) on disk, never plain-text'
      );

      const loadedCfg = EmailTransporter.getConfig();
      assert(
        loadedCfg.smtpPass === secretPass || Boolean(process.env.SMTP_PASS || process.env.OUTLOOK_PASSWORD),
        '6.2 Encrypted email config decrypts transparently in memory'
      );

      const testOtp = '849201';
      await EmailTransporter.send({
        to: 'otp.user@pronax.test',
        subject: 'Kodi juaj i kyçjes',
        html: `<p>Kodi juaj është <b>${testOtp}</b></p>`,
        templateType: 'login_otp',
      });

      const logs = EmailTransporter.getLogs();
      const otpLog = logs.find((l) => l.to === 'otp.user@pronax.test' && l.templateType === 'login_otp');
      const rawLogsOnDisk = fs.existsSync(emailLogsFile) ? fs.readFileSync(emailLogsFile, 'utf8') : '';
      assert(
        Boolean(otpLog) && otpLog.redacted === true && !otpLog.html?.includes(testOtp) && !rawLogsOnDisk.includes(testOtp),
        '6.3 OTP email HTML is redacted in memory and on disk (data/email-logs.json)'
      );

      const sanitizedErr = sanitizeErrorMessage('Auth failed Bearer eyJhbGciOi.secretToken smtpPass=MyPass123 code 482910');
      assert(
        sanitizedErr &&
        !sanitizedErr.includes('secretToken') &&
        !sanitizedErr.includes('MyPass123') &&
        !sanitizedErr.includes('482910'),
        '6.4 sanitizeErrorMessage strips Bearer tokens, passwords, and 6-digit codes'
      );

      const transporterSrcLatest = fs.readFileSync(path.join(ROOT, 'lib/email/transporter.ts'), 'utf8');
      assert(
        transporterSrcLatest.includes("provider === 'microsoft_graph'") &&
        transporterSrcLatest.includes("'accepted'"),
        '6.5 Microsoft Graph testConnection and honest accepted status are implemented'
      );
    } finally {
      if (backupEmailCfg) fs.writeFileSync(emailConfigFile, backupEmailCfg);
      else fs.rmSync(emailConfigFile, { force: true });
      if (backupEmailLogs) fs.writeFileSync(emailLogsFile, backupEmailLogs);
      else fs.rmSync(emailLogsFile, { force: true });
    }

    // -----------------------------------------------------------------------
    // 7. Phase 11 Login Accessibility & Internal Config Sanitization
    // -----------------------------------------------------------------------
    console.log('\n[7] Login form accessibility & internal config sanitization');
    const kycuSrc = fs.readFileSync(path.join(ROOT, 'app/kycu/page.tsx'), 'utf8');
    assert(
      kycuSrc.includes('htmlFor="login-email"') &&
      kycuSrc.includes('id="login-email"') &&
      kycuSrc.includes('htmlFor="login-password"') &&
      kycuSrc.includes('id="login-password"') &&
      kycuSrc.includes('autoComplete="email"') &&
      kycuSrc.includes('autoComplete="current-password"') &&
      kycuSrc.includes('one-time-code') &&
      kycuSrc.includes('aria-pressed={showPassword}') &&
      kycuSrc.includes('role="alert"'),
      '7.1 Login form has accessible labels, autocomplete, aria-pressed, and role="alert"'
    );

    assert(
      kycuSrc.includes('sanitizeRedirectTo') &&
      kycuSrc.includes('verifyingRef.current'),
      '7.2 Login form sanitizes redirectTo and prevents double-submit on OTP verification'
    );

    const googleErrorsSrc = fs.readFileSync(path.join(ROOT, 'lib/auth/google-errors.ts'), 'utf8');
    assert(
      !googleErrorsSrc.includes('GOOGLE_CLIENT_ID') &&
      !googleErrorsSrc.includes('GOOGLE_CLIENT_SECRET') &&
      !googleErrorsSrc.includes('.apps.googleusercontent.com'),
      '7.3 Google auth error messages do not expose internal env vars or config details'
    );

    // -----------------------------------------------------------------------
    // 8. Phase 13 Private Page Noindex, Canonicals, Raster OG/PWA Assets
    // -----------------------------------------------------------------------
    console.log('\n[8] Private page indexing protection, canonicals & raster OG/PWA assets');
    const rootLayoutSrc = fs.readFileSync(path.join(ROOT, 'app/layout.tsx'), 'utf8');
    const homePageSrc   = fs.readFileSync(path.join(ROOT, 'app/page.tsx'), 'utf8');
    assert(
      !rootLayoutSrc.includes('alternates: { canonical: "/" }') &&
      homePageSrc.includes("canonical: '/'") &&
      rootLayoutSrc.includes('/og-image.png'),
      '8.1 Root layout does not cascade canonical:"/", homepage keeps canonical:"/", and uses PNG OG image'
    );

    const privateLayouts = [
      'app/admin/layout.tsx',
      'app/dashboard/layout.tsx',
      'app/pagesa/layout.tsx',
      'app/kycu/layout.tsx',
      'app/regjistrohu/layout.tsx',
      'app/fjalekalimi-harruar/layout.tsx',
      'app/publiko/layout.tsx',
    ];
    const nextCfgSrc = fs.readFileSync(path.join(ROOT, 'next.config.ts'), 'utf8');
    assert(
      privateLayouts.every((rel) => {
        const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
        return src.includes('index: false') && src.includes('follow: false');
      }) && nextCfgSrc.includes('X-Robots-Tag'),
      '8.2 All private route segments set noindex,nofollow and next.config.ts sets X-Robots-Tag'
    );

    const propLayoutSrc = fs.readFileSync(path.join(ROOT, 'app/prona/[id]/layout.tsx'), 'utf8');
    assert(
      propLayoutSrc.includes('isPublicActiveProperty') &&
      propLayoutSrc.includes("status !== 'published'") &&
      propLayoutSrc.includes('index: false'),
      '8.3 Property detail layout blocks indexing and JSON-LD for unpublished/expired listings'
    );

    const manifestSrc = fs.readFileSync(path.join(ROOT, 'public/manifest.json'), 'utf8');
    const hasPngAssets = [
      'public/og-image.png',
      'public/icon-192.png',
      'public/icon-512.png',
      'public/apple-touch-icon.png',
    ].every((rel) => fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).size > 100);
    assert(
      hasPngAssets &&
      !manifestSrc.includes('7.00') &&
      manifestSrc.includes('/icon-192.png') &&
      manifestSrc.includes('/icon-512.png'),
      '8.4 Raster PNG OG/PWA icons exist and manifest.json reflects current plans'
    );

    // -----------------------------------------------------------------------
    // 9. Resend Sender Resolution, Contact Message Store & Admin Bootstrap
    // -----------------------------------------------------------------------
    console.log('\n[9] Resend sender fallback, contact store & controlled admin bootstrap');
    const { EmailTransporter } = require(path.join(ROOT, 'lib/email/transporter.ts'));
    assert(
      EmailTransporter.resolveResendSender('pronaxestate@outlook.com').includes('onboarding@resend.dev') &&
      EmailTransporter.resolveResendSender('user@gmail.com').includes('onboarding@resend.dev') &&
      EmailTransporter.resolveResendSender('info@pronax-ks.com') === 'PronaX Kosovë <info@pronax-ks.com>',
      '9.1 Resend sender safely falls back from unverified webmail to onboarding@resend.dev while keeping verified domains'
    );

    const messagesApiSrc = fs.readFileSync(path.join(ROOT, 'app/api/messages/route.ts'), 'utf8');
    const adminMessagesApiSrc = fs.readFileSync(path.join(ROOT, 'app/api/admin/messages/route.ts'), 'utf8');
    assert(
      messagesApiSrc.includes('requireUser(req)') && adminMessagesApiSrc.includes('requireAdmin(req)'),
      '9.2 /api/messages enforces requireUser and /api/admin/messages enforces requireAdmin'
    );

    const messagesFile = path.join(DATA_DIR, 'messages.json');
    const usersFile = path.join(DATA_DIR, 'users.json');
    const backupMsgs = fs.existsSync(messagesFile) ? fs.readFileSync(messagesFile) : null;
    const backupUsers = fs.existsSync(usersFile) ? fs.readFileSync(usersFile) : null;
    const prevAllowBoot = process.env.ALLOW_ADMIN_BOOTSTRAP;
    const prevBootEmail = process.env.BOOTSTRAP_ADMIN_EMAIL;

    try {
      const { MessageStore } = require(path.join(ROOT, 'lib/messages/store.ts'));
      const savedMsg = await MessageStore.addMessage({
        name: 'Test Vizitor',
        email: 'vizitor@pronax.test',
        subject: 'Pyetje testuese',
        message: 'Mesazh testi për persistencën.',
      });
      await MessageStore.updateDeliveryStatus(savedMsg.id, 'accepted');
      await MessageStore.markAsRead(savedMsg.id);
      const allMsgs = await MessageStore.getMessages();
      const loadedMsg = allMsgs.find((m) => m.id === savedMsg.id);
      assert(
        Boolean(loadedMsg) && loadedMsg.email_delivery_status === 'accepted' && loadedMsg.is_read === true,
        '9.3 Contact messages persist to disk with delivery status and read state'
      );

      const { UserStore } = require(path.join(ROOT, 'lib/auth/user-store.ts'));
      delete process.env.ALLOW_ADMIN_BOOTSTRAP;
      delete process.env.BOOTSTRAP_ADMIN_EMAIL;
      const regularOAuth = UserStore.upsertOAuthUser({
        email: `regular.oauth.${Date.now()}@pronax.test`,
        fullName: 'Regular OAuth',
        provider: 'google',
      });
      assert(regularOAuth.role === 'user', '9.4 OAuth user stays regular user when ALLOW_ADMIN_BOOTSTRAP is off');

      process.env.ALLOW_ADMIN_BOOTSTRAP = 'true';
      const bootTestEmail = `admin.oauth.${Date.now()}@pronax.test`;
      process.env.BOOTSTRAP_ADMIN_EMAIL = `other@pronax.test, ${bootTestEmail}`;
      const promotedOAuth = UserStore.upsertOAuthUser({
        email: bootTestEmail,
        fullName: 'Boot Admin OAuth',
        provider: 'google',
      });
      assert(
        promotedOAuth.role === 'admin',
        '9.5 Comma-separated BOOTSTRAP_ADMIN_EMAIL promotes matching OAuth user when ALLOW_ADMIN_BOOTSTRAP=true'
      );

      const msFromCustom = EmailTransporter.resolveMailerSendSender('PronaX <noreply@pronax.online>');
      const msFromWebmail = EmailTransporter.resolveMailerSendSender('pronaxestate@outlook.com');
      assert(
        msFromCustom.email === 'noreply@pronax.online' &&
        msFromCustom.name === 'PronaX' &&
        msFromWebmail.email.includes('mlsender.net'),
        '9.6 MailerSend sender strips display-name wrapper and falls back to test domain for webmail'
      );
    } finally {
      if (prevAllowBoot !== undefined) process.env.ALLOW_ADMIN_BOOTSTRAP = prevAllowBoot;
      else delete process.env.ALLOW_ADMIN_BOOTSTRAP;
      if (prevBootEmail !== undefined) process.env.BOOTSTRAP_ADMIN_EMAIL = prevBootEmail;
      else delete process.env.BOOTSTRAP_ADMIN_EMAIL;
      if (backupMsgs) fs.writeFileSync(messagesFile, backupMsgs);
      else fs.rmSync(messagesFile, { force: true });
      if (backupUsers) fs.writeFileSync(usersFile, backupUsers);
      else fs.rmSync(usersFile, { force: true });
    }

    // -----------------------------------------------------------------------
    // 10. Serverless Cross-Lambda Sealed OTP Challenge Verification
    // -----------------------------------------------------------------------
    console.log('\n[10] Serverless sealed OTP challenge security & replay protection');
    const nodeCrypto = require('crypto');

    const createdOtp = await VerificationService.createCode(`sealed.${Date.now()}@pronax.test`, 'login');
    assert(
      createdOtp.success === true &&
      typeof createdOtp.sealedChallenge === 'string' &&
      createdOtp.sealedChallenge.startsWith('otp:v1:'),
      '10.1 createCode produces AES-256-GCM sealedChallenge token'
    );

    const lambdaEmail = `lambda.${Date.now()}@pronax.test`;
    const sealedToken = VerificationService.sealChallenge({
      challengeId: `chg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      email: lambdaEmail,
      purpose: 'login',
      codeHash: nodeCrypto.createHash('sha256').update('739182').digest('hex'),
      attempts: 0,
      maxAttempts: 5,
      createdAt: Date.now(),
      expiresAt: Date.now() + 300000,
      lastSentAt: Date.now(),
      verified: false,
    });

    const wrongPurposeRes = await VerificationService.verifyCode(lambdaEmail, '739182', 'password_reset', sealedToken);
    const wrongEmailRes = await VerificationService.verifyCode('other@pronax.test', '739182', 'login', sealedToken);
    const tamperedToken = sealedToken ? sealedToken.slice(0, -4) + 'AAAA' : '';
    const tamperedRes = await VerificationService.verifyCode(lambdaEmail, '739182', 'login', tamperedToken);
    assert(
      !wrongPurposeRes.success && !wrongEmailRes.success && !tamperedRes.success,
      '10.2 Sealed OTP rejects wrong purpose, wrong email, and tampered ciphertexts'
    );

    const wrongDigitRes = await VerificationService.verifyCode(lambdaEmail, '000000', 'login', sealedToken);
    const updatedToken = wrongDigitRes.updatedChallengeToken;
    const validAfterRetryRes = await VerificationService.verifyCode(lambdaEmail, '739182', 'login', updatedToken);
    const replayAfterConsumeRes = await VerificationService.verifyCode(lambdaEmail, '739182', 'login', updatedToken);
    assert(
      !wrongDigitRes.success &&
      wrongDigitRes.remainingAttempts === 4 &&
      Boolean(updatedToken) &&
      validAfterRetryRes.success === true &&
      replayAfterConsumeRes.success === false,
      '10.3 Sealed OTP decrements attempts, verifies across isolated state, and blocks reuse after consumption'
    );

    // Password reset APIs & UI integration checks
    const forgotRouteSrc = fs.readFileSync(path.join(ROOT, 'app/api/auth/forgot-password/route.ts'), 'utf8');
    const resetRouteSrc = fs.readFileSync(path.join(ROOT, 'app/api/auth/reset-password/route.ts'), 'utf8');
    const forgotPageSrc = fs.readFileSync(path.join(ROOT, 'app/fjalekalimi-harruar/page.tsx'), 'utf8');
    const verifyRouteSrc = fs.readFileSync(path.join(ROOT, 'app/api/auth/verify-code/route.ts'), 'utf8');

    assert(
      forgotRouteSrc.includes("'password_reset'") &&
      resetRouteSrc.includes("'password_reset'") &&
      verifyRouteSrc.includes("purpose !== 'login'") &&
      forgotPageSrc.includes('/api/auth/forgot-password') &&
      forgotPageSrc.includes('/api/auth/reset-password') &&
      !forgotPageSrc.includes('setTimeout(() => { setLoading(false); setSent(true); }'),
      '10.4 Real forgot/reset password APIs enforce password_reset OTP scope and login verify-code enforces login scope'
    );

    const backupUsersForReset = fs.existsSync(usersFile) ? fs.readFileSync(usersFile) : null;
    try {
      const { UserStore: ResetUserStore } = require(path.join(ROOT, 'lib/auth/user-store.ts'));
      const resetEmail = `reset.${Date.now()}@pronax.test`;
      ResetUserStore.createUser({
        email: resetEmail,
        password: 'OldPassword123!',
        fullName: 'Reset Tester',
        phone: '+38344111222',
      });
      const shortReject = ResetUserStore.updatePassword(resetEmail, 'short');
      const updated = ResetUserStore.updatePassword(resetEmail, 'NewSecurePass456!');
      assert(
        !shortReject.success &&
        updated.success &&
        !ResetUserStore.verifyPassword(resetEmail, 'OldPassword123!') &&
        ResetUserStore.verifyPassword(resetEmail, 'NewSecurePass456!'),
        '10.5 UserStore.updatePassword enforces >= 8 chars, rotates salt/hash, and invalidates previous password'
      );
    } finally {
      if (backupUsersForReset) fs.writeFileSync(usersFile, backupUsersForReset);
      else fs.rmSync(usersFile, { force: true });
    }

  } finally {
    if (prevAuthSecret !== undefined) process.env.AUTH_SECRET = prevAuthSecret;
    else delete process.env.AUTH_SECRET;
  }

  console.log('\n===============================================================');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('===============================================================');
  process.exit(failed === 0 ? 0 : 1);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

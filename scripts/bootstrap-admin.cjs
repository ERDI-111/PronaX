/**
 * Controlled one-time CLI bootstrap script for creating/promoting an administrator.
 *
 * Security rules:
 * - Never runs automatically on server startup.
 * - Requires ALLOW_ADMIN_BOOTSTRAP=true explicitly.
 * - Reads BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD from environment.
 * - Never logs passwords, salts, or hashes.
 *
 * Usage:
 *   ALLOW_ADMIN_BOOTSTRAP=true BOOTSTRAP_ADMIN_EMAIL="..." BOOTSTRAP_ADMIN_PASSWORD="..." node scripts/bootstrap-admin.cjs
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function main() {
  if (process.env.ALLOW_ADMIN_BOOTSTRAP !== 'true') {
    console.error('Blocked: Set ALLOW_ADMIN_BOOTSTRAP=true to run the one-time admin bootstrap.');
    process.exit(1);
  }

  const email = (process.env.BOOTSTRAP_ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
  const fullName = (process.env.BOOTSTRAP_ADMIN_NAME || 'Administrator PronaX').trim();

  if (!email || !email.includes('@')) {
    console.error('Error: BOOTSTRAP_ADMIN_EMAIL is missing or invalid.');
    process.exit(1);
  }

  if (!password || password.length < 12) {
    console.error('Error: BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters long.');
    process.exit(1);
  }

  const dataDir = process.env.PRONAX_DATA_DIR?.trim() || path.join(process.cwd(), 'data');
  const usersFile = path.join(dataDir, 'users.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  let users = [];
  if (fs.existsSync(usersFile)) {
    try {
      const raw = fs.readFileSync(usersFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) users = parsed;
    } catch (err) {
      console.error('Error reading existing users file:', err.message);
      process.exit(1);
    }
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');

  const existingIndex = users.findIndex((u) => u.email && u.email.toLowerCase().trim() === email);
  if (existingIndex >= 0) {
    users[existingIndex] = {
      ...users[existingIndex],
      role: 'admin',
      passwordHash,
      salt,
      isVerified: true,
    };
    console.log(`Admin privileges and rotated credentials updated for ${email}.`);
  } else {
    users.push({
      id: `admin_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      email,
      fullName,
      phone: '',
      role: 'admin',
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
      isVerified: true,
    });
    console.log(`Admin account bootstrapped for ${email}.`);
  }

  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf8');
  console.log('Bootstrap complete. Unset ALLOW_ADMIN_BOOTSTRAP and BOOTSTRAP_ADMIN_PASSWORD immediately.');
}

main();

import fs from 'fs';
import os from 'os';
import path from 'path';

let resolvedDir: string | null = null;
let warnedFallback = false;

function isWritableDir(dirPath: string): boolean {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    fs.accessSync(dirPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves and ensures a writable data directory.
 * Uses `PRONAX_DATA_DIR` if provided, otherwise `<cwd>/data`, and falls back
 * to `<tmpdir>/pronax-data` if the primary path is not writable (e.g. read-only container).
 */
export function ensureDataDir(): string {
  if (resolvedDir && fs.existsSync(/*turbopackIgnore: true*/ resolvedDir)) {
    return resolvedDir;
  }

  const configured = process.env.PRONAX_DATA_DIR?.trim();
  const primaryDir = configured || path.join(process.cwd(), 'data');

  if (isWritableDir(primaryDir)) {
    resolvedDir = primaryDir;
    return resolvedDir;
  }

  const fallbackDir = path.join(os.tmpdir(), 'pronax-data');
  if (isWritableDir(fallbackDir)) {
    if (!warnedFallback) {
      warnedFallback = true;
      console.warn(
        `[storage] Primary data directory "${primaryDir}" is not writable; falling back to temporary directory "${fallbackDir}".`
      );
    }
    resolvedDir = fallbackDir;
    return resolvedDir;
  }

  resolvedDir = primaryDir;
  return resolvedDir;
}

export function getDataFilePath(filename: string): string {
  return path.join(/*turbopackIgnore: true*/ ensureDataDir(), filename);
}

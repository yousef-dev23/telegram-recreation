// Resolve hooks: @/x -> <repo>/src/x(.ts|.tsx|/index.ts); extensionless relative imports -> .ts;
// AsyncStorage → file-backed mock. Lets Node 24 run the app's TypeScript modules unchanged.
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOCK = new URL('./mock-async-storage.mjs', import.meta.url).href;
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const tryFile = (base) => ['', '.ts', '.tsx', '/index.ts'].map((e) => base + e).find(isFile);

export async function resolve(spec, ctx, next) {
  if (spec === '@react-native-async-storage/async-storage') return { url: MOCK, shortCircuit: true };
  let target;
  if (spec.startsWith('@/')) target = tryFile(path.join(ROOT, 'src', spec.slice(2)));
  else if ((spec.startsWith('./') || spec.startsWith('../')) && ctx.parentURL?.startsWith('file:') && !path.extname(spec)) {
    target = tryFile(path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec));
  }
  if (target) return { url: pathToFileURL(target).href, shortCircuit: true };
  return next(spec, ctx);
}

export async function load(url, ctx, next) {
  // Project .ts files are ESM (import/export); tell Node so regardless of package.json "type".
  if (url.startsWith('file:') && /\.tsx?$/.test(url) && !url.includes('node_modules')) {
    return next(url, { ...ctx, format: 'module-typescript' });
  }
  return next(url, ctx);
}

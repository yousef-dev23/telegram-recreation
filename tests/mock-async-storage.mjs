// AsyncStorage stand-in backed by a JSON file (STORE_FILE), so a "restart" is a new process
// reading what the previous one wrote. STORE_DELAY_MS slows reads to widen the pre-hydration window.
import fs from 'node:fs';
const FILE = process.env.STORE_FILE;
const DELAY = Number(process.env.STORE_DELAY_MS || 0);
const load = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {});
const save = (o) => fs.writeFileSync(FILE, JSON.stringify(o));
const wait = () => new Promise((r) => setTimeout(r, DELAY));
globalThis.__storageWrites = 0;
const AsyncStorage = {
  async getItem(k) { await wait(); const v = load()[k]; return v === undefined ? null : v; },
  async setItem(k, v) { const o = load(); o[k] = v; save(o); globalThis.__storageWrites += 1; },
  async removeItem(k) { const o = load(); delete o[k]; save(o); },
};
export default AsyncStorage;

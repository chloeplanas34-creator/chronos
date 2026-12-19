// État du jeu + sauvegarde (localStorage)
const KEY = 'chronos_save_v1', KEYS = 'chronos_settings_v1';
export const S = {};
export function fresh() {
  return {
    v: 1, era: 'lab', pos: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, unlocked: ['egypte'],
    missions: {}, items: [], everHad: {}, flags: {}, met: [], choices: {}, discovered: [], collected: {}, puzzles: {},
    notes: [], track: null, playTime: 0, tod: 0.3, savedAt: 0
  };
}
export function reset() { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, fresh()); }
export function hasSave() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
export function save() { try { S.savedAt = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
export function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (!d || d.v !== 1) return false; for (const k of Object.keys(S)) delete S[k]; Object.assign(S, fresh(), d); return true; } catch (e) { return false; }
}
export function wipe() { try { localStorage.removeItem(KEY); } catch (e) { } }
export const settings = { sens: 1, music: .5, sfx: .7, fov: 72, shadows: true, quality: 1, invertY: false };
export function loadSettings() { try { Object.assign(settings, JSON.parse(localStorage.getItem(KEYS)) || {}); } catch (e) { } }
export function saveSettings() { try { localStorage.setItem(KEYS, JSON.stringify(settings)); } catch (e) { } }
reset();

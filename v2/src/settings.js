// Isolated development-only key; never read/write v1.x campaign data.
export const DEV_SETTINGS_KEY = 'office-nightmares:v2:dev:settings:v1';

const defaults = Object.freeze({version: 1, reducedMotion: false});

export function loadDevSettings(storage) {
  try {
    const raw = JSON.parse(storage.getItem(DEV_SETTINGS_KEY));
    if (raw?.version === 1 && typeof raw.reducedMotion === 'boolean') return {...defaults, reducedMotion: raw.reducedMotion};
  } catch { /* Invalid/disabled storage safely falls back. */ }
  return {...defaults};
}

export function saveDevSettings(storage, settings) {
  try {
    if (typeof settings?.reducedMotion !== 'boolean') return false;
    storage.setItem(DEV_SETTINGS_KEY, JSON.stringify({version: 1, reducedMotion: settings.reducedMotion}));
    return true;
  } catch { return false; }
}

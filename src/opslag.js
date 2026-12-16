// Remembers a few things between visits (record, Opa-modus) in the browser.
// Fails silently if the browser doesn't allow storage.
const PREFIX = 'reaguurder.';

export function lees(key, standaard) {
  try {
    const v = localStorage.getItem(PREFIX + key);
    return v === null ? standaard : JSON.parse(v);
  } catch {
    return standaard;
  }
}

export function bewaar(key, waarde) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(waarde)); } catch { /* ignore */ }
}

// Keeps the highest score; returns true if this is a new record.
export function nieuwRecord(duimpjes) {
  if (duimpjes > lees('record', 0)) { bewaar('record', duimpjes); return true; }
  return false;
}

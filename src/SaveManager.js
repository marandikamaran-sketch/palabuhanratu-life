const DB_NAME = 'PalabuhanratuLifeDB';
const STORE = 'game-saves';
const CURRENT_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window) || !window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }

    let settled = false;
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('IndexedDB terlalu lama merespons; gunakan penyimpanan cadangan.'));
    }, 2500);

    const request = window.indexedDB.open(DB_NAME, CURRENT_VERSION);
    const fail = error => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      reject(error || new Error('Gagal membuka database save'));
    };

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'slot' });
    };
    request.onsuccess = () => {
      // If the timeout already selected the fallback, close a late database handle.
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      window.clearTimeout(timeout);
      resolve(request.result);
    };
    request.onerror = () => fail(request.error);
    request.onblocked = () => console.warn('Pembukaan database save tertahan tab lain; menunggu batas waktu.');
  });
}

export class SaveManager {
  constructor() { this.dbPromise = null; }
  async db() { if (!this.dbPromise) this.dbPromise = openDB(); return this.dbPromise; }

  async save(data, slot = 'autosave') {
    const record = { slot, version: CURRENT_VERSION, savedAt: new Date().toISOString(), data };
    try {
      const db = await this.db();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(record);
        tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
      });
    } catch (error) {
      console.warn('IndexedDB tidak tersedia, memakai localStorage:', error);
      localStorage.setItem(`palabuhanratu-save-${slot}`, JSON.stringify(record));
    }
    return record;
  }

  async load(slot = 'autosave') {
    try {
      const db = await this.db();
      const record = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(slot);
        req.onsuccess = () => resolve(req.result || null); req.onerror = () => reject(req.error);
      });
      if (record) return this.migrate(record);
    } catch (error) { console.warn('Membaca IndexedDB gagal:', error); }
    try {
      const fallback = window.localStorage?.getItem(`palabuhanratu-save-${slot}`);
      return fallback ? this.migrate(JSON.parse(fallback)) : null;
    } catch (storageError) {
      console.warn('Penyimpanan cadangan tidak tersedia:', storageError);
      return null;
    }
  }

  async hasSave(slot = 'autosave') { return !!(await this.load(slot)); }

  migrate(record) {
    if (!record || !record.data) throw new Error('Format save tidak valid');
    if ((record.version || 1) > CURRENT_VERSION) throw new Error('Save berasal dari versi game yang lebih baru');
    return record;
  }

  exportRecord(record) {
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `palabuhanratu-life-save-${new Date().toISOString().replaceAll(':', '-')}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  async importFile(file) {
    const record = JSON.parse(await file.text());
    const valid = this.migrate(record);
    const slot = valid.slot || 'autosave';
    await this.save(valid.data, slot);
    return valid;
  }
}

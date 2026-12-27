import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/*
  Privacy: everything is saved in THIS browser on THIS device only.
  Nothing is ever sent to a server — the site is static files with no backend.

  Where things live:
  - localStorage 'noor:v1'          → the current workbook (words, ratings, checkboxes)
  - IndexedDB 'noor-photos'
      photos   → the photos (by id)
      kv       → a second copy of the current workbook, in case localStorage is cleared
      versions → automatic snapshots, so any earlier version can be restored
*/

const KEY = 'noor:v1';
const MAX_VERSIONS = 60;
const SNAPSHOT_AFTER_MS = 20_000; // take a version 20s after she stops typing

const blank = () => ({ city: 'Abu Dhabi', categories: {}, quests: {}, anchors: {}, whatdo: {}, survival: {}, dressing: {}, home: {} });

const readLocal = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
};

/* ---------- IndexedDB ---------- */

let dbPromise;
const db = () =>
  (dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open('noor-photos', 2);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos');
      if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
      if (!d.objectStoreNames.contains('versions')) d.createObjectStore('versions', { keyPath: 'id', autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));

const tx = async (store, mode, fn) => {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
  });
};

export const putPhoto = (id, blob) => tx('photos', 'readwrite', (s) => s.put(blob, id));
export const getPhoto = (id) => tx('photos', 'readonly', (s) => s.get(id));
const allPhotoKeys = () => tx('photos', 'readonly', (s) => s.getAllKeys());

const saveMirror = (state) => tx('kv', 'readwrite', (s) => s.put(state, 'current'));
const readMirror = () => tx('kv', 'readonly', (s) => s.get('current'));

export const listVersions = async () => (await tx('versions', 'readonly', (s) => s.getAll())).sort((a, b) => b.at - a.at);

async function addVersion(state, label = 'Autosave') {
  await tx('versions', 'readwrite', (s) => s.add({ at: Date.now(), label, state }));
  const all = await listVersions();
  const extra = all.slice(MAX_VERSIONS);
  if (extra.length) await tx('versions', 'readwrite', (s) => extra.forEach((v) => s.delete(v.id)));
}

// Photos are never deleted when replaced, so old versions keep theirs.
// Only photos that no version (and not the current workbook) uses get cleaned up.
async function cleanPhotos(current) {
  const used = new Set();
  const walk = (o) => {
    if (typeof o === 'string') used.add(o);
    else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  };
  walk(current);
  (await listVersions()).forEach((v) => walk(v.state));
  const orphans = (await allPhotoKeys()).filter((k) => !used.has(k));
  if (orphans.length) await tx('photos', 'readwrite', (s) => orphans.forEach((k) => s.delete(k)));
}

/* ---------- provider ---------- */

const Ctx = createContext(null);

export function NoorProvider({ children }) {
  const fromLocal = useRef(readLocal());
  const [state, setState] = useState(() => fromLocal.current || blank());
  const [ready, setReady] = useState(!!fromLocal.current);
  const [savedAt, setSavedAt] = useState(null);
  const [saveError, setSaveError] = useState(false);
  const [persisted, setPersisted] = useState(null);
  const lastVersionJson = useRef(null);
  const timer = useRef(null);
  const latest = useRef(state);
  latest.current = state;

  // On start: ask the browser not to clear our data, and recover from the backup copy if needed.
  useEffect(() => {
    navigator.storage?.persist?.().then(setPersisted).catch(() => setPersisted(false));
    (async () => {
      try {
        const versions = await listVersions();
        lastVersionJson.current = versions[0] ? JSON.stringify(versions[0].state) : null;
        if (!fromLocal.current) {
          const mirror = (await readMirror()) || versions[0]?.state;
          if (mirror) setState({ ...blank(), ...mirror });
        }
        cleanPhotos(fromLocal.current || (await readMirror()) || {}).catch(() => {});
      } catch {
        /* IndexedDB unavailable (e.g. some private windows) */
      }
      setReady(true);
    })();
  }, []);

  const snapshot = useCallback(async (label) => {
    const json = JSON.stringify(latest.current);
    if (json === lastVersionJson.current || json === JSON.stringify(blank())) return;
    lastVersionJson.current = json;
    await addVersion(latest.current, label).catch(() => {});
  }, []);

  // Save on every change: localStorage + IndexedDB copy, then a version once she pauses.
  useEffect(() => {
    if (!ready) return;
    let ok = true;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      ok = false;
    }
    saveMirror(state)
      .then(() => {
        setSavedAt(new Date());
        setSaveError(!ok);
      })
      .catch(() => setSaveError(!ok));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => snapshot('Autosave'), SNAPSHOT_AFTER_MS);
  }, [state, ready, snapshot]);

  // Also take a version when she leaves or switches away from the tab.
  useEffect(() => {
    const away = () => document.visibilityState === 'hidden' && snapshot('Autosave');
    document.addEventListener('visibilitychange', away);
    return () => document.removeEventListener('visibilitychange', away);
  }, [snapshot]);

  // edit(draft => { draft.x = 1 }) — works on a copy so React sees a new object.
  const edit = useCallback((fn) => {
    setState((s) => {
      const draft = structuredClone(s);
      fn(draft);
      return draft;
    });
  }, []);

  // Replacing everything (restore a version / a backup) always saves the current one first.
  const replaceAll = useCallback(
    async (next, label = 'Before restoring') => {
      lastVersionJson.current = null;
      await snapshot(label);
      setState({ ...blank(), ...next });
    },
    [snapshot]
  );

  return (
    <Ctx.Provider value={{ state, edit, replaceAll, saveNow: () => snapshot('Saved by hand'), savedAt, saveError, persisted }}>
      {children}
    </Ctx.Provider>
  );
}

export const useNoor = () => useContext(Ctx);

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

export const getCat = (state, id) => state.categories[id] || { explore: [], final: [] };

// Shrink big phone photos before saving them.
export const compressImage = (file, max = 1200) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read image'))), 'image/jpeg', 0.82);
    };
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = url;
  });

/* ---------- backup file (saved to her own device) ---------- */

const blobToDataUrl = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });

export async function exportBackup(state) {
  const photos = {};
  for (const k of await allPhotoKeys()) {
    const b = await getPhoto(k);
    if (b) photos[k] = await blobToDataUrl(b);
  }
  const file = new Blob([JSON.stringify({ app: 'noor', version: 1, state, photos })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = `noor-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function importBackup(file) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'noor' || !data.state) throw new Error('That doesn\u2019t look like a Noor backup.');
  for (const [k, url] of Object.entries(data.photos || {})) {
    const blob = await (await fetch(url)).blob();
    await putPhoto(k, blob);
  }
  return { ...blank(), ...data.state };
}

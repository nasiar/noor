import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Everything is saved in this browser only: words in localStorage, photos in IndexedDB.
const KEY = 'noor:v1';

const blank = () => ({ city: 'Abu Dhabi', categories: {}, quests: {}, anchors: {}, whatdo: {}, survival: {}, dressing: {}, home: {} });

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    return blank();
  }
};

const Ctx = createContext(null);

export function NoorProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [state]);

  // edit(draft => { draft.x = 1 }) — works on a copy so React sees a new object.
  const edit = useCallback((fn) => {
    setState((s) => {
      const draft = structuredClone(s);
      fn(draft);
      return draft;
    });
  }, []);

  return <Ctx.Provider value={{ state, edit, replaceAll: setState }}>{children}</Ctx.Provider>;
}

export const useNoor = () => useContext(Ctx);

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

export const getCat = (state, id) => state.categories[id] || { explore: [], final: [] };

/* ---------- photos (IndexedDB) ---------- */

let dbPromise;
const db = () =>
  (dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open('noor-photos', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));

const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('photos', mode);
    const r = fn(t.objectStore('photos'));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
  });
};

export const putPhoto = (id, blob) => tx('readwrite', (s) => s.put(blob, id));
export const getPhoto = (id) => tx('readonly', (s) => s.get(id));
export const deletePhoto = (id) => tx('readwrite', (s) => s.delete(id));
const allPhotoKeys = () => tx('readonly', (s) => s.getAllKeys());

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

/* ---------- backup ---------- */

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

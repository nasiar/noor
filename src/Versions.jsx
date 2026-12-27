import { useEffect, useState } from 'react';
import { CATEGORIES } from './data';
import { listVersions, useNoor } from './store';

const summary = (s) => {
  const places = CATEGORIES.reduce((n, c) => n + (s.categories?.[c.id]?.final?.length || 0) + (s.categories?.[c.id]?.explore?.length || 0), 0);
  const anchors = Object.values(s.anchors || {}).filter((a) => a?.place).length;
  return `${places} place${places === 1 ? '' : 's'} · ${anchors} anchor${anchors === 1 ? '' : 's'}`;
};

const when = (t) =>
  new Date(t).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function SaveStatus() {
  const { savedAt, saveError, persisted } = useNoor();
  if (saveError) return <p className="save-status warn">⚠️ This browser isn’t letting Noor save (private window?). Use “Save a backup file”.</p>;
  return (
    <p className="save-status">
      <span aria-hidden="true">🔒</span> Saved on this device only
      {savedAt ? ` · ${savedAt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}` : ''}
      {persisted === false ? ' · tip: add Noor to your home screen so the browser never clears it' : ''}
    </p>
  );
}

export default function Versions() {
  const { replaceAll, saveNow } = useNoor();
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState([]);
  const refresh = () => listVersions().then(setVersions).catch(() => setVersions([]));

  useEffect(() => {
    if (open) refresh();
  }, [open]);

  const restore = async (v) => {
    if (!confirm(`Go back to the version from ${when(v.at)}? Your current version is saved first, so you can come back to it.`)) return;
    await replaceAll(v.state, 'Before restoring');
    refresh();
  };

  return (
    <>
      <button type="button" className="btn ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        Version history
      </button>
      {open && (
        <div className="versions card" role="region" aria-label="Version history">
          <div className="versions-head">
            <h3>Version history</h3>
            <button type="button" className="link-btn" onClick={async () => { await saveNow(); refresh(); }}>Save a version now</button>
          </div>
          <p className="hint">Noor saves a version automatically a few seconds after you stop typing, and whenever you leave the page. The last 60 are kept, on this device only.</p>
          {versions.length === 0 ? (
            <p className="empty">No versions yet. They’ll appear once you start filling things in.</p>
          ) : (
            <ul className="version-list">
              {versions.map((v, i) => (
                <li key={v.id}>
                  <div>
                    <strong>{when(v.at)}</strong> {i === 0 && <span className="count">latest</span>}
                    <span className="muted"> {v.label !== 'Autosave' ? `· ${v.label} ` : ''}· {summary(v.state)}</span>
                  </div>
                  <button type="button" className="chip" onClick={() => restore(v)}>Restore</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

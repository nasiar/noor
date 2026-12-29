import { useEffect, useRef, useState } from 'react';
import { compressImage, getPhoto, putPhoto, uid } from './store';

export function Section({ id, kicker, title, intro, children }) {
  return (
    <section id={id} className="section">
      <header className="section-head">
        {kicker && <p className="kicker">{kicker}</p>}
        <h2>{title}</h2>
        {intro && <p className="intro">{intro}</p>}
      </header>
      {children}
      <a className="back-link" href="#room">
        ↑ back to the living room
      </a>
    </section>
  );
}

export function Stars({ value = 0, onChange, label = 'My rating' }) {
  return (
    <span className="stars" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= value ? 'on' : ''}
          onClick={() => onChange(value === n ? 0 : n)}
        >
          ★
        </button>
      ))}
    </span>
  );
}

// A photo slot. Stores the image in IndexedDB and keeps only its id in state.
export function Photo({ id, onChange, hint = 'Add a photo', className = '' }) {
  const [url, setUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  useEffect(() => {
    let alive = true;
    let made;
    setUrl(null);
    if (id)
      getPhoto(id)
        .then((b) => {
          if (alive && b) setUrl((made = URL.createObjectURL(b)));
        })
        .catch(() => {});
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id]);

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    try {
      const blob = await compressImage(f);
      const next = uid();
      await putPhoto(next, blob);
      onChange(next);
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    onChange(null);
  };

  return (
    <div className={`photo ${url ? 'has' : ''} ${className}`}>
      {url ? (
        <>
          <img src={url} alt="" />
          <div className="photo-actions">
            <button type="button" onClick={() => input.current.click()}>Change</button>
            <button type="button" onClick={remove}>Remove</button>
          </div>
        </>
      ) : (
        <button type="button" className="photo-empty" onClick={() => input.current.click()} disabled={busy}>
          <span aria-hidden="true">📷</span>
          <span>{busy ? 'Saving…' : hint}</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
    </div>
  );
}

export function Note({ value, onChange, placeholder = 'Notes…', rows = 3 }) {
  return <textarea className="note" rows={rows} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

// Google Maps search for her city (or "near me", which uses the phone's location, if no city is set yet).
export const mapsUrl = (query, city) => {
  const place = (city || '').trim();
  return `https://www.google.com/maps/search/${encodeURIComponent(place ? `${query} in ${place}` : `${query} near me`)}`;
};

export const NoCityHint = ({ city }) =>
  (city || '').trim() ? null : (
    <p className="hint city-missing">
      Tip: <a href="#city-input">add your city at the top</a> so this searches the right place. Until then it searches near you.
    </p>
  );

import { useState } from 'react';
import SpotlightCard from './components/rb/SpotlightCard';
import { MAX_FINAL, RATING_BAR } from './data';
import { getCat, uid, useNoor } from './store';
import { NoCityHint, Note, Photo, Section, Stars, mapsUrl } from './ui';

function AddForm({ onAdd }) {
  const [name, setName] = useState('');
  const [g, setG] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ id: uid(), name: name.trim(), gRating: g ? Number(g) : null, myRating: 0, note: '', photo: null, answers: {} });
    setName('');
    setG('');
  };
  return (
    <form className="add-form" onSubmit={submit}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a place yourself…" aria-label="Place name" />
      <input
        className="g-input"
        value={g}
        onChange={(e) => setG(e.target.value)}
        type="number"
        step="0.1"
        min="1"
        max="5"
        placeholder="★ 4.6"
        aria-label="Google rating (optional)"
      />
      <button type="submit" className="btn">Add</button>
    </form>
  );
}

function PlaceRow({ place, cat, rank, actions, onPatch, open, onToggle }) {
  const low = place.gRating && place.gRating < RATING_BAR;
  return (
    <li className={`place ${rank ? 'final' : ''}`}>
      <div className="place-top">
        {rank && <span className="rank">{rank}</span>}
        <button type="button" className="place-name" onClick={onToggle} aria-expanded={open}>
          {place.name}
          {place.gRating ? <span className={`g ${low ? 'low' : ''}`}>{place.gRating}★{low ? ' · below the bar' : ''}</span> : null}
        </button>
        <Stars value={place.myRating} onChange={(v) => onPatch({ myRating: v })} />
        <span className="row-actions">{actions}</span>
      </div>
      {open && (
        <div className="place-detail">
          <Photo id={place.photo} onChange={(photo) => onPatch({ photo })} hint={cat.photoHint} />
          <div className="answers">
            {cat.prompts.map((p, i) => (
              <label key={i}>
                <span>{p}</span>
                <input value={place.answers?.[i] || ''} onChange={(e) => onPatch({ answers: { ...place.answers, [i]: e.target.value } })} />
              </label>
            ))}
            <Note value={place.note} onChange={(note) => onPatch({ note })} placeholder="Anything else to remember…" />
          </div>
        </div>
      )}
    </li>
  );
}

export default function Category({ cat }) {
  const { state, edit } = useNoor();
  const data = getCat(state, cat.id);
  const [open, setOpen] = useState(null);
  const [swapping, setSwapping] = useState(null);

  const mutate = (fn) =>
    edit((d) => {
      d.categories[cat.id] ||= { explore: [], final: [] };
      fn(d.categories[cat.id]);
    });

  const patch = (list, id) => (p) => mutate((c) => Object.assign(c[list].find((x) => x.id === id), p));
  const remove = (list, id) => mutate((c) => (c[list] = c[list].filter((x) => x.id !== id)));

  const promote = (id) => {
    if (data.final.length >= MAX_FINAL) return setSwapping(id);
    mutate((c) => {
      const i = c.explore.findIndex((x) => x.id === id);
      c.final.push(...c.explore.splice(i, 1));
    });
  };

  const swap = (inId, outId) => {
    mutate((c) => {
      const i = c.explore.findIndex((x) => x.id === inId);
      const j = c.final.findIndex((x) => x.id === outId);
      const [incoming] = c.explore.splice(i, 1);
      const [outgoing] = c.final.splice(j, 1, incoming);
      c.explore.unshift(outgoing);
    });
    setSwapping(null);
  };

  const move = (i, dir) =>
    mutate((c) => {
      const j = i + dir;
      if (j < 0 || j >= c.final.length) return;
      [c.final[i], c.final[j]] = [c.final[j], c.final[i]];
    });

  const demote = (id) =>
    mutate((c) => {
      const i = c.final.findIndex((x) => x.id === id);
      c.explore.unshift(...c.final.splice(i, 1));
    });

  const sortExplore = () => mutate((c) => c.explore.sort((a, b) => (b.myRating || 0) - (a.myRating || 0) || (b.gRating || 0) - (a.gRating || 0)));

  const toggle = (id) => setOpen((o) => (o === id ? null : id));

  return (
    <Section id={cat.id} kicker={<><span aria-hidden="true">{cat.icon}</span> Category</>} title={cat.name} intro={cat.intro}>
      <div className="cat-grid">
        <SpotlightCard theme="light" className="card final-card" spotlightColor="rgba(242, 184, 75, 0.35)">
          <h3>
            My final three <span className="count">{data.final.length}/{MAX_FINAL}</span>
          </h3>
          {data.final.length === 0 ? (
            <p className="empty">Nothing yet. Explore a few places, then ★ promote your favorites here.</p>
          ) : (
            <ol className="places">
              {data.final.map((p, i) => (
                <PlaceRow
                  key={p.id}
                  place={p}
                  cat={cat}
                  rank={i + 1}
                  open={open === p.id}
                  onToggle={() => toggle(p.id)}
                  onPatch={patch('final', p.id)}
                  actions={
                    <>
                      <button type="button" className="icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                      <button type="button" className="icon" onClick={() => move(i, 1)} disabled={i === data.final.length - 1} aria-label="Move down">↓</button>
                      <button type="button" className="icon" onClick={() => demote(p.id)} aria-label="Back to exploring" title="Back to exploring">↩</button>
                    </>
                  }
                />
              ))}
            </ol>
          )}
          <p className="hint">Tap a name to add a photo, notes, and answers.</p>
        </SpotlightCard>

        <div className="card explore-card">
          <h3>Let’s explore these today…</h3>
          <a className="btn btn-maps" href={mapsUrl(cat.search, state.city)} target="_blank" rel="noreferrer">
            Search Google Maps{state.city.trim() ? ` in ${state.city.trim()}` : ' near you'} ↗
          </a>
          <NoCityHint city={state.city} />
          <p className="hint">Only keep places rated ★{RATING_BAR}+. Use the Rating filter in Maps, or just eyeball it.</p>
          <AddForm onAdd={(p) => mutate((c) => c.explore.unshift(p))} />

          {data.explore.length > 1 && (
            <button type="button" className="link-btn" onClick={sortExplore}>Sort by my rating</button>
          )}
          <ul className="places">
            {data.explore.map((p) => (
              <PlaceRow
                key={p.id}
                place={p}
                cat={cat}
                open={open === p.id}
                onToggle={() => toggle(p.id)}
                onPatch={patch('explore', p.id)}
                actions={
                  swapping === p.id ? (
                    <span className="swap">
                      Replace:
                      {data.final.map((f) => (
                        <button key={f.id} type="button" className="chip" onClick={() => swap(p.id, f.id)}>{f.name}</button>
                      ))}
                      <button type="button" className="icon" onClick={() => setSwapping(null)} aria-label="Cancel">✕</button>
                    </span>
                  ) : (
                    <>
                      <button type="button" className="chip gold" onClick={() => promote(p.id)}>★ Final</button>
                      <button type="button" className="icon" onClick={() => remove('explore', p.id)} aria-label="Remove">✕</button>
                    </>
                  )
                }
              />
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

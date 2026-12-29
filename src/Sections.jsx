import { useState } from 'react';
import SpotlightCard from './components/rb/SpotlightCard';
import { ANCHORS, CATEGORIES, DECOR, ESSENTIAL_SUGGESTIONS, QUESTS, TRANSPORT, WHAT_DO } from './data';
import { getCat, uid, useNoor } from './store';
import { NoCityHint, Note, Photo, Section, mapsUrl } from './ui';

const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/* ---------------- Quests ---------------- */

function stopPlace(state, quest, idx) {
  const stop = quest.stops[idx];
  if (stop.anchor) return state.anchors[stop.anchor]?.place || null;
  // the 2nd museum stop in a quest uses your #2 museum, and so on
  const nth = quest.stops.slice(0, idx).filter((s) => s.cat === stop.cat).length;
  const c = getCat(state, stop.cat);
  const pool = [...c.final, ...c.explore];
  return pool.length ? pool[nth % pool.length].name : null;
}

export function Quests() {
  const { state, edit } = useNoor();
  const [active, setActive] = useState(QUESTS[0].id);
  const quest = QUESTS.find((q) => q.id === active);
  const qs = state.quests[quest.id] || { done: {}, note: '' };
  const doneCount = quest.stops.filter((_, i) => qs.done?.[i]).length;
  const complete = doneCount === quest.stops.length;

  const set = (fn) =>
    edit((d) => {
      d.quests[quest.id] ||= { done: {}, note: '' };
      fn(d.quests[quest.id]);
    });

  return (
    <Section id="quests" kicker="📜 Pathways" title="Quests" intro="I am feeling… Pick a mood. Each quest is a little day out stitched together from your own lists.">
      <div className="mood-tabs" role="tablist">
        {QUESTS.map((q) => (
          <button key={q.id} role="tab" aria-selected={q.id === active} className={`mood ${q.id === active ? 'on' : ''}`} onClick={() => setActive(q.id)}>
            <span aria-hidden="true">{q.icon}</span> {q.mood}
          </button>
        ))}
      </div>

      <SpotlightCard theme="light" className="card quest-card" spotlightColor="rgba(155, 90, 118, 0.25)">
        <div className="quest-head">
          <div>
            <h3>Feeling {quest.mood.toLowerCase()}</h3>
            <p className="muted">{quest.blurb}</p>
          </div>
          <span className="count">{doneCount}/{quest.stops.length} stops</span>
        </div>
        <ol className="stops">
          {quest.stops.map((s, i) => {
            const place = stopPlace(state, quest, i);
            const where = s.anchor ? 'Anchors' : catById[s.cat].name;
            return (
              <li key={i} className={qs.done?.[i] ? 'done' : ''}>
                <label className="stop-check">
                  <input type="checkbox" checked={!!qs.done?.[i]} onChange={(e) => set((q) => (q.done[i] = e.target.checked))} />
                  <span className="stop-num">{i + 1}</span>
                </label>
                <div>
                  <p className="stop-place">
                    {place ? <strong>{place}</strong> : <em>Pick a spot</em>}{' '}
                    <button type="button" className="link-btn" onClick={() => jump(s.anchor ? 'anchors' : s.cat)}>
                      {place ? `· ${where}` : `from ${where} ↓`}
                    </button>
                  </p>
                  <p className="stop-task">{s.task}</p>
                </div>
              </li>
            );
          })}
        </ol>
        {complete && <p className="quest-done">✨ Quest complete. Look at you, making a city yours.</p>}
        <Note value={qs.note} onChange={(v) => set((q) => (q.note = v))} placeholder="How did today feel?" />
        {doneCount > 0 && (
          <button type="button" className="link-btn" onClick={() => set((q) => (q.done = {}))}>Reset this quest to do it again</button>
        )}
      </SpotlightCard>
    </Section>
  );
}

/* ---------------- Anchors ---------------- */

export function Anchors() {
  const { state, edit } = useNoor();
  const allPlaces = [...new Set(CATEGORIES.flatMap((c) => { const d = getCat(state, c.id); return [...d.final, ...d.explore].map((p) => p.name); }))];
  const set = (id, p) => edit((d) => (d.anchors[id] = { ...d.anchors[id], ...p }));

  return (
    <Section id="anchors" kicker="⚓ Hold steady" title="Anchors" intro="The handful of places that make this city feel like yours. Come back to them whenever you need to.">
      <datalist id="all-places">{allPlaces.map((n) => <option key={n} value={n} />)}</datalist>
      <div className="grid-2">
        {ANCHORS.map((a) => {
          const v = state.anchors[a.id] || {};
          return (
            <SpotlightCard key={a.id} theme="light" className="card anchor-card" spotlightColor="rgba(45, 74, 107, 0.22)">
              <h3>
                <span aria-hidden="true">{a.icon}</span> {a.label}
                {a.dish && (
                  <input className="dish-input" value={v.dish ?? a.defaultDish} onChange={(e) => set(a.id, { dish: e.target.value })} aria-label="Your favorite dish" />
                )}
              </h3>
              <input className="field" list="all-places" value={v.place || ''} onChange={(e) => set(a.id, { place: e.target.value })} placeholder="Where is it?" />
              <Photo id={v.photo} onChange={(photo) => set(a.id, { photo })} />
              <Note value={v.note} onChange={(note) => set(a.id, { note })} placeholder="Why this one?" rows={2} />
            </SpotlightCard>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------------- What do I do? ---------------- */

export function WhatDo() {
  const { state, edit } = useNoor();
  const custom = state.whatdo.custom || [];
  const [f, setF] = useState('');
  const [a, setA] = useState('');

  return (
    <Section id="whatdo" kicker="🫶 For the hard moments" title="What do I do?" intro="Little if-this-then-that spells for your brain. Add your own.">
      <div className="grid-3">
        {WHAT_DO.map((w) => (
          <SpotlightCard key={w.id} theme="light" className="card whatdo-card" spotlightColor="rgba(200, 105, 63, 0.22)">
            <p className="feeling">{w.feeling}</p>
            <p className="action"><span aria-hidden="true">{w.icon}</span> {w.action}</p>
            <Note
              value={state.whatdo[w.id]}
              onChange={(v) => edit((d) => (d.whatdo[w.id] = v))}
              placeholder="My version: where, what, with which playlist…"
              rows={2}
            />
            <button type="button" className="link-btn" onClick={() => jump(w.cat)}>Ideas in {catById[w.cat].name} ↓</button>
          </SpotlightCard>
        ))}
        {custom.map((c) => (
          <div key={c.id} className="card whatdo-card mine">
            <p className="feeling">{c.feeling}</p>
            <p className="action">{c.action}</p>
            <button type="button" className="link-btn" onClick={() => edit((d) => (d.whatdo.custom = d.whatdo.custom.filter((x) => x.id !== c.id)))}>Remove</button>
          </div>
        ))}
      </div>
      <form
        className="add-form wide"
        onSubmit={(e) => {
          e.preventDefault();
          if (!f.trim() || !a.trim()) return;
          edit((d) => (d.whatdo.custom = [...(d.whatdo.custom || []), { id: uid(), feeling: f.trim(), action: a.trim() }]));
          setF('');
          setA('');
        }}
      >
        <input value={f} onChange={(e) => setF(e.target.value)} placeholder="When I feel…" aria-label="When I feel" />
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="I will…" aria-label="I will" />
        <button className="btn" type="submit">Add</button>
      </form>
    </Section>
  );
}

/* ---------------- Survival mode ---------------- */

export function Survival() {
  const { state, edit } = useNoor();
  const s = state.survival;
  const set = (p) => edit((d) => Object.assign(d.survival, p));
  const essentials = s.essentials || [];
  const addEssential = (label) => set({ essentials: [...essentials, { id: uid(), label, where: '' }] });
  const unused = ESSENTIAL_SUGGESTIONS.filter((x) => !essentials.some((e) => e.label === x));

  return (
    <Section id="survival" kicker="🧭 No pressure, just basics" title="Survival mode" intro="For the days when you just need to eat, get places, and rest. Fill this in once; thank yourself later.">
      <div className="grid-2">
        <div className="card survival-card">
          <h3>🛒 Where do I get my groceries?</h3>
          <input className="field" value={s.grocery || ''} onChange={(e) => set({ grocery: e.target.value })} placeholder="My grocery store" />
          <Note value={s.groceryNote} onChange={(v) => set({ groceryNote: v })} placeholder="Hours, what's good there, the backup store…" rows={2} />
          <a className="btn btn-maps" href={mapsUrl('grocery stores', state.city)} target="_blank" rel="noreferrer">Find groceries{state.city.trim() ? ` in ${state.city.trim()}` : ' near you'} ↗</a>
          <NoCityHint city={state.city} />
        </div>

        <div className="card survival-card">
          <h3>🗺️ How do I get there?</h3>
          {TRANSPORT.map((t) => {
            const v = s.transport?.[t.id] || {};
            const setT = (p) => edit((d) => { d.survival.transport ||= {}; d.survival.transport[t.id] = { ...v, ...p }; });
            return (
              <div key={t.id} className={`transport ${v.on ? 'on' : ''}`}>
                <label>
                  <input type="checkbox" checked={!!v.on} onChange={(e) => setT({ on: e.target.checked })} />
                  <span aria-hidden="true">{t.icon}</span> {t.label}
                </label>
                {v.on && <input className="field" value={v.note || ''} onChange={(e) => setT({ note: e.target.value })} placeholder={t.hint} />}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card survival-card">
        <h3>Other essentials</h3>
        {essentials.map((e) => (
          <div key={e.id} className="essential">
            <strong>{e.label}</strong>
            <input
              className="field"
              value={e.where}
              onChange={(ev) => edit((d) => (d.survival.essentials.find((x) => x.id === e.id).where = ev.target.value))}
              placeholder="Where?"
            />
            <a className="icon" href={mapsUrl(e.label, state.city)} target="_blank" rel="noreferrer" aria-label={`Search ${e.label} on Maps`}>↗</a>
            <button type="button" className="icon" onClick={() => set({ essentials: essentials.filter((x) => x.id !== e.id) })} aria-label="Remove">✕</button>
          </div>
        ))}
        <div className="chips">
          {unused.map((x) => (
            <button key={x} type="button" className="chip" onClick={() => addEssential(x)}>+ {x}</button>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Dopamine dressing ---------------- */

export function Dressing() {
  const { state, edit } = useNoor();
  const s = state.dressing;
  const looks = s.looks || [];
  return (
    <Section id="dressing" kicker="👗 Dress up to make yourself happy" title="Dopamine dressing" intro="Let's look cute. Let's look lethal.">
      <p className="tip"><strong>Pro tip:</strong> scroll through old photos in your gallery for inspo. Which outfits made you feel most like you?</p>
      <div className="moodboard">
        {looks.map((id, i) => (
          <Photo
            key={id || i}
            id={id}
            onChange={(next) => edit((d) => { if (next) d.dressing.looks[i] = next; else d.dressing.looks.splice(i, 1); })}
          />
        ))}
        {looks.length < 9 && (
          <Photo id={null} hint="Add a look" onChange={(next) => next && edit((d) => (d.dressing.looks = [...(d.dressing.looks || []), next]))} />
        )}
      </div>
      <div className="grid-2">
        <div className="card">
          <h3>Colors I want to wear more</h3>
          <Note value={s.colors} onChange={(v) => edit((d) => (d.dressing.colors = v))} placeholder="Tangerine, cobalt, that green…" rows={2} />
        </div>
        <div className="card">
          <h3>Outfit ideas for…</h3>
          <Note value={s.ideas} onChange={(v) => edit((d) => (d.dressing.ideas = v))} placeholder="Gallery day · café writing day · first dinner with new friends…" rows={2} />
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Building a home ---------------- */

export function Home() {
  const { state, edit } = useNoor();
  const h = state.home;
  const done = DECOR.filter((d) => h[d.id]?.done).length;
  const set = (id, p) => edit((d) => (d.home[id] = { ...d.home[id], ...p }));
  return (
    <Section id="home" kicker="🏡 Decorating your place" title="Building a home" intro="Let's build your home one lamp, one plant, one weird little trinket at a time.">
      <div className="home-progress" aria-label={`${done} of ${DECOR.length} done`}>
        <div style={{ width: `${(done / DECOR.length) * 100}%` }} />
      </div>
      <div className="grid-3">
        {DECOR.map((d) => {
          const v = h[d.id] || {};
          return (
            <div key={d.id} className={`card decor ${v.done ? 'done' : ''}`}>
              <label className="decor-head">
                <input type="checkbox" checked={!!v.done} onChange={(e) => set(d.id, { done: e.target.checked })} />
                <span aria-hidden="true">{d.icon}</span> {d.label}
              </label>
              <p className="muted">{d.hint}</p>
              <Note value={v.note} onChange={(note) => set(d.id, { note })} placeholder="What I have / what I want…" rows={2} />
            </div>
          );
        })}
      </div>
      <div className="grid-2 before-after">
        <div>
          <h3>Before</h3>
          <Photo id={h.before} onChange={(before) => edit((d) => (d.home.before = before))} hint="Day one" />
        </div>
        <div>
          <h3>After</h3>
          <Photo id={h.after} onChange={(after) => edit((d) => (d.home.after = after))} hint="Home" />
        </div>
      </div>
    </Section>
  );
}

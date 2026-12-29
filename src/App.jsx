import { useRef, useState } from 'react';
import BlurText from './components/rb/BlurText';
import ClickSpark from './components/rb/ClickSpark';
import ShinyText from './components/rb/ShinyText';
import Category from './Category';
import Room from './Room';
import Versions, { SaveStatus } from './Versions';
import { Anchors, Dressing, Home, Quests, Survival, WhatDo } from './Sections';
import { CATEGORIES, SECTIONS } from './data';
import { exportBackup, importBackup, useNoor } from './store';
import { Section } from './ui';

const go = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
  history.replaceState(null, '', `#${id}`);
};

export default function App() {
  const { state, edit, replaceAll } = useNoor();
  const file = useRef(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const makePdf = async () => {
    setPdfBusy(true);
    try {
      const { downloadPdf } = await import('./pdf.jsx');
      await downloadPdf(state);
    } catch (err) {
      alert(`Couldn\u2019t make the PDF: ${err.message}`);
    } finally {
      setPdfBusy(false);
    }
  };

  const restore = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const next = await importBackup(f);
      if (confirm('Replace everything on this device with the backup? Your current version is saved in Version history first.')) replaceAll(next, 'Before loading a backup');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <ClickSpark sparkColor={['#f2b84b', '#c8693f', '#ffe2a8']} sparkSize={9} sparkRadius={22} sparkCount={9} shape="star" duration={520}>
      <div className="page">
        <header className="hero" id="room">
          <BlurText text="Noor" className="title" delay={140} animateBy="letters" direction="top" trigger="load" />
          <p className="subtitle">
            <ShinyText text="Finding your light in a new city" color="#8a5a3b" shineColor="#f6c768" speed={3.5} />
          </p>
          <p className="tagline">An interactive workbook for building a home in a new city</p>
          <p className="dedication">For brave, smart, intellectual, creative, neurospicy beings of ceaseless beauty</p>
          <div className={`city ${state.city.trim() ? '' : 'empty'}`}>
            <label htmlFor="city-input">Which city are we making home?</label>
            <input
              id="city-input"
              value={state.city}
              onChange={(e) => edit((d) => (d.city = e.target.value))}
              placeholder="Type your city, e.g. Lisbon, Portugal"
              autoComplete="address-level2"
            />
            <p className="city-help">
              {state.city.trim()
                ? `Every “Search Google Maps” button now looks in ${state.city.trim()}.`
                : 'All the Google Maps buttons will search here. Adding the country helps.'}
            </p>
          </div>
        </header>

        <p className="room-hint">Click around the living room. Everything glowing opens a page of your workbook.</p>
        <Room onGo={go} city={state.city} />
        <p className="swipe-hint">← swipe to look around the room →</p>

        <nav className="toc" aria-label="All pages">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className="chip" onClick={() => go(s.id)}>{s.label}</button>
          ))}
        </nav>

        <main>
          <div className="divider"><span>Categories</span></div>
          {CATEGORIES.map((c) => (
            <Category key={c.id} cat={c} />
          ))}
          <div className="divider"><span>Steady ground</span></div>
          <Anchors />
          <WhatDo />
          <Survival />
          <Dressing />
          <Home />
          <div className="divider"><span>Go on a quest</span></div>
          <Quests />

          <Section id="keep" kicker="💾 Take it with you" title="Keep your workbook" intro="Download everything you’ve filled in. Both files are made right here on your device, and nothing is uploaded anywhere.">
            <div className="grid-2 keep">
              <div className="card keep-card">
                <h3>📄 A PDF to read, print or share</h3>
                <p className="muted">A pretty copy of your places, notes, anchors and photos.</p>
                <button type="button" className="btn" onClick={makePdf} disabled={pdfBusy}>
                  {pdfBusy ? 'Making your PDF…' : 'Download as PDF'}
                </button>
              </div>
              <div className="card keep-card">
                <h3>🗂️ A backup file</h3>
                <p className="muted">Everything, photos included, to restore on another phone or browser.</p>
                <button type="button" className="btn btn-maps" onClick={() => exportBackup(state)}>Save a backup file</button>
              </div>
            </div>
          </Section>
        </main>

        <footer className="footer">
          <p>Made with love. Everything you write and every photo stays on this device only. Nobody else can see it.</p>
          <SaveStatus />
          <div className="footer-actions">
            <Versions />
            <button type="button" className="btn ghost" onClick={() => file.current.click()}>Restore from backup</button>
            <input ref={file} type="file" accept="application/json" hidden onChange={restore} />
          </div>
        </footer>
      </div>
    </ClickSpark>
  );
}

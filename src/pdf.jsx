import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ANCHORS, CATEGORIES, DECOR, QUESTS, TRANSPORT, WHAT_DO } from './data';
import { getCat, getPhoto } from './store';

/*
  Builds a PDF of her workbook entirely inside the browser.
  Nothing is uploaded: the page is drawn to images on her device and saved as a file.
*/

const PAGE_BG = '#fffaf1';

const blobToDataUrl = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });

const stars = (n) => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '');

function Img({ id, photos, className = '' }) {
  return id && photos[id] ? <img className={`pdf-photo ${className}`} src={photos[id]} alt="" /> : null;
}

function Block({ children, className = '' }) {
  return <div className={`pdf-block ${className}`}>{children}</div>;
}

function PrintView({ state, photos }) {
  const blocks = [];
  const today = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  blocks.push(
    <Block key="cover" className="pdf-cover">
      <h1>Noor</h1>
      <p className="pdf-sub">Finding your light in a new city</p>
      <p className="pdf-ded">For brave, smart, intellectual, creative, neurospicy beings of ceaseless beauty</p>
      <p className="pdf-meta">{state.city.trim() ? `Home: ${state.city.trim()} · ` : ''}{today}</p>
    </Block>
  );

  const heading = (key, title, kicker) =>
    blocks.push(
      <Block key={key} className="pdf-heading">
        {kicker && <p className="pdf-kicker">{kicker}</p>}
        <h2>{title}</h2>
      </Block>
    );

  /* categories */
  CATEGORIES.forEach((cat) => {
    const d = getCat(state, cat.id);
    if (!d.final.length && !d.explore.length) return;
    heading(`h-${cat.id}`, cat.name, `${cat.icon} Category`);
    d.final.forEach((p, i) => {
      const answers = cat.prompts.map((q, j) => [q, p.answers?.[j]]).filter(([, a]) => a);
      blocks.push(
        <Block key={p.id} className="pdf-place">
          <div className="pdf-place-text">
            <h3>
              <span className="pdf-rank">{i + 1}</span> {p.name}
            </h3>
            <p className="pdf-muted">
              {stars(p.myRating)} {p.gRating ? ` · Google ${p.gRating}★` : ''}
            </p>
            {answers.map(([q, a]) => (
              <p key={q}>
                <em>{q}</em> {a}
              </p>
            ))}
            {p.note && <p className="pdf-note">{p.note}</p>}
          </div>
          <Img id={p.photo} photos={photos} />
        </Block>
      );
    });
    if (d.explore.length)
      blocks.push(
        <Block key={`ex-${cat.id}`}>
          <p className="pdf-muted">
            <strong>Also explored:</strong> {d.explore.map((p) => p.name + (p.myRating ? ` (${p.myRating}★)` : '')).join(' · ')}
          </p>
        </Block>
      );
  });

  /* anchors */
  const anchors = ANCHORS.filter((a) => {
    const v = state.anchors[a.id];
    return v && (v.place || v.note || v.photo);
  });
  if (anchors.length) {
    heading('h-anchors', 'Anchors', '⚓ Hold steady');
    anchors.forEach((a) => {
      const v = state.anchors[a.id];
      blocks.push(
        <Block key={`a-${a.id}`} className="pdf-place">
          <div className="pdf-place-text">
            <h3>
              {a.icon} {a.label} {a.dish ? v.dish ?? a.defaultDish : ''}
            </h3>
            {v.place && <p><strong>{v.place}</strong></p>}
            {v.note && <p className="pdf-note">{v.note}</p>}
          </div>
          <Img id={v.photo} photos={photos} />
        </Block>
      );
    });
  }

  /* what do I do */
  heading('h-whatdo', 'What do I do?', '🫶 For the hard moments');
  [...WHAT_DO.map((w) => ({ ...w, mine: state.whatdo[w.id] })), ...(state.whatdo.custom || [])].forEach((w) =>
    blocks.push(
      <Block key={`w-${w.id}`}>
        <p>
          <em>{w.feeling}</em> <strong>{w.icon} {w.action}</strong>
        </p>
        {w.mine && <p className="pdf-note">{w.mine}</p>}
      </Block>
    )
  );

  /* survival */
  const s = state.survival;
  const transport = TRANSPORT.filter((t) => s.transport?.[t.id]?.on);
  if (s.grocery || s.groceryNote || transport.length || s.essentials?.length) {
    heading('h-survival', 'Survival mode', '🧭 Just the basics');
    blocks.push(
      <Block key="survival">
        {(s.grocery || s.groceryNote) && (
          <p>
            <strong>🛒 Groceries:</strong> {s.grocery} {s.groceryNote && <span className="pdf-muted">— {s.groceryNote}</span>}
          </p>
        )}
        {transport.map((t) => (
          <p key={t.id}>
            <strong>{t.icon} {t.label}:</strong> {s.transport[t.id].note}
          </p>
        ))}
        {(s.essentials || []).map((e) => (
          <p key={e.id}>
            <strong>{e.label}:</strong> {e.where}
          </p>
        ))}
      </Block>
    );
  }

  /* dressing */
  const dr = state.dressing;
  if (dr.looks?.length || dr.colors || dr.ideas) {
    heading('h-dressing', 'Dopamine dressing', '👗 Dress up to make yourself happy');
    if (dr.looks?.length)
      blocks.push(
        <Block key="looks" className="pdf-looks">
          {dr.looks.map((id) => <Img key={id} id={id} photos={photos} />)}
        </Block>
      );
    blocks.push(
      <Block key="dressing-notes">
        {dr.colors && <p><strong>Colors I want to wear more:</strong> {dr.colors}</p>}
        {dr.ideas && <p><strong>Outfit ideas:</strong> {dr.ideas}</p>}
      </Block>
    );
  }

  /* home */
  const h = state.home;
  heading('h-home', 'Building a home', '🏡 Decorating your place');
  blocks.push(
    <Block key="decor">
      {DECOR.map((d) => (
        <p key={d.id}>
          {h[d.id]?.done ? '☑' : '☐'} <strong>{d.icon} {d.label}</strong>
          {h[d.id]?.note ? <span className="pdf-muted"> — {h[d.id].note}</span> : ''}
        </p>
      ))}
    </Block>
  );
  if (h.before || h.after)
    blocks.push(
      <Block key="before-after" className="pdf-looks two">
        {h.before && <div><p className="pdf-muted">Before</p><Img id={h.before} photos={photos} /></div>}
        {h.after && <div><p className="pdf-muted">After</p><Img id={h.after} photos={photos} /></div>}
      </Block>
    );

  /* quests */
  heading('h-quests', 'Quests', '📜 Pathways');
  QUESTS.forEach((q) => {
    const qs = state.quests[q.id] || {};
    const done = q.stops.filter((_, i) => qs.done?.[i]).length;
    blocks.push(
      <Block key={`q-${q.id}`}>
        <h3>
          {q.icon} Feeling {q.mood.toLowerCase()} <span className="pdf-muted">· {done}/{q.stops.length} stops</span>
        </h3>
        {q.stops.map((st, i) => (
          <p key={i} className="pdf-muted">
            {qs.done?.[i] ? '☑' : '☐'} {st.task}
          </p>
        ))}
        {qs.note && <p className="pdf-note">{qs.note}</p>}
      </Block>
    );
  });

  return <div className="pdf-root">{blocks}</div>;
}

function collectPhotoIds(state) {
  const ids = new Set();
  const walk = (o) => {
    if (typeof o === 'string') ids.add(o);
    else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  };
  walk(state);
  return ids;
}

export async function downloadPdf(state) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas')]);

  // photos from this device → data URLs for the PDF
  const photos = {};
  for (const id of collectPhotoIds(state)) {
    try {
      const b = await getPhoto(id);
      if (b) photos[id] = await blobToDataUrl(b);
    } catch {
      /* not a photo id */
    }
  }

  const host = document.createElement('div');
  host.className = 'pdf-host';
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() => root.render(<PrintView state={state} photos={photos} />));

  try {
    await document.fonts?.ready;
    await Promise.all([...host.querySelectorAll('img')].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))));

    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, H = 297, M = 14;
    const usableW = W - M * 2;
    const bottom = H - M - 6;
    let y = M;
    let page = 1;

    const paint = () => {
      pdf.setFillColor(PAGE_BG);
      pdf.rect(0, 0, W, H, 'F');
    };
    const newPage = () => {
      pdf.addPage();
      paint();
      page++;
      y = M;
    };
    paint();

    for (const el of host.querySelectorAll('.pdf-block')) {
      const canvas = await html2canvas(el, { scale: 2, backgroundColor: PAGE_BG, logging: false });
      const pxPerMm = canvas.width / usableW;
      let hMm = canvas.height / pxPerMm;
      const isHeading = el.classList.contains('pdf-heading');
      // keep headings with what follows, and start each heading on a fresh line of space
      if (y + hMm > bottom || (isHeading && y + hMm + 30 > bottom)) newPage();

      if (hMm <= bottom - M) {
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', M, y, usableW, hMm);
        y += hMm + 2;
      } else {
        // a very tall block: slice it across pages
        let offset = 0;
        while (offset < canvas.height) {
          const sliceMm = Math.min(bottom - y, (canvas.height - offset) / pxPerMm);
          const slicePx = Math.round(sliceMm * pxPerMm);
          const part = document.createElement('canvas');
          part.width = canvas.width;
          part.height = slicePx;
          part.getContext('2d').drawImage(canvas, 0, offset, canvas.width, slicePx, 0, 0, canvas.width, slicePx);
          pdf.addImage(part.toDataURL('image/jpeg', 0.9), 'JPEG', M, y, usableW, sliceMm);
          offset += slicePx;
          y += sliceMm;
          if (offset < canvas.height) newPage();
        }
        y += 2;
      }
    }

    for (let i = 1; i <= page; i++) {
      pdf.setPage(i);
      pdf.setFontSize(9);
      pdf.setTextColor('#9a8a7a');
      pdf.text(`Noor  ·  ${i} / ${page}`, W / 2, H - 8, { align: 'center' });
    }

    const url = URL.createObjectURL(pdf.output('blob'));
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-workbook-${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } finally {
    root.unmount();
    host.remove();
  }
}

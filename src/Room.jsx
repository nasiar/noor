import LightRays from './components/rb/LightRays';
import Magnet from './components/rb/Magnet';

// A hand-drawn living room. Every object you can click is a <Hotspot>.

function Hotspot({ label, target, onGo, lx, ly, dot, children }) {
  const w = label.length * 9.2 + 34;
  const go = () => onGo(target);
  return (
    <g
      className="hotspot"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={go}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go())}
    >
      {children}
      {dot && (
        <g className="hs-dot" transform={`translate(${dot[0]} ${dot[1]})`}>
          <circle r="13" className="hs-dot-ring" />
          <circle r="5.5" className="hs-dot-core" />
        </g>
      )}
      <g className="hs-label" transform={`translate(${lx - w / 2} ${ly})`}>
        <rect width={w} height="34" rx="17" />
        <text x={w / 2} y="22.5" textAnchor="middle">
          {label}
        </text>
      </g>
    </g>
  );
}

// deterministic "random" so the books don't reshuffle on every render
const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const BOOK_COLORS = ['#c8693f', '#e2b04a', '#6f8f7a', '#2d4a6b', '#9b5a76', '#e9d8bd', '#b5443b', '#87a7b8', '#5b4636', '#d68a6e'];

function Books({ x0, x1, y, seed }) {
  const r = rand(seed);
  const out = [];
  let x = x0;
  let i = 0;
  while (x < x1 - 14) {
    const w = 12 + Math.floor(r() * 14);
    const h = 58 + Math.floor(r() * 26);
    const c = BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)];
    const lean = i > 2 && r() > 0.88 && x + w + 30 < x1;
    out.push(
      <g key={i} transform={lean ? `rotate(-12 ${x + w} ${y})` : undefined}>
        <rect x={x} y={y - h} width={w} height={h} rx="2" fill={c} />
        <rect x={x + 2} y={y - h + 10} width={w - 4} height="3" fill="#fff" opacity=".35" />
        <rect x={x + 2} y={y - 16} width={w - 4} height="2" fill="#000" opacity=".15" />
      </g>
    );
    x += w + (lean ? 14 : 2);
    i++;
    if (r() > 0.86) x += 18;
  }
  return <g>{out}</g>;
}

function Leaf({ x, y, s = 1, rot = 0, fill = '#5f9a55' }) {
  return (
    <path
      d="M0 0 C -9 -6 -11 -16 -5 -21 C -2 -23 0 -20 0 -18 C 0 -20 2 -23 5 -21 C 11 -16 9 -6 0 0 Z"
      fill={fill}
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    />
  );
}

function Pothos() {
  // vines trailing from the top of the bookshelf
  const vines = [
    { d: 'M232 196 C 268 230 276 300 262 360 C 252 410 270 460 262 520', leaves: [[248, 216, 20], [268, 256, -30], [271, 300, 40], [262, 344, -20], [256, 392, 30], [266, 440, -35], [264, 486, 25], [262, 520, 0]] },
    { d: 'M214 198 C 200 240 214 300 196 330', leaves: [[208, 222, -40], [206, 262, 30], [204, 300, -20], [196, 330, 10]] },
    { d: 'M248 198 C 300 214 310 252 300 300 C 294 340 306 380 298 410', leaves: [[276, 208, 60], [302, 240, -20], [302, 284, 30], [298, 330, -30], [302, 372, 20], [298, 410, 0]] },
  ];
  return (
    <g>
      {vines.map((v, i) => (
        <g key={i}>
          <path d={v.d} stroke="#4b7a42" strokeWidth="2.5" fill="none" />
          {v.leaves.map(([x, y, r], j) => (
            <Leaf key={j} x={x} y={y + 18} rot={r} s={1.05} fill={j % 2 ? '#7fb06a' : '#5f9a55'} />
          ))}
        </g>
      ))}
      {/* pot */}
      <path d="M200 166 H262 L256 202 H206 Z" fill="#e9d8bd" />
      <rect x="196" y="160" width="70" height="10" rx="3" fill="#f3e6d0" />
      <path d="M206 182 H256" stroke="#c8693f" strokeWidth="3" />
      {/* leaves on top */}
      <Leaf x={216} y={166} rot={-40} s={1.2} />
      <Leaf x={232} y={162} rot={5} s={1.3} fill="#7fb06a" />
      <Leaf x={248} y={166} rot={45} s={1.2} />
    </g>
  );
}

function BirdOfParadise() {
  const leaves = [
    { stem: 'M325 690 C 318 560 300 470 282 400', leaf: 'M282 400 C 250 360 248 300 268 260 C 290 290 300 350 282 400 Z' },
    { stem: 'M330 690 C 336 560 350 450 372 360', leaf: 'M372 360 C 380 300 412 262 446 252 C 436 300 410 344 372 360 Z' },
    { stem: 'M328 690 C 326 560 328 430 330 330', leaf: 'M330 330 C 306 280 312 220 334 190 C 352 230 352 290 330 330 Z' },
    { stem: 'M332 690 C 350 600 380 520 410 470', leaf: 'M410 470 C 430 420 470 400 500 404 C 484 444 448 470 410 470 Z' },
    { stem: 'M322 690 C 300 610 276 560 250 520', leaf: 'M250 520 C 216 500 200 460 206 428 C 236 440 252 480 250 520 Z' },
  ];
  return (
    <g>
      {leaves.map((l, i) => (
        <g key={i}>
          <path d={l.stem} stroke="#3f6b3c" strokeWidth="4" fill="none" />
          <path d={l.leaf} fill={i % 2 ? '#4f8a4c' : '#3f7a44'} />
          <path d={l.leaf} fill="none" stroke="#2f5e33" strokeWidth="1.2" opacity=".5" />
        </g>
      ))}
      {/* the bird: orange crest + blue tongue */}
      <g transform="translate(346 300)">
        <path d="M0 0 L46 -8 L10 8 Z" fill="#3f6b3c" />
        <path d="M14 -2 L40 -46 L30 -6 Z" fill="#f08a24" />
        <path d="M20 -4 L58 -38 L34 -4 Z" fill="#f6a93b" />
        <path d="M26 -5 L64 -24 L40 -4 Z" fill="#e8742a" />
        <path d="M30 -4 L56 -14 L42 0 Z" fill="#3f5fb0" />
      </g>
      <g transform="translate(300 368) scale(-0.8 0.8)">
        <path d="M0 0 L46 -8 L10 8 Z" fill="#3f6b3c" />
        <path d="M14 -2 L40 -46 L30 -6 Z" fill="#f08a24" />
        <path d="M20 -4 L58 -38 L34 -4 Z" fill="#f6a93b" />
        <path d="M30 -4 L56 -14 L42 0 Z" fill="#3f5fb0" />
      </g>
      {/* pot */}
      <path d="M290 676 H366 L356 720 H300 Z" fill="#c8693f" />
      <rect x="284" y="668" width="88" height="14" rx="4" fill="#d9825a" />
    </g>
  );
}

function Anchor({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#f6ead6" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="0" cy="-24" r="6" />
      <path d="M0 -18 V22" />
      <path d="M-12 -8 H12" />
      <path d="M-20 8 C -18 22 -8 26 0 26 C 8 26 18 22 20 8" />
      <path d="M-24 12 L-20 6 L-15 12" />
      <path d="M24 12 L20 6 L15 12" />
    </g>
  );
}

export default function Room({ onGo, city }) {
  return (
    <div className="room-scroll">
      <div className="room">
        <svg viewBox="0 0 1600 1000" className="room-svg" role="img" aria-labelledby="room-title">
          <title id="room-title">A sunlit living room. Click the objects to open each part of the workbook.</title>
          <defs>
            <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fbefdc" />
              <stop offset="1" stopColor="#f2dcc0" />
            </linearGradient>
            <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c99464" />
              <stop offset="1" stopColor="#a66f42" />
            </linearGradient>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9fd3ec" />
              <stop offset=".6" stopColor="#d7ecf2" />
              <stop offset="1" stopColor="#ffe5bd" />
            </linearGradient>
            <radialGradient id="sun">
              <stop offset="0" stopColor="#fffbe6" />
              <stop offset=".35" stopColor="#fff0b3" stopOpacity=".9" />
              <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lampGlow">
              <stop offset="0" stopColor="#ffd98a" stopOpacity=".85" />
              <stop offset=".5" stopColor="#ffcf7a" stopOpacity=".28" />
              <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sunPatch" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff3c9" stopOpacity=".7" />
              <stop offset="1" stopColor="#fff3c9" stopOpacity=".1" />
            </linearGradient>
            <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff6e2" />
              <stop offset="1" stopColor="#f7d79a" />
            </linearGradient>
            <linearGradient id="couch" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7d9c86" />
              <stop offset="1" stopColor="#5f806b" />
            </linearGradient>
            <pattern id="tiles" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="#f7efe3" />
              <path d="M0 0 H40 M0 0 V40" stroke="#e6d6bf" strokeWidth="2" />
            </pattern>
            <clipPath id="glass">
              <path d="M358 548 V210 A112 112 0 0 1 582 210 V548 Z" />
            </clipPath>
          </defs>

          {/* ---------- walls & floor ---------- */}
          <rect width="1600" height="720" fill="url(#wall)" />
          <rect x="1030" y="270" width="430" height="290" fill="url(#tiles)" />
          <rect y="704" width="1600" height="16" fill="#ead3b2" />
          <rect y="720" width="1600" height="280" fill="url(#floor)" />
          {[770, 830, 900, 980].map((y) => (
            <path key={y} d={`M0 ${y} H1600`} stroke="#8e5c34" strokeOpacity=".25" strokeWidth="2" />
          ))}
          {/* sunlight falling across the floor */}
          <polygon points="360,720 600,720 900,1000 470,1000" fill="url(#sunPatch)" className="sunpatch" />
          <polygon points="590,560 600,560 600,720 590,720" fill="#fff3c9" opacity=".3" />

          {/* ---------- window → Building a home ---------- */}
          <Hotspot label="Building a home" target="home" onGo={onGo} lx={470} ly={30} dot={[560, 120]}>
            <path d="M340 562 V210 A130 130 0 0 1 600 210 V562 Z" fill="#fffaf1" />
            <path d="M358 548 V210 A112 112 0 0 1 582 210 V548 Z" fill="url(#sky)" />
            <g clipPath="url(#glass)">
              <circle cx="520" cy="200" r="120" fill="url(#sun)" className="sun-glow" />
              <circle cx="520" cy="200" r="30" fill="#fff6cf" />
              {/* a new city on the horizon */}
              <path
                d="M358 548 V470 H380 V440 H396 V470 H410 V420 H436 V400 H446 V420 H458 V470 H470 V450 H492 V430 H500 V410 H510 V430 H520 V470 H534 V446 H556 V470 H582 V548 Z"
                fill="#a9c3d3"
              />
              <path d="M358 548 V500 H400 V488 H440 V500 H480 V492 H530 V500 H582 V548 Z" fill="#8fadc0" />
              <path d="M380 300 q 10 -8 20 0 q 8 -6 16 0" stroke="#fff" strokeWidth="3" fill="none" opacity=".8" />
            </g>
            <path d="M470 98 V548 M358 330 H582" stroke="#fffaf1" strokeWidth="9" />
            <rect x="324" y="556" width="292" height="16" rx="4" fill="#f3e2c8" />
            {/* sheer curtains */}
            <path d="M318 60 C 340 200 300 380 330 560 L 312 560 C 296 380 320 200 300 60 Z" fill="#fff" opacity=".7" />
            <path d="M622 60 C 600 200 640 380 610 560 L 628 560 C 644 380 620 200 640 60 Z" fill="#fff" opacity=".7" />
            <rect x="290" y="52" width="360" height="8" rx="4" fill="#b88b5a" />
            {/* little trinkets on the sill */}
            <circle cx="380" cy="548" r="8" fill="#e2b04a" />
            <path d="M548 556 q 10 -22 22 0 Z" fill="#f3b6a5" />
          </Hotspot>

          {/* ---------- art → Museums ---------- */}
          <Hotspot label="Museums & galleries" target="museums" onGo={onGo} lx={770} ly={98} dot={[880, 150]}>
            <rect x="670" y="140" width="200" height="250" fill="#c9a25a" />
            <rect x="682" y="152" width="176" height="226" fill="#fbf4e6" />
            <rect x="700" y="170" width="140" height="190" fill="#f4dfc4" />
            <path d="M712 360 V280 A58 58 0 0 1 828 280 V360 Z" fill="#c8693f" />
            <path d="M736 360 V290 A34 34 0 0 1 804 290 V360 Z" fill="#f4dfc4" />
            <circle cx="770" cy="214" r="22" fill="#e2b04a" />
            <path d="M700 336 C 730 316 760 352 790 332 C 810 318 828 330 840 324 V360 H700 Z" fill="#6f8f7a" />
            <rect x="670" y="140" width="200" height="250" fill="none" stroke="#a88442" strokeWidth="2" />
          </Hotspot>

          {/* ---------- bookshelf → Bookstores ---------- */}
          <Hotspot label="Bookstores" target="bookstores" onGo={onGo} lx={165} ly={128} dot={[70, 236]}>
            <rect x="36" y="200" width="252" height="508" rx="6" fill="#8a5a3b" />
            <rect x="50" y="212" width="224" height="482" fill="#6e4329" />
            {[312, 418, 524, 630].map((y) => (
              <rect key={y} x="44" y={y} width="236" height="12" fill="#a06a45" />
            ))}
            <Books x0={54} x1={270} y={312} seed={7} />
            <Books x0={54} x1={210} y={418} seed={23} />
            <Books x0={88} x1={270} y={524} seed={41} />
            <Books x0={54} x1={270} y={630} seed={99} />
            <Books x0={54} x1={270} y={694} seed={5} />
            {/* a candle and a small vase among the books */}
            <rect x="226" y="390" width="20" height="28" rx="3" fill="#f6ead6" />
            <path d="M236 378 q 6 6 0 12 q -6 -6 0 -12" fill="#f6a93b" className="flame" />
            <path d="M58 524 q -6 -30 14 -40 q 20 10 14 40 Z" fill="#87a7b8" />
            <rect x="36" y="196" width="252" height="10" rx="4" fill="#a06a45" />
          </Hotspot>

          {/* ---------- plants → Outdoors ---------- */}
          <Hotspot label="Parks & the outdoors" target="outdoors" onGo={onGo} lx={340} ly={600} dot={[300, 250]}>
            <Pothos />
            <BirdOfParadise />
          </Hotspot>

          {/* ---------- lamp glow (behind the couch) ---------- */}
          <circle cx="960" cy="300" r="260" fill="url(#lampGlow)" className="lamp-glow" pointerEvents="none" />

          {/* ---------- couch ---------- */}
          <g>
            <rect x="380" y="500" width="540" height="150" rx="34" fill="url(#couch)" />
            <rect x="408" y="520" width="158" height="112" rx="22" fill="#86a58f" />
            <rect x="571" y="520" width="158" height="112" rx="22" fill="#86a58f" />
            <rect x="734" y="520" width="158" height="112" rx="22" fill="#86a58f" />
            <rect x="372" y="612" width="556" height="78" rx="22" fill="#6f907a" />
            <rect x="352" y="560" width="64" height="136" rx="30" fill="#5f806b" />
            <rect x="884" y="560" width="64" height="136" rx="30" fill="#5f806b" />
            <rect x="388" y="694" width="14" height="22" rx="3" fill="#5b4636" />
            <rect x="898" y="694" width="14" height="22" rx="3" fill="#5b4636" />
            {/* throw blanket */}
            <path d="M780 560 C 800 600 790 640 812 700 L 870 700 C 860 650 870 600 858 556 Z" fill="#e2b04a" opacity=".9" />
            <path d="M790 600 H866 M796 640 H868" stroke="#c8693f" strokeWidth="4" opacity=".6" />
            {/* other pillows */}
            <rect x="420" y="548" width="92" height="84" rx="20" fill="#c8693f" transform="rotate(-10 466 590)" />
            <rect x="528" y="552" width="86" height="80" rx="20" fill="#f3e6d0" transform="rotate(6 571 592)" />
            <circle cx="556" cy="578" r="5" fill="#c8693f" />
            <circle cx="584" cy="598" r="5" fill="#c8693f" />
            <circle cx="560" cy="610" r="5" fill="#c8693f" />
          </g>

          {/* ---------- anchor pillow → Anchors ---------- */}
          <Hotspot label="My anchors" target="anchors" onGo={onGo} lx={680} ly={462} dot={[720, 540]}>
            <g transform="rotate(-6 680 592)">
              <rect x="630" y="540" width="100" height="100" rx="22" fill="#2d4a6b" />
              <rect x="638" y="548" width="84" height="84" rx="16" fill="none" stroke="#f6ead6" strokeWidth="2" strokeDasharray="4 6" opacity=".6" />
              <Anchor x={680} y={590} s={1.05} />
            </g>
          </Hotspot>

          {/* ---------- lamp → Crafts, hobbies & shows ---------- */}
          <Hotspot label="Crafts, hobbies & shows" target="crafts" onGo={onGo} lx={980} ly={150} dot={[1010, 260]}>
            <rect x="930" y="230" width="60" height="480" fill="transparent" />
            <ellipse cx="960" cy="712" rx="42" ry="10" fill="#5b4636" />
            <path d="M960 712 V330" stroke="#b8893f" strokeWidth="7" strokeLinecap="round" />
            <circle cx="960" cy="520" r="7" fill="#b8893f" />
            {/* light spilling out the bottom */}
            <path d="M902 312 L1018 312 L1060 520 L860 520 Z" fill="#ffe3a0" opacity=".22" className="lamp-cone" />
            {/* scalloped, pleated shade */}
            <path
              d="M918 236 H1002 L1030 314 C 1022 322 1014 314 1006 322 C 998 314 990 322 982 314 C 974 322 966 314 960 322 C 954 314 946 322 938 314 C 930 322 922 314 914 322 C 906 314 898 322 890 314 Z"
              fill="url(#shade)"
              stroke="#e0b26a"
              strokeWidth="2"
            />
            {[930, 945, 960, 975, 990].map((x, i) => (
              <path key={x} d={`M${x} 238 L${x + (i - 2) * 9} 316`} stroke="#e6bf7e" strokeWidth="1.5" opacity=".8" />
            ))}
            <ellipse cx="960" cy="236" rx="42" ry="6" fill="#fff2d8" />
            <circle cx="960" cy="226" r="6" fill="#b8893f" />
            <path d="M988 322 V350" stroke="#c8693f" strokeWidth="2" />
            <circle cx="988" cy="354" r="5" fill="#c8693f" />
          </Hotspot>

          {/* ---------- rug & coffee table ---------- */}
          <ellipse cx="660" cy="860" rx="380" ry="96" fill="#d9a48a" />
          <ellipse cx="660" cy="860" rx="348" ry="80" fill="none" stroke="#f6ead6" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
          <ellipse cx="660" cy="860" rx="300" ry="62" fill="none" stroke="#c8693f" strokeWidth="3" opacity=".5" />
          <rect x="500" y="808" width="12" height="52" fill="#6e4329" />
          <rect x="808" y="808" width="12" height="52" fill="#6e4329" />
          <rect x="478" y="790" width="364" height="24" rx="12" fill="#8a5a3b" />
          <rect x="478" y="790" width="364" height="8" rx="4" fill="#a06a45" />

          {/* ---------- Quests book ---------- */}
          <Hotspot label="Quests" target="quests" onGo={onGo} lx={590} ly={690} dot={[640, 752]}>
            <ellipse cx="590" cy="790" rx="90" ry="14" fill="#ffe08a" opacity=".35" className="quest-glow" />
            <path d="M518 790 L540 744 H670 L654 790 Z" fill="#f6ead6" />
            <path d="M516 784 L538 738 H668 L652 784 Z" fill="#7b3f61" />
            <path d="M528 776 L546 746 H656" stroke="#e2b04a" strokeWidth="2" fill="none" />
            <text x="594" y="770" textAnchor="middle" className="quest-title">
              Quests
            </text>
            <path d="M640 784 L636 806 L644 800 L650 806 L652 784 Z" fill="#e2b04a" />
          </Hotspot>

          {/* ---------- sketchbook & paints → What do I do? ---------- */}
          <Hotspot label="What do I do?" target="whatdo" onGo={onGo} lx={760} ly={660} dot={[800, 726]}>
            <path d="M688 790 L704 760 H790 L778 790 Z" fill="#fffaf1" stroke="#e6d6bf" />
            <circle cx="720" cy="774" r="6" fill="#c8693f" />
            <circle cx="738" cy="770" r="6" fill="#e2b04a" />
            <circle cx="756" cy="776" r="6" fill="#3f5fb0" />
            <circle cx="768" cy="768" r="5" fill="#6f8f7a" />
            <rect x="800" y="744" width="30" height="46" rx="5" fill="#87a7b8" />
            <path d="M806 744 L798 706 M814 744 L816 700 M822 744 L834 708" stroke="#5b4636" strokeWidth="3" strokeLinecap="round" />
            <circle cx="798" cy="704" r="4" fill="#c8693f" />
            <circle cx="816" cy="698" r="4" fill="#e2b04a" />
            <circle cx="834" cy="706" r="4" fill="#9b5a76" />
          </Hotspot>

          {/* ---------- kitchen ---------- */}
          <rect x="1040" y="100" width="410" height="170" rx="6" fill="#e7d6bd" />
          <rect x="1052" y="112" width="122" height="146" rx="4" fill="#efe2cd" />
          <rect x="1184" y="112" width="122" height="146" rx="4" fill="#efe2cd" />
          <rect x="1316" y="112" width="122" height="146" rx="4" fill="#efe2cd" />
          {[1160, 1196, 1424].map((x) => (
            <rect key={x} x={x} y="212" width="5" height="30" rx="2" fill="#b8893f" />
          ))}
          {/* open shelf with jars */}
          <rect x="1060" y="380" width="200" height="8" rx="3" fill="#a06a45" />
          <rect x="1072" y="346" width="28" height="34" rx="6" fill="#fff" opacity=".7" />
          <rect x="1076" y="360" width="20" height="18" rx="3" fill="#c99464" />
          <rect x="1110" y="336" width="30" height="44" rx="6" fill="#fff" opacity=".7" />
          <rect x="1114" y="356" width="22" height="22" rx="3" fill="#f3e6d0" />
          <path d="M1170 380 q -4 -30 14 -36 q 18 6 14 36 Z" fill="#6f8f7a" />
          <rect x="1220" y="352" width="26" height="28" rx="4" fill="#c8693f" />
          <rect x="1040" y="560" width="420" height="20" rx="4" fill="#f6f0e6" />
          <rect x="1040" y="578" width="420" height="4" fill="#d8cbb6" />
          <rect x="1046" y="582" width="408" height="124" fill="#b9805a" />
          {[1052, 1188, 1324].map((x) => (
            <g key={x}>
              <rect x={x} y="592" width="124" height="104" rx="4" fill="#c99464" />
              <rect x={x + 54} y="604" width="16" height="5" rx="2" fill="#6e4329" />
            </g>
          ))}

          {/* ---------- coffee → Cafés ---------- */}
          <Hotspot label="Cafés" target="cafes" onGo={onGo} lx={1116} ly={420} dot={[1086, 470]}>
            <g transform="translate(-24 0)">
            <rect x="1066" y="470" width="150" height="90" fill="transparent" />
            {/* moka pot */}
            <path d="M1082 560 L1088 520 H1124 L1130 560 Z" fill="#a9a9b0" />
            <path d="M1086 518 L1092 488 H1120 L1126 518 Z" fill="#c4c4ca" />
            <path d="M1092 488 L1106 476 L1120 488 Z" fill="#8f8f96" />
            <path d="M1126 496 C 1146 496 1146 520 1128 524" stroke="#3a3a3f" strokeWidth="6" fill="none" />
            <rect x="1084" y="516" width="44" height="6" fill="#8f8f96" />
            {/* mug */}
            <rect x="1150" y="514" width="48" height="46" rx="8" fill="#c8693f" />
            <path d="M1198 526 C 1216 526 1216 550 1198 550" stroke="#c8693f" strokeWidth="7" fill="none" />
            <ellipse cx="1174" cy="516" rx="22" ry="5" fill="#6b3f24" />
            <path d="M1166 504 C 1158 492 1172 484 1164 470" className="steam" />
            <path d="M1180 504 C 1172 490 1188 482 1180 464" className="steam s2" />
            </g>
          </Hotspot>

          {/* ---------- katsu → Restaurants ---------- */}
          <Hotspot label="Restaurants" target="restaurants" onGo={onGo} lx={1290} ly={440} dot={[1350, 506]}>
            <g transform="translate(-36 0)">
            <ellipse cx="1330" cy="556" rx="92" ry="16" fill="#d8cbb6" />
            <ellipse cx="1330" cy="550" rx="88" ry="17" fill="#fffdf8" />
            <ellipse cx="1330" cy="548" rx="66" ry="11" fill="#f3ede2" />
            {/* shredded cabbage */}
            <path d="M1262 546 q 8 -14 16 -4 q 6 -12 14 -2 q 6 -10 12 0" stroke="#b9d88a" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M1270 550 q 10 -8 18 0" stroke="#d3eaa8" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* katsu slices */}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`rotate(${-8 + i * 2} ${1306 + i * 20} 538)`}>
                <rect x={1296 + i * 20} y="522" width="19" height="28" rx="5" fill="#d9952f" />
                <rect x={1298 + i * 20} y="524" width="15" height="6" rx="3" fill="#f2c25e" />
                <rect x={1299 + i * 20} y="532" width="13" height="14" rx="2" fill="#f7ead2" opacity=".5" />
              </g>
            ))}
            <path d="M1300 530 C 1320 520 1340 540 1360 526 C 1372 520 1384 530 1392 524" stroke="#5a2e17" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M1394 546 L1412 532 L1410 552 Z" fill="#f7e36b" />
            <path d="M1236 568 L1296 558 M1238 574 L1298 564" stroke="#6e4329" strokeWidth="4" strokeLinecap="round" />
            </g>
          </Hotspot>

          {/* ---------- closet → Dopamine dressing ---------- */}
          <Hotspot label="Dopamine dressing" target="dressing" onGo={onGo} lx={1500} ly={110} dot={[1572, 210]}>
            <rect x="1468" y="160" width="132" height="548" fill="#e3c4a2" />
            <rect x="1478" y="174" width="122" height="520" fill="#6e4329" />
            <path d="M1478 196 H1600" stroke="#b8893f" strokeWidth="4" />
            {[
              ['#e86f8f', 1486, 'M0 0 L-16 40 V170 H16 V40 Z'],
              ['#e2b04a', 1514, 'M0 0 L-18 30 L-14 120 H14 L18 30 Z'],
              ['#3f9a92', 1540, 'M0 0 L-14 40 L-22 210 H22 L14 40 Z'],
              ['#9b5a76', 1568, 'M0 0 L-16 34 V150 H16 V34 Z'],
              ['#f3e6d0', 1592, 'M0 0 L-14 36 V180 H14 V36 Z'],
            ].map(([c, x, d], i) => (
              <g key={i} transform={`translate(${x} 200)`}>
                <path d="M0 -6 q -6 0 -6 -6" stroke="#b8893f" strokeWidth="2" fill="none" />
                <path d={d} fill={c} />
                {i === 4 &&
                  [40, 80, 120, 160].map((y) => <circle key={y} cx={(y % 3) * 4 - 4} cy={y} r="4" fill="#c8693f" />)}
              </g>
            ))}
            <rect x="1484" y="640" width="40" height="22" rx="6" fill="#c8693f" />
            <rect x="1532" y="644" width="40" height="18" rx="6" fill="#2d4a6b" />
            {/* open door */}
            <path d="M1468 160 L1408 140 V730 L1468 708 Z" fill="#ead3b2" stroke="#d1b48d" strokeWidth="2" />
            <path d="M1420 180 L1456 190 V420 L1420 414 Z M1420 444 L1456 448 V680 L1420 690 Z" fill="none" stroke="#d1b48d" strokeWidth="2" />
            <circle cx="1450" cy="432" r="5" fill="#b8893f" />
          </Hotspot>

          {/* a little welcome sign for the city */}
          <g transform="translate(1250 300)" pointerEvents="none">
            <rect x="-66" y="-22" width="132" height="44" rx="8" fill="#fffaf1" stroke="#e0b26a" strokeWidth="2" />
            <text y="6" textAnchor="middle" className="city-sign">
              {city.trim() ? `home: ${city.trim().split(',')[0]}`.slice(0, 18) : 'home, sweet home'}
            </text>
          </g>
        </svg>

        <div className="rays" aria-hidden="true">
          <LightRays
            raysOrigin="top-left"
            raysColor="#ffe2a8"
            raysSpeed={0.6}
            lightSpread={0.9}
            rayLength={2.2}
            glow={0.5}
            haze={0.2}
            intensity={0.75}
            followMouse
            mouseInfluence={0.06}
            cursorShadow={false}
            clickPulse={false}
            lightMode
          />
        </div>

        <div className="survival-fab">
          <Magnet padding={80} magnetStrength={3}>
            <button className="btn-survival" onClick={() => onGo('survival')}>
              <span aria-hidden="true">🧭</span> Survival mode
            </button>
          </Magnet>
        </div>
      </div>
    </div>
  );
}

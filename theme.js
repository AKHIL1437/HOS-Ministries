(() => {
const root = document.documentElement, H = window.HOS;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- palettes: light = light colours, dark = dark colours ----------
const PAL = {
  royal: {
    light: { bg: '#fbf5e6', card: '#ffffff', text: '#1d1840', muted: '#6b6590', line: '#e6dcc4', title: '#3b1a8f', a1: '#2a1470', a2: '#6a2fb5', gold: '#c99a2e' },
    dark:  { bg: '#0b0a1f', card: '#16143a', text: '#efeaff', muted: '#a49fcf', line: '#2a2760', title: '#f5c542', a1: '#2a1a7a', a2: '#5b2fc0', gold: '#f5c542' }
  },
  christmas: {
    light: { bg: '#e8effa', card: '#ffffff', text: '#16213a', muted: '#586a88', line: '#c9d8ef', title: '#1f3a8a', a1: '#233d8f', a2: '#4a6fd0', gold: '#d4a017' },
    dark:  { bg: '#070c2b', card: '#111a48', text: '#f1f4ff', muted: '#9aa7d6', line: '#26316b', title: '#ffcf70', a1: '#1b2a72', a2: '#3b3394', gold: '#ffcf70' }
  },
  easter: {
    light: { bg: '#fff9ec', card: '#ffffff', text: '#2a2140', muted: '#7a6f94', line: '#eadcf5', title: '#7b1fa2', a1: '#7b1fa2', a2: '#c79100', gold: '#e0a800' },
    dark:  { bg: '#120b1c', card: '#1d1230', text: '#fbf3ff', muted: '#b7a6cf', line: '#35254f', title: '#ffe082', a1: '#6a1b9a', a2: '#b88700', gold: '#ffe082' }
  }
};
const mode = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);

function active() {
  const s = H.settings();
  if (s.themeMode && s.themeMode !== 'auto' && PAL[s.themeMode]) return s.themeMode;
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (m === 11 || (m === 0 && day <= 5)) return 'christmas';
  const off = dayDiff(d, H.easter(d.getFullYear()));
  if (off >= -7 && off <= 1) return 'easter';
  return 'royal';
}
const rgba = (h, a) => { try { let x = String(h).replace('#', ''); if (x.length === 3) x = x.split('').map(c => c + c).join(''); const n = parseInt(x, 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; } catch { return h; } };
function effective(m) {
  const s = H.settings(), custom = s.colors && s.colors[m];
  return { ...PAL[active()][m], ...(custom || {}) };
}

// ---------- original night scene for the home banner (church, pines, moon, glowing windows) ----------
function sceneSVG() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let stars = '';
  for (let i = 0; i < 40; i++) stars += `<circle cx="${(rnd() * 400).toFixed(0)}" cy="${(rnd() * 100).toFixed(0)}" r="${(0.5 + rnd() * 1.2).toFixed(1)}" fill="#fff" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"/>`;
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><polygon points="0,-60 18,-26 -18,-26" fill="#0e2a3d"/><polygon points="0,-44 24,-6 -24,-6" fill="#0e2a3d"/><polygon points="0,-26 30,18 -30,18" fill="#0e2a3d"/><polygon points="0,-60 7,-48 -7,-48" fill="#e8f1ff"/><polygon points="0,-44 10,-30 -10,-30" fill="#e8f1ff" opacity=".9"/><polygon points="0,-26 13,-10 -13,-10" fill="#e8f1ff" opacity=".85"/><rect x="-4" y="18" width="8" height="10" fill="#1a1020"/></g>`;
  const win = (x, y, w, h) => `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="26" fill="url(#g)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#ffb74d"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070c28"/><stop offset=".7" stop-color="#26357a"/><stop offset="1" stop-color="#3b4a93"/></linearGradient>
<radialGradient id="g"><stop offset="0" stop-color="#ffb74d" stop-opacity=".8"/><stop offset="1" stop-color="#ffb74d" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="220" fill="url(#s)"/>${stars}
<circle cx="64" cy="40" r="17" fill="#fff4c9"/><circle cx="72" cy="35" r="15" fill="#0d1642"/>
<path d="M0 150 L50 118 L96 140 L160 92 L226 140 L300 108 L400 150 V220 H0Z" fill="#1d2b6b"/>
<path d="M160 92 L147 106 L156 104 L162 110 L170 102 L176 106Z" fill="#dfe9ff"/>
<rect x="250" y="142" width="74" height="50" fill="#2a1f3d"/><polygon points="244,142 287,114 330,142" fill="#1a1230"/>
<polyline points="246,141 287,116 328,141" fill="none" stroke="#eef4ff" stroke-width="4" stroke-linejoin="round"/>
<rect x="274" y="96" width="26" height="46" fill="#2a1f3d"/><polygon points="271,96 287,72 303,96" fill="#1a1230"/>
<polyline points="272,96 287,74 302,96" fill="none" stroke="#eef4ff" stroke-width="3" stroke-linejoin="round"/>
<line x1="287" y1="56" x2="287" y2="74" stroke="#ffcf70" stroke-width="3"/><line x1="280" y1="62" x2="294" y2="62" stroke="#ffcf70" stroke-width="3"/>
${win(259, 154, 12, 20)}${win(303, 154, 12, 20)}${win(282, 104, 10, 16)}
<circle cx="287" cy="178" r="30" fill="url(#g)"/><rect x="279" y="162" width="16" height="30" rx="8" fill="#ffb74d"/>
<path d="M0 192 Q100 172 200 188 T400 182 V220 H0Z" fill="#dfe9ff"/><path d="M0 204 Q120 190 240 202 T400 198 V220 H0Z" fill="#c4d6f5"/>
${pine(38, 178, 1)}${pine(78, 186, .65)}${pine(8, 190, .7)}${pine(362, 180, 1.1)}${pine(228, 188, .6)}${pine(336, 188, .55)}
</svg>`;
}
const SCENE = 'url("data:image/svg+xml,' + encodeURIComponent(sceneSVG()) + '")';

// ---------- effects ----------
const JCB = `<svg viewBox="0 0 230 110" width="100" height="48" aria-hidden="true"><g class="bob">
<polyline points="170,50 205,22 222,70" fill="none" stroke="#455a64" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M214 66 L228 78 L212 92 Z" fill="#455a64"/>
<rect x="44" y="56" width="132" height="24" rx="7" fill="#f9a825"/><rect x="58" y="40" width="56" height="20" rx="6" fill="#fbc02d"/>
<rect x="104" y="12" width="66" height="50" rx="7" fill="#f9a825"/><rect x="100" y="8" width="74" height="8" rx="4" fill="#37474f"/>
<rect x="111" y="21" width="52" height="32" rx="5" fill="#b3e5fc"/><circle cx="137" cy="42" r="8" fill="#ffcc80"/>
<path d="M128 38 L137 22 L146 38 Z" fill="#d32f2f"/><circle cx="137" cy="21" r="3.5" fill="#fff"/>
<rect x="94" y="24" width="4" height="22" fill="#37474f"/>
<circle class="puff" cx="96" cy="20" r="4" fill="#cfd8dc"/><circle class="puff p2" cx="96" cy="20" r="4" fill="#cfd8dc"/>
<line x1="62" y1="66" x2="22" y2="90" stroke="#455a64" stroke-width="7" stroke-linecap="round"/>
<path d="M4 76 L34 76 L38 108 L2 108 Z" fill="#607d8b" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>
<g class="whl"><circle cx="150" cy="84" r="25" fill="#263238"/><circle cx="150" cy="84" r="11" fill="#fbc02d"/><line x1="150" y1="73" x2="150" y2="95" stroke="#263238" stroke-width="3"/><line x1="139" y1="84" x2="161" y2="84" stroke="#263238" stroke-width="3"/></g>
<g class="whl"><circle cx="68" cy="92" r="16" fill="#263238"/><circle cx="68" cy="92" r="7" fill="#fbc02d"/><line x1="68" y1="85" x2="68" y2="99" stroke="#263238" stroke-width="3"/><line x1="61" y1="92" x2="75" y2="92" stroke="#263238" stroke-width="3"/></g>
</g></svg>`;
const PLOUGH = `<svg viewBox="-12 0 182 120" width="96" height="63" aria-hidden="true"><g class="bob">
<path d="M82 84 A36 36 0 0 1 154 84 L146 84 A28 28 0 0 0 90 84 Z" fill="#8e1b1b"/>
<rect x="44" y="78" width="84" height="12" rx="5" fill="#8e1b1b"/>
<rect x="84" y="28" width="56" height="58" rx="11" fill="#c62828"/>
<rect x="79" y="21" width="66" height="10" rx="5" fill="#8e1b1b"/><path d="M82 21 Q112 12 142 21" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
<rect x="90" y="35" width="44" height="34" rx="8" fill="#bfe9ff" stroke="#7f1010" stroke-width="2.5"/>
<circle cx="112" cy="54" r="9" fill="#ffcc80"/><circle cx="108.5" cy="53" r="1.5" fill="#3e2723"/><circle cx="115.5" cy="53" r="1.5" fill="#3e2723"/>
<path d="M108 58 Q112 62 116 58" fill="none" stroke="#3e2723" stroke-width="1.5" stroke-linecap="round"/><circle cx="105.5" cy="57" r="2" fill="#ff8a80" opacity=".7"/><circle cx="118.5" cy="57" r="2" fill="#ff8a80" opacity=".7"/>
<path d="M103 49 Q112 30 124 46 Z" fill="#e53935"/><rect x="102" y="46" width="22" height="5" rx="2.5" fill="#fff"/><circle cx="124" cy="45" r="3.2" fill="#fff"/>
<rect x="107" y="13" width="10" height="8" rx="2" fill="#37474f"/><circle class="blink" cx="112" cy="11" r="5" fill="#ffb300"/>
<rect x="28" y="52" width="64" height="30" rx="10" fill="#d32f2f"/>
<rect x="36" y="57" width="50" height="5" rx="2.5" fill="#ef5350"/>
<rect x="22" y="58" width="9" height="20" rx="3.5" fill="#455a64"/><line x1="22" y1="64" x2="31" y2="64" stroke="#263238" stroke-width="1.5"/><line x1="22" y1="70" x2="31" y2="70" stroke="#263238" stroke-width="1.5"/>
<circle cx="25" cy="53" r="9" fill="#fff59d" opacity=".45"/><circle cx="25" cy="53" r="4.5" fill="#fff59d" stroke="#f9a825" stroke-width="1.5"/>
<rect x="46" y="30" width="7" height="24" rx="3" fill="#37474f"/><rect x="43" y="27" width="13" height="6" rx="3" fill="#263238"/>
<circle class="puff" cx="49" cy="24" r="4.5" fill="#cfd8dc"/><circle class="puff p2" cx="49" cy="24" r="4.5" fill="#cfd8dc"/>
<circle cx="64" cy="69" r="8" fill="none" stroke="#2e7d32" stroke-width="4"/><circle cx="64" cy="77" r="2.6" fill="#ffeb3b"/><circle cx="58" cy="65" r="1.6" fill="#ff5252"/><circle cx="70" cy="65" r="1.6" fill="#ff5252"/>
<line x1="30" y1="80" x2="12" y2="88" stroke="#607d8b" stroke-width="6" stroke-linecap="round"/>
<path d="M10 58 C-6 72 -6 96 6 112 L26 112 C17 96 17 74 27 60 Z" fill="#ffb300" stroke="#e65100" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M2 72 C-1 84 0 96 7 106" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
<circle class="puff w" cx="10" cy="58" r="5" fill="#fff"/><circle class="puff w p2" cx="14" cy="64" r="4" fill="#fff"/>
<g class="whl"><circle cx="118" cy="82" r="30" fill="#2b2b33"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(0)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(30)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(60)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(90)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(120)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(150)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(180)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(210)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(240)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(270)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(300)"/><rect fill="#1c1c22" x="-3.0" y="-34" width="6" height="7" rx="2" transform="translate(118 82) rotate(330)"/><circle cx="118" cy="82" r="17" fill="#ffc107"/><circle cx="118" cy="82" r="7" fill="#b8860b"/><circle cx="118" cy="71" r="2" fill="#b8860b"/><circle cx="118" cy="93" r="2" fill="#b8860b"/><circle cx="107" cy="82" r="2" fill="#b8860b"/><circle cx="129" cy="82" r="2" fill="#b8860b"/></g>
<g class="whl"><circle cx="52" cy="94" r="18" fill="#2b2b33"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(0)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(40)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(80)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(120)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(160)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(200)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(240)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(280)"/><rect fill="#1c1c22" x="-2.5" y="-20" width="5" height="5" rx="2" transform="translate(52 94) rotate(320)"/><circle cx="52" cy="94" r="10" fill="#ffc107"/><circle cx="52" cy="94" r="4" fill="#b8860b"/></g>
</g></svg>`;
const SANTA = `<svg viewBox="0 0 290 120" width="150" height="62" aria-hidden="true"><g class="bob">
<g class="leg b"><line x1="84" y1="74" x2="92" y2="106" stroke="#7a4a20" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="108" r="3.5" fill="#3e2723"/></g>
<g class="leg a"><line x1="46" y1="74" x2="40" y2="106" stroke="#7a4a20" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="108" r="3.5" fill="#3e2723"/></g>
<path d="M92 56 Q104 50 106 62 Q100 64 96 60 Z" fill="#c68642"/>
<ellipse cx="66" cy="62" rx="28" ry="15" fill="#c68642"/><ellipse cx="66" cy="68" rx="22" ry="8" fill="#e0a869"/>
<path d="M44 40 L52 60 L36 58 Z" fill="#c68642"/><ellipse cx="38" cy="44" rx="14" ry="12" fill="#c68642" transform="rotate(-20 38 44)"/>
<circle cx="30" cy="38" r="11" fill="#c68642"/><ellipse cx="21" cy="42" rx="8" ry="6" fill="#e0a869"/>
<circle cx="14" cy="42" r="3.6" fill="#e53935"/><circle cx="14" cy="42" r="7" fill="#ff5252" opacity=".28"/>
<circle cx="29" cy="34" r="2.2" fill="#3e2723"/><circle cx="29.7" cy="33.3" r=".8" fill="#fff"/>
<ellipse cx="38" cy="26" rx="4" ry="7" fill="#a86a32" transform="rotate(25 38 26)"/>
<path d="M26 28 L22 8 M23 15 L14 11 M25 20 L33 10 M31 14 L40 10" fill="none" stroke="#8d5a2b" stroke-width="3" stroke-linecap="round"/>
<path d="M50 50 Q64 64 80 52" fill="none" stroke="#d32f2f" stroke-width="4"/>
<circle cx="52" cy="53" r="3.2" fill="#ffd54f"/><circle cx="62" cy="60" r="3.2" fill="#ffd54f"/><circle cx="73" cy="59" r="3.2" fill="#ffd54f"/>
<g class="leg a"><line x1="88" y1="74" x2="80" y2="106" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="108" r="3.5" fill="#3e2723"/></g>
<g class="leg b"><line x1="50" y1="74" x2="56" y2="106" stroke="#8d5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="108" r="3.5" fill="#3e2723"/></g>
<path d="M94 60 Q120 70 138 76" fill="none" stroke="#8d6e63" stroke-width="2"/>
<path d="M126 108 Q190 118 276 108" fill="none" stroke="#ffc107" stroke-width="4" stroke-linecap="round"/>
<line x1="160" y1="94" x2="162" y2="112" stroke="#ffc107" stroke-width="3"/><line x1="236" y1="94" x2="238" y2="112" stroke="#ffc107" stroke-width="3"/>
<ellipse cx="250" cy="46" rx="19" ry="23" fill="#2e7d32"/><path d="M236 26 Q250 32 264 26" fill="none" stroke="#ffc107" stroke-width="3.5"/>
<path d="M243 30 L241 12 Q241 6 247 6 Q253 6 253 12" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M243 30 L241 12 Q241 6 247 6 Q253 6 253 12" fill="none" stroke="#e53935" stroke-width="4.5" stroke-dasharray="3 3.5" stroke-linecap="round"/>
<path d="M256 30 L260 12 Q261 7 266 8 Q271 9 270 14" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M256 30 L260 12 Q261 7 266 8 Q271 9 270 14" fill="none" stroke="#e53935" stroke-width="4.5" stroke-dasharray="3 3.5" stroke-linecap="round"/>
<rect x="228" y="20" width="14" height="12" rx="2" fill="#e53935"/><line x1="235" y1="20" x2="235" y2="32" stroke="#ffd54f" stroke-width="3"/>
<ellipse cx="204" cy="56" rx="16" ry="18" fill="#e53935"/><rect x="190" y="58" width="28" height="5" fill="#212121"/><rect x="200" y="57" width="8" height="7" rx="1" fill="#ffc107"/>
<circle cx="204" cy="34" r="10.5" fill="#ffcc80"/><ellipse cx="204" cy="42" rx="10" ry="7.5" fill="#fff"/><ellipse cx="204" cy="37" rx="6.5" ry="2.8" fill="#fff"/>
<circle cx="200" cy="32" r="1.5" fill="#3e2723"/><circle cx="208" cy="32" r="1.5" fill="#3e2723"/><circle cx="204" cy="35" r="2" fill="#ef9a9a"/>
<path d="M193 29 Q204 4 224 22 Q214 24 214 29 Z" fill="#e53935"/><rect x="192" y="26" width="24" height="6" rx="3" fill="#fff"/><circle cx="225" cy="22" r="4" fill="#fff"/>
<g class="wave"><line x1="192" y1="52" x2="178" y2="38" stroke="#e53935" stroke-width="7" stroke-linecap="round"/><circle cx="177" cy="36" r="4.5" fill="#fff"/></g>
<path d="M132 58 L272 58 Q278 96 244 98 L172 98 Q134 96 132 58 Z" fill="#d32f2f"/>
<rect x="130" y="55" width="144" height="5" rx="2.5" fill="#ffc107"/>
<path d="M170 78 Q186 66 202 78 T234 78" fill="none" stroke="#ffc107" stroke-width="2.6" stroke-linecap="round"/>
<path d="M132 58 Q122 52 128 44 Q136 38 140 46 Q138 50 134 48" fill="none" stroke="#ffc107" stroke-width="3" stroke-linecap="round"/>
<line x1="270" y1="60" x2="274" y2="72" stroke="#8d6e63" stroke-width="2"/><circle class="glow" cx="275" cy="80" r="11" fill="#ffe082" opacity=".4"/><rect x="271" y="72" width="8" height="12" rx="2.5" fill="#ffe082" stroke="#ff8f00" stroke-width="1.6"/>
</g></svg>`;
const TOYS = {
  santa: ['Ho Ho Ho! 🎄', SANTA, 5800],
  jcb: ['Beep beep! 🎄', JCB, 8500],
  plough: ['Brrm brrm! 🚜', PLOUGH, 8000]
};

const FX = {
  snow:      { n: w => Math.min(55, w / 8 | 0), acc: 1 },
  heavy:     { n: w => Math.min(120, w / 4 | 0), acc: 2.2 },
  rain:      { n: w => Math.min(100, w / 4 | 0) },
  leaves:    { n: w => Math.min(26, w / 14 | 0) },
  fireflies: { n: w => Math.min(34, w / 12 | 0) },
  stars:     { n: () => 0 }
};
let built = false, canvas, ctx, toy, btn;
let W = 0, H2 = 0, tabsH = 0, flakes = [], shooting = [], cur = null;
let state = 'fill', kind = 'santa', sx = 0, tw = 0, dur = 6000, toyEdge = 0, running = false, last = 0;
let surfaces = [], surfT = 0, lastS = [], tabsSf = null, balls = [], nextBall = 0, landed = 0;
let puffs = [], wind = 0, tilt = 0, shakeUntil = 0, shakeDir = 1;
const ptr = { x: 0, y: 0, vx: 0, vy: 0, on: false };
const R = 58;                                          // how far the finger / arrow reaches
const LAND = 300;                                  // landings before the toy comes to clean
const rand = (a, b) => a + Math.random() * (b - a);
const getOff = () => { try { return localStorage.getItem('hos_snow'); } catch { return null; } };
const setOff = v => { try { localStorage.setItem('hos_snow', v); } catch {} };
const taper = (c, n) => Math.pow(Math.sin(Math.PI * (c + 0.5) / n), 0.45);

function fxMode() {
  const s = H.settings(); let f = s.fx || 'auto';
  if (f === 'auto') return s.snow === false ? 'none' : (active() === 'christmas' ? 'snow' : 'none');
  return f === 'off' ? 'none' : f;
}
function mk(init) {
  const x = Math.random() * W, y = init ? Math.random() * H2 : -20;
  switch (cur) {
    case 'heavy': return { x, y, sz: 8 + Math.random() * 12, s: rand(0.5, 1.1), d: Math.random() * 6.28 };
    case 'rain': return { x, y: init ? y : rand(-60, -5), len: rand(10, 22), s: rand(7, 12), dr: -1.6 };
    case 'leaves': return { x, y, sz: rand(16, 26), s: rand(0.4, 0.9), d: Math.random() * 6.28, rot: Math.random() * 6.28, rs: rand(-0.03, 0.03), g: Math.random() < 0.5 ? '🍂' : '🍁' };
    case 'fireflies': return { x, y: Math.random() * (H2 - tabsH), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3), ph: Math.random() * 6.28, r: rand(1.5, 3.2) };
    default: return { x, y, sz: 9 + Math.random() * 15, s: rand(0.28, 0.75), d: Math.random() * 6.28 };
  }
}
function rebuild() {
  const def = FX[cur]; flakes = []; shooting = [];
  if (!def) return;
  for (let i = 0, n = def.n(W); i < n; i++) flakes.push(mk(true));
}
function build() {
  if (built) return; built = true;
  const top = document.querySelector('.top');
  if (top) {
    const l = document.createElement('div'); l.className = 'lights';
    const n = Math.max(12, Math.floor(innerWidth / 26));
    for (let i = 0; i < n; i++) { const b = document.createElement('span'); b.style.animationDelay = (i % 5) * 0.3 + 's'; l.appendChild(b); }
    top.appendChild(l);
  }
  if (reduce) return;
  canvas = document.createElement('canvas'); canvas.id = 'snow'; ctx = canvas.getContext('2d');
  toy = document.createElement('div'); toy.className = 'toy';
  document.body.append(canvas, toy);
  const theme = document.getElementById('theme');
  btn = document.createElement('button'); btn.id = 'snowbtn'; btn.textContent = '✨'; btn.setAttribute('aria-label', 'Toggle effects');
  const right = document.createElement('div'); right.className = 'right';
  theme.replaceWith(right); right.append(btn, theme);
  btn.onclick = () => { setOff(getOff() === 'off' ? 'on' : 'off'); effects(); };
  addEventListener('resize', resize); resize();
}
function resize() {
  if (!canvas) return;
  W = canvas.width = innerWidth; H2 = canvas.height = innerHeight;
  const t = document.querySelector('.tabs'); tabsH = t ? t.offsetHeight : 0;
  toy.style.bottom = tabsH + 'px';
  rebuild();
}

// ----- real snow: flakes land on the banner, cards and tab bar, and pile up there -----
function getSurfaces(now) {
  if (now - surfT > 600) {
    surfT = now;
    const tabs = document.querySelector('.tabs');
    surfaces = [...(tabs ? [tabs] : []), ...[...document.querySelectorAll('.hero,.verse,.card,.tile')].slice(0, 60)];
  }
  const out = []; tabsSf = null;
  for (const el of surfaces) {
    const r = el.getBoundingClientRect();
    if (r.width < 60 || r.height < 10 || r.bottom < 0 || r.top > H2 || r.top < 8) continue;
    const cols = Math.max(8, Math.ceil((r.width - 12) / 6));
    if (!el._sn || el._sn.length !== cols) el._sn = new Float32Array(cols);
    const isTab = el.classList.contains('tabs');
    const sf = { el, top: r.top, x0: r.left + 6, x1: r.right - 6, cols, cw: (r.width - 12) / cols, h: el._sn, max: isTab ? 22 : 9 };
    if (isTab) tabsSf = sf;
    out.push(sf);
  }
  return out;
}
function addSnow(sf, c, peak) {
  for (let d = -6; d <= 6; d++) { const i = c + d; if (i < 0 || i >= sf.cols) continue; sf.h[i] = Math.min(sf.max, sf.h[i] + peak * (1 - Math.abs(d) / 7)); }
}
const colAt = (sf, x) => Math.max(0, Math.min(sf.cols - 1, Math.floor((x - sf.x0) / sf.cw)));
const topAt = (sf, c) => sf.top - sf.h[c] * taper(c, sf.cols);
function drawSurface(sf) {
  let any = false; for (let i = 0; i < sf.cols; i++) if (sf.h[i] > 0.3) { any = true; break; }
  if (!any) return;
  ctx.beginPath(); ctx.moveTo(sf.x0, sf.top + 1.5);
  for (let i = 0; i < sf.cols; i++) ctx.lineTo(sf.x0 + (i + 0.5) * sf.cw, sf.top - sf.h[i] * taper(i, sf.cols) * (0.84 + 0.16 * Math.sin(i * 1.7 + sf.top)));
  ctx.lineTo(sf.x1, sf.top + 1.5); ctx.closePath(); ctx.fill();
}
function drawBall(b) {
  const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#e3ecfb'); g.addColorStop(1, '#a9bfe6');
  ctx.save(); ctx.shadowColor = 'rgba(0,0,30,.35)'; ctx.shadowBlur = 5; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); ctx.restore();
}
function spawnPuff(x, y, vx, vy, r) { if (puffs.length < 240) puffs.push({ x, y, vx, vy, r: r || rand(1, 2.4), life: 1 }); }
function snowFrame(t, dt, k, acc, dark, soft) {
  const S = getSurfaces(t); lastS = S;
  wind *= Math.pow(0.94, k); ptr.vx *= Math.pow(0.8, k); ptr.vy *= Math.pow(0.8, k);
  const wd = wind + tilt, shaking = t < shakeUntil;
  // snow also drifts onto the tab bar (the "dock")
  if (tabsSf && Math.random() < 0.5) addSnow(tabsSf, Math.floor(Math.random() * tabsSf.cols), 0.14 * acc);
  // the finger (or mouse arrow) brushes piled-up snow off whatever it passes over
  if (ptr.on) for (const sf of S) {
    if (Math.abs(ptr.y - sf.top) > R * 0.9 || ptr.x < sf.x0 - R || ptr.x > sf.x1 + R) continue;
    for (let c = 0; c < sf.cols; c++) {
      const cx = sf.x0 + (c + 0.5) * sf.cw, dx = cx - ptr.x, ad = Math.abs(dx);
      if (ad > R * 0.8 || sf.h[c] < 0.3) continue;
      const amt = 1 - ad / (R * 0.8);
      if (Math.random() < 0.35 * amt) spawnPuff(cx, sf.top - sf.h[c], (dx >= 0 ? 1 : -1) * rand(0.4, 1.8) + ptr.vx * 0.05, rand(-1.4, -0.2));
      sf.h[c] *= 1 - 0.2 * amt;
    }
  }
  // shaking the phone makes the piled snow fall off
  if (shaking) for (const sf of S) for (let c = 0; c < sf.cols; c++) {
    const h = sf.h[c]; if (h < 0.25) continue;
    if (Math.random() < Math.min(0.9, h / 5)) spawnPuff(sf.x0 + (c + 0.5) * sf.cw, sf.top - h, shakeDir * rand(0.8, 3.6) + wd * 0.6, rand(-0.6, 1.4), rand(1.2, 3));
    sf.h[c] = h * 0.86;
  }
  ctx.fillStyle = '#ffffff'; ctx.shadowColor = dark ? 'rgba(190,215,255,.9)' : 'rgba(90,140,220,.9)'; ctx.shadowBlur = 4;
  for (const sf of S) drawSurface(sf);
  ctx.globalAlpha = 0.92; ctx.textBaseline = 'top';
  for (const f of flakes) {
    const py = f.y;
    f.y += f.s * k; f.d += 0.012 * k; f.x += (Math.sin(f.d) * 0.35 + wd * (0.5 + f.sz / 24)) * k;      // slow motion; phone movement blows it sideways
    if (ptr.on) {                                                                                       // finger pushes the flakes away
      const dx = f.x - ptr.x, dy = f.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, fo = 1 - d / R; f.ix = (f.ix || 0) + dx / d * fo * 3.2 + ptr.vx * 0.06 * fo; f.iy = (f.iy || 0) + dy / d * fo * 3.2 + ptr.vy * 0.06 * fo; }
    }
    if (f.ix || f.iy) { f.x += f.ix * k; f.y += f.iy * k; f.ix *= Math.pow(0.93, k); f.iy *= Math.pow(0.93, k); if (Math.abs(f.ix) < 0.01) f.ix = 0; if (Math.abs(f.iy) < 0.01) f.iy = 0; }
    let hit = false;
    for (const sf of S) {
      if (f.x > sf.x0 && f.x < sf.x1) {
        const c = colAt(sf, f.x), sy = topAt(sf, c);
        if (py < sy && f.y >= sy) { addSnow(sf, c, 3 * acc * (f.sz / 16)); hit = true; break; }
      }
    }
    if (hit) { if (state === 'fill') landed++; Object.assign(f, mk(false)); continue; }
    if (f.y > H2 + 10 || f.y < -80) { Object.assign(f, mk(false)); continue; }
    if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
    if (soft) { ctx.beginPath(); ctx.arc(f.x, f.y, f.sz / 8, 0, 6.283); ctx.fill(); }
    else { ctx.font = f.sz + 'px serif'; ctx.fillStyle = dark ? '#ffffff' : '#5b9be0'; ctx.fillText('❄', f.x, f.y); }
  }
  // snow dust that is brushed / shaken off
  ctx.fillStyle = '#ffffff';
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.vy += 0.05 * k; p.vx *= Math.pow(0.985, k); p.x += (p.vx + wd * 0.5) * k; p.y += p.vy * k; p.life -= dt / 800;
    if (p.life <= 0 || p.y > H2 + 10) { puffs.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, p.life * 1.4); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
  }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  // snowballs that fall and rest on top of things; a finger flick or a shake knocks them off
  if (state === 'fill' && t > nextBall && balls.length < 2) { balls.push({ x: rand(40, W - 40), y: -20, r: rand(8, 13), on: null, dx: 0, age: 0, vx: 0, vy: 0.9 }); nextBall = t + rand(6000, 12000); }
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    if (ptr.on) { const dx = b.x - ptr.x, dy = b.y - ptr.y; if (dx * dx + dy * dy < (b.r + 30) * (b.r + 30)) { b.on = null; b.vx = (dx >= 0 ? 1 : -1) * rand(2.5, 4.5) + ptr.vx * 0.15; b.vy = -2.4; b.y -= 2; } }
    if (shaking && b.on) { b.on = null; b.vx = shakeDir * rand(2.5, 4.5); b.vy = -1.8; b.y -= 2; }
    if (!b.on) {
      const py = b.y; b.vy += (0.9 - b.vy) * 0.045 * k; b.vx *= Math.pow(0.975, k);
      b.y += b.vy * k; b.x += (b.vx + wd * 0.8 + Math.sin(t / 900 + i) * 0.2) * k;
      for (const sf of S) {
        if (b.x > sf.x0 && b.x < sf.x1) {
          const sy = topAt(sf, colAt(sf, b.x));
          if (py + b.r < sy && b.y + b.r >= sy) { b.on = sf.el; b.dx = b.x - (sf.x0 - 6); b.vx = 0; break; }
        }
      }
      if (b.y > H2 + 20 || b.x < -40 || b.x > W + 40) { balls.splice(i, 1); continue; }
    } else {
      const sf = S.find(q => q.el === b.on);
      if (!sf) { balls.splice(i, 1); continue; }
      b.x = sf.x0 - 6 + b.dx; b.y = topAt(sf, colAt(sf, b.x)) - b.r + 3; b.age += dt;
      if (b.age > 18000) { b.r -= 0.02 * k; if (b.r < 2) { balls.splice(i, 1); continue; } }
    }
    drawBall(b);
  }
  if (state === 'fill' && landed >= LAND) startToy();
  if (state === 'toy') {
    stepToy(dt);
    if (kind !== 'santa' && tabsSf) {                    // snow wedge pushed in front of the blade / bucket
      const prog = Math.min(1, (W - toyEdge) / W), hh = 5 + prog * 13, top = tabsSf.top;
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(120,170,240,.8)'; ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.moveTo(toyEdge - hh * 2.4, top + 2); ctx.quadraticCurveTo(toyEdge - hh * 0.9, top - hh * 0.35, toyEdge, top - hh);
      ctx.lineTo(toyEdge + 4, top + 2); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    }
  }
}
function startToy(force) {
  const o = force || H.settings().toys || 'both';
  const list = Object.keys(TOYS);
  kind = TOYS[o] ? o : list[Math.floor(Math.random() * list.length)];
  const [say, art, d] = TOYS[kind];
  toy.innerHTML = `<span class="bubble">${say}</span>` + art;
  toy.style.display = 'block'; tw = toy.offsetWidth; sx = W + 20; dur = d; state = 'toy';
}
function stepToy(dt) {
  sx -= (W + tw + 60) / dur * dt;
  toy.style.transform = 'translateX(' + sx + 'px)';
  toyEdge = kind === 'santa' ? sx + tw / 2 : sx + 4;           // snow behind the front of the toy is cleared
  for (const sf of lastS) for (let c = 0; c < sf.cols; c++) if (sf.x0 + (c + 0.5) * sf.cw >= toyEdge) sf.h[c] = 0;
  balls = balls.filter(b => b.x < toyEdge);
  if (sx < -tw - 10) { state = 'fill'; landed = 0; toy.style.display = 'none'; }
}
function frame(t) {
  if (!running) return;
  const dt = Math.min(50, t - last); last = t; const k = dt / 16.7, dark = mode() === 'dark';
  const def = FX[cur] || {}, acc = def.acc || 0;
  ctx.clearRect(0, 0, W, H2); ctx.save();
  if (cur === 'snow' || cur === 'heavy') {
    snowFrame(t, dt, k, acc, dark, (H.settings().flake || 'soft') === 'soft');
  } else if (cur === 'rain') {
    ctx.strokeStyle = dark ? 'rgba(170,200,255,.55)' : 'rgba(70,120,200,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const f of flakes) {
      f.y += f.s * k; f.x += f.dr * k;
      if (f.y > H2 - tabsH) Object.assign(f, mk(false)); if (f.x < -10) f.x = W + 10;
      ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + f.dr * f.len / 6, f.y + f.len);
    }
    ctx.stroke();
  } else if (cur === 'leaves') {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    for (const f of flakes) {
      f.y += f.s * k; f.d += 0.015 * k; f.x += Math.sin(f.d) * 0.7 * k; f.rot += f.rs * k;
      if (f.y > H2 - tabsH + 20) Object.assign(f, mk(false));
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.font = f.sz + 'px serif'; ctx.fillText(f.g, 0, 0); ctx.restore();
    }
  } else if (cur === 'fireflies') {
    ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff3a0';
    for (const f of flakes) {
      f.vx += rand(-0.02, 0.02) * k; f.vy += rand(-0.02, 0.02) * k;
      f.vx = Math.max(-0.5, Math.min(0.5, f.vx)); f.vy = Math.max(-0.5, Math.min(0.5, f.vy));
      f.x += f.vx * k; f.y += f.vy * k; f.ph += 0.03 * k;
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 60) f.y = 60; if (f.y > H2 - tabsH - 10) f.y = H2 - tabsH - 10;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(f.ph));
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
  } else if (cur === 'stars') {
    if (shooting.length < 3 && Math.random() < 0.012) shooting.push({ x: rand(W * 0.3, W * 1.1), y: -10, vx: rand(-7, -4), vy: rand(3, 5) });
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i]; s.x += s.vx * k; s.y += s.vy * k;
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      g.addColorStop(0, dark ? '#fff' : '#f9a825'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
      if (s.y > H2 || s.x < -40) shooting.splice(i, 1);
    }
  }
  ctx.restore();
  requestAnimationFrame(frame);
}
function effects() {
  const m = fxMode();
  build();
  if (reduce || !canvas) return;
  btn.style.display = m !== 'none' ? 'inline-block' : 'none';
  const off = getOff() === 'off'; btn.classList.toggle('off', off);
  const want = m !== 'none' && !off;
  if (m !== 'none' && m !== cur) { cur = m; rebuild(); landed = 0; balls = []; puffs = []; nextBall = performance.now() + 3000; state = 'fill'; toy.style.display = 'none'; }
  canvas.style.display = want ? '' : 'none';
  if (want) { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  else { running = false; toy.style.display = 'none'; state = 'fill'; }
}
function send(k) {                                   // "send the snowplough now"
  if (!running || state !== 'fill' || !((FX[cur] || {}).acc)) return false;
  startToy(k); return true;
}
// ----- finger (mobile) / arrow (computer) and phone-shake control -----
let lastTouch = 0;
const setPtr = (x, y, on) => { if (ptr.on && on) { ptr.vx = Math.max(-30, Math.min(30, x - ptr.x)); ptr.vy = Math.max(-30, Math.min(30, y - ptr.y)); } else { ptr.vx = ptr.vy = 0; } ptr.x = x; ptr.y = y; ptr.on = on; };
const touchPos = e => { lastTouch = Date.now(); const t = e.touches && e.touches[0]; if (t) setPtr(t.clientX, t.clientY, true); };
addEventListener('touchstart', touchPos, { passive: true });
addEventListener('touchmove', touchPos, { passive: true });
const touchEnd = () => { lastTouch = Date.now(); ptr.on = false; };
addEventListener('touchend', touchEnd, { passive: true }); addEventListener('touchcancel', touchEnd, { passive: true });
addEventListener('mousemove', e => { if (Date.now() - lastTouch < 700) return; setPtr(e.clientX, e.clientY, true); }, { passive: true });
document.addEventListener('mouseleave', () => { ptr.on = false; });

const grav = { x: 0, y: 0, z: 0 }; let gInit = false, lastShake = 0, tiltX = 0;
function onMotion(e) {
  const sg = H.settings().shakeRev ? -1 : 1, a = e.accelerationIncludingGravity, l = e.acceleration;
  let lx = 0, ly = 0, lz = 0;
  if (l && l.x != null) { lx = l.x; ly = l.y || 0; lz = l.z || 0; }
  else if (a && a.x != null) {
    if (!gInit) { grav.x = a.x; grav.y = a.y; grav.z = a.z; gInit = true; }
    grav.x = grav.x * 0.9 + a.x * 0.1; grav.y = grav.y * 0.9 + a.y * 0.1; grav.z = grav.z * 0.9 + a.z * 0.1;
    lx = a.x - grav.x; ly = a.y - grav.y; lz = a.z - grav.z;
  } else return;
  if (a && a.x != null) { tiltX = tiltX * 0.9 + a.x * 0.1; tilt = Math.abs(tiltX) > 2.5 ? Math.max(-0.3, Math.min(0.3, -tiltX * 0.02 * sg)) : 0; }   // tilt the phone: snow slides to the low side
  wind = Math.max(-4, Math.min(4, wind + lx * 0.06 * sg));                        // phone moves right -> snow moves right, left -> left
  const now = Date.now();
  if (Math.hypot(lx, ly, lz) > 15 && now - lastShake > 800) {                     // a real shake: the piled snow falls off
    lastShake = now; shakeUntil = performance.now() + 900; shakeDir = wind >= 0 ? 1 : -1; landed = 0;
  }
}
let motionOn = false;
const bindMotion = () => { if (!motionOn) { motionOn = true; addEventListener('devicemotion', onMotion); } };
if (typeof DeviceMotionEvent !== 'undefined') {
  bindMotion();                                                                  // Android: works straight away, no permission needed
  if (typeof DeviceMotionEvent.requestPermission === 'function') {              // iPhone asks for permission once (on the first tap)
    addEventListener('click', function ask() { removeEventListener('click', ask); try { DeviceMotionEvent.requestPermission().catch(() => {}); } catch {} });
  }
}

window.HOSTheme = { active, effective, send };

// ---------- apply ----------
function apply() {
  const th = active(), p = effective(mode());
  for (const [k, v] of Object.entries(p)) root.style.setProperty('--' + k, v);
  const dk = mode() === 'dark', set = (k, v) => root.style.setProperty(k, v);
  set('--glass', rgba(p.card, dk ? 0.46 : 0.55)); set('--glass2', rgba(p.card, dk ? 0.76 : 0.82));
  set('--glassline', dk ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.85)'); set('--glassedge', dk ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.7)');
  set('--gshadow', dk ? '0 10px 30px rgba(0,0,0,.42)' : '0 10px 30px rgba(40,55,120,.16)');
  set('--tint1', rgba(p.a1, dk ? 0.78 : 0.92)); set('--tint2', rgba(p.a2, dk ? 0.62 : 0.86));
  set('--orb1', rgba(p.a2, dk ? 0.40 : 0.26)); set('--orb2', rgba(p.gold, dk ? 0.20 : 0.26)); set('--orb3', rgba(p.a1, dk ? 0.50 : 0.22));
  root.dataset.skin = th; root.classList.toggle('xmas', th === 'christmas'); root.classList.toggle('scene', th === 'christmas');
  root.style.setProperty('--scene', SCENE);
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = p.a1;
  effects();
}
new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('hos:settings', apply);
document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
apply();
window.__xmas = { put: (i, x, y) => { const f = flakes[i]; f.x = x; f.y = y; f.ix = 0; f.iy = 0; f.s = 0.01; f.d = 0; }, pos: i => [flakes[i].x, flakes[i].y], fill: () => { for (const sf of getSurfaces(performance.now() + 1000)) sf.h.fill(sf.max * 0.8); landed = LAND - 1; }, send,
  dbg: () => ({ puffs: puffs.length, balls: balls.map(b => !!b.on), wind, tilt, maxH: Math.max(0, ...lastS.flatMap(sf => [...sf.h])), sumH: lastS.reduce((a, sf) => a + sf.h.reduce((x, y) => x + y, 0), 0), flakes: flakes.map(f => [f.x, f.y]) }) };   // test hooks
})();

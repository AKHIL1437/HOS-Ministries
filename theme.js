(() => {
const root = document.documentElement, H = window.HOS;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- royal & unique palettes: light = light colours, dark = dark colours ----------
const PAL = {
  royal: {
    light: { bg: '#fbf5e6', card: '#ffffff', text: '#1d1840', muted: '#6b6590', line: '#e6dcc4', title: '#3b1a8f', a1: '#2a1470', a2: '#6a2fb5', gold: '#c99a2e' },
    dark:  { bg: '#0b0a1f', card: '#16143a', text: '#efeaff', muted: '#a49fcf', line: '#2a2760', title: '#f5c542', a1: '#2a1a7a', a2: '#5b2fc0', gold: '#f5c542' }
  },
  christmas: {
    light: { bg: '#eef7f1', card: '#ffffff', text: '#1c2a22', muted: '#5f7a6b', line: '#cfe3d6', title: '#b71c1c', a1: '#b71c1c', a2: '#1b5e20', gold: '#d4a017' },
    dark:  { bg: '#07140e', card: '#10261b', text: '#f2fbf4', muted: '#9bc2aa', line: '#21402f', title: '#ffd54f', a1: '#b71c1c', a2: '#1b5e20', gold: '#ffd54f' }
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
function effective(m) {
  const s = H.settings(), custom = s.colors && s.colors[m];
  return { ...PAL[active()][m], ...(custom || {}) };
}
window.HOSTheme = { active, effective };

// ---------- effects (snow ❄, pile, cleaning toys) ----------
const JCB = `<svg viewBox="0 0 230 110" width="138" height="66" aria-hidden="true"><g class="bob">
<polyline points="170,50 205,22 222,70" fill="none" stroke="#455a64" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M214 66 L228 78 L212 92 Z" fill="#455a64"/>
<rect x="44" y="56" width="132" height="24" rx="7" fill="#f9a825"/>
<rect x="58" y="40" width="56" height="20" rx="6" fill="#fbc02d"/>
<rect x="104" y="12" width="66" height="50" rx="7" fill="#f9a825"/>
<rect x="100" y="8" width="74" height="8" rx="4" fill="#37474f"/>
<rect x="111" y="21" width="52" height="32" rx="5" fill="#b3e5fc"/>
<circle cx="137" cy="42" r="8" fill="#ffcc80"/>
<path d="M128 38 L137 22 L146 38 Z" fill="#d32f2f"/><circle cx="137" cy="21" r="3.5" fill="#fff"/>
<rect x="94" y="24" width="4" height="22" fill="#37474f"/>
<circle class="puff" cx="96" cy="20" r="4" fill="#cfd8dc"/><circle class="puff p2" cx="96" cy="20" r="4" fill="#cfd8dc"/>
<line x1="62" y1="66" x2="22" y2="90" stroke="#455a64" stroke-width="7" stroke-linecap="round"/>
<path d="M4 76 L34 76 L38 108 L2 108 Z" fill="#607d8b" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/>
<g class="whl"><circle cx="150" cy="84" r="25" fill="#263238"/><circle cx="150" cy="84" r="11" fill="#fbc02d"/><line x1="150" y1="73" x2="150" y2="95" stroke="#263238" stroke-width="3"/><line x1="139" y1="84" x2="161" y2="84" stroke="#263238" stroke-width="3"/></g>
<g class="whl"><circle cx="68" cy="92" r="16" fill="#263238"/><circle cx="68" cy="92" r="7" fill="#fbc02d"/><line x1="68" y1="85" x2="68" y2="99" stroke="#263238" stroke-width="3"/><line x1="61" y1="92" x2="75" y2="92" stroke="#263238" stroke-width="3"/></g>
</g></svg>`;

let built = false, canvas, ctx, pile, mound, toy, btn;
let W = 0, H2 = 0, tabsH = 0, flakes = [], pileH = 0, state = 'fill', kind = 'santa', sx = 0, tw = 0, dur = 6000, running = false, last = 0;
const MAX = 62;
const getOff = () => { try { return localStorage.getItem('hos_snow'); } catch { return null; } };
const setOff = v => { try { localStorage.setItem('hos_snow', v); } catch {} };
const mkFlake = init => ({ x: Math.random() * W, y: init ? Math.random() * H2 : -20, sz: 10 + Math.random() * 14, s: 0.25 + Math.random() * 0.45, d: Math.random() * 6.28 });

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
  pile = document.createElement('div'); pile.className = 'pile';
  mound = document.createElement('div'); mound.className = 'mound'; pile.appendChild(mound);
  toy = document.createElement('div'); toy.className = 'toy';
  document.body.append(canvas, pile, toy);
  const theme = document.getElementById('theme');
  btn = document.createElement('button'); btn.id = 'snowbtn'; btn.textContent = '❄'; btn.setAttribute('aria-label', 'Toggle snow');
  const right = document.createElement('div'); right.className = 'right';
  theme.replaceWith(right); right.append(btn, theme);
  btn.onclick = () => { setOff(getOff() === 'off' ? 'on' : 'off'); effects(); };
  addEventListener('resize', resize); resize();
}
function resize() {
  if (!canvas) return;
  W = canvas.width = innerWidth; H2 = canvas.height = innerHeight;
  const t = document.querySelector('.tabs'); tabsH = t ? t.offsetHeight : 0;
  pile.style.bottom = tabsH + 'px'; toy.style.bottom = tabsH + 'px';
  const count = Math.min(55, Math.floor(W / 8));
  while (flakes.length < count) flakes.push(mkFlake(true));
  flakes.length = count;
}
function startToy() {
  const o = H.settings().toys || 'both';
  kind = o === 'santa' ? 'santa' : o === 'jcb' ? 'jcb' : (Math.random() < 0.5 ? 'santa' : 'jcb');
  toy.innerHTML = kind === 'jcb' ? '<span class="bubble">Beep beep! 🎄</span>' + JCB : '<span class="bubble">Ho Ho Ho! 🎄</span>🦌🦌🛷🎅';
  toy.style.display = 'block'; tw = toy.offsetWidth; sx = W + 20; dur = kind === 'jcb' ? 8500 : 5500; state = 'toy';
}
function stepToy(dt) {
  sx -= (W + tw + 60) / dur * dt;
  toy.style.transform = 'translateX(' + sx + 'px)';
  const edge = kind === 'jcb' ? sx + 4 : sx + tw / 2;   // snow behind the toy disappears
  pile.style.clipPath = 'inset(0 ' + Math.max(0, W - edge) + 'px 0 0)';
  if (sx < -tw - 10) { state = 'fill'; pileH = 0; toy.style.display = 'none'; pile.style.clipPath = 'none'; }
}
function frame(t) {
  if (!running) return;
  const dt = Math.min(50, t - last); last = t; const k = dt / 16.7;
  ctx.clearRect(0, 0, W, H2);
  ctx.fillStyle = mode() === 'dark' ? '#ffffff' : '#5b9be0';
  ctx.globalAlpha = 0.9; ctx.textBaseline = 'top';
  const floor = H2 - tabsH - pileH * 0.8 - 12;
  for (const f of flakes) {
    f.y += f.s * k; f.d += 0.012 * k; f.x += Math.sin(f.d) * 0.35 * k;     // slow motion
    if (f.y > floor) {
      if (state === 'fill' && pileH < MAX) pileH = Math.min(MAX, pileH + 0.5 * (f.sz / 16));
      Object.assign(f, mkFlake(false));
    }
    if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
    ctx.font = f.sz + 'px serif'; ctx.fillText('❄', f.x, f.y);
  }
  mound.style.height = pileH + 'px';
  if (state === 'fill' && pileH >= MAX) startToy();
  if (state === 'toy') stepToy(dt);
  requestAnimationFrame(frame);
}
function effects() {
  const s = H.settings(), xmas = active() === 'christmas';
  build();
  if (reduce || !canvas) return;
  btn.style.display = xmas && s.snow !== false ? 'inline-block' : 'none';
  const off = getOff() === 'off';
  btn.classList.toggle('off', off);
  const want = xmas && s.snow !== false && !off;
  canvas.style.display = pile.style.display = want ? '' : 'none';
  if (want) { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  else { running = false; toy.style.display = 'none'; state = 'fill'; pile.style.clipPath = 'none'; }
}

// ---------- apply ----------
function apply() {
  const th = active(), p = effective(mode());
  for (const [k, v] of Object.entries(p)) root.style.setProperty('--' + k, v);
  root.dataset.skin = th; root.classList.toggle('xmas', th === 'christmas');
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = p.a1;
  effects();
}
new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('hos:settings', apply);
document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
apply();
window.__xmas = { fill: () => { pileH = MAX - 1; }, kind: k => { const s = H.settings(); s.toys = k; } };
})();

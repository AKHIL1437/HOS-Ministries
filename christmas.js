(() => {
  if (window.CFG && CFG.christmas === false) return;
  const root = document.documentElement;
  root.classList.add('xmas');
  const tc = document.querySelector('meta[name=theme-color]');
  if (tc) tc.content = '#b71c1c';

  // twinkling lights under the header
  const top = document.querySelector('.top');
  if (top) {
    const l = document.createElement('div'); l.className = 'lights';
    const n = Math.max(12, Math.floor(innerWidth / 26));
    for (let i = 0; i < n; i++) { const b = document.createElement('span'); b.style.animationDelay = (i % 5) * 0.3 + 's'; l.appendChild(b); }
    top.appendChild(l);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const get = () => { try { return localStorage.getItem('hos_snow'); } catch { return null; } };
  const set = v => { try { localStorage.setItem('hos_snow', v); } catch {} };

  // elements
  const canvas = document.createElement('canvas'); canvas.id = 'snow';
  const pile = document.createElement('div'); pile.className = 'pile';
  const mound = document.createElement('div'); mound.className = 'mound'; pile.appendChild(mound);
  const santa = document.createElement('div'); santa.className = 'santa';
  santa.innerHTML = '<span class="bubble">Ho Ho Ho! 🎄</span>🦌🦌🛷🎅';
  document.body.append(canvas, pile, santa);
  const ctx = canvas.getContext('2d');

  // toggle button
  const theme = document.getElementById('theme');
  const btn = document.createElement('button');
  btn.id = 'snowbtn'; btn.textContent = '❄'; btn.setAttribute('aria-label', 'Toggle snow');
  const right = document.createElement('div'); right.className = 'right';
  theme.replaceWith(right); right.append(btn, theme);

  const MAX = 70;
  let W, H, tabsH = 0, flakes = [], pileH = 0, state = 'fill', sx = 0, sw = 0, running = false, last = 0;
  const mk = init => ({ x: Math.random() * W, y: init ? Math.random() * H : -10, r: 1 + Math.random() * 3, s: 0.6 + Math.random() * 1.4, d: Math.random() * 6.28 });

  function resize() {
    W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    const t = document.querySelector('.tabs'); tabsH = t ? t.offsetHeight : 0;
    pile.style.bottom = tabsH + 'px'; santa.style.bottom = (tabsH + 2) + 'px';
    const count = Math.min(120, Math.floor(W / 6));
    while (flakes.length < count) flakes.push(mk(true));
    flakes.length = count;
  }
  addEventListener('resize', resize);

  function startSanta() { state = 'santa'; santa.style.display = 'block'; sw = santa.offsetWidth; sx = W + 20; }
  function stepSanta(dt) {
    sx -= (W + sw + 60) / 5500 * dt;
    santa.style.transform = 'translateX(' + sx + 'px)';
    const cx = sx + sw / 2;
    pile.style.clipPath = 'inset(0 ' + Math.max(0, W - cx) + 'px 0 0)';
    if (sx < -sw - 10) { state = 'fill'; pileH = 0; santa.style.display = 'none'; pile.style.clipPath = 'none'; }
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min(50, t - last); last = t; const k = dt / 16.7;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#7fb2ee'; ctx.shadowBlur = 5;
    const floor = H - tabsH - pileH * 0.75;
    for (const f of flakes) {
      f.y += f.s * k; f.d += 0.02 * k; f.x += Math.sin(f.d) * 0.6 * k;
      if (f.y > floor) {
        if (state === 'fill' && pileH < MAX) pileH = Math.min(MAX, pileH + 0.05 * f.r);
        Object.assign(f, mk(false));
      }
      if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    mound.style.height = pileH + 'px';
    if (state === 'fill' && pileH >= MAX) startSanta();
    if (state === 'santa') stepSanta(dt);
    requestAnimationFrame(frame);
  }

  function apply() {
    const off = get() === 'off';
    btn.classList.toggle('off', off);
    canvas.style.display = pile.style.display = off ? 'none' : '';
    if (off) { running = false; santa.style.display = 'none'; }
    else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }
  btn.onclick = () => { set(get() === 'off' ? 'on' : 'off'); apply(); };

  resize(); apply();
  window.__xmas = { fill: () => { pileH = MAX - 1; } }; // test hook
})();

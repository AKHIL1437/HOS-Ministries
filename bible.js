// Bible reader (Telugu + English, Old & New Testament). Text is loaded from public GitHub repos (via jsDelivr),
// and every book is saved in the browser Cache storage, so it keeps working offline after it has been read once (or downloaded).
(() => {
const BOOKS = [
['Genesis','ఆదికాండము',50],['Exodus','నిర్గమకాండము',40],['Leviticus','లేవీయకాండము',27],['Numbers','సంఖ్యాకాండము',36],['Deuteronomy','ద్వితీయోపదేశకాండము',34],
['Joshua','యెహోషువ',24],['Judges','న్యాయాధిపతులు',21],['Ruth','రూతు',4],['1 Samuel','1 సమూయేలు',31],['2 Samuel','2 సమూయేలు',24],
['1 Kings','1 రాజులు',22],['2 Kings','2 రాజులు',25],['1 Chronicles','1 దినవృత్తాంతములు',29],['2 Chronicles','2 దినవృత్తాంతములు',36],['Ezra','ఎజ్రా',10],
['Nehemiah','నెహెమ్యా',13],['Esther','ఎస్తేరు',10],['Job','యోబు',42],['Psalms','కీర్తనలు',150],['Proverbs','సామెతలు',31],
['Ecclesiastes','ప్రసంగి',12],['Song of Solomon','పరమగీతము',8],['Isaiah','యెషయా',66],['Jeremiah','యిర్మీయా',52],['Lamentations','విలాపవాక్యములు',5],
['Ezekiel','యెహెజ్కేలు',48],['Daniel','దానియేలు',12],['Hosea','హోషేయ',14],['Joel','యోవేలు',3],['Amos','ఆమోసు',9],
['Obadiah','ఓబద్యా',1],['Jonah','యోనా',4],['Micah','మీకా',7],['Nahum','నహూము',3],['Habakkuk','హబక్కూకు',3],
['Zephaniah','జెఫన్యా',3],['Haggai','హగ్గయి',2],['Zechariah','జెకర్యా',14],['Malachi','మలాకీ',4],
['Matthew','మత్తయి',28],['Mark','మార్కు',16],['Luke','లూకా',24],['John','యోహాను',21],['Acts','అపొస్తలుల కార్యములు',28],
['Romans','రోమీయులకు',16],['1 Corinthians','1 కొరింథీయులకు',16],['2 Corinthians','2 కొరింథీయులకు',13],['Galatians','గలతీయులకు',6],['Ephesians','ఎఫెసీయులకు',6],
['Philippians','ఫిలిప్పీయులకు',4],['Colossians','కొలొస్సయులకు',4],['1 Thessalonians','1 థెస్సలొనీకయులకు',5],['2 Thessalonians','2 థెస్సలొనీకయులకు',3],['1 Timothy','1 తిమోతికి',6],
['2 Timothy','2 తిమోతికి',4],['Titus','తీతుకు',3],['Philemon','ఫిలేమోనుకు',1],['Hebrews','హెబ్రీయులకు',13],['James','యాకోబు',5],
['1 Peter','1 పేతురు',5],['2 Peter','2 పేతురు',3],['1 John','1 యోహాను',5],['2 John','2 యోహాను',1],['3 John','3 యోహాను',1],
['Jude','యూదా',1],['Revelation','ప్రకటన గ్రంథము',22]
];
const OT = 39;
const SRC = {
  te: ['https://cdn.jsdelivr.net/gh/aruljohn/Bible-telugu@main/', 'https://raw.githubusercontent.com/aruljohn/Bible-telugu/main/'],
  en: ['https://cdn.jsdelivr.net/gh/aruljohn/Bible-kjv@master/', 'https://raw.githubusercontent.com/aruljohn/Bible-kjv/master/']
};
const U = () => window.HOS.util;
const $e = s => document.querySelector(s);
const $v = s => $e(s).value;
const lang = () => U().ls('hos_blang', 'te');
const setLang = l => U().save('hos_blang', l);
const nm = (i, l) => (l === 'en' ? BOOKS[i][0] : BOOKS[i][1]);
const file = (i, l) => l === 'te' ? (BOOKS[i][0] === 'Song of Solomon' ? 'Song of Songs' : BOOKS[i][0]) + '.json' : BOOKS[i][0].replace(/ /g, '') + '.json';
let tab = 0;
const mem = {};

function normalize(j) {
  let chs = j.chapters;
  if (!Array.isArray(chs)) chs = Object.entries(chs || {}).map(([k, v]) => ({ chapter: k, verses: v }));
  return chs.map((c, ci) => {
    let vs = c.verses;
    if (!Array.isArray(vs)) vs = Object.entries(vs || {}).map(([k, t]) => ({ verse: k, text: t }));
    return { n: +(c.chapter ?? ci + 1), v: vs.map((v, vi) => typeof v === 'string' ? { n: vi + 1, t: v.trim() } : { n: +(v.verse ?? vi + 1), t: String(v.text ?? '').trim() }) };
  });
}
const CN = 'hos-bible';
async function getJSON(url) {
  let c = null; try { c = await caches.open(CN); } catch {}
  if (c) { const hit = await c.match(url); if (hit) return hit.json(); }
  const r = await fetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  if (c) { try { await c.put(url, r.clone()); } catch {} }
  return r.json();
}
async function loadBook(i, l) {
  const key = l + i; if (mem[key]) return mem[key];
  let err;
  for (const base of SRC[l]) {
    try { return (mem[key] = normalize(await getJSON(base + encodeURIComponent(file(i, l))))); }
    catch (e) { err = e; }
  }
  throw err;
}
// "Luke 2:10-11" -> { i: book index, ch, v1, v2 }
function locate(ref) {
  const m = /^\s*(.+?)\s+(\d+):(\d+)(?:\s*[-\u2013]\s*(\d+))?\s*$/.exec(String(ref || '')); if (!m) return null;
  const name = m[1].replace(/^Psalm$/i, 'Psalms').replace(/^Song of Songs$/i, 'Song of Solomon').toLowerCase();
  const i = BOOKS.findIndex(b => b[0].toLowerCase() === name); if (i < 0) return null;
  return { i, ch: +m[2], v1: +m[3], v2: m[4] ? +m[4] : +m[3] };
}
const refTe = ref => { const p = locate(ref); return p ? `${BOOKS[p.i][1]} ${p.ch}:${p.v1}${p.v2 > p.v1 ? '-' + p.v2 : ''}` : ref; };
async function verseText(ref, l) {
  const p = locate(ref); if (!p) return null;
  const c = (await loadBook(p.i, l)).find(x => x.n === p.ch); if (!c) return null;
  const vs = c.v.filter(v => v.n >= p.v1 && v.n <= p.v2).map(v => v.t);
  return vs.length ? vs.join(' ') : null;
}

const langBar = () => {
  const L = lang();
  return `<div class="seg three">${[['te', 'తెలుగు'], ['en', 'English'], ['both', 'Both']].map(([k, t]) => `<button data-l="${k}" class="${L === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
};
const bindLang = () => document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); window.dispatchEvent(new Event('hashchange')); });

function view(parts, app) {
  const a = parts[0], b = parts[1];
  if (a === undefined || a === '') return home(app);
  const i = +a;
  if (!(i >= 0 && i < 66)) return home(app);
  if (b === undefined || b === '') return chapters(app, i);
  return reader(app, i, +b);
}

function home(app) {
  const { esc, ls } = U(), L = lang(), last = ls('hos_blast', null);
  if (last && !home._init) { tab = last.i >= OT ? 1 : 0; home._init = true; }
  app.innerHTML = `
    <h2>📖 Bible · బైబిల్</h2>
    ${langBar()}
    <div class="seg two" id="tt">
      <button data-t="0" class="${tab === 0 ? 'on' : ''}">Old Testament<small>పాత నిబంధన</small></button>
      <button data-t="1" class="${tab === 1 ? 'on' : ''}">New Testament<small>కొత్త నిబంధన</small></button>
    </div>
    ${last ? `<a class="btn" href="#/bible/${last.i}/${last.ch}" style="display:inline-block">▶ ${esc(nm(last.i, L === 'en' ? 'en' : 'te'))} ${last.ch}</a>` : ''}
    <input id="bq" type="search" placeholder="Search book · పుస్తకం వెతకండి" autocomplete="off">
    <div class="bgrid" id="bl"></div>
    <div class="card"><b>⬇ Offline · ఆఫ్‌లైన్</b>
      <p class="muted">Download once, then read without internet.</p>
      <button class="btn alt" data-dl="te">తెలుగు</button><button class="btn alt" data-dl="en">English</button>
      <div class="muted" id="dlst"></div></div>`;
  bindLang();
  const draw = () => {
    const q = $v('#bq').toLowerCase();
    $e('#bl').innerHTML = BOOKS.map((b, i) => [b, i]).filter(([b, i]) => (i >= OT ? 1 : 0) === tab && (!q || b[0].toLowerCase().includes(q) || b[1].includes(q)))
      .map(([b, i]) => `<a class="bcard" href="#/bible/${i}"><b>${esc(L === 'en' ? b[0] : b[1])}</b><small>${esc(L === 'te' ? b[0] : L === 'en' ? b[1] : b[0])} · ${b[2]}</small></a>`).join('') || '<p class="empty">No book found</p>';
  };
  $e('#tt').querySelectorAll('[data-t]').forEach(x => x.onclick = () => { tab = +x.dataset.t; home(app); });
  $e('#bq').oninput = draw; draw();
  document.querySelectorAll('[data-dl]').forEach(x => x.onclick = () => download(x.dataset.dl));
}

async function download(l) {
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
  const el = $e('#dlst'), q = [...Array(66).keys()]; let done = 0, fail = 0;
  const lab = l === 'te' ? 'తెలుగు' : 'English';
  const worker = async () => { while (q.length) { const i = q.shift(); try { await loadBook(i, l); } catch { fail++; } done++; el.textContent = `${lab}: ${done}/66` + (fail ? ` (failed ${fail})` : ''); } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  el.textContent = `${lab}: ` + (fail ? `${fail} books failed, check internet and try again` : '✅ saved for offline');
}

function chapters(app, i) {
  const { esc } = U(), L = lang();
  app.innerHTML = `
    <a class="btn alt" href="#/bible" style="display:inline-block">← Books</a>
    <h2>${esc(nm(i, L === 'en' ? 'en' : 'te'))}${L === 'both' ? ` <small class="muted">${esc(BOOKS[i][0])}</small>` : ''}</h2>
    ${langBar()}
    <div class="chgrid">${Array.from({ length: BOOKS[i][2] }, (_, k) => `<a href="#/bible/${i}/${k + 1}">${k + 1}</a>`).join('')}</div>`;
  bindLang();
}

async function reader(app, i, ch) {
  const { esc, ls, save, toast } = U(), L = lang(), need = L === 'both' ? ['te', 'en'] : [L];
  const title = `${nm(i, L === 'en' ? 'en' : 'te')} ${ch}`;
  app.innerHTML = `<h2>${esc(title)}</h2>${langBar()}<p class="empty">Loading…</p>`; bindLang();
  let data = {};
  try { await Promise.all(need.map(async l => { data[l] = await loadBook(i, l); })); }
  catch (e) {
    app.innerHTML = `<h2>${esc(title)}</h2>${langBar()}<p class="empty">Couldn't load. Internet is needed the first time you open a book.<br><br><button class="btn" id="retry">Retry</button> <a class="btn alt" href="#/bible">Books</a></p>`;
    bindLang(); $e('#retry').onclick = () => reader(app, i, ch); return;
  }
  save('hos_blast', { i, ch });
  const get = l => (data[l].find(c => c.n === ch) || { v: [] }).v;
  const maps = {}; need.forEach(l => { maps[l] = new Map(get(l).map(v => [v.n, v.t])); });
  const nums = [...new Set(need.flatMap(l => get(l).map(v => v.n)))].sort((a, b) => a - b);
  const hl = ls('hos_hl', {}), fs = ls('hos_bfs', 19);
  const prev = ch > 1 ? `#/bible/${i}/${ch - 1}` : i > 0 ? `#/bible/${i - 1}/${BOOKS[i - 1][2]}` : null;
  const next = ch < BOOKS[i][2] ? `#/bible/${i}/${ch + 1}` : i < 65 ? `#/bible/${i + 1}/1` : null;
  app.innerHTML = `
    <div class="row"><a class="btn alt" href="#/bible/${i}">☰ ${BOOKS[i][2]}</a>
      <button class="btn alt" id="fm">A−</button><button class="btn alt" id="fp">A+</button></div>
    <h2>${esc(title)}${L === 'both' ? ` <small class="muted">${esc(BOOKS[i][0])} ${ch}</small>` : ''}</h2>
    ${langBar()}
    <div class="verses" id="vs" style="--bfs:${fs}px">${nums.map(n => `<p class="bv${hl[`${i}:${ch}:${n}`] ? ' hl' : ''}" data-n="${n}"><sup>${n}</sup>${need.map(l => maps[l].has(n) ? `<span class="${l}" lang="${l}">${esc(maps[l].get(n))}</span>` : '').join('')}</p>`).join('') || '<p class="empty">Chapter not found</p>'}</div>
    <div class="row" style="margin-top:12px;justify-content:space-between">
      ${prev ? `<a class="btn alt" href="${prev}">← Prev</a>` : '<span></span>'}${next ? `<a class="btn" href="${next}">Next →</a>` : ''}</div>
    <div id="act" class="actbar" style="display:none"><span id="ac"></span>
      <button class="btn alt" id="acopy">Copy</button><button class="btn alt" id="ashare">Share</button><button class="btn alt" id="ahl">🖍</button><button class="btn alt" id="ax">✕</button></div>`;
  bindLang();
  const size = d => { const n = Math.min(34, Math.max(14, ls('hos_bfs', 19) + d)); save('hos_bfs', n); $e('#vs').style.setProperty('--bfs', n + 'px'); };
  $e('#fm').onclick = () => size(-2); $e('#fp').onclick = () => size(2);
  const sel = () => [...document.querySelectorAll('.bv.sel')];
  const upd = () => { const s = sel(); $e('#act').style.display = s.length ? 'flex' : 'none'; $e('#ac').textContent = s.length + ' ✓'; };
  document.querySelectorAll('.bv').forEach(p => p.onclick = () => { p.classList.toggle('sel'); upd(); });
  const text = () => {
    const s = sel().map(p => +p.dataset.n);
    const lines = s.map(n => need.map(l => maps[l].get(n)).filter(Boolean).join('\n') + ` (${n})`);
    return `${title}:${s[0]}${s.length > 1 ? '-' + s[s.length - 1] : ''}\n${lines.join('\n')}\n— ${(window.HOS.settings().church || 'HOS')}`;
  };
  $e('#acopy').onclick = () => { try { navigator.clipboard.writeText(text()); toast('Copied'); } catch { alert(text()); } };
  $e('#ashare').onclick = () => { navigator.share ? navigator.share({ title, text: text() }).catch(() => {}) : (navigator.clipboard.writeText(text()), toast('Copied')); };
  $e('#ahl').onclick = () => { const h = ls('hos_hl', {}); sel().forEach(p => { const k = `${i}:${ch}:${p.dataset.n}`; if (h[k]) { delete h[k]; p.classList.remove('hl'); } else { h[k] = 1; p.classList.add('hl'); } p.classList.remove('sel'); }); save('hos_hl', h); upd(); };
  $e('#ax').onclick = () => { sel().forEach(p => p.classList.remove('sel')); upd(); };
  scrollTo(0, 0);
}

window.HOSBible = { view, locate, refTe, verseText, BOOKS };
})();

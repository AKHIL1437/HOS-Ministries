(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const CF = window.CFG || {};

// ---------- settings (defaults < config.js < published songs.json < this device) ----------
const DEF = { appName: 'HOS Songs Book', church: 'House Of Shalom Ministries', themeMode: 'auto', snow: true, toys: 'both',
  city: 'Hyderabad', lat: 17.385, lon: 78.4867, verseLang: 'en', colors: null };
let baseSettings = ls('hos_base_settings', {});
let localSettings = ls('hos_settings', {});
const settings = () => ({ ...DEF, appName: CF.appName || DEF.appName, church: CF.name || DEF.church, ...baseSettings, ...localSettings });

function applyBrand() {
  const s = settings();
  const b = $('.brand b'), sm = $('.brand small');
  if (b) b.textContent = s.appName;
  if (sm) sm.textContent = s.church;
  document.title = s.appName;
}
const fire = () => { applyBrand(); dispatchEvent(new Event('hos:settings')); };

// ---------- dates / festivals ----------
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
function festival(d) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const off = Math.round((t - easter(d.getFullYear())) / 864e5);
  if (off === -7) return 'palmsunday';
  if (off === -2) return 'goodfriday';
  if (off === 0 || off === 1) return 'easter';
  if (off === 49) return 'pentecost';
  const m = d.getMonth(), day = d.getDate();
  if (m === 11 && day <= 26) return 'christmas';
  if ((m === 11 && day >= 30) || (m === 0 && day <= 2)) return 'newyear';
  return null;
}
window.HOS = { settings, easter, festival };

// ---------- data ----------
let base = { songs: [], sermons: [], verses: [] };
let local = { songs: [], sermons: [], verses: [], deleted: [], ...ls('hos_local', {}) };
let favs = ls('hos_favs', []);
const persist = () => { save('hos_local', local); schedulePublish(); };
let baseLoaded = false;
const exportData = () => ({ settings: { ...baseSettings, ...localSettings }, songs: songs(), sermons: sermons(), verses: customVerses() });

// ---------- publish to all phones (writes songs.json to the GitHub repo; Vercel redeploys) ----------
const getPub = () => ls('hos_pub', null);
const b64 = s => btoa(unescape(encodeURIComponent(s)));
let pubTimer = null;
function toast(msg, ok = true, ms = 4000) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.className = ok ? '' : 'bad'; t.style.display = 'block';
  clearTimeout(t._t); t._t = setTimeout(() => { t.style.display = 'none'; }, ms);
}
function schedulePublish() {
  const p = getPub(); if (!p || !p.token) return;
  clearTimeout(pubTimer); pubTimer = setTimeout(() => publish(), 1500);
}
async function publish(manual) {
  const p = getPub();
  if (!p || !p.token) { if (manual) toast('Set up the access token first', false); return false; }
  if (!baseLoaded) { toast('Open the app with internet once, then try again', false, 7000); return false; }
  const api = `https://api.github.com/repos/${p.user}/${p.repo}/contents/songs.json`;
  const h = { Authorization: 'Bearer ' + p.token, Accept: 'application/vnd.github+json' };
  try {
    toast('☁ Publishing…', true, 60000);
    const g = await fetch(`${api}?ref=${encodeURIComponent(p.branch)}`, { headers: h, cache: 'no-store' });
    if (!g.ok) throw new Error(g.status === 401 ? 'Wrong token' : g.status === 404 ? 'Repo or songs.json not found (check username / repo / token access)' : 'GitHub error ' + g.status);
    const { sha } = await g.json();
    const r = await fetch(api, { method: 'PUT', headers: { ...h, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Update songs from app', content: b64(JSON.stringify(exportData(), null, 2)), sha, branch: p.branch }) });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Token has no write permission (Contents: Read and write)' : r.status === 409 || r.status === 422 ? 'Conflict, please try again' : 'GitHub error ' + r.status);
    toast('✅ Published! All phones update in about 1 minute', true, 7000);
    return true;
  } catch (e) {
    toast('❌ ' + (e.message === 'Failed to fetch' ? 'No internet' : e.message), false, 9000);
    return false;
  }
}
const merge = (key, seed = []) => {
  const map = new Map();
  seed.forEach(x => map.set(x.id, x)); base[key].forEach(x => map.set(x.id, x)); local[key].forEach(x => map.set(x.id, x));
  local.deleted.forEach(id => map.delete(id));
  return [...map.values()];
};
const songs = () => merge('songs').sort((a, b) => a.title.localeCompare(b.title));
const sermons = () => merge('sermons').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const verses = () => merge('verses', window.VERSES || []);
const builtinIds = new Set((window.VERSES || []).map(v => v.id));
const customVerses = () => verses().filter(v => !builtinIds.has(v.id));

// theme button
const setTheme = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('hos_theme', t); } catch {} };
setTheme(localStorage.getItem('hos_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

const songCard = s => `<a class="card" href="#/song/${s.id}"><h3>${esc(s.title)}</h3><small><span class="chip">${esc(s.lang)}</span>${esc(s.category || '')}</small></a>`;

// ---------- verse of the day (festival / weather / season aware) ----------
const WHY = { christmas: '🎄 Christmas', newyear: '🎆 New Year', palmsunday: '🌿 Palm Sunday', goodfriday: '✝ Good Friday',
  easter: '🌅 Easter', pentecost: '🔥 Pentecost', night: '🌙 Night', sun: '☀ Sunny day', rain: '🌧 Rainy day', cloud: '☁ Cloudy day',
  storm: '⛈ Stormy day', hot: '🥵 Hot day', cold: '❄ Cold day', general: '📖 Today' };
const WXKEYS = ['sun', 'rain', 'cloud', 'storm', 'hot', 'cold'];
const seasonWx = d => { const m = d.getMonth(); return m >= 2 && m <= 4 ? 'hot' : m >= 5 && m <= 8 ? 'rain' : (m === 9 ? 'sun' : 'cold'); };
const hash = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

async function getWx() {
  const s = settings(), c = ls('hos_wx', null);
  if (c && c.lat === s.lat && c.lon === s.lon && Date.now() - c.t < 3 * 36e5) return c;
  try {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 4000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${s.lat}&longitude=${s.lon}&current=temperature_2m,weather_code`, { signal: ac.signal });
    clearTimeout(to);
    const j = await r.json(), code = j.current.weather_code, temp = Math.round(j.current.temperature_2m);
    let wx = code <= 1 ? 'sun' : code <= 3 ? 'cloud' : (code === 45 || code === 48) ? 'cloud'
      : ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) ? 'rain'
      : ((code >= 71 && code <= 77) || code === 85 || code === 86) ? 'cold' : code >= 95 ? 'storm' : 'cloud';
    if ((wx === 'sun' || wx === 'cloud') && temp >= 35) wx = 'hot';
    else if (wx !== 'rain' && wx !== 'storm' && temp <= 16) wx = 'cold';
    const o = { t: Date.now(), lat: s.lat, lon: s.lon, wx, temp, live: true };
    save('hos_wx', o); return o;
  } catch { return c; }
}

function verseFor(w) {
  const d = new Date(), fest = festival(d), hr = d.getHours();
  const wx = w ? w.wx : seasonWx(d);
  const keys = []; if (fest) keys.push(fest); else if (hr >= 21 || hr < 4) keys.push('night');
  keys.push(wx, 'general');
  const all = verses();
  const key = keys.find(k => all.some(v => v.tags.includes(k))) || 'general';
  const pool = all.filter(v => v.tags.includes(key));
  const day = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  return { v: pool[hash(day + key) % pool.length] || all[0], key, w };
}

function renderVerse(r) {
  const box = $('#verse'); if (!box || !r.v) return;
  const lang = ls('hos_vlang', null) || settings().verseLang || 'en';
  const v = r.v, te = lang === 'te' && v.te;
  let why = WHY[r.key] || WHY.general;
  if (WXKEYS.includes(r.key)) why += r.w && r.w.live ? ` · ${esc(settings().city)} ${r.w.temp}°C` : ' · season';
  box.innerHTML = `<div class="verse">
    <div class="vhead"><span class="vtitle">📖 Verse of the Day</span>
      <span class="vlang"><button data-l="en" class="${te ? '' : 'on'}">EN</button><button data-l="te" class="${te ? 'on' : ''}">తెలుగు</button></span></div>
    <p class="vtext${te ? ' te' : ''}">${esc(te ? v.te : v.en)}</p>
    ${lang === 'te' && !v.te ? '<small class="muted">(Telugu not added for this verse)</small>' : ''}
    <div class="vfoot"><b class="vref">${esc(te && v.refTe ? v.refTe : v.ref)}</b><span class="vwhy">${why}</span></div></div>`;
  box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { save('hos_vlang', b.dataset.l); renderVerse(r); });
}

// ---------- views ----------
const isHome = () => ['', '#', '#/'].includes(location.hash);
function home() {
  const s = settings(), th = (window.HOSTheme && HOSTheme.active()) || 'royal';
  const greet = th === 'christmas' ? '🎄 Merry Christmas &amp; Happy New Year 🎅' : th === 'easter' ? '🌅 Happy Easter — He is risen!' : '';
  app.innerHTML = `
  <div class="hero">
    <img src="logo.png" alt="" onerror="this.style.display='none'">
    <h1>${esc(s.church)}</h1><p>${esc(s.appName)} · lyrics that work offline</p>
    ${greet ? `<p class="greet">${greet}</p>` : ''}
  </div>
  <div id="verse"></div>
  <div class="grid">
    <a class="tile t1" href="#/songs">🎵 Songs<br><small>${songs().length} songs</small></a>
    <a class="tile t2" href="#/sermon">📖 Sermon<br><small>${sermons().length} notes</small></a>
    <a class="tile t3" href="#/favs">❤️ Favorites<br><small>${favs.length} saved</small></a>
    <a class="tile t4" href="#/admin">🔐 Admin<br><small>Customize</small></a>
  </div>`;
  renderVerse(verseFor(ls('hos_wx', null)));
  getWx().then(w => { if (isHome()) renderVerse(verseFor(w)); });
}

function songsView() {
  const cats = ['All', ...new Set(songs().map(s => s.category).filter(Boolean))];
  app.innerHTML = `
    <input id="q" type="search" placeholder="Search title or lyrics…" autocomplete="off">
    <select id="cat">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
    <div id="list"></div>`;
  const run = () => {
    const q = $('#q').value.trim().toLowerCase(), c = $('#cat').value;
    const r = songs().filter(s => (c === 'All' || s.category === c) &&
      (!q || s.title.toLowerCase().includes(q) || s.lyrics.toLowerCase().includes(q)));
    $('#list').innerHTML = r.map(songCard).join('') || '<p class="empty">No songs found</p>';
  };
  $('#q').oninput = run; $('#cat').onchange = run; run();
}

function songView(id) {
  const s = songs().find(x => x.id === id);
  if (!s) return (app.innerHTML = '<p class="empty">Song not found</p>');
  const fav = favs.includes(id), fs = ls('hos_fs', 20);
  app.innerHTML = `
    <h2>${esc(s.title)}</h2>
    <div class="row">
      <button class="btn" id="fav">${fav ? '💔 Remove' : '❤️ Favorite'}</button>
      <button class="btn alt" id="sm">A−</button><button class="btn alt" id="sp">A+</button>
      <button class="btn alt" id="sh">Share</button>
    </div>
    <div class="lyrics" id="ly" style="--fs:${fs}px">${esc(s.lyrics)}</div>`;
  $('#fav').onclick = () => { favs = fav ? favs.filter(x => x !== id) : [...favs, id]; save('hos_favs', favs); songView(id); };
  const size = d => { const n = Math.min(40, Math.max(14, ls('hos_fs', 20) + d)); save('hos_fs', n); $('#ly').style.setProperty('--fs', n + 'px'); };
  $('#sm').onclick = () => size(-2); $('#sp').onclick = () => size(2);
  $('#sh').onclick = () => {
    const t = `${s.title}\n\n${s.lyrics}\n\n— ${settings().church}`;
    navigator.share ? navigator.share({ title: s.title, text: t }) : navigator.clipboard.writeText(t).then(() => alert('Copied'));
  };
}

function favsView() {
  const r = songs().filter(s => favs.includes(s.id));
  app.innerHTML = '<h2>❤️ Favorites</h2>' + (r.map(songCard).join('') || '<p class="empty">No favorites yet. Open a song and tap Favorite.</p>');
}

function sermonView() {
  app.innerHTML = '<h2>📖 Sermon Notes</h2>' + (sermons().map(m => `
    <div class="card"><h3>${esc(m.title)}</h3>
    <small>${esc(m.date || '')} ${m.preacher ? '· ' + esc(m.preacher) : ''}</small>
    <p style="white-space:pre-wrap">${esc(m.notes)}</p></div>`).join('') || '<p class="empty">No sermons yet</p>');
}

// ---------- admin ----------
function adminView() {
  if (sessionStorage.getItem('hos_admin') !== '1') {
    app.innerHTML = `<h2>🔐 Admin Login</h2>
      <input id="pin" type="password" inputmode="numeric" placeholder="Admin PIN">
      <button class="btn" id="go">Login</button>`;
    $('#go').onclick = () => {
      if ($('#pin').value === CF.adminPin) { sessionStorage.setItem('hos_admin', '1'); adminView(); }
      else alert('Wrong PIN');
    };
    return;
  }
  const s = settings();
  const opt = a => a.map(x => `<option>${esc(x)}</option>`).join('');
  const eff = m => (window.HOSTheme ? HOSTheme.effective(m) : { bg: '#ffffff', title: '#000000', a1: '#3b1a8f', a2: '#6a2fb5' });
  const picks = m => [['bg', 'Background'], ['title', 'Title'], ['a1', 'Accent 1'], ['a2', 'Accent 2']]
    .map(([k, l]) => `<label class="clab">${l}<input type="color" id="c-${m}-${k}" value="${eff(m)[k]}"></label>`).join('');
  const tags = [['general', 'Any day'], ['sun', 'Sunny'], ['rain', 'Rainy'], ['cloud', 'Cloudy'], ['storm', 'Stormy'], ['hot', 'Hot'], ['cold', 'Cold'],
    ['night', 'Night'], ['christmas', 'Christmas'], ['newyear', 'New Year'], ['palmsunday', 'Palm Sunday'], ['goodfriday', 'Good Friday'],
    ['easter', 'Easter'], ['pentecost', 'Pentecost']];

  const pb = getPub() || { user: '', repo: 'hos-songsbook', branch: 'main', token: '' };
  app.innerHTML = `
    <h2>☁ Publish to all phones</h2>
    <div class="card">
      <p class="muted">${pb.token ? '✅ Auto-publish is ON. Every change you make is sent to all phones automatically.' : '❌ Not set up. Songs you add stay on this phone only.'}</p>
      <label class="lab">GitHub username</label><input id="pu" value="${esc(pb.user)}" autocapitalize="none">
      <label class="lab">Repository name</label><input id="pr" value="${esc(pb.repo)}" autocapitalize="none">
      <label class="lab">Branch</label><input id="pbr" value="${esc(pb.branch)}" autocapitalize="none">
      <label class="lab">Access token (kept only on this phone)</label><input id="pt" type="password" value="${esc(pb.token)}" autocomplete="off">
      <button class="btn" id="pubsave">Save &amp; publish now</button>
      <button class="btn alt" id="pubclear">Turn off</button>
    </div>

    <h2>🎨 App Settings</h2>
    <div class="card">
      <label class="lab">App name</label><input id="sn" value="${esc(s.appName)}">
      <label class="lab">Church name</label><input id="sc2" value="${esc(s.church)}">
      <label class="lab">Theme</label>
      <select id="sm">
        <option value="auto">Auto (Christmas Dec 1–Jan 5, Easter week, else Royal)</option>
        <option value="royal">Royal (always)</option><option value="christmas">Christmas (always)</option><option value="easter">Easter (always)</option>
      </select>
      <label class="lab">Background effect</label>
      <select id="sfx">
        <option value="auto">Auto (snow in Christmas)</option><option value="snow">❄ Snow</option><option value="heavy">❄❄ Heavy snow</option>
        <option value="rain">🌧 Rain</option><option value="leaves">🍂 Leaves</option><option value="fireflies">✨ Fireflies</option>
        <option value="stars">🌠 Starfall</option><option value="off">Off</option>
      </select>
      <label class="lab">Snow style</label>
      <select id="sflk"><option value="soft">Soft round snow (like real)</option><option value="symbol">❄ Snowflake symbols</option></select>
      <label class="lab">Who cleans the snow? (Snow / Heavy snow only)</label>
      <select id="stoy"><option value="both">Random (Santa, JCB, Snowplough)</option><option value="santa">Santa only</option><option value="jcb">JCB only</option><option value="plough">Snowplough only</option></select>
      <button class="btn alt" id="sendplough">🚜 Send snowplough now</button>
      <label class="lab">Verse language (default)</label>
      <select id="svl"><option value="en">English</option><option value="te">తెలుగు</option></select>
      <label class="lab">Weather city (for verse)</label>
      <input id="scity" value="${esc(s.city)}">
      <div class="row"><input id="slat" inputmode="decimal" value="${s.lat}" style="flex:1"><input id="slon" inputmode="decimal" value="${s.lon}" style="flex:1"></div>
      <button class="btn alt" id="geo">📍 Use my location</button>
      <label class="chk"><input type="checkbox" id="scc"> Use my own colours</label>
      <div class="two"><div><b>☀ Light theme</b>${picks('light')}</div><div><b>🌙 Dark theme</b>${picks('dark')}</div></div>
      <button class="btn" id="setsave">Save settings</button>
      <button class="btn alt" id="setreset">Reset to default</button>
    </div>

    <h2>📖 Add Bible verse</h2>
    <input id="vr" placeholder="Reference e.g. John 3:16"><input id="vrt" placeholder="తెలుగు reference (optional)">
    <textarea id="ve" placeholder="English verse"></textarea><textarea id="vt" placeholder="తెలుగు వచనం (optional)"></textarea>
    <select id="vtag">${tags.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
    <button class="btn" id="vs">Save verse</button>
    <div id="vl"></div>

    <h2>➕ Add / Edit Song</h2>
    <input type="hidden" id="sid">
    <input id="st" placeholder="Song title">
    <select id="sl">${opt(CF.languages || ['Telugu', 'English'])}</select>
    <select id="sc">${opt(CF.categories || ['Worship'])}</select>
    <textarea id="sy" placeholder="Lyrics…"></textarea>
    <button class="btn" id="ss">Save song</button>
    <button class="btn alt" id="sx">Clear</button>

    <h2>📥 Bulk add songs</h2>
    <p class="muted">Separate songs with a line containing only <b>---</b>. First line of each song = title.</p>
    <textarea id="bulk" placeholder="Song title&#10;lyrics...&#10;---&#10;Next title&#10;lyrics..."></textarea>
    <select id="bl">${opt(CF.languages || ['Telugu', 'English'])}</select>
    <button class="btn" id="bs">Import songs</button>

    <h2>📖 Add Sermon</h2>
    <input id="mt" placeholder="Sermon title"><input id="md" type="date">
    <input id="mp" placeholder="Preacher (optional)"><textarea id="mn" placeholder="Notes / verses / link"></textarea>
    <button class="btn" id="ms">Save sermon</button>

    <h2>💾 Backup &amp; Publish</h2>
    <p class="muted">Everything you add or change here (songs, verses, settings, colours) is saved on this device. To show it to everyone: tap Export, then replace <b>songs.json</b> in GitHub.</p>
    <button class="btn" id="ex">Export songs.json</button>
    <label class="btn alt" style="display:inline-block">Import JSON<input id="im" type="file" accept=".json" hidden></label>
    <button class="btn alt" id="lo">Logout</button>

    <h2>Songs (${songs().length})</h2><div id="al"></div>
    <h2>Sermons (${sermons().length})</h2><div id="ml"></div>`;

  $('#pubsave').onclick = async () => {
    const o = { user: $('#pu').value.trim(), repo: $('#pr').value.trim(), branch: $('#pbr').value.trim() || 'main', token: $('#pt').value.trim() };
    if (!o.user || !o.repo || !o.token) return alert('Username, repository and token are required');
    save('hos_pub', o);
    const ok = await publish(true);
    if (!ok) return;
    adminView();
  };
  $('#pubclear').onclick = () => { try { localStorage.removeItem('hos_pub'); } catch {} adminView(); };

  // settings form values
  $('#sm').value = s.themeMode; $('#sfx').value = s.fx || 'auto'; $('#sflk').value = s.flake || 'soft'; $('#stoy').value = s.toys || 'both';
  $('#sendplough').onclick = () => { if (!(window.HOSTheme && HOSTheme.send('plough'))) alert('Choose Snow or Heavy snow as the background effect (and save) first, then try again.'); };
  $('#svl').value = s.verseLang || 'en'; $('#scc').checked = !!s.colors;
  $('#geo').onclick = () => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition(p => { $('#slat').value = p.coords.latitude.toFixed(4); $('#slon').value = p.coords.longitude.toFixed(4); $('#scity').value = 'My location'; },
      () => alert('Location permission denied'))
    : alert('Location not supported');
  $('#setsave').onclick = () => {
    const col = m => Object.fromEntries(['bg', 'title', 'a1', 'a2'].map(k => [k, $(`#c-${m}-${k}`).value]));
    localSettings = {
      appName: $('#sn').value.trim() || DEF.appName, church: $('#sc2').value.trim() || DEF.church,
      themeMode: $('#sm').value, fx: $('#sfx').value, flake: $('#sflk').value, snow: true, toys: $('#stoy').value, verseLang: $('#svl').value,
      city: $('#scity').value.trim() || DEF.city, lat: parseFloat($('#slat').value) || DEF.lat, lon: parseFloat($('#slon').value) || DEF.lon,
      colors: $('#scc').checked ? { light: col('light'), dark: col('dark') } : null
    };
    save('hos_settings', localSettings); try { localStorage.removeItem('hos_wx'); } catch {}
    schedulePublish(); fire(); alert('Settings saved'); adminView();
  };
  $('#setreset').onclick = () => {
    if (!confirm('Reset all settings on this device?')) return;
    localSettings = {}; save('hos_settings', {}); schedulePublish(); fire(); adminView();
  };

  // verses
  $('#vs').onclick = () => {
    const ref = $('#vr').value.trim(), en = $('#ve').value.trim();
    if (!ref || !en) return alert('Reference and English verse required');
    local.verses.push({ id: uid('v-'), ref, refTe: $('#vrt').value.trim(), en, te: $('#vt').value.trim(), tags: [$('#vtag').value] });
    persist(); adminView();
  };
  $('#vl').innerHTML = customVerses().map(v => `<div class="card"><h3>${esc(v.ref)}</h3><small>${esc(v.tags.join(', '))}</small><br>
    <button class="btn del" data-dv="${v.id}">Delete</button></div>`).join('');
  app.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => del(b.dataset.dv, 'verses'));

  // songs, sermons
  const clear = () => { ['sid', 'st', 'sy'].forEach(i => $('#' + i).value = ''); };
  $('#sx').onclick = clear;
  $('#ss').onclick = () => {
    const title = $('#st').value.trim(), lyrics = $('#sy').value.trim();
    if (!title || !lyrics) return alert('Title and lyrics required');
    const id = $('#sid').value || uid('s-');
    local.songs = local.songs.filter(x => x.id !== id);
    local.songs.push({ id, title, lang: $('#sl').value, category: $('#sc').value, lyrics });
    local.deleted = local.deleted.filter(x => x !== id);
    persist(); adminView();
  };
  $('#bs').onclick = () => {
    const parts = $('#bulk').value.split(/^\s*---\s*$/m).map(p => p.trim()).filter(Boolean);
    let n = 0;
    parts.forEach(p => {
      const [title, ...rest] = p.split('\n'); const lyrics = rest.join('\n').trim();
      if (title.trim() && lyrics) { local.songs.push({ id: uid('s-'), title: title.trim(), lang: $('#bl').value, category: 'Other', lyrics }); n++; }
    });
    persist(); alert(n + ' songs added'); adminView();
  };
  $('#ms').onclick = () => {
    const title = $('#mt').value.trim(); if (!title) return alert('Title required');
    local.sermons.push({ id: uid('m-'), title, date: $('#md').value, preacher: $('#mp').value.trim(), notes: $('#mn').value.trim() });
    persist(); adminView();
  };
  $('#ex').onclick = () => {
    const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' });
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'songs.json' }).click();
  };
  $('#im').onchange = async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      (d.songs || []).forEach(x => { if (x.title && x.lyrics) local.songs.push({ id: x.id || uid('s-'), lang: 'Other', category: 'Other', ...x }); });
      (d.sermons || []).forEach(m => { if (m.title) local.sermons.push({ id: m.id || uid('m-'), ...m }); });
      (d.verses || []).forEach(v => { if (v.ref && v.en) local.verses.push({ id: v.id || uid('v-'), tags: ['general'], ...v }); });
      if (d.settings) { localSettings = { ...localSettings, ...d.settings }; save('hos_settings', localSettings); fire(); }
      persist(); adminView();
    } catch { alert('Invalid JSON file'); }
  };
  $('#lo').onclick = () => { sessionStorage.removeItem('hos_admin'); adminView(); };

  $('#al').innerHTML = songs().map(x => `<div class="card"><h3>${esc(x.title)}</h3>
    <button class="btn alt" data-e="${x.id}">Edit</button><button class="btn del" data-d="${x.id}">Delete</button></div>`).join('');
  $('#ml').innerHTML = sermons().map(m => `<div class="card"><h3>${esc(m.title)}</h3>
    <button class="btn del" data-dm="${m.id}">Delete</button></div>`).join('');
  app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const x = songs().find(y => y.id === b.dataset.e);
    $('#sid').value = x.id; $('#st').value = x.title; $('#sl').value = x.lang; $('#sc').value = x.category; $('#sy').value = x.lyrics;
    $('#st').scrollIntoView({ behavior: 'smooth' });
  });
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => del(b.dataset.d, 'songs'));
  app.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => del(b.dataset.dm, 'sermons'));
}
function del(id, key) {
  if (!confirm('Delete?')) return;
  local[key] = local[key].filter(x => x.id !== id); local.deleted.push(id); persist(); adminView();
}

// ---------- router ----------
function route() {
  const [r, id] = location.hash.replace(/^#\/?/, '').split('/');
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === (r === 'song' ? 'songs' : r || '')));
  ({ '': home, songs: songsView, song: () => songView(id), favs: favsView, sermon: sermonView, admin: adminView }[r || ''] || home)();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---------- live updates: new songs / settings / app version reach every phone automatically ----------
let lastData = '';
async function loadData() {
  try {
    const txt = await (await fetch('songs.json', { cache: 'no-store' })).text();
    if (txt === lastData) return false;
    const d = JSON.parse(txt); lastData = txt;
    base = { songs: d.songs || [], sermons: d.sermons || [], verses: d.verses || [] };
    baseSettings = d.settings || {}; save('hos_base_settings', baseSettings); baseLoaded = true; fire();
    return true;
  } catch { return false; }
}
const inAdmin = () => location.hash.startsWith('#/admin');
async function refreshData() {
  if (await loadData() && !inAdmin()) { route(); toast('🎵 New songs & updates received'); }
}
const VFILES = ['index.html', 'app.js', 'theme.js', 'style.css', 'effects.css', 'verses.js'];
async function checkVersion() {
  if (inAdmin()) return;
  try {
    const parts = await Promise.all(VFILES.map(f => fetch(f, { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject())));
    const sig = hash(parts.join('|')) + ':' + parts.join('').length;
    const old = localStorage.getItem('hos_ver');
    if (old && old !== sig) { localStorage.setItem('hos_ver', sig); toast('🔄 New version — updating…'); setTimeout(() => location.reload(), 1500); }
    else if (!old) localStorage.setItem('hos_ver', sig);
  } catch {}
}
const tick = () => { refreshData(); checkVersion(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
addEventListener('online', tick);
setInterval(() => { if (!document.hidden) tick(); }, 2 * 60 * 1000);

applyBrand();
loadData().finally(() => { route(); setTimeout(checkVersion, 4000); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
  if (reg && reg.update) document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
}).catch(() => {});
})();

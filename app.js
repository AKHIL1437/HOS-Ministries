(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

let base = { songs: [], sermons: [] };
let local = ls('hos_local', { songs: [], sermons: [], deleted: [] });
let favs = ls('hos_favs', []);

const merge = key => {
  const map = new Map();
  base[key].forEach(x => map.set(x.id, x));
  local[key].forEach(x => map.set(x.id, x));
  local.deleted.forEach(id => map.delete(id));
  return [...map.values()];
};
const songs = () => merge('songs').sort((a, b) => a.title.localeCompare(b.title));
const sermons = () => merge('sermons').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const persist = () => save('hos_local', local);

// theme
const setTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('hos_theme', t); };
setTheme(localStorage.getItem('hos_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

const songCard = s => `<a class="card" href="#/song/${s.id}"><h3>${esc(s.title)}</h3><small><span class="chip">${esc(s.lang)}</span>${esc(s.category || '')}</small></a>`;

// ---------- views ----------
function home() {
  app.innerHTML = `
  <div class="hero">
    <img src="logo.png" alt="" onerror="this.style.display='none'">
    <h1>${esc(CFG.name)}</h1><p>${esc(CFG.appName)} · lyrics that work offline</p>
    ${CFG.christmas === false ? '' : '<p class="xmas-greet">🎄 Merry Christmas &amp; Happy New Year 🎅</p>'}
  </div>
  <div class="grid">
    <a class="tile t1" href="#/songs">🎵 Songs<br><small>${songs().length} songs</small></a>
    <a class="tile t2" href="#/sermon">📖 Sermon<br><small>${sermons().length} notes</small></a>
    <a class="tile t3" href="#/favs">❤️ Favorites<br><small>${favs.length} saved</small></a>
    <a class="tile t4" href="#/admin">🔐 Admin<br><small>Add songs</small></a>
  </div>`;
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
  const fav = favs.includes(id);
  const fs = ls('hos_fs', 20);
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
    const t = `${s.title}\n\n${s.lyrics}\n\n— ${CFG.name}`;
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
      if ($('#pin').value === CFG.adminPin) { sessionStorage.setItem('hos_admin', '1'); adminView(); }
      else alert('Wrong PIN');
    };
    return;
  }
  const opt = a => a.map(x => `<option>${esc(x)}</option>`).join('');
  app.innerHTML = `
    <h2>➕ Add / Edit Song</h2>
    <input type="hidden" id="sid">
    <input id="st" placeholder="Song title">
    <select id="sl">${opt(CFG.languages)}</select>
    <select id="sc">${opt(CFG.categories)}</select>
    <textarea id="sy" placeholder="Lyrics…"></textarea>
    <button class="btn" id="ss">Save song</button>
    <button class="btn alt" id="sx">Clear</button>

    <h2>📥 Bulk add songs</h2>
    <p class="muted">Separate songs with a line containing only <b>---</b>. First line of each song = title.</p>
    <textarea id="bulk" placeholder="Song title&#10;lyrics...&#10;---&#10;Next title&#10;lyrics..."></textarea>
    <select id="bl">${opt(CFG.languages)}</select>
    <button class="btn" id="bs">Import songs</button>

    <h2>📖 Add Sermon</h2>
    <input id="mt" placeholder="Sermon title"><input id="md" type="date">
    <input id="mp" placeholder="Preacher (optional)"><textarea id="mn" placeholder="Notes / verses / link"></textarea>
    <button class="btn" id="ms">Save sermon</button>

    <h2>💾 Backup & Publish</h2>
    <p class="muted">Songs added here are saved on this device. To show them to everyone: tap Export, then replace <b>songs.json</b> in your hosting and redeploy.</p>
    <button class="btn" id="ex">Export songs.json</button>
    <label class="btn alt" style="display:inline-block">Import JSON<input id="im" type="file" accept=".json" hidden></label>
    <button class="btn alt" id="lo">Logout</button>

    <h2>Songs (${songs().length})</h2><div id="al"></div>
    <h2>Sermons (${sermons().length})</h2><div id="ml"></div>`;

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
    const blob = new Blob([JSON.stringify({ songs: songs(), sermons: sermons() }, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'songs.json' });
    a.click();
  };
  $('#im').onchange = async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      (d.songs || []).forEach(s => { if (s.title && s.lyrics) local.songs.push({ id: s.id || uid('s-'), lang: 'Other', category: 'Other', ...s }); });
      (d.sermons || []).forEach(m => { if (m.title) local.sermons.push({ id: m.id || uid('m-'), ...m }); });
      persist(); adminView();
    } catch { alert('Invalid JSON file'); }
  };
  $('#lo').onclick = () => { sessionStorage.removeItem('hos_admin'); adminView(); };

  $('#al').innerHTML = songs().map(s => `<div class="card"><h3>${esc(s.title)}</h3>
    <button class="btn alt" data-e="${s.id}">Edit</button><button class="btn del" data-d="${s.id}">Delete</button></div>`).join('');
  $('#ml').innerHTML = sermons().map(m => `<div class="card"><h3>${esc(m.title)}</h3>
    <button class="btn del" data-dm="${m.id}">Delete</button></div>`).join('');
  app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
    const s = songs().find(x => x.id === b.dataset.e);
    $('#sid').value = s.id; $('#st').value = s.title; $('#sl').value = s.lang; $('#sc').value = s.category; $('#sy').value = s.lyrics;
    scrollTo({ top: 0, behavior: 'smooth' });
  });
  const del = (id, key) => { if (!confirm('Delete?')) return; local[key] = local[key].filter(x => x.id !== id); local.deleted.push(id); persist(); adminView(); };
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => del(b.dataset.d, 'songs'));
  app.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => del(b.dataset.dm, 'sermons'));
}

// ---------- router ----------
function route() {
  const [r, id] = location.hash.replace(/^#\/?/, '').split('/');
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === (r === 'song' ? 'songs' : r || '')));
  ({ '': home, songs: songsView, song: () => songView(id), favs: favsView, sermon: sermonView, admin: adminView }[r || ''] || home)();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

fetch('songs.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { base = { songs: d.songs || [], sermons: d.sermons || [] }; })
  .catch(() => {}).finally(route);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

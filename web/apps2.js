/* ============================================================
   Zeo OS 5.5 — apps, part 2
   Health · Files · Notes · Wallet · Maps · Clock · Weather · Calculator · Settings
   ============================================================ */
(function (Z) {
  'use strict';
  var icon = Z.icon, esc = Z.esc;

  /* ------------------------------------------------------------- health */
  function spark(vals, color) {
    return '<div class="spark">' + vals.map(function (v) {
      return '<i style="height:' + v + '%;background:' + (color || 'linear-gradient(180deg,var(--tint2),var(--tint))') + '"></i>';
    }).join('') + '</div>';
  }
  function renderHealth(root) {
    var steps = [40, 52, 46, 70, 62, 88, 74, 96, 58, 68, 82, 90];
    root.innerHTML = Z.head('Health', '<span class="sub">Gowatch x1</span>') +
      '<div class="app-body"><div class="health-hero"><svg class="rings" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="52" stroke="rgba(255,93,143,.16)"/>' +
      '<circle cx="60" cy="60" r="52" stroke="#ff5d8f" stroke-dasharray="326.7" stroke-dashoffset="88"/>' +
      '<circle cx="60" cy="60" r="40" stroke="rgba(52,224,255,.16)"/>' +
      '<circle cx="60" cy="60" r="40" stroke="#34e0ff" stroke-dasharray="251.3" stroke-dashoffset="72"/>' +
      '<circle cx="60" cy="60" r="28" stroke="rgba(45,212,168,.16)"/>' +
      '<circle cx="60" cy="60" r="28" stroke="#2dd4a8" stroke-dasharray="175.9" stroke-dashoffset="40"/>' +
      '</svg><div class="health-score"><b>86</b><small>Move 620 / 700 kcal<br>Exercise 42 / 45 min<br>Stand 11 / 12 hours</small></div></div>' +
      '<div class="metric-grid">' +
      '<div class="metric"><b>62 <span style="font-size:11px;color:var(--muted)">bpm</span></b><small>Heart rate</small>' + spark(steps.slice(0, 8), '#ff5d8f') + '</div>' +
      '<div class="metric"><b>8,412</b><small>Steps today</small>' + spark([30, 44, 52, 68, 55, 72, 88, 96]) + '</div>' +
      '<div class="metric"><b>7h 24m</b><small>Sleep</small>' + spark([60, 80, 95, 70, 84, 55, 40, 30], '#8a5bff') + '</div>' +
      '<div class="metric"><b>98%</b><small>SpO2</small>' + spark([92, 94, 96, 95, 97, 98, 97, 98], '#2dd4a8') + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:10px"><b style="font-size:12.5px">ECG ready</b>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:4px;line-height:1.45">Biometrics sync from Zivo Gowatch x1 over ZecaLink. Hold the crown for 30 seconds to record a lead.</p></div>' +
      '</div>';
  }

  /* ------------------------------------------------------------- files */
  var FOLDERS = [
    { n: 'Photos', ic: 'photos', c: '#ff9a56', size: '38.2 GB', items: ['Zeila 8K · 214 items', 'Screenshots · 36 items', 'Zeo Island captures · 12 items'] },
    { n: 'Documents', ic: 'note', c: '#5b9bff', size: '5.1 GB', items: ['Keynote 5.5.key · 42 MB', 'Xz11 launch brief.pdf · 8 MB', 'Q4 roadmap.pages · 2 MB'] },
    { n: 'Zeo AI', ic: 'sparkle', c: '#8a5bff', size: '14.6 GB', items: ['On-device models · 12.4 GB', 'Memory index · 1.8 GB', 'Editing cache · 420 MB'] },
    { n: 'ZecaLink', ic: 'link', c: '#34e0ff', size: 'Sessions', items: ['ZTX 7900 · 3 synced', 'Zivo Pad x9 Pro · 8 synced', 'Zivo Gowatch x1 · 2 synced'] }
  ];
  function renderFiles(root) {
    root.innerHTML = Z.head('Files', '<span class="sub">128 GB</span>') +
      '<div class="app-body"><div class="storage-card"><div class="storage-top"><b>57.9 GB</b><small>of 128 GB used</small></div>' +
      '<div class="storage-bar"><i style="width:29%;background:#ff9a56"></i><i style="width:11%;background:#8a5bff"></i><i style="width:4%;background:#5b9bff"></i><i style="width:2%;background:#2dd4a8"></i></div>' +
      '<div class="storage-legend"><span><em style="background:#ff9a56"></em>Photos</span><span><em style="background:#8a5bff"></em>Zeo AI</span>' +
      '<span><em style="background:#5b9bff"></em>Docs</span><span><em style="background:#2dd4a8"></em>Other</span></div></div>' +
      '<div class="section-label">Folders</div><div class="list" id="folders">' +
      FOLDERS.map(function (f, i) {
        return '<button class="row" data-folder="' + i + '"><span class="folder-ico" style="background:linear-gradient(150deg,' + f.c + ',rgba(0,0,0,.3))">' + icon(f.ic) + '</span>' +
          '<span class="row-main"><span class="row-title">' + f.n + '</span><span class="row-sub">' + f.items.length + ' groups</span></span>' +
          '<span class="row-meta">' + f.size + '</span><span class="row-chev">' + icon('right') + '</span></button>';
      }).join('') + '</div></div>';
    root.querySelector('#folders').addEventListener('click', function (e) {
      var b = e.target.closest('[data-folder]'); if (!b) return;
      var f = FOLDERS[+b.getAttribute('data-folder')];
      root.innerHTML = Z.head(f.n, '<span class="sub">' + f.size + '</span>') + '<div class="app-body"><div class="list">' +
        f.items.map(function (it) {
          return '<div class="file-row"><span class="folder-ico" style="width:30px;height:30px;border-radius:9px;background:linear-gradient(150deg,' + f.c + ',rgba(0,0,0,.3))">' + icon(f.ic) + '</span>' +
            '<span>' + it + '</span><small>Synced</small></div>';
        }).join('') + '</div><p class="empty">One file space across every Zeo device.</p></div>';
      root.querySelector('[data-back]').addEventListener('click', function (ev) { ev.stopPropagation(); renderFiles(root); });
    });
  }

  /* ------------------------------------------------------------- notes */
  function defaultNotes() {
    return [
      { id: 1, title: 'Keynote beats', body: 'Zeo Island 2.0 demo\nLiquid Glass lock screen\nHandoff to ZTX 7900 on stage', updated: Date.now() - 86400000 },
      { id: 2, title: 'Xz11 Ultra setup', body: 'Accent: Zeo Blue\nWallpaper: Midnight Fabric\nGlass intensity: 22 px\nBattery saver below 20%', updated: Date.now() - 3600000 }
    ];
  }
  var notes = Z.store.get('notes', defaultNotes());
  function saveNotes() { Z.store.set('notes', notes); }
  Z.addNote = function (title, body) {
    notes.unshift({ id: Date.now(), title: title || 'Shared', body: body || '', updated: Date.now() });
    saveNotes();
  };
  function when(ts) {
    var d = new Date(ts);
    try { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · ' + Z.fmtTime(d); }
    catch (e) { return 'Today'; }
  }
  function renderNotes(root) {
    root.innerHTML = Z.head('Notes', '<button class="icon-btn" id="newNote" aria-label="New note">' + icon('plus') + '</button>');
    if (!notes.length) {
      root.innerHTML += '<div class="empty">No notes yet. Tap + to write one.</div>';
    } else {
      var list = document.createElement('div');
      list.className = 'app-body';
      list.innerHTML = '<div class="note-list">' + notes.map(function (n) {
        return '<button class="note-card" data-note="' + n.id + '"><h3>' + esc(n.title || 'New note') + '</h3>' +
          '<p>' + esc((n.body || '').replace(/\n/g, ' ') || 'No additional text') + '</p>' +
          '<div class="note-date">' + when(n.updated) + '</div></button>';
      }).join('') + '</div>';
      root.appendChild(list);
      list.addEventListener('click', function (e) {
        var card = e.target.closest('[data-note]'); if (!card) return;
        var id = +card.getAttribute('data-note'), found = null;
        notes.forEach(function (n) { if (n.id === id) found = n; });
        openNote(root, found);
      });
    }
    root.querySelector('#newNote').addEventListener('click', function () {
      var n = { id: Date.now(), title: '', body: '', updated: Date.now() };
      notes.unshift(n); saveNotes(); openNote(root, n, true);
    });
  }
  function openNote(root, note, focusTitle) {
    if (!note) return;
    root.innerHTML = Z.head('', '<button class="icon-btn" id="shareNote" aria-label="Share note">' + icon('share') + '</button>' +
      '<button class="icon-btn" id="delNote" aria-label="Delete note">' + icon('trash') + '</button>') +
      '<div class="note-editor"><input id="noteTitle" placeholder="Title" value="' + esc(note.title) + '">' +
      '<textarea id="noteBody" placeholder="Start typing…">' + esc(note.body) + '</textarea></div>';
    var title = root.querySelector('#noteTitle'), body = root.querySelector('#noteBody'), t = null;
    function commit() { note.title = title.value.trim(); note.body = body.value; note.updated = Date.now(); saveNotes(); }
    function schedule() { clearTimeout(t); t = setTimeout(commit, 400); }
    title.addEventListener('input', schedule);
    body.addEventListener('input', schedule);
    root.querySelector('[data-back]').addEventListener('click', function (e) {
      e.stopPropagation(); commit();
      if (!note.title && !note.body.trim()) { notes = notes.filter(function (n) { return n.id !== note.id; }); saveNotes(); }
      renderNotes(root);
    });
    root.querySelector('#shareNote').addEventListener('click', function () {
      commit();
      Z.share({ title: note.title || 'Note', text: note.body });
    });
    root.querySelector('#delNote').addEventListener('click', function () {
      notes = notes.filter(function (n) { return n.id !== note.id; }); saveNotes(); renderNotes(root);
    });
    if (focusTitle) setTimeout(function () { if (document.body.contains(title)) title.focus(); }, 260);
  }

  /* ------------------------------------------------------------- wallet */
  function renderWallet(root) {
    root.innerHTML = Z.head('Wallet', '<span class="sub">Hardware trust</span>') +
      '<div class="app-body"><div class="bank-card one"><div class="bc-top"><span>Zeo Card</span><span>Credit</span></div>' +
      '<div class="bc-num">•••• •••• •••• 5521</div><div class="bc-foot"><span>M. CHEN</span><span>09/29</span></div></div>' +
      '<div class="bank-card two" style="margin-top:10px"><div class="bc-top"><span>ZecaLink Pass</span><span>Workspace</span></div>' +
      '<div class="bc-num">XZ11 ULTRA · POOL 3</div><div class="bc-foot"><span>Zeo Hall</span><span>24 OCT 2026</span></div></div>' +
      '<div class="section-label">Passes</div><div class="pass"><span class="dev-ico" style="background:linear-gradient(150deg,#2f7bff,#34e0ff)">' + icon('pin') + '</span>' +
      '<div><b>Zeo OS keynote</b><small>Today · 10:00 · Gate B</small></div><span class="row-meta" style="margin-left:auto">Ready</span></div>' +
      '<div class="section-label">Today</div><div class="list">' +
      [['Zeo Store', '− $129.00', 'Zivo Buds x2'], ['Zeo Coffee', '− $5.40', 'Zeo City'], ['Zeca Studio', '+ $2,400.00', 'Invoice 0042']].map(function (t) {
        return '<div class="tx"><span class="row-main"><span class="row-title">' + t[0] + '</span><span class="row-sub">' + t[2] + '</span></span>' +
          '<span class="row-meta" style="color:var(--ink);font-weight:600">' + t[1] + '</span></div>';
      }).join('') + '</div></div>';
  }

  /* ------------------------------------------------------------- maps */
  function renderMaps(root) {
    var route = Z.S.nav;
    root.innerHTML = '<div class="app-body" style="padding:0;display:flex;flex-direction:column">' +
      '<div class="map-wrap"><svg viewBox="0 0 360 520" preserveAspectRatio="xMidYMid slice" aria-label="Zeo City map">' +
      '<rect width="360" height="520" fill="#07131f"/>' +
      '<path d="M-20 300 C60 268 120 330 190 300 C250 274 300 320 380 292 L380 540 L-20 540Z" fill="#0a2233"/>' +
      '<g fill="#0d1c2c">' +
      '<rect x="26" y="120" width="80" height="58" rx="7"/><rect x="122" y="104" width="66" height="44" rx="7"/>' +
      '<rect x="204" y="128" width="92" height="54" rx="7"/><rect x="34" y="196" width="62" height="40" rx="7"/>' +
      '<rect x="150" y="180" width="70" height="52" rx="7"/><rect x="244" y="206" width="76" height="42" rx="7"/>' +
      '<rect x="60" y="376" width="88" height="62" rx="8"/><rect x="176" y="360" width="70" height="52" rx="7"/>' +
      '<rect x="264" y="392" width="62" height="46" rx="7"/></g>' +
      '<g stroke="#1b3550" stroke-width="9" stroke-linecap="round" fill="none">' +
      '<path d="M-10 96 H370"/><path d="M-10 262 H370"/><path d="M118 40 V500"/><path d="M232 40 V500"/>' +
      '<path d="M20 340 C90 322 150 356 230 336 C290 320 330 340 380 330"/></g>' +
      '<g stroke="#24455f" stroke-width="3" fill="none"><path d="M-10 160 H370"/><path d="M56 40 V480"/><path d="M300 40 V480"/></g>' +
      (route ? '<path d="M96 430 C120 396 150 380 168 344 C186 308 172 280 196 254 C214 234 240 224 252 196" fill="none" stroke="#5ff0ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 0" opacity=".95"/>' : '') +
      '<circle cx="96" cy="430" r="9" fill="#2f7bff" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="252" cy="196" r="11" fill="#7fe9ff" stroke="#04122e" stroke-width="4"/>' +
      '<circle cx="252" cy="196" r="20" fill="#7fe9ff" opacity=".16"/>' +
      '</svg>' +
      '<div class="map-search"><input id="mapInput" placeholder="Search Zeo City" aria-label="Search maps"></div>' +
      '<div class="map-sheet"><b>' + (route ? route.dest : 'Zeo Park') + '</b>' +
      '<small>' + (route ? 'Route active · ' + route.eta + ' · ' + route.km : 'Zeo City · opens 06:00 – 23:00') + '</small>' +
      '<div class="map-route">' + icon('pin') + '<span>' + (route ? 'Arriving in ' + route.eta : '3.1 km away · 12 min drive') + '</span></div>' +
      '<button class="map-start" id="mapStart">' + (route ? 'End route' : 'Start route') + '</button></div></div></div>';

    root.querySelector('#mapStart').addEventListener('click', function () {
      if (Z.S.nav) { Z.S.nav = null; Z.toast('Route ended'); }
      else { Z.S.nav = { dest: 'Zeo Park', eta: '12 min', km: '3.1 km' }; Z.toast('Route started · live in Zeo Island'); }
      Z.refreshIsland(); renderMaps(root);
    });
    root.querySelector('#mapInput').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var v = this.value.trim(); if (!v) return;
      Z.S.nav = { dest: v, eta: '9 min', km: '2.4 km' };
      Z.toast('Route to ' + v + ' · Zeo Island'); Z.refreshIsland(); renderMaps(root);
    });
  }

  /* ------------------------------------------------------------- clock */
  var WORLDS = [
    { c: 'Zeo City', tz: undefined },
    { c: 'Tokyo', tz: 'Asia/Tokyo' },
    { c: 'London', tz: 'Europe/London' },
    { c: 'New York', tz: 'America/New_York' }
  ];
  function worldTime(tz) {
    try {
      return new Date().toLocaleTimeString(undefined, { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) { return Z.fmtTime(new Date()); }
  }
  function renderClock(root) {
    root.innerHTML = Z.head('Clock', '<span class="sub">Zeo City</span>') +
      '<div class="app-body"><div class="clock-face"><svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="94" fill="rgba(120,165,255,.08)" stroke="var(--edge)"/>' +
      '<circle cx="100" cy="100" r="80" fill="none" stroke="var(--edge)" stroke-dasharray="2 7" stroke-width="2"/>' +
      '<g id="clkTicks" stroke="var(--muted)" stroke-width="2" stroke-linecap="round">' +
      [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) {
        var rad = a * Math.PI / 180;
        var x1 = 100 + Math.sin(rad) * 86, y1 = 100 - Math.cos(rad) * 86;
        var x2 = 100 + Math.sin(rad) * 92, y2 = 100 - Math.cos(rad) * 92;
        return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
      }).join('') + '</g>' +
      '<line id="clkH" x1="100" y1="100" x2="100" y2="58" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>' +
      '<line id="clkM" x1="100" y1="100" x2="100" y2="40" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>' +
      '<line id="clkS" x1="100" y1="100" x2="100" y2="34" stroke="var(--tint2)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="100" cy="100" r="5" fill="var(--tint2)"/></svg>' +
      '<div style="font-size:13px;color:var(--muted);margin-top:2px">Zeo OS 5.5 · Atomic time</div></div>' +
      '<div class="section-label">World clock</div><div class="list">' + WORLDS.map(function (w) {
        return '<div class="world-row"><div><b>' + w.c + '</b><small>' + (w.tz ? 'ZeoNet sync' : 'Xz11 Ultra') + '</small></div>' +
          '<time>' + worldTime(w.tz) + '</time></div>';
      }).join('') + '</div>' +
      '<div class="section-label">Timer</div><div class="timer-grid">' +
      [1, 5, 10, 25].map(function (m) { return '<button data-timer="' + m + '">' + m + ' min</button>'; }).join('') +
      '</div><p class="empty">Timers appear in Zeo Island while they run.</p></div>';

    root.querySelector('.timer-grid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-timer]'); if (!b) return;
      Z.startTimer(+b.getAttribute('data-timer'));
      Z.toast('Timer set for ' + b.getAttribute('data-timer') + ' min');
    });
    Z.paintClock();
  }
  Z.paintClock = function () {
    var h = Z.$('clkH'); if (!h) return;
    var d = new Date();
    var sec = d.getSeconds(), min = d.getMinutes(), hr = d.getHours() % 12;
    function hand(el, angle, len) {
      var rad = angle * Math.PI / 180;
      el.setAttribute('x2', 100 + Math.sin(rad) * len);
      el.setAttribute('y2', 100 - Math.cos(rad) * len);
    }
    hand(h, (hr + min / 60) * 30, 44);
    hand(Z.$('clkM'), (min + sec / 60) * 6, 60);
    hand(Z.$('clkS'), sec * 6, 66);
  };

  /* ------------------------------------------------------------- weather */
  function renderWeather(root) {
    var hours = [['Now', '21°', 'sun'], ['13', '22°', 'sun'], ['14', '23°', 'weather'], ['15', '22°', 'sun'],
      ['16', '20°', 'weather'], ['17', '19°', 'sun'], ['18', '18°', 'moon']];
    var days = [['Today', 'sun', '23°', '14°'], ['Fri', 'weather', '21°', '13°'], ['Sat', 'sun', '24°', '15°'],
      ['Sun', 'weather', '19°', '12°'], ['Mon', 'sun', '22°', '13°']];
    root.innerHTML = Z.head('Weather', '<span class="sub">Zeo City</span>') +
      '<div class="app-body"><div class="wx-hero"><div class="wx-temp">21°</div><div class="wx-city">Zeo City</div>' +
      '<div class="wx-cond">Clear · feels like 20° · H 23° L 14°</div></div>' +
      '<div class="wx-hours">' + hours.map(function (h) {
        return '<div class="wx-hour"><small>' + h[0] + '</small>' + icon(h[2]) + '<b>' + h[1] + '</b></div>';
      }).join('') + '</div>' +
      '<div class="section-label">5-day forecast</div><div class="list">' + days.map(function (d) {
        return '<div class="wx-day"><b>' + d[0] + '</b>' + icon(d[1]) + '<span><em>' + d[2] + '</em> / ' + d[3] + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:10px"><b style="font-size:12.5px">Zeo AI</b>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:4px;line-height:1.45">Clear skies until 16:00. Your outdoor focus block is moved to 14:30.</p></div></div>';
  }

  /* ------------------------------------------------------------- calculator */
  function newCalc() { return { cur: '0', acc: null, op: null, fresh: true }; }
  var calc = newCalc();
  function fmt(n) {
    if (!isFinite(n)) return 'Error';
    var s = String(Math.round(n * 1e10) / 1e10);
    if (s.length > 13) s = n.toExponential(6);
    return s;
  }
  function calcPaint(root) {
    var v = root.querySelector('#calcValue'), e = root.querySelector('#calcExpr');
    if (!v) return;
    var text = calc.cur;
    if (text.length > 12) { var n = parseFloat(text); text = isFinite(n) ? fmt(n) : text.slice(0, 12); }
    v.textContent = text;
    v.style.fontSize = text.length > 9 ? '38px' : '54px';
    e.textContent = calc.acc !== null ? fmt(calc.acc) + ' ' + (calc.op === '*' ? '×' : calc.op === '/' ? '÷' : calc.op === '-' ? '−' : '+') : '';
  }
  function compute() {
    var a = calc.acc, b = parseFloat(calc.cur);
    if (a === null) return b;
    switch (calc.op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      default: return b;
    }
  }
  function renderCalculator(root) {
    calc = newCalc();
    root.innerHTML = Z.head('Calculator') +
      '<div class="calc"><div class="calc-display"><div class="calc-expr" id="calcExpr"></div><div class="calc-value" id="calcValue">0</div></div>' +
      '<div class="calc-keys">' +
      '<button class="ck fn" data-k="ac">AC</button><button class="ck fn" data-k="sign">±</button><button class="ck fn" data-k="pct">%</button><button class="ck op" data-k="/">÷</button>' +
      '<button class="ck" data-k="7">7</button><button class="ck" data-k="8">8</button><button class="ck" data-k="9">9</button><button class="ck op" data-k="*">×</button>' +
      '<button class="ck" data-k="4">4</button><button class="ck" data-k="5">5</button><button class="ck" data-k="6">6</button><button class="ck op" data-k="-">−</button>' +
      '<button class="ck" data-k="1">1</button><button class="ck" data-k="2">2</button><button class="ck" data-k="3">3</button><button class="ck op" data-k="+">+</button>' +
      '<button class="ck wide" data-k="0">0</button><button class="ck" data-k=".">.</button><button class="ck eq" data-k="=">=</button>' +
      '</div></div>';
    root.querySelector('.calc-keys').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k');
      if (k >= '0' && k <= '9') {
        if (calc.fresh) { calc.cur = k; calc.fresh = false; }
        else calc.cur = calc.cur === '0' ? k : (calc.cur.length < 14 ? calc.cur + k : calc.cur);
      } else if (k === '.') {
        if (calc.fresh) { calc.cur = '0.'; calc.fresh = false; }
        else if (calc.cur.indexOf('.') === -1) calc.cur += '.';
      } else if (k === 'ac') calc = newCalc();
      else if (k === 'sign') calc.cur = calc.cur.charAt(0) === '-' ? calc.cur.slice(1) : '-' + calc.cur;
      else if (k === 'pct') calc.cur = fmt(parseFloat(calc.cur) / 100);
      else if (k === '+' || k === '-' || k === '*' || k === '/') {
        if (calc.acc !== null && !calc.fresh) {
          calc.acc = compute();
          if (!isFinite(calc.acc)) { calc = newCalc(); calc.cur = 'Error'; calcPaint(root); return; }
          calc.cur = fmt(calc.acc);
        } else calc.acc = parseFloat(calc.cur);
        calc.op = k; calc.fresh = true;
      } else if (k === '=') {
        if (calc.op !== null && calc.acc !== null) {
          var res = compute();
          calc.cur = isFinite(res) ? fmt(res) : 'Error';
          calc.acc = null; calc.op = null; calc.fresh = true;
        }
      }
      calcPaint(root);
    });
    calcPaint(root);
  }

  /* ------------------------------------------------------------- settings */
  function renderSettings(root) {
    var S = Z.S;
    root.innerHTML = Z.head('Settings', '<span class="sub">Zeo OS 5.5</span>') +
      '<div class="app-body">' +
      '<div class="about-dev"><b>Xz11 Ultra</b><small>Zeo OS 5.5 · Build 5.5.0.101 · Stable</small>' +
      '<div class="chips"><span>ZTX 7900 Mobile</span><span>6.8" LTPO 120 Hz</span><span>200MP Zeila</span><span>5,500 mAh</span><span>256 GB</span></div></div>' +

      '<div class="section-label">Accent color</div><div class="set-group"><div class="swatches" id="swatches">' +
      Z.ACCENTS.map(function (a, i) {
        return '<button class="swatch ' + (S.accent === i ? 'sel' : '') + '" data-accent="' + i + '" aria-label="' + a.n + '" title="' + a.n + '" ' +
          'style="background:linear-gradient(150deg,' + a.a + ',' + a.b + ')"></button>';
      }).join('') + '</div></div>' +

      '<div class="section-label">Wallpaper</div><div class="set-group"><div class="wall-picks" id="walls">' +
      Z.WALLS.map(function (w) {
        return '<button class="wall-pick ' + (S.wall === w ? 'sel' : '') + '" data-wallpick="' + w + '" aria-label="' + w + '"><i style="background:' + wallCss(w) + '"></i></button>';
      }).join('') + '</div></div>' +

      '<div class="section-label">Personal wallpaper</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">Use a photo<div class="set-sub">Cropped to the Xz11 Ultra screen, stored on device</div></div>' +
      '<label class="mini-btn solid" for="wallPhoto">Choose</label></div>' +
      (Z.S.wallImg ? '<div class="set-row"><div class="set-main">Photo wallpaper<div class="set-sub">' + (Z.S.wall === 'custom' ? 'In use' : 'Saved') + '</div></div>' +
        '<button class="mini-btn" id="wallClear">Remove</button></div>' : '') +
      '<input type="file" id="wallPhoto" accept="image/*" hidden></div>' +

      '<div class="section-label">Liquid Glass</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">Frosted glass<div class="set-sub">Light material across the system</div></div>' +
      '<button class="toggle ' + (S.mode === 'frosted' ? 'on' : '') + '" id="modeToggle" aria-label="Frosted glass"></button></div>' +
      '<div class="set-row stack"><div class="set-line"><span>Intensity</span><span class="set-value" id="glassVal">' + S.glass + ' px</span></div>' +
      '<input type="range" id="glassRange" min="0" max="40" value="' + S.glass + '" aria-label="Glass intensity"></div>' +
      '<div class="set-row"><div class="set-main">Easy mode<div class="set-sub">Larger icons and labels</div></div>' +
      '<button class="toggle ' + (S.easy ? 'on' : '') + '" id="easyToggle" aria-label="Easy mode"></button></div></div>' +

      '<div class="section-label">Sound &amp; feedback</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">System sounds<div class="set-sub">Taps, notifications and the Zeila shutter</div></div>' +
      '<button class="toggle ' + (S.sounds ? 'on' : '') + '" id="sndToggle" aria-label="System sounds"></button></div>' +
      '<div class="set-row"><div class="set-main">Haptics<div class="set-sub">Vibration on supported devices</div></div>' +
      '<button class="toggle ' + (S.haptics ? 'on' : '') + '" id="hapToggle" aria-label="Haptics"></button></div></div>' +

      '<div class="section-label">Connections</div><div class="set-group" id="connGroup">' +
      '<div class="set-row"><div class="set-main">Wi-Fi<div class="set-sub" id="wifiSub">' + (S.conn.wifi ? 'ZeoNet Home' : 'Off') + '</div></div>' +
      '<button class="toggle ' + (S.conn.wifi ? 'on' : '') + '" data-conn="wifi" aria-label="Wi-Fi"></button></div>' +
      '<div class="set-row"><div class="set-main">Bluetooth<div class="set-sub">Zivo Buds x2</div></div>' +
      '<button class="toggle ' + (S.conn.bt ? 'on' : '') + '" data-conn="bt" aria-label="Bluetooth"></button></div>' +
      '<div class="set-row"><div class="set-main">Airplane mode</div>' +
      '<button class="toggle ' + (S.conn.airplane ? 'on' : '') + '" data-conn="airplane" aria-label="Airplane"></button></div>' +
      '<div class="set-row"><div class="set-main">Focus<div class="set-sub">Silence notifications</div></div>' +
      '<button class="toggle ' + (S.conn.dnd ? 'on' : '') + '" data-conn="dnd" aria-label="Focus"></button></div></div>' +

      '<div class="section-label">Battery</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">Charge<div class="set-sub">67 W ZeoCharge · 50% in 18 min</div></div>' +
      '<button class="toggle ' + (S.charging ? 'on' : '') + '" id="chargeToggle" aria-label="Charging"></button></div>' +
      '<div class="set-row"><div class="set-main">Battery level</div><span class="set-value">' + S.battery + '%</span></div></div>' +

      '<div class="section-label">Apps</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">Zeo Store<div class="set-sub">' + Z.installedStoreApps().length + ' installed</div></div>' +
      '<button class="mini-btn" id="openStore">Open</button></div>' +
      Z.installedStoreApps().map(function (s) {
        return '<div class="set-row"><div class="set-main">' + esc(s.name) + '<div class="set-sub">' + esc(s.desc) + '</div></div>' +
          '<button class="mini-btn" data-uninstall="' + s.id + '">Remove</button></div>';
      }).join('') +
      '<div class="set-row"><div class="set-main">Guided tour<div class="set-sub">Replay the Zeo OS walkthrough</div></div>' +
      '<button class="mini-btn" id="tourBtn">Start</button></div></div>' +

      '<div class="section-label">About</div><div class="set-group">' +
      '<div class="set-row"><div class="set-main">Chip</div><span class="set-value">ZTX 7900 Mobile</span></div>' +
      '<div class="set-row"><div class="set-main">Camera</div><span class="set-value">200 + 100 + 50 MP</span></div>' +
      '<div class="set-row"><div class="set-main">Battery</div><span class="set-value">5,500 mAh</span></div>' +
      '<div class="set-row"><div class="set-main">ZecaLink</div><span class="set-value">3 devices</span></div></div>' +

      '<button class="danger-btn" id="resetBtn">Reset simulator data</button>' +
      '<button class="danger-btn ghost" id="lockBtn">Lock Xz11 Ultra</button>' +
      '</div>';

    root.querySelector('#swatches').addEventListener('click', function (e) {
      var b = e.target.closest('[data-accent]'); if (!b) return;
      Z.setAccent(+b.getAttribute('data-accent'));
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('sel', c === b); });
    });
    root.querySelector('#walls').addEventListener('click', function (e) {
      var b = e.target.closest('[data-wallpick]'); if (!b) return;
      Z.setWall(b.getAttribute('data-wallpick'));
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('sel', c === b); });
    });
    root.querySelector('#modeToggle').addEventListener('click', function () {
      Z.setMode(Z.S.mode === 'frosted' ? 'dark' : 'frosted');
      this.classList.toggle('on', Z.S.mode === 'frosted');
    });
    root.querySelector('#easyToggle').addEventListener('click', function () {
      Z.S.easy = !Z.S.easy; Z.store.set('easy', Z.S.easy);
      this.classList.toggle('on', Z.S.easy); Z.applyTheme();
      Z.toast(Z.S.easy ? 'Easy mode on' : 'Easy mode off');
    });
    root.querySelector('#glassRange').addEventListener('input', function () {
      Z.S.glass = +this.value; Z.store.set('glass', Z.S.glass);
      root.querySelector('#glassVal').textContent = Z.S.glass + ' px';
      Z.applyTheme();
    });
    root.querySelector('#connGroup').addEventListener('click', function (e) {
      var t = e.target.closest('[data-conn]'); if (!t) return;
      var k = t.getAttribute('data-conn');
      Z.S.conn[k] = !Z.S.conn[k];
      t.classList.toggle('on', Z.S.conn[k]);
      if (k === 'wifi') root.querySelector('#wifiSub').textContent = Z.S.conn.wifi ? 'ZeoNet Home' : 'Off';
      Z.updateConn();
    });
    root.querySelector('#chargeToggle').addEventListener('click', function () {
      Z.setCharging(!Z.S.charging);
      this.classList.toggle('on', Z.S.charging);
      Z.toast(Z.S.charging ? 'Charging · 67 W ZeoCharge' : 'Unplugged');
    });
    root.querySelector('#sndToggle').addEventListener('click', function () {
      Z.S.sounds = !Z.S.sounds; Z.store.set('sounds', Z.S.sounds);
      this.classList.toggle('on', Z.S.sounds);
      if (Z.S.sounds) Z.sound('success');
      Z.toast(Z.S.sounds ? 'System sounds on' : 'System sounds off');
    });
    root.querySelector('#hapToggle').addEventListener('click', function () {
      Z.S.haptics = !Z.S.haptics; Z.store.set('haptics', Z.S.haptics);
      this.classList.toggle('on', Z.S.haptics);
      Z.haptic(16);
      Z.toast(Z.S.haptics ? 'Haptics on' : 'Haptics off');
    });
    root.querySelector('#wallPhoto').addEventListener('change', function () {
      if (!this.files || !this.files[0]) return;
      Z.setWallPhoto(this.files[0]);
      setTimeout(function () { if (document.body.contains(root)) renderSettings(root); }, 900);
    });
    var wallClear = root.querySelector('#wallClear');
    if (wallClear) wallClear.addEventListener('click', function () {
      Z.clearWallPhoto(); renderSettings(root);
    });
    root.querySelector('#openStore').addEventListener('click', function () { Z.openApp('store'); });
    root.querySelector('#tourBtn').addEventListener('click', function () {
      Z.goHome(); setTimeout(function () { if (Z.startTour) Z.startTour(); }, 320);
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-uninstall]'), function (b) {
      b.addEventListener('click', function () {
        Z.uninstallStoreApp(b.getAttribute('data-uninstall'));
        renderSettings(root);
      });
    });
    root.querySelector('#resetBtn').addEventListener('click', function () {
      Z.installedStoreApps().map(function (s) { return s.id; }).forEach(function (id) { Z.uninstallStoreApp(id); });
      Z.S.notifs = []; Z.S.tourDone = false; Z.S.wallImg = null; Z.S.sounds = true; Z.S.haptics = true;
      Z.S.radio = null; Z.S.torch = false; Z.$('screen').classList.remove('torch-on');
      ['notifs', 'installed', 'journal', 'tourDone', 'wallImg', 'sounds', 'haptics'].forEach(function (k) { Z.store.remove(k); });
      if (Z.paintNotifs) Z.paintNotifs();
      if (Z.buildHome) Z.buildHome();
      ['notes', 'wall', 'mode', 'glass', 'easy'].forEach(function (k) { Z.store.remove(k); });
      notes = Z.store.get('notes', defaultNotes());
      Z.S.wall = 'midnight'; Z.S.mode = 'dark'; Z.S.glass = 22; Z.S.easy = false;
      Z.S.accent = 0; Z.S.bright = 100;
      Z.S.conn = { wifi: true, bt: false, airplane: false, dnd: false };
      Z.applyTheme(); Z.applyBrightness(); Z.updateConn();
      renderSettings(root); Z.toast('Simulator data reset');
    });
    root.querySelector('#lockBtn').addEventListener('click', function () { Z.lockDevice(); });
  }

  function wallCss(w) {
    var m = {
      midnight: 'radial-gradient(circle at 26% 12%,#3b8bff,transparent 55%),radial-gradient(circle at 80% 30%,#8a4bff,transparent 50%),linear-gradient(165deg,#071433,#02081b)',
      violet: 'radial-gradient(circle at 26% 14%,#a83cff,transparent 52%),radial-gradient(circle at 80% 40%,#ff4f8b,transparent 55%),linear-gradient(165deg,#1c0a3d,#080314)',
      ember: 'radial-gradient(circle at 24% 18%,#ff9a4d,transparent 50%),radial-gradient(circle at 80% 30%,#e0407a,transparent 52%),linear-gradient(165deg,#2b1024,#0d0512)',
      glacier: 'radial-gradient(circle at 26% 12%,#8fe6ff,transparent 50%),radial-gradient(circle at 78% 34%,#6f9dff,transparent 55%),linear-gradient(165deg,#2a5f9e,#0d2c56)',
      obsidian: 'radial-gradient(circle at 70% 14%,#243a63,transparent 52%),radial-gradient(circle at 24% 78%,#123540,transparent 55%),linear-gradient(165deg,#0a0f1c,#02040a)'
    };
    return m[w] || m.midnight;
  }

  Z.APPS.push(
    { id: 'health', name: 'Health', color: 'linear-gradient(150deg,#ff6b6b,#d6245c)', icon: 'heart', desc: 'Rings, heart rate and sleep synced from Gowatch x1.', render: renderHealth },
    { id: 'files', name: 'Files', color: 'linear-gradient(150deg,#5b9bff,#1a55ff)', icon: 'folder', desc: 'One file space across every Zeo device.', render: renderFiles },
    { id: 'notes', name: 'Notes', color: 'linear-gradient(150deg,#ffd36b,#e2903a)', icon: 'note', desc: 'Quick capture with Zeo AI summaries.', render: renderNotes },
    { id: 'wallet', name: 'Wallet', color: 'linear-gradient(150deg,#2a2f3a,#05070b)', icon: 'wallet', desc: 'Cards and passes with hardware-backed trust.', render: renderWallet },
    { id: 'maps', name: 'Maps', color: 'linear-gradient(150deg,#2dd4a8,#0a7f9c)', icon: 'map', desc: 'Live routes that follow you into Zeo Island.', render: renderMaps },
    { id: 'clock', name: 'Clock', color: 'linear-gradient(150deg,#5f6b86,#1b2333)', icon: 'clock', desc: 'World time and timers that live in the island.', render: renderClock },
    { id: 'weather', name: 'Weather', color: 'linear-gradient(150deg,#5fb8ff,#1f65d6)', icon: 'weather', desc: 'Forecasts tuned by Zeo AI for your day.', render: renderWeather },
    { id: 'calculator', name: 'Calculator', color: 'linear-gradient(150deg,#b9bccd,#4b4f63)', icon: 'calc', desc: 'A clean calculator for Zeo OS.', render: renderCalculator },
    { id: 'settings', name: 'Settings', color: 'linear-gradient(150deg,#8e98a8,#4a5468)', icon: 'settings', desc: 'Accent colors, wallpapers and Liquid Glass tuning.', render: renderSettings }
  );
})(window.ZEO);

/* ============================================================
   Zeo OS 5.5 — apps, part 3
   Contacts · Calendar · Zeo Store (+ store apps)
   ============================================================ */
(function (Z) {
  'use strict';
  var icon = Z.icon, esc = Z.esc;

  /* ------------------------------------------------------------- contacts */
  function openContact(root, c) {
    var th = null;
    root.innerHTML = Z.head('Contacts') +
      '<div class="app-body"><div class="contact-hero">' +
      '<span class="contact-avatar" style="background:' + c.color + '">' + Z.initials(c.name) + '</span>' +
      '<h2>' + esc(c.name) + '</h2><p>' + esc(c.tag) + '</p>' +
      '<div class="contact-actions">' +
      '<button class="contact-action" data-call="' + esc(c.number) + '"><span class="ca-ico" style="background:linear-gradient(150deg,#3ddc84,#0f8f4a)">' + icon('phone') + '</span>Call</button>' +
      '<button class="contact-action" data-msg="' + esc(c.name) + '"><span class="ca-ico" style="background:linear-gradient(150deg,#63c8ff,#2a5df0)">' + icon('message') + '</span>Message</button>' +
      '<button class="contact-action" data-sharec="' + esc(c.name) + '"><span class="ca-ico" style="background:linear-gradient(150deg,#8e98a8,#4a5468)">' + icon('share') + '</span>Share</button>' +
      '</div></div>' +
      '<div class="set-group"><div class="set-row"><div class="set-main">Mobile<div class="set-sub">' + esc(c.number) + '</div></div></div>' +
      '<div class="set-row"><div class="set-main">ZeoChat<div class="set-sub">On device · ZeoNet</div></div></div>' +
      '<div class="set-row"><div class="set-main">Ringtone<div class="set-sub">Liquid Glass</div></div></div></div></div>';

    root.querySelector('[data-call]').addEventListener('click', function () {
      Z.startCall(c.name, c.number);
      Z.openApp('phone');
    });
    root.querySelector('[data-msg]').addEventListener('click', function () {
      Z.openApp('messages');
      Z.toast('Messaging ' + c.name);
    });
    root.querySelector('[data-sharec]').addEventListener('click', function () {
      Z.share({ title: c.name, text: c.number + ' · ' + c.tag });
    });
    root.querySelector('[data-back]').addEventListener('click', function (e) {
      e.stopPropagation(); Z.S.contactFocus = null; renderContacts(root);
    });
  }

  function renderContacts(root) {
    var q = '';
    root.innerHTML = Z.head('Contacts', '<span class="sub">' + Z.CONTACTS.length + ' people</span>') +
      '<div class="app-body">' +
      '<div class="contact-search"><span>' + icon('search') + '</span><input id="contactSearch" placeholder="Search contacts" aria-label="Search contacts"></div>' +
      '<div class="list" id="contactList"></div>' +
      '<p class="empty">Contacts sync over ZecaLink and stay on device.</p></div>';

    var list = root.querySelector('#contactList');
    function paint() {
      var rows = Z.CONTACTS.filter(function (c) {
        return !q || c.name.toLowerCase().indexOf(q) !== -1 || c.tag.toLowerCase().indexOf(q) !== -1;
      });
      list.innerHTML = rows.length ? rows.map(function (c) {
        return '<button class="row" data-contact="' + c.id + '">' +
          '<span class="avatar" style="background:' + c.color + '">' + Z.initials(c.name) + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(c.name) + '</span>' +
          '<span class="row-sub">' + esc(c.tag) + ' · ' + esc(c.number) + '</span></span>' +
          '<span class="row-chev">' + icon('right') + '</span></button>';
      }).join('') : '<p class="empty">No contacts match that.</p>';
    }
    paint();
    root.querySelector('#contactSearch').addEventListener('input', function () { q = this.value.trim().toLowerCase(); paint(); });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-contact]'); if (!b) return;
      Z.CONTACTS.forEach(function (c) { if (c.id === b.getAttribute('data-contact')) openContact(root, c); });
    });

    if (Z.S.contactFocus) {
      var id = Z.S.contactFocus;
      Z.S.contactFocus = null;
      Z.CONTACTS.forEach(function (c) { if (c.id === id) openContact(root, c); });
    }
  }

  /* ------------------------------------------------------------- calendar */
  var DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  function renderCalendar(root) {
    var now = new Date();
    var nx = Z.nextEvent();
    var days = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(now); d.setDate(d.getDate() + i); days.push(d);
    }
    root.innerHTML = Z.head('Calendar', '<span class="sub">' + Z.longDate(now).split(',')[0] + '</span>') +
      '<div class="app-body">' +
      '<div class="cal-strip">' + days.map(function (d, i) {
        var marker = i === 0;
        return '<button class="cal-day ' + (marker ? 'on' : '') + '"><small>' + DOW[d.getDay()] + '</small>' +
          '<b>' + d.getDate() + '</b>' + (marker ? '<i></i>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="cal-next"><span class="w-k">Up next</span><b>' + esc(nx.ev.title) + '</b>' +
      '<small>' + esc(Z.eventWhen(nx)) + ' · ' + esc(nx.ev.place) + '</small>' +
      '<span class="cal-next-tag">Lives in Zeo Island</span></div>' +
      '<div class="section-label">Today · ' + Z.longDate(now) + '</div>' +
      '<div class="list">' + Z.EVENTS.map(function (ev) {
        var at = Z.eventAt(ev), start = Z.fmtTime(at);
        var end = Z.fmtTime(new Date(at.getTime() + ev.dur * 60000));
        var past = at.getTime() + ev.dur * 60000 < Date.now();
        return '<div class="cal-row ' + (past ? 'past' : '') + '">' +
          '<span class="cal-time">' + start + '<em>' + end + '</em></span>' +
          '<span class="cal-line"></span>' +
          '<span class="cal-main"><b>' + esc(ev.title) + '</b><small>' + esc(ev.place) + '</small></span>' +
          '<button class="mini-btn" data-remind="' + ev.id + '">' + (past ? 'Done' : 'Remind') + '</button></div>';
      }).join('') + '</div>' +
      '<p class="empty">Reminders fire into the notification shade and Zeo Island.</p></div>';

    root.querySelector('.list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-remind]'); if (!b) return;
      var ev = null;
      Z.EVENTS.forEach(function (x) { if (String(x.id) === b.getAttribute('data-remind')) ev = x; });
      if (!ev) return;
      Z.notify({ app: 'calendar', title: ev.title, body: 'Starts ' + Z.eventWhen({ at: Z.eventAt(ev).getTime() }) + ' · ' + ev.place });
      Z.toast('Reminder set · ' + ev.title);
    });
  }

  /* ------------------------------------------------------------- Zeo Store */
  function installedIds() { return Z.store.get('installed', []); }
  function isInstalled(id) { return installedIds().indexOf(id) !== -1; }

  function renderStore(root) {
    var ids = installedIds();
    root.innerHTML = Z.head('Zeo Store', '<span class="sub">' + ids.length + ' installed</span>') +
      '<div class="app-body">' +
      '<div class="store-hero"><span class="store-orb">' + icon('store') + '</span>' +
      '<div><b>Built for Xz11 Ultra</b><p>Small, fast apps that run on device. Install one and it lands on your home screen.</p></div></div>' +
      '<div class="section-label">Editors’ picks</div><div class="list" id="storeList">' +
      Z.STORE.map(function (s) {
        var on = ids.indexOf(s.id) !== -1;
        return '<div class="store-row"><span class="folder-ico" style="background:' + s.color + '">' + icon(s.icon) + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(s.name) + '</span>' +
          '<span class="row-sub">' + esc(s.desc) + ' · ' + s.size + '</span></span>' +
          '<button class="mini-btn ' + (on ? '' : 'solid') + '" data-store="' + s.id + '" data-mode="' + (on ? 'open' : 'install') + '">' +
          (on ? 'Open' : 'Install') + '</button></div>';
      }).join('') + '</div>' +
      '<p class="empty">Zeo Store installs instantly · no restart, no data leaves the phone.</p></div>';

    root.querySelector('#storeList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-store]'); if (!b) return;
      var id = b.getAttribute('data-store');
      if (b.getAttribute('data-mode') === 'open') { Z.openApp(id); return; }
      Z.installStoreApp(id);
      renderStore(root);
      Z.notify({ app: 'store', title: 'Zeo Store', body: (Z.storeApp(id) || {}).name + ' installed · added to your home screen' });
    });
  }

  Z.storeApp = function (id) {
    var found = null;
    Z.STORE.forEach(function (s) { if (s.id === id) found = s; });
    return found;
  };
  Z.installStoreApp = function (id) {
    var s = Z.storeApp(id); if (!s) return;
    var ids = installedIds();
    if (ids.indexOf(id) === -1) { ids.push(id); Z.store.set('installed', ids); }
    if (!Z.APPS.some(function (a) { return a.id === id; })) {
      Z.APPS.push({ id: s.id, name: s.name, color: s.color, icon: s.icon, desc: s.desc, render: s.render });
    }
    if (Z.buildHome) Z.buildHome();
    Z.sound('success'); Z.haptic(10);
    Z.toast(s.name + ' installed');
  };
  Z.uninstallStoreApp = function (id) {
    var s = Z.storeApp(id); if (!s) return;
    Z.store.set('installed', installedIds().filter(function (x) { return x !== id; }));
    Z.APPS = Z.APPS.filter(function (a) { return a.id !== id; });
    Z.recent = Z.recent.filter(function (x) { return x !== id; });
    if (Z.S.app === id && Z.goHome) Z.goHome();
    if (Z.buildHome) Z.buildHome();
    Z.toast(s.name + ' removed');
  };
  Z.installedStoreApps = function () {
    return installedIds().map(Z.storeApp).filter(Boolean);
  };

  /* ------------------------------------------------------------- store app: Podcasts */
  var PODS = [
    { t: 'The Liquid Glass Sessions', a: 'Zeo Design', d: 38, ep: 'Ep 42 · Depth without weight' },
    { t: 'Silicon Talk', a: 'Zeca Studio', d: 52, ep: 'The ZTX 7900 deep dive' },
    { t: 'City Walks', a: 'Northbound', d: 26, ep: 'Zeo City after dark' }
  ];
  var podPlay = -1;
  function renderPodcasts(root) {
    root.innerHTML = Z.head('Podcasts', '<span class="sub">On device</span>') +
      '<div class="app-body"><div class="section-label">For your commute</div><div class="list" id="podList">' +
      PODS.map(function (p, i) {
        return '<button class="row" data-pod="' + i + '">' +
          '<span class="folder-ico" style="background:linear-gradient(150deg,#8a5bff,#2f7bff)">' + icon(podPlay === i ? 'pause' : 'play') + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(p.t) + '</span>' +
          '<span class="row-sub">' + esc(p.a) + ' · ' + esc(p.ep) + '</span></span>' +
          '<span class="row-meta">' + p.d + ' min</span></button>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:10px"><b style="font-size:12.5px">Downloaded</b>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:4px;line-height:1.45">Episodes download over ZeoNet and play from device storage.</p></div></div>';
    root.querySelector('#podList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pod]'); if (!b) return;
      var i = +b.getAttribute('data-pod');
      podPlay = podPlay === i ? -1 : i;
      Z.sound('tap');
      Z.toast(podPlay === -1 ? 'Playback paused' : 'Playing · ' + PODS[i].t);
      renderPodcasts(root);
    });
  }

  /* ------------------------------------------------------------- store app: Radio */
  var STATIONS = [
    { n: 'Zeo Radio One', g: 'Electronic · 128 kbps' },
    { n: 'Night Shift FM', g: 'Ambient · 96 kbps' },
    { n: 'Zeo City Live', g: 'Talk · 64 kbps' },
    { n: 'Deep Field', g: 'Downtempo · 128 kbps' }
  ];
  function renderRadio(root) {
    root.innerHTML = Z.head('Radio', '<span class="sub">ZeoNet</span>') +
      '<div class="app-body"><div class="radio-hero"><span class="radio-wave">' + icon('radio') + '</span>' +
      '<b>' + esc(Z.S.radio ? Z.S.radio.name : 'No station tuned') + '</b>' +
      '<small>' + (Z.S.radio ? Z.S.radio.sub : 'Pick a station below · live on Zeo Island') + '</small>' +
      '<button class="mini-btn solid" id="radioStop">' + (Z.S.radio ? 'Stop' : 'Scan') + '</button></div>' +
      '<div class="section-label">Stations</div><div class="list" id="stationList">' +
      STATIONS.map(function (s, i) {
        return '<button class="row" data-station="' + i + '">' +
          '<span class="folder-ico" style="background:linear-gradient(150deg,#34e0ff,#2f7bff)">' + icon('radio') + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(s.n) + '</span><span class="row-sub">' + esc(s.g) + '</span></span>' +
          '<span class="row-meta">' + (Z.S.radio && Z.S.radio.name === s.n ? 'Live' : 'Tune') + '</span></button>';
      }).join('') + '</div></div>';

    root.querySelector('#stationList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-station]'); if (!b) return;
      var s = STATIONS[+b.getAttribute('data-station')];
      Z.S.radio = { name: s.n, sub: s.g };
      Z.refreshIsland(); Z.sound('success');
      Z.toast('Tuned to ' + s.n);
      renderRadio(root);
    });
    root.querySelector('#radioStop').addEventListener('click', function () {
      Z.S.radio = null; Z.refreshIsland(); renderRadio(root);
    });
  }

  /* ------------------------------------------------------------- store app: Journal */
  var journal = Z.store.get('journal', [
    { t: 'Launch week', b: 'Keynote went well. The island demo landed — the room actually clapped.', ts: Date.now() - 7200000 }
  ]);
  function saveJournal() { Z.store.set('journal', journal); }
  function renderJournal(root) {
    root.innerHTML = Z.head('Journal', '<span class="sub">Private</span>') +
      '<div class="app-body"><div class="card journal-new"><textarea id="jText" placeholder="What happened today?" aria-label="Journal entry"></textarea>' +
      '<button class="mini-btn solid" id="jAdd">Save entry</button></div>' +
      '<div class="section-label">Entries</div><div class="journal-list">' +
      (journal.length ? journal.map(function (j) {
        return '<article class="note-card"><h3>' + esc(j.t) + '</h3><p>' + esc(j.b) + '</p>' +
          '<div class="note-date">' + new Date(j.ts).toLocaleString() + '</div></article>';
      }).join('') : '<p class="empty">Nothing written yet.</p>') +
      '</div></div>';
    root.querySelector('#jAdd').addEventListener('click', function () {
      var t = root.querySelector('#jText'), v = t.value.trim(); if (!v) return;
      journal.unshift({ t: v.split('\n')[0].slice(0, 42), b: v, ts: Date.now() });
      saveJournal(); Z.toast('Journal entry saved'); renderJournal(root);
    });
  }

  /* ------------------------------------------------------------- store app: Zen */
  var zenOn = false;
  function renderZen(root) {
    root.innerHTML = Z.head('Zen', '<span class="sub">Breathe</span>') +
      '<div class="app-body"><div class="zen-wrap"><div class="zen-ring ' + (zenOn ? 'run' : '') + '"><span id="zenPhase">' + (zenOn ? 'Breathe in' : 'Ready') + '</span></div>' +
      '<p class="zen-copy">Four seconds in, four out. Zeo AI dims notifications while a session runs.</p>' +
      '<button class="mini-btn solid" id="zenBtn">' + (zenOn ? 'End session' : 'Start session') + '</button></div></div>';
    root.querySelector('#zenBtn').addEventListener('click', function () {
      zenOn = !zenOn;
      Z.sound(zenOn ? 'open' : 'tap');
      if (zenOn) Z.toast('Zen session started · 1 minute');
      renderZen(root);
    });
  }

  /* ------------------------------------------------------------- registration */
  Z.STORE = [
    { id: 'podcasts', name: 'Podcasts', color: 'linear-gradient(150deg,#8a5bff,#2f7bff)', icon: 'mic', size: '6 MB', desc: 'Episodes downloaded for offline listening', render: renderPodcasts },
    { id: 'radio', name: 'Radio', color: 'linear-gradient(150deg,#34e0ff,#2f7bff)', icon: 'radio', size: '4 MB', desc: 'Live ZeoNet stations in the island', render: renderRadio },
    { id: 'journal', name: 'Journal', color: 'linear-gradient(150deg,#ffd36b,#e2903a)', icon: 'book', size: '3 MB', desc: 'A private daily log, on device', render: renderJournal },
    { id: 'zen', name: 'Zen', color: 'linear-gradient(150deg,#2dd4a8,#0a7f9c)', icon: 'zen', size: '2 MB', desc: 'Guided breathing sessions', render: renderZen }
  ];

  Z.APPS.push(
    { id: 'contacts', name: 'Contacts', color: 'linear-gradient(150deg,#5b9bff,#8a5bff)', icon: 'user', desc: 'People across ZeoChat, calls and ZecaLink.', render: renderContacts },
    { id: 'calendar', name: 'Calendar', color: 'linear-gradient(150deg,#ff7d6b,#d63a5a)', icon: 'calendar', desc: 'Your agenda, with the next event in Zeo Island.', render: renderCalendar },
    { id: 'store', name: 'Zeo Store', color: 'linear-gradient(150deg,#2f7bff,#34e0ff)', icon: 'store', desc: 'Small apps that install on your home screen.', render: renderStore }
  );

  /* restores apps installed in a previous session */
  Z.installedStoreApps().forEach(function (s) {
    Z.APPS.push({ id: s.id, name: s.name, color: s.color, icon: s.icon, desc: s.desc, render: s.render });
  });
})(window.ZEO);

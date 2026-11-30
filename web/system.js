/* ============================================================
   Zeo OS 5.5 — system surfaces
   Notifications · Spotlight · Share sheet · Guided tour
   ============================================================ */
(function (Z) {
  'use strict';
  var $ = Z.$, esc = Z.esc, icon = Z.icon, screen = $('screen');

  function appMeta(id) {
    var found = null;
    Z.APPS.forEach(function (a) { if (a.id === id) found = a; });
    return found;
  }
  function metaOf(id) {
    var a = appMeta(id);
    return a ? { icon: a.icon, color: a.color, name: a.name }
      : { icon: 'bell', color: 'linear-gradient(150deg,#5b9bff,#1a55ff)', name: 'Zeo OS' };
  }

  /* ------------------------------------------------------------- notifications */
  var seed = [
    { id: 1, app: 'messages', title: 'Messages', body: 'Maya: the new place on 5th 🙌', ts: Date.now() - 120000 },
    { id: 2, app: 'settings', title: 'Zeo OS 5.5', body: 'Liquid Glass, Zeo Island 2.0 and ZecaLink.', ts: Date.now() - 900000 }
  ];
  var stored = Z.store.get('notifs', null);
  Z.S.notifs = stored || seed;
  if (!stored) Z.store.set('notifs', Z.S.notifs);

  function saveNotifs() { Z.store.set('notifs', Z.S.notifs); }

  function relTime(ts) {
    var m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'now';
    if (m < 60) return m + 'm';
    return Z.fmtTime(new Date(ts));
  }

  Z.unread = function (app) {
    var n = 0;
    Z.S.notifs.forEach(function (x) { if (x.app === app) n++; });
    return n;
  };

  Z.notify = function (o) {
    var n = {
      id: Date.now() + Math.random(), app: o.app || 'settings',
      title: o.title || metaOf(o.app).name, body: o.body || '',
      ts: Date.now()
    };
    Z.S.notifs.unshift(n);
    if (Z.S.notifs.length > 14) Z.S.notifs.length = 14;
    saveNotifs();
    Z.paintNotifs();
    if (!Z.S.conn.dnd) { Z.sound('notify'); Z.haptic(12); }
    return n;
  };

  Z.clearNotifs = function () {
    Z.S.notifs = []; saveNotifs(); Z.paintNotifs();
    Z.toast('Notifications cleared');
  };

  Z.dismissNotif = function (id) {
    Z.S.notifs = Z.S.notifs.filter(function (n) { return String(n.id) !== String(id); });
    saveNotifs(); Z.paintNotifs();
  };

  function notifHtml(n, compact) {
    var m = metaOf(n.app);
    return '<article class="notif-card glass" data-notif="' + n.id + '" data-napp="' + n.app + '">' +
      '<span class="nf-ico" style="background:' + m.color + '">' + icon(m.icon) + '</span>' +
      '<div class="notif-copy"><b>' + esc(n.title) + ' <em>' + relTime(n.ts) + '</em></b>' +
      '<p>' + esc(n.body) + '</p></div>' +
      (compact ? '' : '<button class="sn-x" data-dismiss="' + n.id + '" aria-label="Dismiss">&times;</button>') +
      '</article>';
  }

  Z.paintNotifs = function () {
    var lock = $('lockNotifs');
    if (lock) {
      lock.innerHTML = Z.S.notifs.length
        ? Z.S.notifs.slice(0, 3).map(function (n) { return notifHtml(n, true); }).join('')
        : '<div class="lock-empty glass">You are all caught up</div>';
    }
    var list = $('shadeList');
    if (list) {
      list.innerHTML = Z.S.notifs.length
        ? Z.S.notifs.map(function (n) { return notifHtml(n, false); }).join('')
        : '<p class="shade-empty">No new notifications</p>';
    }
    Array.prototype.forEach.call(document.querySelectorAll('.app-tile .badge'), function (b) {
      var tile = b.closest('.app-tile'), id = tile ? tile.getAttribute('data-app') : '';
      var n = Z.unread(id);
      b.textContent = n > 9 ? '9+' : String(n);
      b.classList.toggle('on', n > 0);
    });
    paintNextUp();
  };

  function paintNextUp() {
    var nx = Z.nextEvent ? Z.nextEvent() : null;
    var card = $('lkNextUp');
    if (!card || !nx) return;
    card.innerHTML = '<span class="w-k">Next up</span><b>' + esc(nx.ev.title) + '</b>' +
      '<small>' + esc(Z.eventWhen(nx)) + ' · ' + esc(nx.ev.place) + '</small>';
  }
  Z.paintNextUp = paintNextUp;

  /* ------------------------------------------------------------- shade */
  var shadeOpen = false;
  Z.openShade = function () {
    if (Z.S.ccOpen && Z.closeCC) Z.closeCC();
    shadeOpen = true;
    screen.classList.add('shade-open');
    $('shade').setAttribute('aria-hidden', 'false');
    Z.paintNotifs();
  };
  Z.closeShade = function () {
    shadeOpen = false;
    screen.classList.remove('shade-open');
    $('shade').setAttribute('aria-hidden', 'true');
  };
  Z.shadeOpen = function () { return shadeOpen; };

  /* ------------------------------------------------------------- spotlight */
  var spotOpen = false;
  var ACTIONS = [
    { id: 'flashlight', title: 'Flashlight', sub: 'Toggle the rear LED', icon: 'flashlight' },
    { id: 'timer', title: 'Start 5-minute timer', sub: 'Focus timer on Zeo Island', icon: 'timer' },
    { id: 'cc', title: 'Control Center', sub: 'Brightness, connections, volume', icon: 'swap' },
    { id: 'lock', title: 'Lock Xz11 Ultra', sub: 'Return to the lock screen', icon: 'lock' }
  ];

  function openSpot() {
    if (Z.S.locked) return;
    spotOpen = true;
    screen.classList.add('spot-open');
    $('spot').setAttribute('aria-hidden', 'false');
    $('spotInput').value = '';
    paintSpot('');
    setTimeout(function () { if (spotOpen) $('spotInput').focus(); }, 160);
  }
  function closeSpot() {
    spotOpen = false;
    screen.classList.remove('spot-open');
    $('spot').setAttribute('aria-hidden', 'true');
  }

  function resultsFor(q) {
    q = String(q || '').trim().toLowerCase();
    var out = [];
    function hit(text) { return !q || String(text).toLowerCase().indexOf(q) !== -1; }
    Z.APPS.forEach(function (a) {
      if (hit(a.name) || hit(a.desc)) out.push({ kind: 'app', id: a.id, title: a.name, sub: 'App', icon: a.icon, color: a.color });
    });
    Z.CONTACTS.forEach(function (c) {
      if (hit(c.name) || hit(c.tag)) out.push({ kind: 'contact', id: c.id, title: c.name, sub: c.tag + ' · ' + c.number, icon: 'user', color: c.color });
    });
    Z.EVENTS.forEach(function (e) {
      if (hit(e.title) || hit(e.place)) out.push({ kind: 'event', id: e.id, title: e.title, sub: 'Calendar · ' + e.place, icon: 'calendar', color: 'linear-gradient(150deg,#ff7d6b,#d63a5a)' });
    });
    Z.store.get('notes', []).forEach(function (n) {
      if (n.title && hit(n.title)) out.push({ kind: 'note', id: n.id, title: n.title, sub: 'Note', icon: 'note', color: 'linear-gradient(150deg,#ffd36b,#e2903a)' });
    });
    ACTIONS.forEach(function (a) {
      if (hit(a.title) || hit(a.sub)) out.push({ kind: 'action', id: a.id, title: a.title, sub: a.sub, icon: a.icon, color: 'linear-gradient(150deg,#8e98a8,#4a5468)' });
    });
    return out.slice(0, 14);
  }

  function paintSpot(q) {
    var rows = resultsFor(q), box = $('spotResults');
    if (!rows.length) {
      box.innerHTML = '<p class="shade-empty">Nothing matches “' + esc(q) + '”</p>';
      return;
    }
    var label = q ? 'Results' : 'Suggested';
    box.innerHTML = '<div class="section-label" style="margin:2px 4px 8px">' + label + '</div>' +
      '<div class="list">' + rows.map(function (r) {
        return '<button class="row spot-row" data-kind="' + r.kind + '" data-id="' + esc(r.id) + '">' +
          '<span class="folder-ico" style="width:34px;height:34px;border-radius:11px;background:' + r.color + '">' + icon(r.icon) + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(r.title) + '</span>' +
          '<span class="row-sub">' + esc(r.sub) + '</span></span>' +
          '<span class="row-chev">' + icon('right') + '</span></button>';
      }).join('') + '</div>';
  }

  function runSearchRow(kind, id) {
    closeSpot();
    if (kind === 'app') Z.openApp(id);
    else if (kind === 'contact') { Z.S.contactFocus = id; Z.openApp('contacts'); }
    else if (kind === 'event') Z.openApp('calendar');
    else if (kind === 'note') Z.openApp('notes');
    else if (kind === 'action') runAction(id);
  }

  function runAction(id) {
    if (id === 'flashlight') Z.toggleTorch();
    else if (id === 'timer') { Z.startTimer(5); Z.toast('5-minute focus timer started'); }
    else if (id === 'cc' && Z.openCC) Z.openCC();
    else if (id === 'lock') Z.lockDevice();
  }

  /* ------------------------------------------------------------- share */
  var shareOpen = false;
  var shared = null;
  var SHARE_TARGETS = [
    { id: 'messages', name: 'Messages', icon: 'message', color: 'linear-gradient(150deg,#63c8ff,#2a5df0)' },
    { id: 'notes', name: 'Notes', icon: 'note', color: 'linear-gradient(150deg,#ffd36b,#e2903a)' },
    { id: 'files', name: 'Files', icon: 'folder', color: 'linear-gradient(150deg,#5b9bff,#1a55ff)' },
    { id: 'copy', name: 'Copy', icon: 'copy', color: 'linear-gradient(150deg,#8e98a8,#4a5468)' }
  ];

  Z.openShare = function (payload) {
    shared = payload || {};
    shareOpen = true;
    $('shareTitle').textContent = shared.title || 'Share';
    $('sharePreview').innerHTML = '<b>' + esc(shared.title || '') + '</b>' +
      (shared.text ? '<p>' + esc(shared.text) + '</p>' : '');
    $('shareTargets').innerHTML = SHARE_TARGETS.map(function (t) {
      return '<button class="share-target" data-share="' + t.id + '">' +
        '<span class="folder-ico" style="background:' + t.color + '">' + icon(t.icon) + '</span>' +
        '<small>' + t.name + '</small></button>';
    }).join('');
    screen.classList.add('share-open');
    $('shareSheet').setAttribute('aria-hidden', 'false');
  };
  function closeShare() {
    shareOpen = false;
    screen.classList.remove('share-open');
    $('shareSheet').setAttribute('aria-hidden', 'true');
  }

  function doShare(target) {
    var text = (shared.text || '') + (shared.title ? (shared.text ? ' — ' : '') + shared.title : '');
    closeShare();
    if (target === 'messages') {
      var to = Z.shareToMessages ? Z.shareToMessages(text || 'Shared from Zeo OS') : null;
      Z.openApp('messages');
      Z.toast(to ? 'Shared to ' + to : 'Shared in Messages');
    } else if (target === 'notes') {
      if (Z.addNote) Z.addNote(shared.title || 'Shared', shared.text || '');
      Z.openApp('notes');
      Z.toast('Saved to Notes');
    } else if (target === 'files') {
      Z.toast('Saved to Files · Zeo share');
    } else if (target === 'copy') {
      var done = function () { Z.toast('Copied to clipboard'); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { Z.toast('Copy not available'); });
        else { Z.toast('Copy not available'); }
      } catch (e) { Z.toast('Copy not available'); }
    }
    Z.sound('success'); Z.haptic(10);
  }

  /* ------------------------------------------------------------- flashlight */
  Z.toggleTorch = function () {
    Z.S.torch = !Z.S.torch;
    screen.classList.toggle('torch-on', Z.S.torch);
    var tile = $('ccTorch');
    if (tile) {
      tile.classList.toggle('on', Z.S.torch);
      var sub = tile.querySelector('small');
      if (sub) sub.textContent = Z.S.torch ? 'On' : 'Off';
    }
    Z.sound('tap'); Z.haptic(14);
    Z.toast(Z.S.torch ? 'Flashlight on · rear LED' : 'Flashlight off');
  };

  /* ------------------------------------------------------------- custom wallpaper */
  Z.setWallPhoto = function (file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var W = 720, H = 1560, c = document.createElement('canvas');
        c.width = W; c.height = H;
        var x = c.getContext('2d');
        var scale = Math.max(W / img.width, H / img.height);
        var dw = img.width * scale, dh = img.height * scale;
        x.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        try {
          Z.S.wallImg = c.toDataURL('image/jpeg', .82);
          Z.S.wall = 'custom';
          Z.store.set('wallImg', Z.S.wallImg);
          Z.store.set('wall', 'custom');
          Z.applyTheme();
          Z.toast('Wallpaper set from your photo');
        } catch (e) { Z.toast('Could not store that photo'); }
      };
      img.onerror = function () { Z.toast('Could not read that image'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  Z.clearWallPhoto = function () {
    Z.S.wallImg = null;
    Z.store.remove('wallImg');
    if (Z.S.wall === 'custom') Z.S.wall = 'midnight';
    Z.store.set('wall', Z.S.wall);
    Z.applyTheme();
    Z.toast('Custom wallpaper removed');
  };

  /* ------------------------------------------------------------- guided tour */
  var STEPS = [
    { sel: '#appGrid', title: 'Your apps', text: 'Every Zeo app lives here. Badges show unread notifications, and new apps from the Zeo Store appear as soon as you install them.' },
    { sel: '#dock', title: 'The dock', text: 'Phone, Messages, Zeila and Zeo AI stay within thumb reach on every screen.' },
    { sel: '#island', title: 'Zeo Island', text: 'Calls, timers, music, routes and your next calendar event live in the island at the top. Tap it to expand.' },
    { sel: '#statusbar', title: 'Notifications + Control Center', text: 'Swipe down from the status bar for notifications. Tap it for Control Center with brightness, connections and the flashlight.' },
    { sel: '.home-bar', title: 'Gestures', text: 'Swipe up on the home bar for the app switcher. Tap it to go home from anywhere.' }
  ];
  var tourIdx = 0, tourOpen = false;

  function placeTour() {
    var step = STEPS[tourIdx];
    var target = document.querySelector(step.sel);
    if (!target) return;
    var sr = screen.getBoundingClientRect();
    var r = target.getBoundingClientRect();
    var scale = sr.width / 390 || 1;
    var pad = 6;
    var left = (r.left - sr.left) / scale - pad;
    var top = (r.top - sr.top) / scale - pad;
    var w = r.width / scale + pad * 2;
    var h = r.height / scale + pad * 2;
    var ring = $('tourRing');
    ring.style.left = left + 'px';
    ring.style.top = top + 'px';
    ring.style.width = w + 'px';
    ring.style.height = h + 'px';

    var tip = $('tourTip');
    var below = top + h < 560;
    tip.style.left = Math.max(10, Math.min(250, left + w / 2 - 112)) + 'px';
    tip.style.top = below ? (top + h + 14) + 'px' : Math.max(80, top - 168) + 'px';
    $('tourTitle').textContent = step.title;
    $('tourText').textContent = step.text;
    $('tourCount').textContent = (tourIdx + 1) + ' / ' + STEPS.length;
    $('tourNext').textContent = tourIdx === STEPS.length - 1 ? 'Done' : 'Next';
  }

  function startTour() {
    if (Z.S.locked) return;
    tourOpen = true; tourIdx = 0;
    screen.classList.add('tour-on');
    $('tour').setAttribute('aria-hidden', 'false');
    placeTour();
  }
  function endTour() {
    tourOpen = false;
    screen.classList.remove('tour-on');
    $('tour').setAttribute('aria-hidden', 'true');
    Z.S.tourDone = true;
    Z.store.set('tourDone', true);
  }
  Z.startTour = startTour;
  Z.maybeTour = function () {
    if (Z.S.tourDone) return;
    setTimeout(function () { if (!Z.S.tourDone && !Z.S.app && !Z.S.locked) startTour(); }, 750);
  };

  /* ------------------------------------------------------------- back handling */
  Z.systemBack = function () {
    if (tourOpen) { endTour(); return true; }
    if (shareOpen) { closeShare(); return true; }
    if (spotOpen) { closeSpot(); return true; }
    if (shadeOpen) { Z.closeShade(); return true; }
    return false;
  };

  /* ------------------------------------------------------------- wiring */
  function wire() {
    var shade = $('shade'), list = $('shadeList');
    $('shadeClear').addEventListener('click', function () { Z.clearNotifs(); });
    $('shadeClose').addEventListener('click', function () { Z.closeShade(); });
    shade.addEventListener('click', function (e) {
      if (e.target.closest('[data-dismiss]')) {
        Z.dismissNotif(e.target.closest('[data-dismiss]').getAttribute('data-dismiss'));
        return;
      }
      var card = e.target.closest('[data-napp]');
      if (card) {
        Z.dismissNotif(card.getAttribute('data-notif'));
        Z.closeShade();
        Z.openApp(card.getAttribute('data-napp'));
        return;
      }
      if (e.target === shade || e.target === list) Z.closeShade();
    });
    $('lockNotifs').addEventListener('click', function (e) {
      var card = e.target.closest('[data-napp]');
      if (card) { Z.dismissNotif(card.getAttribute('data-notif')); Z.openApp(card.getAttribute('data-napp')); }
    });

    $('spotOpen').addEventListener('click', function () { Z.feedback(); openSpot(); });
    $('spotClose').addEventListener('click', function () { closeSpot(); });
    $('spotBackdrop').addEventListener('click', function () { closeSpot(); });
    $('spotInput').addEventListener('input', function () { paintSpot(this.value); });
    $('spotResults').addEventListener('click', function (e) {
      var row = e.target.closest('[data-kind]'); if (!row) return;
      runSearchRow(row.getAttribute('data-kind'), row.getAttribute('data-id'));
    });
    $('spotInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = $('spotResults').querySelector('[data-kind]');
        if (first) runSearchRow(first.getAttribute('data-kind'), first.getAttribute('data-id'));
      }
    });

    $('shareClose').addEventListener('click', function () { closeShare(); });
    $('shareSheet').addEventListener('click', function (e) {
      if (e.target === $('shareSheet')) { closeShare(); return; }
      var t = e.target.closest('[data-share]');
      if (t) doShare(t.getAttribute('data-share'));
    });

    $('ccTorch').addEventListener('click', function () { Z.toggleTorch(); });
    $('torchOff').addEventListener('click', function (e) { e.stopPropagation(); Z.toggleTorch(); });

    $('tourNext').addEventListener('click', function () {
      Z.feedback();
      if (tourIdx >= STEPS.length - 1) { endTour(); Z.toast('Tour complete · enjoy Zeo OS 5.5'); return; }
      tourIdx++; placeTour();
    });
    $('tourSkip').addEventListener('click', function () { endTour(); Z.toast('Tour skipped · replay it from Settings'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  Z.closeSpot = closeSpot;
  Z.closeShare = closeShare;
  Z.searchFor = resultsFor;
})(window.ZEO);

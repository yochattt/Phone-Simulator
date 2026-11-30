/* ============================================================
   Zeo OS 5.5 — system shell
   ============================================================ */
(function (Z) {
  'use strict';
  var $ = Z.$;
  var screen = $('screen'), island = $('island'), apphost = $('apphost'), device = $('device');
  var DOCK = ['phone', 'messages', 'zeila', 'ai'];
  var liveKey = null, autoT = null, batTick = 0;

  function appById(id) {
    var found = null;
    Z.APPS.forEach(function (a) { if (a.id === id) found = a; });
    return found;
  }

  /* ------------------------------------------------------------- theme */
  function applyTheme() {
    var a = Z.ACCENTS[Z.S.accent] || Z.ACCENTS[0];
    screen.setAttribute('data-wall', Z.S.wall);
    screen.setAttribute('data-mode', Z.S.mode);
    screen.style.setProperty('--tint', a.a);
    screen.style.setProperty('--tint2', a.b);
    screen.style.setProperty('--blur', Z.S.glass + 'px');
    screen.style.setProperty('--wall-img', Z.S.wallImg ? 'url(' + Z.S.wallImg + ')' : 'none');
    screen.classList.toggle('easy', !!Z.S.easy);
    Z.store.set('wall', Z.S.wall);
    Z.store.set('mode', Z.S.mode);
    Z.store.set('accent', Z.S.accent);
    Z.store.set('glass', Z.S.glass);
  }
  function applyBrightness() {
    $('appShade').style.opacity = ((100 - Z.S.bright) / 100) * 0.62;
    var r = $('brightRange'); if (r) r.value = Z.S.bright;
  }
  Z.applyTheme = applyTheme;
  Z.applyBrightness = applyBrightness;

  Z.setAccent = function (i) {
    Z.S.accent = i; applyTheme();
    Z.toast(Z.ACCENTS[i].n + ' accent applied');
  };
  Z.setWall = function (w) { Z.S.wall = w; applyTheme(); Z.toast('Wallpaper · ' + w); };
  Z.setMode = function (m) { Z.S.mode = m; applyTheme(); Z.toast(m === 'frosted' ? 'Frosted Liquid Glass' : 'Dark Liquid Glass'); };
  Z.setCharging = function (on) {
    Z.S.charging = !!on;
    Z.refreshIsland(); paintBattery();
  };

  function paintBattery() {
    $('battPct').textContent = Z.S.battery + '%';
    $('battLevel').style.width = Math.max(4, Z.S.battery) + '%';
    $('battLevel').style.opacity = Z.S.battery <= 20 ? '.55' : '1';
    $('ccBattery').textContent = Z.S.battery + '% · ' + (Z.S.charging ? 'charging' : Math.max(1, Math.round(Z.S.battery / 12)) + 'h left');
    $('ccCharge').classList.toggle('on', Z.S.charging);
    $('ccChargeSub').textContent = Z.S.charging ? 'Charging' : 'Plugged in';
  }

  function updateConn() {
    $('sbNet').textContent = Z.S.conn.airplane ? '—' : (Z.S.conn.wifi ? '5G' : 'LTE');
    $('sbNet').style.opacity = Z.S.conn.airplane ? '.45' : '1';
    Array.prototype.forEach.call(document.querySelectorAll('#ccConn [data-toggle]'), function (t) {
      var k = t.getAttribute('data-toggle');
      t.classList.toggle('on', !!Z.S.conn[k]);
      var sub = t.querySelector('small');
      if (sub) sub.textContent = Z.S.conn[k] ? (k === 'wifi' ? 'ZeoNet Home' : k === 'bt' ? 'Zivo Buds x2' : k === 'dnd' ? 'On' : 'On') : 'Off';
    });
  }
  Z.updateConn = updateConn;

  /* ------------------------------------------------------------- home */
  function tile(a) {
    return '<button class="app-tile" data-app="' + a.id + '">' +
      '<span class="app-icon" style="background:' + a.color + '">' + Z.icon(a.icon) + '</span>' +
      '<span class="badge" aria-hidden="true"></span>' +
      '<span class="app-name">' + Z.esc(a.name) + '</span></button>';
  }
  function buildHome() {
    var grid = Z.APPS.filter(function (a) { return DOCK.indexOf(a.id) === -1; });
    $('appGrid').innerHTML = grid.map(tile).join('');
    $('dock').innerHTML = DOCK.map(function (id) { return tile(appById(id)); }).join('');
    if (Z.paintNotifs) Z.paintNotifs();
  }
  Z.buildHome = buildHome;

  /* ------------------------------------------------------------- Zeo Island */
  function islandCfg() {
    var S = Z.S;
    if (Z.call) {
      return {
        key: 'call', kind: 'call', kicker: 'ZeoVoice · call', title: Z.call.name,
        sub: 'On call · ' + Z.fmtTrack((Date.now() - Z.call.start) / 1000),
        icon: 'phone', action: 'Return', app: 'phone', foot: 'Scam detection on device', meta: Z.call.number, bar: 0
      };
    }
    if (S.timer) {
      var left = Math.max(0, S.timer.end - Date.now());
      return {
        key: 'timer', kind: 'timer', kicker: 'Focus timer', title: S.timer.label,
        sub: Z.fmtDur(left) + ' left', icon: 'timer', action: 'Open', app: 'clock',
        foot: 'Started from Control Center', meta: 'Zeo Island', bar: 100 * (1 - left / S.timer.total)
      };
    }
    if (Z.M.playing) {
      var tr = Z.TRACKS[Z.M.i];
      return {
        key: 'music-' + Z.M.i, kind: 'music', kicker: 'Now playing', title: tr.t, sub: tr.a,
        icon: 'music', action: 'Open', app: 'music', foot: 'Zeo Music · Spatial audio',
        meta: Z.fmtTrack(Z.M.pos) + ' / ' + Z.fmtTrack(tr.d), bar: (Z.M.pos / tr.d) * 100
      };
    }
    if (S.charging) {
      return {
        key: 'charge', kind: 'charge', kicker: 'ZeoCharge', title: 'Charging',
        sub: S.battery + '% · 50% in about 18 min', icon: 'bolt', action: 'Settings', app: 'settings',
        foot: '67 W fast charge', meta: 'Xz11 Ultra', bar: S.battery
      };
    }
    if (S.handoff) {
      return {
        key: 'handoff', kind: 'handoff', kicker: 'ZecaLink', title: S.handoff,
        sub: 'Handing off mid-task', icon: 'link', action: 'Open', app: 'zecal',
        foot: 'Shared compute pool', meta: '3 devices', bar: 0
      };
    }
    if (S.nav) {
      return {
        key: 'nav', kind: 'nav', kicker: 'Maps', title: S.nav.dest,
        sub: S.nav.eta + ' · ' + S.nav.km, icon: 'map', action: 'Open', app: 'maps',
        foot: 'Route live on Zeo Island', meta: 'Zeo City', bar: 0
      };
    }
    if (S.radio) {
      return {
        key: 'radio-' + S.radio.name, kind: 'radio', kicker: 'Radio · live', title: S.radio.name,
        sub: S.radio.sub, icon: 'radio', action: 'Open', app: 'radio',
        foot: 'Streaming over ZeoNet', meta: 'Zeo Radio', bar: 100
      };
    }
    if (Z.nextEvent) {
      var nx = Z.nextEvent();
      if (nx && nx.at - Date.now() < 90 * 60000) {
        var mins = Math.round((nx.at - Date.now()) / 60000);
        return {
          key: 'event-' + nx.ev.id, kind: 'event', kicker: 'Calendar · up next', title: nx.ev.title,
          sub: (mins <= 0 ? 'Happening now' : 'In ' + mins + ' min') + ' · ' + nx.ev.place,
          icon: 'calendar', action: 'Agenda', app: 'calendar',
          foot: 'From your calendar', meta: Z.fmtTime(new Date(nx.at)),
          bar: Math.max(4, Math.min(100, 100 - Math.max(0, mins) * 1.1))
        };
      }
    }
    return null;
  }

  function openIsland() {
    island.classList.add('open');
    $('islandPill').setAttribute('aria-expanded', 'true');
    clearTimeout(autoT);
    autoT = setTimeout(closeIsland, 4200);
  }
  function closeIsland() {
    island.classList.remove('open');
    $('islandPill').setAttribute('aria-expanded', 'false');
  }
  function autoOpen() {
    if (screen.classList.contains('cc-open') || screen.classList.contains('switcher-open')) return;
    openIsland();
  }

  Z.refreshIsland = function () {
    var c = islandCfg();
    if (!c) {
      liveKey = null;
      island.classList.remove('live', 'is-music', 'alarm');
      closeIsland();
      $('ipTitle').textContent = 'Zeo Island';
      $('ieKicker').textContent = 'Zeo Island';
      $('ieTitle').textContent = 'Zeo Island';
      $('ieSub').textContent = 'Nothing live right now';
      $('ieIco').innerHTML = Z.icon('sparkle');
      $('ieAction').textContent = 'Open';
      $('ieFoot').innerHTML = '<span>Tap an activity to expand</span><span>Zeo OS 5.5</span>';
      $('ieBar').firstElementChild.style.width = '0%';
      return;
    }
    island.classList.add('live');
    island.classList.toggle('is-music', c.kind === 'music');
    island.classList.toggle('alarm', c.kind === 'timer');
    $('ipGlyph').innerHTML = Z.icon(c.icon);
    $('ipTitle').textContent = c.title;
    $('ieKicker').textContent = c.kicker;
    $('ieIco').innerHTML = Z.icon(c.icon);
    $('ieTitle').textContent = c.title;
    $('ieSub').textContent = c.sub;
    $('ieAction').textContent = c.action;
    $('ieFoot').innerHTML = '<span>' + Z.esc(c.foot) + '</span><span>' + Z.esc(c.meta || '') + '</span>';
    $('ieBar').firstElementChild.style.width = Math.max(0, Math.min(100, c.bar || 0)) + '%';
    if (c.key !== liveKey) { liveKey = c.key; autoOpen(); }
  };
  Z.closeIsland = closeIsland;

  Z.startTimer = function (min) {
    Z.S.timer = { label: min + '-minute focus', end: Date.now() + min * 60000, total: min * 60000 };
    Z.refreshIsland(); closeCC();
  };

  /* ------------------------------------------------------------- navigation */
  function renderApp(app) {
    apphost.innerHTML = '';
    var el = document.createElement('div');
    el.className = 'app app-' + app.id;
    apphost.appendChild(el);
    app.render(el);
  }
  Z.openApp = function (id) {
    var app = appById(id);
    if (!app) return;
    Z.sound('open');
    if (Z.S.locked) unlock();
    Z.S.app = id;
    renderApp(app);
    apphost.classList.add('open');
    screen.classList.add('app-open');
    closeCC(); closeSwitcher(); closeIsland();
    Z.recent = [id].concat(Z.recent.filter(function (x) { return x !== id; })).slice(0, 6);
  };
  function goHome() {
    Z.S.app = null;
    apphost.classList.remove('open');
    screen.classList.remove('app-open');
    setTimeout(function () { if (!Z.S.app) apphost.innerHTML = ''; }, 340);
  }
  Z.goHome = goHome;

  function unlock() {
    if (!Z.S.locked) return;
    Z.S.locked = false;
    screen.classList.add('unlocked');
    if (Z.maybeTour) Z.maybeTour();
  }
  Z.unlock = unlock;
  Z.lockDevice = function () {
    closeCC(); closeSwitcher(); goHome(); closeIsland();
    Z.S.locked = true;
    screen.classList.remove('unlocked');
  };

  /* ------------------------------------------------------------- control center */
  function openCC() {
    Z.S.ccOpen = true;
    screen.classList.add('cc-open');
    $('controlCenter').setAttribute('aria-hidden', 'false');
    closeIsland();
  }
  function closeCC() {
    Z.S.ccOpen = false;
    screen.classList.remove('cc-open');
    $('controlCenter').setAttribute('aria-hidden', 'true');
  }
  Z.closeCC = closeCC;
  Z.openCC = openCC;

  /* ------------------------------------------------------------- switcher */
  function buildSwitcher() {
    var apps = Z.recent.map(appById).filter(Boolean);
    $('swTrack').innerHTML = apps.map(function (a) {
      return '<article class="sw-card" data-open="' + a.id + '">' +
        '<div class="sw-shot"><div class="sw-preview">' +
        '<div class="app-icon" style="width:44px;height:44px;border-radius:13px">' +
        '<span style="position:absolute;inset:0;border-radius:13px;background:' + a.color + '"></span>' +
        '<span style="position:relative;z-index:1;display:grid;place-items:center;width:100%;height:100%;color:#fff">' + Z.icon(a.icon) + '</span></div>' +
        '<h4 style="margin-top:12px">' + Z.esc(a.name) + '</h4><p>' + Z.esc(a.desc) + '</p></div></div>' +
        '<div class="sw-bar">' + Z.icon(a.icon) + '<span>' + Z.esc(a.name) + '</span>' + Z.icon('up') + '</div></article>';
    }).join('');
    Array.prototype.forEach.call($('swTrack').children, function (card) {
      var startY = null;
      card.addEventListener('pointerdown', function (e) { startY = e.clientY; });
      card.addEventListener('pointerup', function (e) {
        if (startY === null) return;
        var dy = e.clientY - startY; startY = null;
        if (dy < -60) {
          var id = card.getAttribute('data-open');
          card.classList.add('gone');
          Z.recent = Z.recent.filter(function (x) { return x !== id; });
          setTimeout(function () {
            if (screen.classList.contains('switcher-open')) {
              if (Z.recent.length) buildSwitcher(); else closeSwitcher();
            }
          }, 320);
          Z.toast('Closed ' + (appById(id) ? appById(id).name : 'app'));
        }
      });
    });
  }
  function openSwitcher() {
    if (Z.S.locked) return;
    if (!Z.recent.length) { Z.toast('Open an app first, then swipe up'); return; }
    buildSwitcher();
    closeCC(); closeIsland();
    screen.classList.add('switcher-open');
  }
  function closeSwitcher() { screen.classList.remove('switcher-open'); }

  /* ------------------------------------------------------------- clock + tick */
  function tick() {
    var d = new Date(), t = Z.fmtTime(d);
    $('sbTime').textContent = t;
    $('lockTime').textContent = t;
    $('homeTime').textContent = t;
    $('lockDate').textContent = Z.longDate(d);
    $('shadeTime').textContent = t;
    $('shadeDay').textContent = Z.longDate(d);

    if (Z.paintClock) Z.paintClock();
    if (Z.paintNextUp) Z.paintNextUp();
    if (Z.call) Z.paintCall();

    if (Z.S.timer && Date.now() >= Z.S.timer.end) {
      Z.S.timer = null;
      Z.toast('Focus timer complete');
    }
    if (Z.M.playing) {
      var tr = Z.TRACKS[Z.M.i];
      Z.M.pos += 1;
      if (Z.M.pos >= tr.d) { Z.M.pos = 0; Z.M.i = (Z.M.i + 1) % Z.TRACKS.length; }
      if (Z.paintMusic) Z.paintMusic();
    }

    batTick++;
    if (Z.S.charging && Z.S.battery < 100 && batTick % 6 === 0) Z.S.battery++;
    if (!Z.S.charging && Z.S.battery > 6 && batTick % 80 === 0) Z.S.battery--;
    paintBattery();
    Z.refreshIsland();
  }

  /* ------------------------------------------------------------- gestures */
  function wire() {
    /* lock: swipe up */
    var lock = $('lockscreen'), startY = 0, dragging = false;
    lock.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragging = true; startY = e.clientY; lock.style.transition = 'none';
    });
    lock.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dy = Math.min(0, e.clientY - startY);
      lock.style.transform = 'translateY(' + dy * 0.55 + 'px)';
      lock.style.opacity = String(1 + dy / 420);
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      lock.style.transition = ''; lock.style.transform = ''; lock.style.opacity = '';
      if (e.clientY - startY < -55) unlock();
    }
    lock.addEventListener('pointerup', endDrag);
    lock.addEventListener('pointercancel', endDrag);
    $('lockHint').addEventListener('click', function () { unlock(); });
    $('lkTorch').addEventListener('click', function () { Z.toggleTorch(); });
    $('lkCam').addEventListener('click', function () { Z.openApp('zeila'); });

    /* home + dock apps */
    function openFromTile(e) {
      var t = e.target.closest('[data-app]');
      if (t) { Z.feedback(); Z.openApp(t.getAttribute('data-app')); }
    }
    $('home').addEventListener('click', openFromTile);
    $('aiHint').addEventListener('click', function () { Z.openApp('ai'); });

    /* home: pull down for notifications */
    var hStart = null;
    $('home').addEventListener('pointerdown', function (e) { hStart = { x: e.clientX, y: e.clientY }; });
    $('home').addEventListener('pointerup', function (e) {
      if (!hStart) return;
      var dy = e.clientY - hStart.y, dx = Math.abs(e.clientX - hStart.x);
      hStart = null;
      if (dy > 70 && dx < 60 && !Z.S.app) Z.openShade();
    });

    /* status bar: pull down for notifications, tap for control center */
    var sbY = null;
    $('statusbar').addEventListener('pointerdown', function (e) { sbY = e.clientY; });
    $('statusbar').addEventListener('pointerup', function (e) {
      var dy = sbY === null ? 0 : e.clientY - sbY;
      sbY = null;
      if (dy > 26) { Z.openShade(); return; }
      if (Z.S.ccOpen) closeCC(); else openCC();
    });
    $('ccClose').addEventListener('click', closeCC);
    $('ccConn').addEventListener('click', function (e) {
      var t = e.target.closest('[data-toggle]'); if (!t) return;
      var k = t.getAttribute('data-toggle');
      Z.S.conn[k] = !Z.S.conn[k];
      updateConn();
      Z.toast((k === 'wifi' ? 'Wi-Fi' : k === 'bt' ? 'Bluetooth' : k === 'airplane' ? 'Airplane mode' : 'Focus') +
        (Z.S.conn[k] ? ' on' : ' off'));
    });
    $('brightRange').addEventListener('input', function () { Z.S.bright = +this.value; applyBrightness(); });
    $('volRange').addEventListener('input', function () { Z.S.vol = +this.value; });
    $('ccTimer').addEventListener('click', function () { Z.startTimer(5); Z.toast('5-minute focus timer started'); });
    $('ccCharge').addEventListener('click', function () {
      Z.setCharging(!Z.S.charging);
      Z.toast(Z.S.charging ? 'Charging · 67 W ZeoCharge' : 'Unplugged');
    });
    $('ccLockBtn').addEventListener('click', function () { Z.lockDevice(); });
    $('controlCenter').addEventListener('click', function (e) { e.stopPropagation(); });

    /* island */
    $('islandPill').addEventListener('click', function (e) {
      e.stopPropagation();
      if (island.classList.contains('open')) closeIsland(); else openIsland();
    });
    $('islandPanel').addEventListener('click', function (e) { e.stopPropagation(); });
    $('ieClose').addEventListener('click', closeIsland);
    $('ieAction').addEventListener('click', function () {
      var c = islandCfg();
      if (c && c.app) Z.openApp(c.app);
      closeIsland();
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#island')) closeIsland();
    });

    /* app chrome back */
    apphost.addEventListener('click', function (e) {
      if (e.target.closest('[data-back]')) goHome();
    });

    /* switcher */
    $('swTrack').addEventListener('click', function (e) {
      var c = e.target.closest('[data-open]'); if (!c) return;
      Z.openApp(c.getAttribute('data-open'));
    });
    $('switcher').addEventListener('click', function (e) {
      if (e.target === $('switcher')) closeSwitcher();
    });

    /* home bar */
    var hbStart = null;
    $('homeBar').addEventListener('pointerdown', function (e) { hbStart = e.clientY; });
    $('homeBar').addEventListener('pointerup', function (e) {
      if (hbStart === null) return;
      var dy = e.clientY - hbStart; hbStart = null;
      if (dy < -40) { openSwitcher(); return; }
      if (screen.classList.contains('switcher-open')) { closeSwitcher(); return; }
      if (Z.S.ccOpen) { closeCC(); return; }
      if (Z.S.app) goHome();
      else if (Z.S.locked) unlock();
      else Z.refreshIsland();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && window.phoneBack) window.phoneBack();
    });

    window.phoneBack = function () {
      if (Z.systemBack && Z.systemBack()) return true;
      if (Z.S.ccOpen) { closeCC(); return true; }
      if (screen.classList.contains('switcher-open')) { closeSwitcher(); return true; }
      if (island.classList.contains('open')) { closeIsland(); return true; }
      if (Z.S.app) { goHome(); return true; }
      if (!Z.S.locked) { Z.lockDevice(); return true; }
      return false;
    };
  }

  /* ------------------------------------------------------------- fit */
  function fit() {
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    var top = vv ? Math.max(0, vv.offsetTop) : 0;
    var pad = w < 460 ? 4 : 26;
    var s = Math.max(.2, Math.min((w - pad * 2) / 412, (h - pad * 2 - 24) / 866, 1.45));
    device.style.transform = 'translate(' + ((w - 412 * s) / 2) + 'px,' +
      (top + (h - 866 * s) / 2 - 8) + 'px) scale(' + s + ')';
  }

  /* ------------------------------------------------------------- boot */
  function init() {
    Z.S.wall = Z.store.get('wall', 'midnight');
    Z.S.mode = Z.store.get('mode', 'dark');
    Z.S.accent = Z.store.get('accent', 0);
    Z.S.glass = Z.store.get('glass', 22);
    Z.S.easy = Z.store.get('easy', false);
    Z.S.sounds = Z.store.get('sounds', true);
    Z.S.haptics = Z.store.get('haptics', true);
    Z.S.wallImg = Z.store.get('wallImg', null);
    Z.S.tourDone = Z.store.get('tourDone', false);
    if (Z.S.wall === 'custom' && !Z.S.wallImg) Z.S.wall = 'midnight';
    if (Z.S.wall !== 'custom' && !Z.WALLS[Z.WALLS.indexOf(Z.S.wall)]) Z.S.wall = 'midnight';

    Array.prototype.forEach.call(document.querySelectorAll('[data-ic]'), function (el) {
      if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', Z.icon(el.getAttribute('data-ic')));
    });

    buildHome();
    applyTheme();
    applyBrightness();
    paintBattery();
    updateConn();
    if (Z.paintNotifs) Z.paintNotifs();
    Z.refreshIsland();
    tick();
    setInterval(tick, 1000);
    wire();

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 140); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fit);
      window.visualViewport.addEventListener('scroll', fit);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.ZEO);

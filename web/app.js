/* ============ Nova One — Phone Simulator ============ */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ icons */
  var svg = function (inner) {
    return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  };

  var ICON = {
    phone: svg('<path fill="currentColor" d="M7.05 3.5 9.3 4.1c.36.1.62.4.66.77l.36 2.9c.04.34-.1.67-.37.88L8.3 9.9c1.1 2.6 3.2 4.7 5.8 5.8l1.25-1.65c.21-.27.54-.4.88-.37l2.9.36c.37.04.67.3.77.66l.6 2.25c.15.55-.2 1.1-.75 1.2C11.6 19.9 4.1 12.4 5.85 4.25c.1-.55.65-.9 1.2-.75Z"/>'),
    message: svg('<path fill="currentColor" d="M12 3.2c-5.1 0-9.2 3.5-9.2 7.8 0 2.4 1.3 4.5 3.4 5.9l-.9 3.6c-.1.4.3.7.6.5l4.1-2.2c.65.13 1.32.2 2 .2 5.1 0 9.2-3.5 9.2-7.9S17.1 3.2 12 3.2Z"/>'),
    photos: svg('<rect x="3.2" y="4.6" width="17.6" height="14.8" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.6" cy="9.6" r="1.7" fill="currentColor"/><path d="M4 17.4 9.4 12l3.9 3.9 2.6-2.5 4.1 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'),
    calc: svg('<rect x="4.4" y="2.6" width="15.2" height="18.8" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="7.2" y="5.8" width="9.6" height="3.2" rx="1.2" fill="currentColor"/><g fill="currentColor"><circle cx="8.6" cy="12.7" r="1.05"/><circle cx="12" cy="12.7" r="1.05"/><circle cx="15.4" cy="12.7" r="1.05"/><circle cx="8.6" cy="16.4" r="1.05"/><circle cx="12" cy="16.4" r="1.05"/><circle cx="15.4" cy="16.4" r="1.05"/></g>'),
    notes: svg('<rect x="4.8" y="3" width="14.4" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.4 8.2h7.2M8.4 12h7.2M8.4 15.8h4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
    settings: svg('<g stroke="currentColor" stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M4 7h7M15.5 7h4.5M4 12h4M12.5 12h7.5M4 17h6.5M15 17h5"/></g><g fill="currentColor"><circle cx="13" cy="7" r="2.1"/><circle cx="9.8" cy="12" r="2.1"/><circle cx="12.2" cy="17" r="2.1"/></g>'),
    back: svg('<path d="M14.5 5 8 12l6.5 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    plus: svg('<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    trash: svg('<path d="M4.5 7h15M9.5 7V4.6h5V7M6.6 7l.9 12.2h9l.9-12.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'),
    clock: svg('<circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.4V12l3 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'),
    wifi: svg('<path d="M3.4 9.2a13 13 0 0 1 17.2 0M6.6 12.6a8.4 8.4 0 0 1 10.8 0M9.7 16a3.8 3.8 0 0 1 4.6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="19" r="1.35" fill="currentColor"/>'),
    bluetooth: svg('<path d="M12 3.5v17M12 3.5 17.5 8 7 15.5M12 20.5 17.5 16 7 8.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    airplane: svg('<path d="M12 3.2c.9 0 1.4.8 1.4 1.8v4.1l6.6 3.9v1.8l-6.6-2v4l2.3 1.7v1.4L12 18.6l-3.7 1.3v-1.4l2.3-1.7v-4l-6.6 2v-1.8l6.6-3.9V5c0-1 .5-1.8 1.4-1.8Z" fill="currentColor"/>'),
    moon: svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.6 8.6 0 1 0 20 14.5Z" fill="currentColor"/>'),
    send: svg('<path d="M4.5 12 20 4.5 15.5 20 12 13.5 4.5 12Z" fill="currentColor"/>')
  };

  /* ------------------------------------------------------------------ state */
  var S = {
    locked: true,
    app: null,
    ccOpen: false,
    battery: 87,
    bright: 100,
    wall: 'aurora',
    mode: 'dark',
    conn: { wifi: true, bt: false, airplane: false, dnd: false }
  };

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('nova.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('nova.' + key, JSON.stringify(value)); } catch (e) {}
    },
    remove: function (key) {
      try { localStorage.removeItem('nova.' + key); } catch (e) {}
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var screen = $('screen');
  var home = $('home');
  var apphost = $('apphost');
  var timers = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  /* ------------------------------------------------------------------ clock */
  function hhmm(d) {
    var h = d.getHours() % 12;
    if (h === 0) h = 12;
    var m = d.getMinutes();
    return h + ':' + (m < 10 ? '0' + m : m);
  }
  function longDate(d) {
    try {
      return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    } catch (e) {
      return d.toDateString();
    }
  }
  function tick() {
    var d = new Date();
    var t = hhmm(d);
    var date = longDate(d);
    $('lockTime').textContent = t;
    $('homeTime').textContent = t;
    $('sbTime').textContent = t;
    $('lockDate').textContent = date;
    $('homeDate').textContent = date;
  }

  function updateBattery() {
    $('battPct').textContent = S.battery + '%';
    $('battLevel').style.width = Math.max(4, S.battery) + '%';
    $('battLevel').style.opacity = S.battery <= 20 ? '.55' : '1';
    $('ccBattery').textContent = S.battery + '% · ' + Math.max(1, Math.round(S.battery / 12)) + 'h left';
  }

  function updateConn() {
    $('sbNet').textContent = S.conn.airplane ? '—' : (S.conn.wifi ? '5G' : 'LTE');
    $('ccCarrier').textContent = S.conn.airplane ? 'No service' : 'NovaNet 5G';
    $('sbNet').style.opacity = S.conn.airplane ? '.45' : '1';
    Array.prototype.forEach.call(document.querySelectorAll('.cc-tile'), function (tile) {
      var k = tile.getAttribute('data-toggle');
      tile.classList.toggle('on', !!S.conn[k]);
    });
  }

  function applyTheme() {
    screen.setAttribute('data-wall', S.wall);
    screen.setAttribute('data-mode', S.mode);
    store.set('wall', S.wall);
    store.set('mode', S.mode);
  }

  function applyBrightness() {
    $('appShade').style.opacity = ((100 - S.bright) / 100) * 0.72;
    $('brightRange').value = S.bright;
  }

  /* ------------------------------------------------------------------ apps */
  var APPS = [
    { id: 'phone', name: 'Phone', color: 'linear-gradient(160deg,#43e08a,#0e9a58)', icon: ICON.phone, render: renderPhone },
    { id: 'messages', name: 'Messages', color: 'linear-gradient(160deg,#63c8ff,#2a5df0)', icon: ICON.message, render: renderMessages },
    { id: 'photos', name: 'Photos', color: 'linear-gradient(160deg,#ffa15c,#ef4b3f)', icon: ICON.photos, render: renderPhotos },
    { id: 'calculator', name: 'Calculator', color: 'linear-gradient(160deg,#b9bccd,#4b4f63)', icon: ICON.calc, render: renderCalculator },
    { id: 'notes', name: 'Notes', color: 'linear-gradient(160deg,#ffd75c,#eda10c)', icon: ICON.notes, render: renderNotes },
    { id: 'settings', name: 'Settings', color: 'linear-gradient(160deg,#a3adcf,#4b5578)', icon: ICON.settings, render: renderSettings }
  ];
  var DOCK = ['phone', 'messages', 'photos', 'settings'];

  function appById(id) {
    for (var i = 0; i < APPS.length; i++) if (APPS[i].id === id) return APPS[i];
    return null;
  }

  function tileHTML(app) {
    return '<button class="app-tile" data-app="' + app.id + '">' +
      '<span class="app-icon" style="background:' + app.color + '">' + app.icon + '</span>' +
      '<span class="app-name">' + app.name + '</span>' +
      '</button>';
  }

  function buildHome() {
    $('appGrid').innerHTML = APPS.map(tileHTML).join('');
    $('dock').innerHTML = DOCK.map(function (id) { return tileHTML(appById(id)); }).join('');
  }

  function head(title, right) {
    return '<div class="app-head">' +
      '<button class="icon-btn" data-back aria-label="Back">' + ICON.back + '</button>' +
      '<h1>' + title + '</h1>' +
      (right || '') +
      '</div>';
  }

  /* -------------------------------------------------------------- phone app */
  var KEYS = [
    ['1', ''], ['2', 'abc'], ['3', 'def'],
    ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'],
    ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'],
    ['*', ''], ['0', '+'], ['#', '']
  ];
  var recents = [
    { name: 'Maya Chen', number: '555 0134', type: 'out', time: 'Today · 9:12 AM' },
    { name: 'Dad', number: '555 0199', type: 'in', time: 'Yesterday · 7:40 PM' },
    { name: 'Unknown', number: '555 0322', type: 'missed', time: 'Yesterday · 2:03 PM' }
  ];
  var dialNumber = '';

  function renderPhone(root) {
    dialNumber = '';
    root.innerHTML = head('Phone', '<button class="icon-btn" id="logBtn" aria-label="Recents">' + ICON.clock + '</button>') +
      '<div class="phone-body">' +
        '<div class="dial-readout" id="dialReadout">&nbsp;</div>' +
        '<div class="keypad">' + KEYS.map(function (k) {
          return '<button class="key" data-key="' + k[0] + '">' + k[0] + (k[1] ? '<span>' + k[1] + '</span>' : '') + '</button>';
        }).join('') + '</div>' +
        '<div class="dial-actions">' +
          '<button class="round-btn ghost" id="delBtn" aria-label="Delete">&#9003;</button>' +
          '<button class="round-btn call" id="callBtn" aria-label="Call">' + ICON.phone + '</button>' +
          '<button class="round-btn ghost" id="logBtn2" aria-label="Recents">' + ICON.clock + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="call-screen" id="callScreen">' +
        '<div class="call-avatar" id="callAvatar">?</div>' +
        '<div class="call-name" id="callName">Unknown</div>' +
        '<div class="call-number" id="callNumber"></div>' +
        '<div class="call-status" id="callStatus">Calling…</div>' +
        '<button class="call-end" id="endCall" aria-label="End call">' + ICON.phone + '</button>' +
      '</div>';

    var readout = root.querySelector('#dialReadout');

    function paint() {
      readout.innerHTML = dialNumber || '&nbsp;';
      readout.style.fontSize = dialNumber.length > 11 ? '22px' : '33px';
    }

    root.querySelector('.keypad').addEventListener('click', function (e) {
      var btn = e.target.closest('.key');
      if (!btn) return;
      if (dialNumber.length < 15) { dialNumber += btn.getAttribute('data-key'); paint(); }
    });
    root.querySelector('#delBtn').addEventListener('click', function () {
      dialNumber = dialNumber.slice(0, -1); paint();
    });

    function openLog() {
      root.innerHTML = head('Recents', '<button class="icon-btn" id="keypadBtn" aria-label="Keypad">' + ICON.phone + '</button>') +
        '<div class="list" id="logList"><div class="section-label">All calls</div>' +
        recents.map(function (r) {
          var initials = initialsOf(r.name);
          var arrow = r.type === 'missed' ? '&searr; Missed' : (r.type === 'in' ? '&swarr; Incoming' : '&nearr; Outgoing');
          return '<div class="row" data-call="' + r.number + '">' +
            '<div class="avatar" style="background:linear-gradient(160deg,#6c8cff,#a53bff)">' + initials + '</div>' +
            '<div class="row-main"><div class="row-title">' + r.name + '</div>' +
            '<div class="row-sub">' + arrow + ' · ' + r.number + '</div></div>' +
            '<div class="row-meta">' + r.time.split(' · ')[0] + '</div></div>';
        }).join('') + '</div>';

      root.querySelector('#keypadBtn').addEventListener('click', function () {
        renderPhone(root);
      });
      root.querySelector('#logList').addEventListener('click', function (e) {
        var row = e.target.closest('[data-call]');
        if (!row) return;
        dialNumber = row.getAttribute('data-call');
        startCall(root, dialNumber);
      });
    }

    root.querySelector('#logBtn').addEventListener('click', openLog);
    root.querySelector('#logBtn2').addEventListener('click', openLog);

    root.querySelector('#callBtn').addEventListener('click', function () {
      if (!dialNumber) dialNumber = '555 0100';
      startCall(root, dialNumber);
    });
  }

  function startCall(root, number) {
    var panel = root.querySelector('#callScreen');
    var status = root.querySelector('#callStatus');
    var known = null;
    for (var i = 0; i < recents.length; i++) if (recents[i].number === number) known = recents[i].name;
    var name = known || 'Unknown caller';
    var initials = known ? initialsOf(known) : '#';

    root.querySelector('#callAvatar').textContent = initials;
    root.querySelector('#callName').textContent = name;
    root.querySelector('#callNumber').textContent = number;
    status.textContent = 'Calling…';
    panel.classList.add('on');

    var connected = false;
    var seconds = 0;
    var t = setInterval(function () {
      if (!document.body.contains(panel)) { clearInterval(t); return; }
      if (!connected) {
        connected = true;
        status.textContent = '00:00';
        return;
      }
      seconds++;
      var m = Math.floor(seconds / 60), s = seconds % 60;
      status.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
    }, 1000);

    root.querySelector('#endCall').addEventListener('click', function (e) {
      e.stopPropagation();
      clearInterval(t);
      panel.classList.remove('on');
      recents.unshift({ name: name, number: number, type: 'out', time: 'Just now' });
      if (recents.length > 8) recents.pop();
      dialNumber = '';
      renderPhone(root);
    });
  }

  /* ----------------------------------------------------------- messages app */
  var threads = [
    {
      id: 1, name: 'Maya Chen', color: 'linear-gradient(160deg,#6c8cff,#a53bff)',
      messages: [
        { me: false, text: 'are we still on for dinner at 7?' },
        { me: true, text: 'yes! I just wrapped up' },
        { me: false, text: 'perfect. the new place on 5th 🙌' }
      ]
    },
    {
      id: 2, name: 'Dad', color: 'linear-gradient(160deg,#43e08a,#0e9a58)',
      messages: [
        { me: false, text: 'Did you get the photos from the trip?' }
      ]
    },
    {
      id: 3, name: 'Nova Support', color: 'linear-gradient(160deg,#ffa15c,#ef4b3f)',
      messages: [
        { me: false, text: 'Welcome to Nova One. Your device is set up and ready to go.' }
      ]
    }
  ];
  var REPLIES = [
    'sounds good 👍', 'on my way!', 'haha yes', 'ok see you soon',
    'let me check and get back to you', 'nice one 🙌', 'omw in 10'
  ];

  function initialsOf(name) {
    return name.split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase();
  }

  function renderMessages(root) {
    root.innerHTML = head('Messages');
    var list = document.createElement('div');
    list.className = 'list';
    list.innerHTML = '<div class="section-label">Pinned</div>' + threads.map(function (th) {
      var last = th.messages[th.messages.length - 1];
      return '<div class="row" data-thread="' + th.id + '">' +
        '<div class="avatar" style="background:' + th.color + '">' + initialsOf(th.name) + '</div>' +
        '<div class="row-main"><div class="row-title">' + th.name + '</div>' +
        '<div class="row-sub">' + (last.me ? 'You: ' : '') + last.text + '</div></div>' +
        '<div class="row-meta">›</div></div>';
    }).join('');
    root.appendChild(list);

    list.addEventListener('click', function (e) {
      var row = e.target.closest('[data-thread]');
      if (!row) return;
      var id = Number(row.getAttribute('data-thread'));
      var th = threads.filter(function (x) { return x.id === id; })[0];
      openThread(root, th);
    });
  }

  function openThread(root, th) {
    root.innerHTML = head('Messages') +
      '<div class="thread">' +
        '<div class="thread-head">' +
          '<div class="avatar" style="background:' + th.color + '">' + initialsOf(th.name) + '</div>' +
          '<div class="row-main"><div class="row-title">' + th.name + '</div>' +
          '<div class="row-sub">iMessage · NovaNet</div></div>' +
        '</div>' +
        '<div class="bubbles" id="bubbles"></div>' +
        '<form class="composer" id="composer">' +
          '<input id="msgInput" type="text" placeholder="Message" autocomplete="off" />' +
          '<button class="send-btn" type="submit" aria-label="Send">' + ICON.send + '</button>' +
        '</form>' +
      '</div>';

    var bubbles = root.querySelector('#bubbles');
    var input = root.querySelector('#msgInput');

    function paint() {
      bubbles.innerHTML = th.messages.map(function (m) {
        return '<div class="bubble ' + (m.me ? 'me' : 'them') + '">' + esc(m.text) + '</div>';
      }).join('');
      bubbles.scrollTop = bubbles.scrollHeight;
    }

    root.querySelector('[data-back]').addEventListener('click', function (e) {
      e.stopPropagation(); // app-host back would otherwise jump straight to the home screen
      renderMessages(root);
    });
    paint();

    root.querySelector('#composer').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      th.messages.push({ me: true, text: text });
      input.value = '';
      paint();

      var typing = document.createElement('div');
      typing.className = 'bubble them typing';
      typing.textContent = '…';
      bubbles.appendChild(typing);
      bubbles.scrollTop = bubbles.scrollHeight;

      later(function () {
        if (!document.body.contains(bubbles)) return;
        typing.remove();
        th.messages.push({ me: false, text: REPLIES[Math.floor(Math.random() * REPLIES.length)] });
        paint();
      }, 900 + Math.random() * 800);
    });

    later(function () { if (document.body.contains(input)) input.focus(); }, 260);
  }

  /* ------------------------------------------------------------- photos app */
  var artCache = null;

  function rnd(seed) {
    var s = seed * 9301 + 49297;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  var PALETTES = [
    ['#0b1230', '#2b1b5e', '#ff8f5a', '#3a2a6b', '#221a4d', '#150f33'],
    ['#062b3a', '#0f6a7a', '#ffd166', '#12556b', '#0b3b4d', '#07252f'],
    ['#3a0d1c', '#7b1e3a', '#ffb86b', '#5a162c', '#3d0f20', '#260915'],
    ['#101820', '#2c3e50', '#e8f1ff', '#1d2a38', '#131c26', '#0b1219'],
    ['#1c1033', '#4b1f7a', '#f06bd0', '#341457', '#230d3d', '#150725'],
    ['#2a1a06', '#7a4a10', '#ffd27a', '#5c360d', '#3d2409', '#241505'],
    ['#061f28', '#0d4a55', '#8ef0e4', '#0a3640', '#062630', '#031a21'],
    ['#221018', '#5c2333', '#ff9a8b', '#421826', '#2c101a', '#1a0910']
  ];

  function makeArt(i) {
    var W = 440;
    var c = document.createElement('canvas');
    c.width = W;
    c.height = W;
    var x = c.getContext('2d');
    var pal = PALETTES[i % PALETTES.length];
    var r = rnd(i + 7);

    var g = x.createLinearGradient(0, 0, W * 0.3, W);
    g.addColorStop(0, pal[0]);
    g.addColorStop(1, pal[1]);
    x.fillStyle = g;
    x.fillRect(0, 0, W, W);

    // stars
    for (var s = 0; s < 40; s++) {
      x.globalAlpha = 0.15 + r() * 0.5;
      x.fillStyle = pal[2];
      x.beginPath();
      x.arc(r() * W, r() * W * 0.55, 0.6 + r() * 1.4, 0, Math.PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;

    // orb / sun
    var sunX = W * (0.25 + r() * 0.5);
    var sunY = W * (0.22 + r() * 0.2);
    var sunR = W * (0.08 + r() * 0.06);
    var sg = x.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3);
    sg.addColorStop(0, pal[2]);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sg;
    x.fillRect(0, 0, W, W);
    x.fillStyle = pal[2];
    x.beginPath();
    x.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    x.fill();

    // layered hills
    for (var l = 0; l < 3; l++) {
      x.fillStyle = pal[3 + l];
      x.beginPath();
      x.moveTo(0, W);
      var baseY = W * (0.52 + l * 0.12);
      var amp = W * (0.1 - l * 0.018);
      var freq = 1.2 + l * 0.7 + (i % 3) * 0.4;
      for (var px = 0; px <= W; px += 8) {
        var y = baseY - Math.sin((px / W) * Math.PI * freq + i * 1.7 + l) * amp;
        x.lineTo(px, y);
      }
      x.lineTo(W, W);
      x.closePath();
      x.fill();
    }

    // reflective water line for some
    if (i % 3 === 1) {
      x.globalAlpha = 0.16;
      x.fillStyle = pal[2];
      for (var w = 0; w < 26; w++) {
        var wy = W * (0.62 + w * 0.014);
        x.fillRect(W * (0.12 + r() * 0.1), wy, W * (0.3 + r() * 0.5), 1.6);
      }
      x.globalAlpha = 1;
    }

    return c.toDataURL('image/jpeg', 0.86);
  }

  function getArt() {
    if (!artCache) {
      artCache = [];
      for (var i = 0; i < 12; i++) artCache.push(makeArt(i));
    }
    return artCache;
  }

  function renderPhotos(root) {
    var art = getArt();
    var names = ['Golden Dunes', 'North Ridge', 'Night Bloom', 'Still Water', 'Violet Hour', 'Ember Coast', 'Cold Light', 'Deep Field', 'Afterglow', 'Double Sun', 'Quiet Tides', 'First Light'];
    root.innerHTML = head('Photos', '<span class="head-count">' + art.length + ' items</span>') +
      '<div class="photo-grid">' + art.map(function (src, i) {
        return '<button class="photo" data-photo="' + i + '"><img src="' + src + '" alt="' + names[i] + '" /></button>';
      }).join('') + '</div>' +
      '<div class="viewer" id="viewer">' +
        '<div class="viewer-bar"><button class="icon-btn" id="viewerBack" aria-label="Close">' + ICON.back + '</button>' +
        '<span class="viewer-title" id="viewerTitle"></span></div>' +
        '<img id="viewerImg" src="" alt="" />' +
        '<div class="viewer-foot">Nova City · today</div>' +
      '</div>';

    var viewer = root.querySelector('#viewer');
    root.querySelector('.photo-grid').addEventListener('click', function (e) {
      var p = e.target.closest('[data-photo]');
      if (!p) return;
      var i = Number(p.getAttribute('data-photo'));
      root.querySelector('#viewerImg').src = art[i];
      root.querySelector('#viewerImg').alt = names[i];
      root.querySelector('#viewerTitle').textContent = names[i];
      viewer.classList.add('on');
    });
    root.querySelector('#viewerBack').addEventListener('click', function () { viewer.classList.remove('on'); });
  }

  /* --------------------------------------------------------- calculator app */
  function newCalc() { return { cur: '0', acc: null, op: null, fresh: true }; }
  var calc = newCalc();

  function fmt(n) {
    if (!isFinite(n)) return 'Error';
    var s = String(Math.round(n * 1e10) / 1e10);
    if (s.length > 13) s = n.toExponential(6);
    return s;
  }

  function calcPaint(root) {
    var v = root.querySelector('#calcValue');
    var e = root.querySelector('#calcExpr');
    if (!v) return;
    var text = calc.cur;
    if (text.length > 12) {
      var num = parseFloat(text);
      text = isFinite(num) ? fmt(num) : text.slice(0, 12);
    }
    v.textContent = text;
    v.style.fontSize = text.length > 9 ? '38px' : '54px';
    e.textContent = calc.acc !== null ? fmt(calc.acc) + ' ' + (calc.op === '*' ? '×' : calc.op === '/' ? '÷' : calc.op === '-' ? '−' : '+') : '';
  }

  function calcCompute() {
    var a = calc.acc;
    var b = parseFloat(calc.cur);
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
    root.innerHTML = head('Calculator') +
      '<div class="calc">' +
        '<div class="calc-display"><div class="calc-expr" id="calcExpr"></div><div class="calc-value" id="calcValue">0</div></div>' +
        '<div class="calc-keys">' +
          '<button class="ck fn" data-k="ac">AC</button>' +
          '<button class="ck fn" data-k="sign">±</button>' +
          '<button class="ck fn" data-k="pct">%</button>' +
          '<button class="ck op" data-k="/">÷</button>' +
          '<button class="ck" data-k="7">7</button><button class="ck" data-k="8">8</button><button class="ck" data-k="9">9</button>' +
          '<button class="ck op" data-k="*">×</button>' +
          '<button class="ck" data-k="4">4</button><button class="ck" data-k="5">5</button><button class="ck" data-k="6">6</button>' +
          '<button class="ck op" data-k="-">−</button>' +
          '<button class="ck" data-k="1">1</button><button class="ck" data-k="2">2</button><button class="ck" data-k="3">3</button>' +
          '<button class="ck op" data-k="+">+</button>' +
          '<button class="ck wide" data-k="0">0</button>' +
          '<button class="ck" data-k=".">.</button>' +
          '<button class="ck eq" data-k="=">=</button>' +
        '</div>' +
      '</div>';

    var keys = root.querySelector('.calc-keys');
    keys.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-k]');
      if (!btn) return;
      var k = btn.getAttribute('data-k');

      if (k >= '0' && k <= '9') {
        if (calc.fresh) { calc.cur = k; calc.fresh = false; }
        else calc.cur = calc.cur === '0' ? k : (calc.cur.length < 14 ? calc.cur + k : calc.cur);
      } else if (k === '.') {
        if (calc.fresh) { calc.cur = '0.'; calc.fresh = false; }
        else if (calc.cur.indexOf('.') === -1) calc.cur += '.';
      } else if (k === 'ac') {
        calc = newCalc();
      } else if (k === 'sign') {
        calc.cur = calc.cur.charAt(0) === '-' ? calc.cur.slice(1) : '-' + calc.cur;
      } else if (k === 'pct') {
        calc.cur = fmt(parseFloat(calc.cur) / 100);
      } else if (k === '+' || k === '-' || k === '*' || k === '/') {
        if (calc.acc !== null && !calc.fresh) {
          calc.acc = calcCompute();
          if (!isFinite(calc.acc)) { calc = newCalc(); calc.cur = 'Error'; calcPaint(root); return; }
          calc.cur = fmt(calc.acc);
        } else {
          calc.acc = parseFloat(calc.cur);
        }
        calc.op = k;
        calc.fresh = true;
      } else if (k === '=') {
        if (calc.op !== null && calc.acc !== null) {
          var res = calcCompute();
          calc.cur = isFinite(res) ? fmt(res) : 'Error';
          calc.acc = null;
          calc.op = null;
          calc.fresh = true;
        }
      }
      calcPaint(root);
    });
    calcPaint(root);
  }

  /* -------------------------------------------------------------- notes app */
  function defaultNotes() {
    return [
      { id: 1, title: 'Groceries', body: 'Oat milk\nCoffee beans\nSourdough\nOlive oil\nBasil', updated: Date.now() - 86400000 },
      { id: 2, title: 'Nova One setup', body: 'Wallpaper: aurora\nDark mode on\nBattery saver off — re-enable below 20%', updated: Date.now() - 3600000 }
    ];
  }
  var notes = store.get('notes', defaultNotes());

  function saveNotes() { store.set('notes', notes); }

  function when(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · ' + hhmm(d);
  }

  function renderNotes(root) {
    root.innerHTML = head('Notes', '<button class="icon-btn" id="newNote" aria-label="New note">' + ICON.plus + '</button>');

    if (!notes.length) {
      root.innerHTML += '<div class="empty">No notes yet. Tap + to write one.</div>';
    } else {
      var list = document.createElement('div');
      list.className = 'note-list';
      list.innerHTML = notes.map(function (n) {
        return '<div class="note-card" data-note="' + n.id + '">' +
          '<h3>' + esc(n.title || 'New note') + '</h3>' +
          '<p>' + esc((n.body || '').replace(/\n/g, ' ') || 'No additional text') + '</p>' +
          '<div class="note-date">' + when(n.updated) + '</div></div>';
      }).join('');
      root.appendChild(list);
      list.addEventListener('click', function (e) {
        var card = e.target.closest('[data-note]');
        if (!card) return;
        var id = Number(card.getAttribute('data-note'));
        openNote(root, notes.filter(function (n) { return n.id === id; })[0]);
      });
    }

    root.querySelector('#newNote').addEventListener('click', function () {
      var n = { id: Date.now(), title: '', body: '', updated: Date.now() };
      notes.unshift(n);
      saveNotes();
      openNote(root, n, true);
    });
  }

  function openNote(root, note, focusTitle) {
    if (!note) return;
    root.innerHTML = head('', '<button class="icon-btn" id="delNote" aria-label="Delete note">' + ICON.trash + '</button>') +
      '<div class="note-editor">' +
        '<input id="noteTitle" placeholder="Title" value="' + esc(note.title) + '" />' +
        '<textarea id="noteBody" placeholder="Start typing…">' + esc(note.body) + '</textarea>' +
      '</div>';

    var title = root.querySelector('#noteTitle');
    var body = root.querySelector('#noteBody');
    var saveTimer = null;

    function commit() {
      note.title = title.value.trim();
      note.body = body.value;
      note.updated = Date.now();
      saveNotes();
    }
    function scheduleSave() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(commit, 400);
    }

    title.addEventListener('input', scheduleSave);
    body.addEventListener('input', scheduleSave);

    root.querySelector('[data-back]').addEventListener('click', function (e) {
      e.stopPropagation(); // app-host back would otherwise jump straight to the home screen
      commit();
      if (!note.title && !note.body.trim()) {
        notes = notes.filter(function (n) { return n.id !== note.id; });
        saveNotes();
      }
      renderNotes(root);
    });

    root.querySelector('#delNote').addEventListener('click', function () {
      notes = notes.filter(function (n) { return n.id !== note.id; });
      saveNotes();
      renderNotes(root);
    });

    if (focusTitle) later(function () { if (document.body.contains(title)) title.focus(); }, 260);
  }

  /* ----------------------------------------------------------- settings app */
  function renderSettings(root) {
    root.innerHTML = head('Settings') +
      '<div class="settings-body">' +
        '<div class="section-label">Wallpaper</div>' +
        '<div class="set-group"><div class="swatches" id="swatches">' +
          ['aurora', 'sunset', 'forest', 'mono'].map(function (w) {
            return '<button class="swatch ' + (S.wall === w ? 'sel' : '') + '" data-w="' + w + '" aria-label="' + w + '"></button>';
          }).join('') +
        '</div></div>' +

        '<div class="section-label">Appearance</div>' +
        '<div class="set-group">' +
          '<div class="set-row"><div class="set-main">Dark mode<div class="set-sub">Easier on the eyes at night</div></div>' +
            '<button class="toggle ' + (S.mode === 'dark' ? 'on' : '') + '" id="darkToggle" aria-label="Dark mode"></button></div>' +
        '</div>' +

        '<div class="section-label">Connections</div>' +
        '<div class="set-group" id="connGroup">' +
          '<div class="set-row"><div class="set-main">Wi-Fi<div class="set-sub" id="wifiSub">' + (S.conn.wifi ? 'NovaNet Home' : 'Off') + '</div></div>' +
            '<button class="toggle ' + (S.conn.wifi ? 'on' : '') + '" data-conn="wifi"></button></div>' +
          '<div class="set-row"><div class="set-main">Bluetooth<div class="set-sub">' + (S.conn.bt ? 'Nova Buds' : 'Off') + '</div></div>' +
            '<button class="toggle ' + (S.conn.bt ? 'on' : '') + '" data-conn="bt"></button></div>' +
          '<div class="set-row"><div class="set-main">Airplane mode</div>' +
            '<button class="toggle ' + (S.conn.airplane ? 'on' : '') + '" data-conn="airplane"></button></div>' +
          '<div class="set-row"><div class="set-main">Focus<div class="set-sub">Silence notifications</div></div>' +
            '<button class="toggle ' + (S.conn.dnd ? 'on' : '') + '" data-conn="dnd"></button></div>' +
        '</div>' +

        '<div class="section-label">Display</div>' +
        '<div class="set-group"><div class="set-row stack">' +
          '<div class="set-line"><span>Brightness</span><span class="set-value" id="briVal">' + S.bright + '%</span></div>' +
          '<input type="range" id="briRange" min="15" max="100" value="' + S.bright + '" />' +
        '</div></div>' +

        '<div class="section-label">About</div>' +
        '<div class="set-group">' +
          '<div class="set-row"><div class="set-main">Device</div><span class="set-value">Nova One</span></div>' +
          '<div class="set-row"><div class="set-main">System</div><span class="set-value">NovaOS 3.2</span></div>' +
          '<div class="set-row"><div class="set-main">Storage<div class="set-sub">48 GB of 128 GB used</div>' +
            '<div class="storage-bar"><span></span></div></div></div>' +
          '<div class="set-row"><div class="set-main">Battery</div><span class="set-value">' + S.battery + '% · Normal</span></div>' +
        '</div>' +

        '<button class="danger-btn" id="resetBtn">Reset simulator data</button>' +
        '<button class="danger-btn secondary" id="lockBtn">Lock device</button>' +
      '</div>';

    root.querySelector('#swatches').addEventListener('click', function (e) {
      var sw = e.target.closest('[data-w]');
      if (!sw) return;
      S.wall = sw.getAttribute('data-w');
      applyTheme();
      Array.prototype.forEach.call(root.querySelectorAll('.swatch'), function (s) {
        s.classList.toggle('sel', s === sw);
      });
    });

    root.querySelector('#darkToggle').addEventListener('click', function (e) {
      S.mode = S.mode === 'dark' ? 'light' : 'dark';
      e.currentTarget.classList.toggle('on', S.mode === 'dark');
      applyTheme();
    });

    root.querySelector('#connGroup').addEventListener('click', function (e) {
      var t = e.target.closest('[data-conn]');
      if (!t) return;
      var k = t.getAttribute('data-conn');
      S.conn[k] = !S.conn[k];
      t.classList.toggle('on', S.conn[k]);
      if (k === 'wifi') $('wifiSub').textContent = S.conn.wifi ? 'NovaNet Home' : 'Off';
      updateConn();
    });

    root.querySelector('#briRange').addEventListener('input', function (e) {
      S.bright = Number(e.target.value);
      root.querySelector('#briVal').textContent = S.bright + '%';
      applyBrightness();
    });

    root.querySelector('#resetBtn').addEventListener('click', function () {
      ['notes', 'wall', 'mode'].forEach(function (k) { store.remove(k); });
      notes = defaultNotes();
      S.wall = 'aurora';
      S.mode = 'dark';
      S.bright = 100;
      S.conn = { wifi: true, bt: false, airplane: false, dnd: false };
      applyTheme();
      applyBrightness();
      updateConn();
      renderSettings(root);
    });

    root.querySelector('#lockBtn').addEventListener('click', function () { lockDevice(); });
  }

  /* --------------------------------------------------------------- navigation */
  function openApp(id) {
    var app = appById(id);
    if (!app) return;
    clearTimers();
    S.app = id;
    apphost.innerHTML = '';
    var el = document.createElement('div');
    el.className = 'app app-' + id;
    apphost.appendChild(el);
    app.render(el);
    apphost.classList.add('open');
    screen.classList.add('app-open');
  }

  function goHome() {
    clearTimers();
    S.app = null;
    apphost.classList.remove('open');
    screen.classList.remove('app-open');
    setTimeout(function () {
      if (!S.app) apphost.innerHTML = '';
    }, 320);
  }

  function unlock() {
    if (!S.locked) return;
    S.locked = false;
    screen.classList.add('unlocked');
  }

  function lockDevice() {
    closeCC();
    goHome();
    S.locked = true;
    screen.classList.remove('unlocked');
  }

  function openCC() {
    S.ccOpen = true;
    screen.classList.add('cc-open');
  }
  function closeCC() {
    S.ccOpen = false;
    screen.classList.remove('cc-open');
  }
  function toggleCC() {
    if (S.ccOpen) closeCC(); else openCC();
  }

  /* ------------------------------------------------------------------ escape */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------------- gestures */
  function wireGestures() {
    var lock = $('lockscreen');
    var startY = 0;
    var dragging = false;

    lock.addEventListener('pointerdown', function (e) {
      dragging = true;
      startY = e.clientY;
      lock.style.transition = 'none';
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
      lock.style.transition = '';
      lock.style.transform = '';
      lock.style.opacity = '';
      var dy = e.clientY - startY;
      if (dy < -55) unlock();
    }
    lock.addEventListener('pointerup', endDrag);
    lock.addEventListener('pointercancel', endDrag);

    $('lockHint').addEventListener('click', unlock);

    // control center: swipe down on the status bar
    var bar = $('statusbar');
    var sbStart = 0;
    var pulling = false;
    bar.addEventListener('pointerdown', function (e) {
      pulling = true;
      sbStart = e.clientY;
    });
    bar.addEventListener('pointerup', function (e) {
      if (pulling && e.clientY - sbStart > 24) toggleCC();
      pulling = false;
    });
    bar.addEventListener('click', function () {
      if (S.ccOpen) closeCC();
    });

    $('ccClose').addEventListener('click', closeCC);
    $('homeBar').addEventListener('click', function () {
      if (S.ccOpen) { closeCC(); return; }
      if (!S.locked) goHome();
    });

    $('apphost').addEventListener('click', function (e) {
      if (e.target.closest('[data-back]')) goHome();
    });

    home.addEventListener('click', function (e) {
      var tile = e.target.closest('[data-app]');
      if (tile) openApp(tile.getAttribute('data-app'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (window.phoneBack) window.phoneBack();
      }
    });
  }

  /* ------------------------------------------------------------- control center */
  function wireCC() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ico]'), function (el) {
      el.innerHTML = ICON[el.getAttribute('data-ico')] || '';
    });

    document.querySelector('.cc-tiles').addEventListener('click', function (e) {
      var tile = e.target.closest('[data-toggle]');
      if (!tile) return;
      var k = tile.getAttribute('data-toggle');
      S.conn[k] = !S.conn[k];
      updateConn(); // also syncs the tile highlight
    });

    $('brightRange').addEventListener('input', function (e) {
      S.bright = Number(e.target.value);
      applyBrightness();
    });

    // tap the dimmed area under the panel to dismiss
    screen.addEventListener('click', function (e) {
      if (!S.ccOpen) return;
      if (e.target.closest('.control-center') || e.target.closest('#statusbar')) return;
      closeCC();
    });
  }

  /* -------------------------------------------------------------------- boot */
  /*
   * Fits the device frame into the visual viewport. The visual viewport shrinks
   * when the on-screen keyboard opens even on WebViews that ignore
   * windowSoftInputMode=adjustResize, so the frame (and the composer inside it)
   * is scaled and anchored above the keyboard instead of hiding behind it.
   */
  function fit() {
    var vv = window.visualViewport;
    var w = vv ? vv.width : window.innerWidth;
    var h = vv ? vv.height : window.innerHeight;
    var top = vv ? Math.max(0, vv.offsetTop) : 0;
    var pad = w < 560 ? 0 : 28;
    var s = Math.max(0.25, Math.min((w - pad * 2) / 390, (h - pad * 2) / 844, 1.5));
    var style = document.documentElement.style;
    style.setProperty('--scale', String(s));
    style.setProperty('--off-x', (w - 390 * s) / 2 + 'px');
    style.setProperty('--off-y', top + (h - 844 * s) / 2 + 'px');
  }

  function init() {
    S.wall = store.get('wall', 'aurora');
    S.mode = store.get('mode', 'dark');

    buildHome();
    applyTheme();
    applyBrightness();
    updateBattery();
    updateConn();
    tick();
    wireGestures();
    wireCC();

    setInterval(tick, 1000);
    setInterval(function () {
      if (S.battery > 8) S.battery--;
      updateBattery();
    }, 90000);

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 120); });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fit);
      window.visualViewport.addEventListener('scroll', fit);
    }

    // Android hardware back button hook
    window.phoneBack = function () {
      if (S.ccOpen) { closeCC(); return true; }
      if (S.app) { goHome(); return true; }
      if (!S.locked) { lockDevice(); return true; }
      return false;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

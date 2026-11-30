/* ============================================================
   Zeo OS 5.5 — apps, part 1
   Photos · Music · ZecaLink · Phone · Messages · Zeila · Zeo AI
   ============================================================ */
(function (Z) {
  'use strict';
  var icon = Z.icon, esc = Z.esc;
  Z.APPS = [];

  Z.head = function (title, right) {
    return '<div class="app-head"><button class="icon-btn" data-back aria-label="Back">' + icon('left') + '</button>' +
      '<h1>' + esc(title) + '</h1>' + (right || '') + '</div>';
  };

  /* ------------------------------------------------------------- photos */
  function rnd(seed) {
    var s = seed * 9301 + 49297;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  var ART_PALS = [
    ['#08122e', '#3b1f7a', '#ff9a6b', '#241a51', '#150f33', '#0a0722'],
    ['#04202e', '#0f6a7a', '#7fe9ff', '#0d4a5c', '#08313f', '#041d26'],
    ['#1d0a2c', '#7b2a6a', '#ffb56b', '#531d4a', '#30102c', '#1a0818'],
    ['#071a3a', '#2f7bff', '#bde8ff', '#1a3a72', '#0d2350', '#06142e'],
    ['#0c141f', '#33415c', '#e6f0ff', '#222d42', '#141b28', '#0a0f18'],
    ['#2a1406', '#8a4a10', '#ffd27a', '#5c320d', '#3a2008', '#221204'],
    ['#062b22', '#0f7a5a', '#7ff0c8', '#0a4a3a', '#062e25', '#031a15'],
    ['#24101a', '#6b2440', '#ff9aab', '#4a1830', '#2e0f20', '#1a0812']
  ];
  var ART_NAMES = ['Midnight Fabric', 'Cold Light', 'Violet Hour', 'Deep Field', 'Still Water',
    'Ember Coast', 'Quiet Tides', 'Night Bloom', 'Afterglow', 'North Ridge', 'Double Sun', 'First Light'];
  var ART = null;

  function makeArt(i) {
    var W = 480, c = document.createElement('canvas');
    c.width = W; c.height = W;
    var x = c.getContext('2d'), pal = ART_PALS[i % ART_PALS.length], r = rnd(i + 11);
    var g = x.createLinearGradient(0, 0, W * .35, W);
    g.addColorStop(0, pal[0]); g.addColorStop(.65, pal[1]); g.addColorStop(1, pal[5]);
    x.fillStyle = g; x.fillRect(0, 0, W, W);

    for (var s = 0; s < 46; s++) {
      x.globalAlpha = .12 + r() * .55; x.fillStyle = pal[2];
      x.beginPath(); x.arc(r() * W, r() * W * .55, .6 + r() * 1.5, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;

    var sx = W * (.24 + r() * .52), sy = W * (.2 + r() * .18), sr = W * (.075 + r() * .055);
    var sg = x.createRadialGradient(sx, sy, sr * .2, sx, sy, sr * 3.4);
    sg.addColorStop(0, pal[2]); sg.addColorStop(.22, Z.rgba(pal[2], .55)); sg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sg; x.fillRect(0, 0, W, W);
    x.fillStyle = pal[2]; x.beginPath(); x.arc(sx, sy, sr, 0, Math.PI * 2); x.fill();

    for (var l = 0; l < 3; l++) {
      x.fillStyle = pal[3 + l];
      x.beginPath(); x.moveTo(0, W);
      var baseY = W * (.54 + l * .11), amp = W * (.11 - l * .02), freq = 1.1 + l * .8 + (i % 3) * .4;
      for (var px = 0; px <= W; px += 7) {
        x.lineTo(px, baseY - Math.sin((px / W) * Math.PI * freq + i * 1.6 + l) * amp);
      }
      x.lineTo(W, W); x.closePath(); x.fill();
    }
    if (i % 3 === 1) {
      x.globalAlpha = .18; x.fillStyle = pal[2];
      for (var w = 0; w < 24; w++) x.fillRect(W * (.12 + r() * .16), W * (.63 + w * .013), W * (.28 + r() * .46), 1.5);
      x.globalAlpha = 1;
    }
    return c.toDataURL('image/jpeg', .86);
  }
  function artList() {
    if (!ART) { ART = []; for (var i = 0; i < 12; i++) ART.push(makeArt(i)); }
    return ART;
  }

  function renderPhotos(root) {
    var items = Z.SHOTS.map(function (s) { return { src: s.src, name: s.name, when: s.when }; })
      .concat(artList().map(function (src, i) { return { src: src, name: ART_NAMES[i], when: 'Zeo City · 2026' }; }));
    root.innerHTML = Z.head('Photos', '<span class="sub">' + items.length + ' items</span>') +
      '<div class="app-body"><div class="photo-grid">' +
      items.map(function (it, i) {
        return '<button class="photo" data-photo="' + i + '"><img src="' + it.src + '" alt="' + esc(it.name) + '"></button>';
      }).join('') + '</div><div class="photo-note"><span>Zeo AI organized · ' + items.length + ' items</span><span>Xz11 Ultra</span></div></div>' +
      '<div class="viewer" id="viewer"><div class="viewer-bar"><button class="icon-btn" id="viewerBack" aria-label="Close">' + icon('left') + '</button>' +
      '<span class="viewer-title" id="viewerTitle"></span>' +
      '<button class="icon-btn" id="viewerShare" aria-label="Share" style="margin-left:auto">' + icon('share') + '</button></div>' +
      '<img id="viewerImg" alt=""><div class="viewer-foot"><span id="viewerWhen"></span><span>Zeila 8K · Spatial</span></div></div>';

    var viewer = root.querySelector('#viewer');
    var current = items[0];
    root.querySelector('.photo-grid').addEventListener('click', function (e) {
      var b = e.target.closest('[data-photo]'); if (!b) return;
      var it = items[+b.getAttribute('data-photo')];
      current = it;
      root.querySelector('#viewerImg').src = it.src;
      root.querySelector('#viewerImg').alt = it.name;
      root.querySelector('#viewerTitle').textContent = it.name;
      root.querySelector('#viewerWhen').textContent = it.when;
      viewer.classList.add('on');
    });
    root.querySelector('#viewerBack').addEventListener('click', function () { viewer.classList.remove('on'); });
    root.querySelector('#viewerShare').addEventListener('click', function () {
      Z.share({ title: current.name, text: 'From Zeila on the Xz11 Ultra · ' + current.when });
    });
  }

  /* ------------------------------------------------------------- music */
  function renderMusic(root) {
    var tr = Z.TRACKS[Z.M.i];
    root.innerHTML = Z.head('Music', '<span class="sub">Lossless</span>') +
      '<div class="app-body">' +
      '<div class="art" id="art" style="background:linear-gradient(140deg,' + tr.c[0] + ',' + tr.c[1] + ' 55%,' + tr.c[2] + ')"><span class="art-glyph" id="artGlyph">' + tr.g + '</span></div>' +
      '<div class="m-info"><div><b id="mTitle">' + esc(tr.t) + '</b><small id="mArtist">' + esc(tr.a) + '</small></div><span class="m-badge">SPATIAL</span></div>' +
      '<div class="scrub"><div class="scrub-track"><i id="mFill"></i></div><div class="scrub-time"><span id="mCur">0:43</span><span id="mDur">' + Z.fmtTrack(tr.d) + '</span></div></div>' +
      '<div class="m-controls"><button class="m-btn" id="mPrev" aria-label="Previous">' + icon('prev') + '</button>' +
      '<button class="m-play" id="mPlay" aria-label="Play or pause"></button>' +
      '<button class="m-btn" id="mNext" aria-label="Next">' + icon('next') + '</button></div>' +
      '<div class="upnext"><div class="section-label">Up next</div><div class="list" id="upnext">' +
      Z.TRACKS.map(function (t, i) {
        if (i === Z.M.i) return '';
        return '<button class="row" data-track="' + i + '"><span class="dev-ico" style="background:linear-gradient(150deg,' + t.c[0] + ',' + t.c[1] + ')">' + icon('music') + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(t.t) + '</span><span class="row-sub">' + esc(t.a) + '</span></span>' +
          '<span class="row-meta">' + Z.fmtTrack(t.d) + '</span></button>';
      }).join('') + '</div></div></div>';

    Z.paintMusic();
    root.querySelector('#mPlay').addEventListener('click', function () {
      Z.M.playing = !Z.M.playing;
      if (Z.M.playing) Z.toast('Playing on Xz11 Ultra · Zeo Island is live');
      Z.paintMusic(); Z.refreshIsland();
    });
    function jump(d) {
      Z.M.i = (Z.M.i + d + Z.TRACKS.length) % Z.TRACKS.length;
      Z.M.pos = 0; renderMusic(root); Z.refreshIsland();
    }
    root.querySelector('#mPrev').addEventListener('click', function () { jump(-1); });
    root.querySelector('#mNext').addEventListener('click', function () { jump(1); });
    root.querySelector('#upnext').addEventListener('click', function (e) {
      var b = e.target.closest('[data-track]'); if (!b) return;
      Z.M.i = +b.getAttribute('data-track'); Z.M.pos = 0; Z.M.playing = true;
      renderMusic(root); Z.refreshIsland();
    });
    root.querySelector('.scrub').addEventListener('click', function (e) {
      var r = this.getBoundingClientRect();
      Z.M.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * Z.TRACKS[Z.M.i].d;
      Z.paintMusic(); Z.refreshIsland();
    });
  }

  Z.paintMusic = function () {
    var root = document.querySelector('.app-music'); if (!root) return;
    var tr = Z.TRACKS[Z.M.i], art = root.querySelector('#art');
    if (!art) return;
    if (root.dataset.track !== String(Z.M.i)) {
      root.dataset.track = String(Z.M.i);
      art.style.background = 'linear-gradient(140deg,' + tr.c[0] + ',' + tr.c[1] + ' 55%,' + tr.c[2] + ')';
      root.querySelector('#artGlyph').textContent = tr.g;
      root.querySelector('#mTitle').textContent = tr.t;
      root.querySelector('#mArtist').textContent = tr.a;
      root.querySelector('#mDur').textContent = Z.fmtTrack(tr.d);
    }
    root.querySelector('#mPlay').innerHTML = icon(Z.M.playing ? 'pause' : 'play');
    root.querySelector('#mFill').style.width = Math.min(100, (Z.M.pos / tr.d) * 100) + '%';
    root.querySelector('#mCur').textContent = Z.fmtTrack(Z.M.pos);
  };

  /* ------------------------------------------------------------- ZecaLink */
  var DEVICES = [
    { n: 'ZTX 7900 Workstation', s: '16" 4K · STIA · 128 GB ECC', ic: 'laptop', c: '#5b9bff', b: 92, on: true },
    { n: 'Zivo Pad x9 Pro', s: '12.1" OLED · 144 Hz · Zeo Pen', ic: 'tablet', c: '#2dd4a8', b: 74, on: true },
    { n: 'Zivo Gowatch x1', s: 'Titanium · ECG · 5 days', ic: 'watch', c: '#8a5bff', b: 61, on: true }
  ];
  function renderZeca(root) {
    root.innerHTML = Z.head('ZecaLink', '<span class="sub">3 linked</span>') +
      '<div class="app-body"><div class="zl-hero"><b>One fabric, three more devices.</b>' +
      '<p>Move a task mid-work. Your phone keeps the session, the pool keeps the power.</p>' +
      '<div class="zl-orbit"><span class="zl-node">' + icon('phone') + '</span><i class="zl-link"></i>' +
      '<span class="zl-node alt">' + icon('laptop') + '</span><i class="zl-link"></i>' +
      '<span class="zl-node alt2">' + icon('tablet') + '</span></div></div>' +
      '<div class="section-label">In your pool</div><div class="list" id="zlList">' +
      DEVICES.map(function (d, i) {
        return '<div class="row"><span class="dev-ico" style="background:linear-gradient(150deg,' + d.c + ',rgba(0,0,0,.35))">' + icon(d.ic) + '</span>' +
          '<span class="row-main"><span class="row-title">' + d.n + '</span><span class="row-sub">' + d.s + ' · ' + d.b + '%</span></span>' +
          '<button class="mini-btn" data-handoff="' + i + '">Hand off</button></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:10px"><b style="font-size:12.5px">Shared compute</b>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:4px;line-height:1.45">A render started on the phone finishes on the workstation. Results land back in your Files.</p></div></div>';

    root.querySelector('#zlList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-handoff]'); if (!b) return;
      var d = DEVICES[+b.getAttribute('data-handoff')];
      Z.S.handoff = d.n;
      Z.refreshIsland();
      Z.toast('Handing off to ' + d.n);
      setTimeout(function () {
        if (Z.S.handoff === d.n) { Z.S.handoff = null; Z.refreshIsland(); }
      }, 5000);
    });
  }

  /* ------------------------------------------------------------- phone */
  var KEYS = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'],
    ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', ''], ['0', '+'], ['#', '']];
  var dial = '';
  var RECENTS = [
    { name: 'Maya Chen', number: '555 0134', type: 'out', time: 'Today · 9:12' },
    { name: 'Dad', number: '555 0199', type: 'in', time: 'Yesterday · 19:40' },
    { name: 'Unknown', number: '555 0322', type: 'missed', time: 'Yesterday · 14:03' }
  ];
  function initialsOf(n) { return n.split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase(); }

  function renderPhone(root) {
    root.innerHTML = Z.head('Phone', '<button class="icon-btn" id="contactBtn" aria-label="Contacts">' + icon('user') + '</button>' +
      '<button class="icon-btn" id="logBtn" aria-label="Recents">' + icon('clock') + '</button>') +
      '<div class="phone-body"><div class="dial-readout" id="dialReadout">&nbsp;</div><div class="dial-name" id="dialName"></div>' +
      '<div class="keypad">' + KEYS.map(function (k) {
        return '<button class="key" data-key="' + k[0] + '">' + k[0] + (k[1] ? '<span>' + k[1] + '</span>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="dial-actions"><button class="round-btn ghost" id="delBtn" aria-label="Delete">&#9003;</button>' +
      '<button class="round-btn call" id="callBtn" aria-label="Call">' + icon('phone') + '</button>' +
      '<button class="round-btn ghost" id="logBtn2" aria-label="Recents">' + icon('clock') + '</button></div></div>' +
      '<div class="call-screen" id="callScreen"><div class="call-avatar" id="callAvatar">?</div>' +
      '<div class="call-name" id="callName">Unknown</div><div class="call-number" id="callNumber"></div>' +
      '<div class="call-status" id="callStatus">Calling…</div>' +
      '<button class="call-end" id="endCall" aria-label="End call">' + icon('phone') + '</button></div>';

    var readout = root.querySelector('#dialReadout');
    function paint() {
      readout.innerHTML = dial || '&nbsp;';
      readout.style.fontSize = dial.length > 11 ? '22px' : '32px';
      var c = Z.contactByNumber(dial);
      root.querySelector('#dialName').textContent = c ? c.name + ' · ' + c.tag : '';
    }
    paint();

    root.querySelector('.keypad').addEventListener('click', function (e) {
      var b = e.target.closest('.key'); if (!b) return;
      Z.sound('tap'); Z.haptic(6);
      if (dial.length < 15) { dial += b.getAttribute('data-key'); paint(); }
    });
    root.querySelector('#delBtn').addEventListener('click', function () { dial = dial.slice(0, -1); paint(); });

    function showCall() {
      if (!Z.call) return;
      var f = root.querySelector('#callScreen');
      root.querySelector('#callAvatar').textContent = initialsOf(Z.call.name) || '#';
      root.querySelector('#callName').textContent = Z.call.name;
      root.querySelector('#callNumber').textContent = Z.call.number;
      f.classList.add('on');
      Z.paintCall();
    }
    root.querySelector('#endCall').addEventListener('click', function () {
      RECENTS.unshift({ name: Z.call ? Z.call.name : 'Unknown', number: Z.call ? Z.call.number : '', type: 'out', time: 'Just now' });
      if (Z.call) Z.notify({ app: 'phone', title: 'Call ended', body: Z.call.name + ' · ' + Z.fmtTrack((Date.now() - Z.call.start) / 1000) });
      Z.endCall(); root.querySelector('#callScreen').classList.remove('on');
      renderPhone(root);
    });
    root.querySelector('#callBtn').addEventListener('click', function () {
      var num = dial || '555 0100';
      var known = Z.contactByNumber(num);
      Z.startCall(known ? known.name : 'Unknown caller', num);
      dial = ''; paint(); showCall();
    });
    root.querySelector('#contactBtn').addEventListener('click', function () { Z.openApp('contacts'); });

    function openLog() {
      root.innerHTML = Z.head('Recents', '<button class="icon-btn" id="keypadBtn" aria-label="Keypad">' + icon('phone') + '</button>') +
        '<div class="app-body"><div class="list">' + RECENTS.map(function (r) {
          var arrow = r.type === 'missed' ? 'Missed' : (r.type === 'in' ? 'Incoming' : 'Outgoing');
          var known = Z.contactByNumber(r.number);
          return '<button class="row" data-num="' + esc(r.number) + '" data-name="' + esc(known ? known.name : r.name) + '">' +
            '<span class="avatar" style="background:' + (known ? known.color : 'linear-gradient(150deg,#5b9bff,#8a5bff)') + '">' + initialsOf(known ? known.name : r.name) + '</span>' +
            '<span class="row-main"><span class="row-title">' + esc(r.name) + '</span><span class="row-sub">' + arrow + ' · ' + esc(r.number) + '</span></span>' +
            '<span class="row-meta">' + esc(r.time.split(' · ')[0]) + '</span></button>';
        }).join('') + '</div></div>';
      root.querySelector('#keypadBtn').addEventListener('click', function () { renderPhone(root); });
      root.querySelector('.list').addEventListener('click', function (e) {
        var b = e.target.closest('[data-num]'); if (!b) return;
        Z.startCall(b.getAttribute('data-name'), b.getAttribute('data-num'));
        renderPhone(root);
      });
    }
    root.querySelector('#logBtn').addEventListener('click', openLog);
    root.querySelector('#logBtn2').addEventListener('click', openLog);

    if (Z.call) showCall();
  }

  Z.startCall = function (name, number) {
    Z.call = { name: name, number: number, start: Date.now() };
    Z.sound('open'); Z.haptic(10);
    Z.refreshIsland();
  };
  Z.endCall = function () { Z.call = null; Z.refreshIsland(); };
  Z.paintCall = function () {
    var el = document.querySelector('.app-phone #callStatus');
    if (el && Z.call) el.textContent = Z.fmtTrack((Date.now() - Z.call.start) / 1000);
  };

  /* ------------------------------------------------------------- messages */
  var THREADS = [
    { id: 1, name: 'Maya Chen', color: 'linear-gradient(150deg,#5b9bff,#8a5bff)', msgs: [
      { me: false, t: 'are we still on for the keynote at 10?' },
      { me: true, t: 'yes — I have the Xz11 Ultra with me' },
      { me: false, t: 'perfect. the new place on 5th after 🙌' }
    ] },
    { id: 2, name: 'Dad', color: 'linear-gradient(150deg,#3ddc84,#0f8f4a)', msgs: [
      { me: false, t: 'Did you get the photos from the trip?' },
      { me: true, t: 'sending them from Photos in a sec' }
    ] },
    { id: 3, name: 'Zeca Support', color: 'linear-gradient(150deg,#ff9a56,#ff4f8b)', msgs: [
      { me: false, t: 'Welcome to Xz11 Ultra. Zeo OS 5.5 is set up and ready.' }
    ] }
  ];
  var REPLIES = ['sounds good 👍', 'on my way!', 'perfect, see you there', 'let me check and get back to you',
    'nice one 🙌', 'omw in 10', 'Zeo Island is showing our route'];

  Z.shareToMessages = function (text) {
    var th = THREADS[0];
    if (!th) return null;
    th.msgs.push({ me: true, t: text });
    return th.name;
  };

  function renderMessages(root) {
    root.innerHTML = Z.head('Messages') + '<div class="app-body"><div class="list" id="threads">' +
      THREADS.map(function (th) {
        var last = th.msgs[th.msgs.length - 1];
        return '<button class="row" data-thread="' + th.id + '"><span class="avatar" style="background:' + th.color + '">' + initialsOf(th.name) + '</span>' +
          '<span class="row-main"><span class="row-title">' + esc(th.name) + '</span>' +
          '<span class="row-sub">' + (last.me ? 'You: ' : '') + esc(last.t) + '</span></span>' +
          '<span class="row-chev">' + icon('right') + '</span></button>';
      }).join('') + '</div></div>';
    root.querySelector('#threads').addEventListener('click', function (e) {
      var b = e.target.closest('[data-thread]'); if (!b) return;
      var th = null;
      THREADS.forEach(function (t) { if (t.id === +b.getAttribute('data-thread')) th = t; });
      openThread(root, th);
    });
  }

  function openThread(root, th) {
    root.innerHTML = Z.head('Messages') + '<div class="thread"><div class="thread-head">' +
      '<span class="avatar" style="background:' + th.color + '">' + initialsOf(th.name) + '</span>' +
      '<div class="row-main"><div class="row-title">' + esc(th.name) + '</div><div class="row-sub">ZeoChat · ZeoNet</div></div></div>' +
      '<div class="bubbles" id="bubbles"></div>' +
      '<form class="composer" id="composer"><input id="msgInput" placeholder="Message" autocomplete="off" aria-label="Message">' +
      '<button class="send-btn" type="submit" aria-label="Send">' + icon('send') + '</button></form></div>';

    var bubbles = root.querySelector('#bubbles');
    function paint() {
      bubbles.innerHTML = th.msgs.map(function (m) {
        return '<div class="bubble ' + (m.me ? 'me' : '') + '">' + esc(m.t) + '</div>';
      }).join('');
      bubbles.scrollTop = bubbles.scrollHeight;
    }
    paint();
    root.querySelector('[data-back]').addEventListener('click', function (e) {
      e.stopPropagation(); renderMessages(root);
    });
    root.querySelector('#composer').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = root.querySelector('#msgInput'), text = input.value.trim();
      if (!text) return;
      th.msgs.push({ me: true, t: text }); input.value = ''; paint();
      var typing = document.createElement('div');
      typing.className = 'bubble typing'; typing.textContent = '…';
      bubbles.appendChild(typing); bubbles.scrollTop = bubbles.scrollHeight;
      Z.sound('tap'); Z.haptic(8);
      setTimeout(function () {
        if (!document.body.contains(bubbles)) return;
        typing.remove();
        var reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
        th.msgs.push({ me: false, t: reply });
        paint();
        Z.notify({ app: 'messages', title: th.name, body: reply });
      }, 900 + Math.random() * 700);
    });
    setTimeout(function () { var i = root.querySelector('#msgInput'); if (i) i.focus(); }, 280);
  }

  /* ------------------------------------------------------------- Zeila camera */
  var camIdx = 0, camZoom = 1, camMode = 'Photo', camFront = false;
  var SCENE_PALS = [
    ['#08122e', '#4a2a86', '#ff9a6b'], ['#04202e', '#0f6a7a', '#7fe9ff'],
    ['#1d0a2c', '#7b2a6a', '#ffb56b'], ['#071a3a', '#2f7bff', '#7fe9ff'],
    ['#0c141f', '#33415c', '#c9d6ea']
  ];

  function drawScene(cv, seed, zoom) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height;
    var pal = SCENE_PALS[seed % SCENE_PALS.length], r = rnd(seed + 5);
    var g = x.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, pal[0]); g.addColorStop(.6, pal[1]); g.addColorStop(1, pal[0]);
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    for (var s = 0; s < 80; s++) {
      x.globalAlpha = .1 + r() * .7; x.fillStyle = pal[2];
      x.beginPath(); x.arc(r() * W, r() * H * .6, .6 + r() * 2, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;

    var ox = W * (.24 + r() * .5), oy = H * (.16 + r() * .16), orad = W * (.07 + r() * .05) * (.7 + zoom * .3);
    var og = x.createRadialGradient(ox, oy, orad * .15, ox, oy, orad * 4);
    og.addColorStop(0, pal[2]); og.addColorStop(.18, Z.rgba(pal[2], .5)); og.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = og; x.fillRect(0, 0, W, H);
    x.fillStyle = pal[2]; x.globalAlpha = .95;
    x.beginPath(); x.arc(ox, oy, orad, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;

    var base = H * .68;
    var bx = -W * .04;
    while (bx < W) {
      var bw = W * (.05 + r() * .085), bh = H * (.05 + r() * .2);
      x.fillStyle = 'rgba(2,6,16,.88)';
      x.fillRect(bx, base - bh, bw, bh);
      x.fillStyle = Z.rgba(pal[2], .5);
      for (var wy = base - bh + 8; wy < base - 8; wy += 13) {
        for (var wx = bx + 5; wx < bx + bw - 5; wx += 10) {
          if (r() > .55) x.fillRect(wx, wy, 3, 4);
        }
      }
      bx += bw + W * .012;
    }

    x.globalAlpha = .16; x.fillStyle = pal[2];
    for (var w = 0; w < 30; w++) {
      x.fillRect(W * (.08 + r() * .2), base + H * (.2 + w * .009), W * (.3 + r() * .5), 1.4);
    }
    x.globalAlpha = 1;

    var fg = x.createLinearGradient(0, H * .8, 0, H);
    fg.addColorStop(0, 'rgba(2,6,16,.2)'); fg.addColorStop(1, 'rgba(2,6,16,.95)');
    x.fillStyle = fg; x.fillRect(0, H * .78, W, H * .22);

    var v = x.createRadialGradient(W / 2, H * .46, H * .18, W / 2, H * .5, H * .82);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
  }

  function renderCamera(root) {
    var last = Z.SHOTS[0];
    root.innerHTML = Z.head('Zeila', '<span class="sub">' + (camMode === '8K' ? '8K' : 'Spatial') + '</span>') +
      '<div class="cam-view"><canvas id="camCanvas" width="640" height="830"></canvas>' +
      '<div class="cam-ui"><span class="cam-tag" id="camTag">ZEILA 8K · ' + camMode.toUpperCase() + '</span>' +
      '<div class="cam-grid-lines"></div><div class="cam-zooms">' +
      [0.5, 1, 3].map(function (z) {
        return '<button class="cam-zoom ' + (camZoom === z ? 'on' : '') + '" data-zoom="' + z + '">' + z + '×</button>';
      }).join('') + '</div></div><div class="cam-flash" id="camFlash"></div></div>' +
      '<div class="cam-modes">' + ['Photo', 'Portrait', '8K', 'Video'].map(function (m) {
        return '<button data-mode="' + m + '" class="' + (camMode === m ? 'on' : '') + '">' + m + '</button>';
      }).join('') + '</div>' +
      '<div class="cam-bar"><button class="cam-thumb" id="camThumb" aria-label="Open gallery">' +
      (last ? '<img src="' + last.src + '" alt="Last photo">' : icon('photos')) + '</button>' +
      '<button class="shutter" id="shutter" aria-label="Take photo"></button>' +
      '<button class="cam-swap" id="camSwap" aria-label="Switch camera">' + icon('swap') + '</button></div>';

    var cv = root.querySelector('#camCanvas');
    drawScene(cv, camIdx + (camFront ? 9 : 0), camZoom);

    root.querySelector('.cam-zooms').addEventListener('click', function (e) {
      var b = e.target.closest('[data-zoom]'); if (!b) return;
      camZoom = parseFloat(b.getAttribute('data-zoom'));
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); });
      drawScene(cv, camIdx + (camFront ? 9 : 0), camZoom);
    });
    root.querySelector('.cam-modes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode]'); if (!b) return;
      camMode = b.getAttribute('data-mode');
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); });
      root.querySelector('#camTag').textContent = 'ZEILA 8K · ' + camMode.toUpperCase();
      root.querySelector('.app-head .sub').textContent = camMode === '8K' ? '8K' : 'Spatial';
      drawScene(cv, camIdx + (camFront ? 9 : 0), camZoom);
    });
    root.querySelector('#camSwap').addEventListener('click', function () {
      camFront = !camFront;
      Z.toast(camFront ? 'Front camera · 50MP' : 'Zeila 8K · 200MP main');
      drawScene(cv, camIdx + (camFront ? 9 : 0), camZoom);
    });
    root.querySelector('#camThumb').addEventListener('click', function () { Z.openApp('photos'); });
    root.querySelector('#shutter').addEventListener('click', function () {
      Z.sound('shutter'); Z.haptic(12);
      var flash = root.querySelector('#camFlash');
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
      var src = cv.toDataURL('image/jpeg', .85);
      Z.SHOTS.unshift({ src: src, name: ART_NAMES[camIdx % ART_NAMES.length], when: 'Just now · Zeila 8K' });
      if (Z.SHOTS.length > 8) Z.SHOTS.pop();
      root.querySelector('#camThumb').innerHTML = '<img src="' + src + '" alt="Last photo">';
      camIdx++;
      Z.toast('Saved to Photos · Zeila 8K');
      setTimeout(function () { if (document.body.contains(cv)) drawScene(cv, camIdx + (camFront ? 9 : 0), camZoom); }, 260);
    });
  }

  /* ------------------------------------------------------------- Zeo AI */
  var AI_LOG = [];
  var AI_ANSWERS = [
    [/camera|photo|zoom|megapixel|zeila/i, 'The Xz11 Ultra pairs a 200MP main sensor with a 100MP telephoto and a 50MP ultra-wide, tuned by Zeila 8K. ZTX 7900 Mobile stitches depth on device, so night shots stay clean without a trip to the cloud.'],
    [/battery|charg|power|mah|last/i, 'It carries 5,500 mAh with 67 W ZeoCharge: 50% in about 18 minutes. Zeo AI schedules background work around your day, and the island shows the charge live while you plug in.'],
    [/island/i, 'Zeo Island 2.0 is the live space at the top of the screen. Calls, music, timers, routes and ZecaLink handoffs grow into it, then shrink away when they are done. Tap it to expand.'],
    [/video|render|edit|workstation|ztx|pool/i, 'For heavy edits, ZecaLink hands the project to the ZTX 7900 Workstation with STIA graphics and 128 GB of ECC memory, then returns the result to your phone when it is finished.'],
    [/update|rollout|when|release|5\.5|wave/i, 'Zeo OS 5.5 ships in four waves from October 2026, starting with the Xz11 Ultra, Zivo Gowatch x1 and Zivo Pad x9 Pro.'],
    [/price|buy|order|cost|storage/i, 'Xz11 Ultra comes in Midnight Obsidian, Titanium Grey and Cosmic Violet, with 256 GB, 512 GB or 1 TB. Pricing is announced at launch.'],
    [/privacy|private|data|cloud|secure/i, 'Personal requests run on your device first. Anything that needs the cloud is shown clearly before it is used, and the island labels it while it runs.'],
    [/handoff|zecal|link|device|tablet|watch/i, 'ZecaLink keeps one file space across phone, tablet, watch and workstation. Start on one device, pick the task up on another mid-work, and the island carries the session with you.'],
    [/hello|hi|hey|yo/i, 'Hello. Ask me about the Xz11 Ultra, Zeo Island, battery, camera, ZecaLink or the Zeo OS 5.5 rollout.']
  ];
  function aiAnswer(text) {
    var hit = null;
    AI_ANSWERS.forEach(function (a) { if (!hit && a[0].test(text)) hit = a[1]; });
    return hit || 'I can help with the Xz11 Ultra, Zeo Island, the Zeila camera, battery, ZecaLink or the 5.5 rollout. What are you working on?';
  }

  function renderAI(root) {
    root.innerHTML = Z.head('Zeo AI', '<span class="sub">On device</span>') +
      '<div class="ai-chat" id="aiChat">' +
      '<div class="ai-hero" id="aiHero"><div class="ai-orb"><span>' + icon('sparkle') + '</span></div>' +
      '<h2>Flow with your mind</h2><p>Memory, an agent and photo editing. Personal requests run on your device first.</p></div>' +
      '<div id="aiBubbles"></div></div>' +
      '<div class="ai-chips" id="aiChips">' +
      ['Best camera?', 'Battery and charging', 'What is Zeo Island?', 'Video editing', 'Privacy'].map(function (q) {
        return '<button class="chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('') + '</div>' +
      '<form class="ai-form" id="aiForm"><input id="aiInput" placeholder="Ask Zeo AI anything" autocomplete="off" aria-label="Ask Zeo AI">' +
      '<button class="ai-send" aria-label="Send">' + icon('up') + '</button></form>';

    var chat = root.querySelector('#aiChat'), box = root.querySelector('#aiBubbles');
    function paintLog() {
      if (AI_LOG.length) {
        var hero = root.querySelector('#aiHero'); if (hero) hero.style.display = 'none';
        box.innerHTML = AI_LOG.map(function (m) {
          return '<div class="bub ' + (m.me ? 'me' : 'ai') + '">' + esc(m.t) + '</div>';
        }).join('');
        chat.scrollTop = chat.scrollHeight;
      }
    }
    paintLog();

    function ask(text) {
      text = String(text || '').trim(); if (!text) return;
      AI_LOG.push({ me: true, t: text });
      var hero = root.querySelector('#aiHero'); if (hero) hero.style.display = 'none';
      var mine = document.createElement('div'); mine.className = 'bub me'; mine.textContent = text;
      box.appendChild(mine);
      var typing = document.createElement('div');
      typing.className = 'bub ai typing'; typing.innerHTML = '<i></i><i></i><i></i>';
      box.appendChild(typing);
      chat.scrollTop = chat.scrollHeight;
      root.querySelector('#aiInput').value = '';
      setTimeout(function () {
        if (!document.body.contains(typing)) return;
        typing.remove();
        var ans = aiAnswer(text);
        AI_LOG.push({ me: false, t: ans });
        var b = document.createElement('div'); b.className = 'bub ai'; b.textContent = ans;
        box.appendChild(b); chat.scrollTop = chat.scrollHeight;
      }, 650 + Math.random() * 450);
    }
    root.querySelector('#aiChips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (b) ask(b.getAttribute('data-q'));
    });
    root.querySelector('#aiForm').addEventListener('submit', function (e) {
      e.preventDefault(); ask(root.querySelector('#aiInput').value);
    });
  }

  Z.APPS.push(
    { id: 'photos', name: 'Photos', color: 'linear-gradient(150deg,#ff9a56,#ff4f8b)', icon: 'photos', desc: 'Zeo AI edits and 8K spatial captures, organized on device.', render: renderPhotos },
    { id: 'music', name: 'Music', color: 'linear-gradient(150deg,#ff5d8f,#c2185b)', icon: 'music', desc: 'Spatial audio that lives in Zeo Island while it plays.', render: renderMusic },
    { id: 'zecal', name: 'ZecaLink', color: 'linear-gradient(150deg,#34e0ff,#2f7bff)', icon: 'link', desc: 'Move work between phone, tablet, watch and workstation.', render: renderZeca },
    { id: 'phone', name: 'Phone', color: 'linear-gradient(150deg,#3ddc84,#0f8f4a)', icon: 'phone', desc: 'On-device scam call detection and clean audio.', render: renderPhone },
    { id: 'messages', name: 'Messages', color: 'linear-gradient(150deg,#63c8ff,#2a5df0)', icon: 'message', desc: 'ZeoChat threads with the people who matter.', render: renderMessages },
    { id: 'zeila', name: 'Zeila', color: 'linear-gradient(150deg,#4a5468,#10141e)', icon: 'camera', desc: 'Zeila 8K camera with 200MP main and Spatial AI depth.', render: renderCamera },
    { id: 'ai', name: 'Zeo AI', color: 'linear-gradient(150deg,#8a5bff,#2f7bff)', icon: 'sparkle', desc: 'Memory, an agent and edits that work before you ask.', render: renderAI }
  );
})(window.ZEO);

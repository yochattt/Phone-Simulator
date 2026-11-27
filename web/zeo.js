/* ============================================================
   Zeo OS 5.5 — shared core
   ============================================================ */
window.ZEO = (function () {
  'use strict';
  var Z = {};

  Z.$ = function (id) { return document.getElementById(id); };
  Z.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  Z.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  Z.store = {
    get: function (k, f) {
      try { var r = localStorage.getItem('zeo.' + k); return r === null ? f : JSON.parse(r); }
      catch (e) { return f; }
    },
    set: function (k, v) { try { localStorage.setItem('zeo.' + k, JSON.stringify(v)); } catch (e) {} },
    remove: function (k) { try { localStorage.removeItem('zeo.' + k); } catch (e) {} }
  };

  /* ------------------------------------------------------------- icons */
  var P = {
    sparkle: '<path d="M12 3.2l1.9 5.4 5.4 1.9-5.4 1.9L12 17.8l-1.9-5.4L4.7 10.5l5.4-1.9z"/><path d="M18.4 15.4l.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8z"/>',
    phone: '<path d="M6.6 3.8 9 4.5l.4 3-1.7 1.2a12.5 12.5 0 0 0 5.6 5.6l1.2-1.7 3 .4.7 2.4a1.6 1.6 0 0 1-1.4 2C10.5 18 6 13.5 4.6 5.2a1.6 1.6 0 0 1 2-1.4Z"/>',
    message: '<path d="M3.6 7A2.6 2.6 0 0 1 6.2 4.4h11.6A2.6 2.6 0 0 1 20.4 7v6.8a2.6 2.6 0 0 1-2.6 2.6h-7.2l-4.5 3.2a.6.6 0 0 1-1-.5z"/>',
    photos: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="8.6" cy="10" r="1.6"/><path d="M4 17.4 9.4 12l3.9 3.9 2.6-2.5 4.1 4"/>',
    camera: '<path d="M3.5 8.8A2.3 2.3 0 0 1 5.8 6.5h1.6l1.2-2h6.8l1.2 2h1.6a2.3 2.3 0 0 1 2.3 2.3v8A2.3 2.3 0 0 1 18.2 19H5.8a2.3 2.3 0 0 1-2.3-2.3v-8Z"/><circle cx="12" cy="12.6" r="3.4"/>',
    music: '<path d="M9 18V6.4l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.4" r="2.5"/>',
    link: '<path d="M10.2 14a3.8 3.8 0 0 0 5.4 0l3-3a3.8 3.8 0 0 0-5.4-5.4l-1 1"/><path d="M13.8 10a3.8 3.8 0 0 0-5.4 0l-3 3a3.8 3.8 0 0 0 5.4 5.4l1-1"/>',
    heart: '<path d="M12 19.6S4.8 15.4 4.8 9.9A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.2 2.8c0 5.5-7.2 9.7-7.2 9.7Z"/>',
    folder: '<path d="M3.6 7.4A2.2 2.2 0 0 1 5.8 5.2h3.4l1.8 2H18a2.2 2.2 0 0 1 2.2 2.2v7.2A2.2 2.2 0 0 1 18 18.8H5.8a2.2 2.2 0 0 1-2.2-2.2V7.4Z"/>',
    note: '<rect x="5" y="3.6" width="14" height="16.8" rx="2.6"/><path d="M8.8 8.4h6.4M8.8 12h6.4M8.8 15.6h3.6"/>',
    wallet: '<rect x="3.5" y="6.5" width="17" height="12" rx="3"/><path d="M3.5 10.4h17"/><circle cx="16.4" cy="14.6" r="1.1"/>',
    map: '<circle cx="12" cy="12" r="8.6"/><path d="M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M5.6 18.4l1.9-1.9M16.5 7.5l1.9-1.9"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="3"/><rect x="7.6" y="5.6" width="8.8" height="3" rx="1.2"/><circle cx="8.9" cy="12.4" r=".9" fill="currentColor"/><circle cx="12" cy="12.4" r=".9" fill="currentColor"/><circle cx="15.1" cy="12.4" r=".9" fill="currentColor"/><circle cx="8.9" cy="16" r=".9" fill="currentColor"/><circle cx="12" cy="16" r=".9" fill="currentColor"/><circle cx="15.1" cy="16" r=".9" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    weather: '<path d="M7.4 17.6a3.8 3.8 0 0 1-.3-7.5 4.9 4.9 0 0 1 9.4-1.2 3.6 3.6 0 0 1 .6 7.2"/>',
    wifi: '<path d="M3.4 9.2a13 13 0 0 1 17.2 0M6.6 12.6a8.4 8.4 0 0 1 10.8 0M9.7 16a3.8 3.8 0 0 1 4.6 0"/><circle cx="12" cy="19" r="1.3" fill="currentColor" stroke="none"/>',
    bluetooth: '<path d="M12 3.6v16.8M12 3.6 17.4 8 7 15.4M12 20.4 17.4 16 7 8.6"/>',
    airplane: '<path d="M12 3.6c.9 0 1.3.7 1.3 1.7v4l6.2 3.7v1.7l-6.2-1.9v3.7l2.2 1.6v1.3L12 18.1l-3.5 1.3v-1.3l2.2-1.6v-3.7L4.5 15v-1.7l6.2-3.7v-4c0-1 .4-1.7 1.3-1.7Z"/>',
    moon: '<path d="M19.6 14.4A8.2 8.2 0 0 1 9.3 4.2a8.4 8.4 0 1 0 10.3 10.2Z"/>',
    timer: '<circle cx="12" cy="13.2" r="7.2"/><path d="M12 9.8v3.4l2.2 1.4M9.6 3.4h4.8"/>',
    bolt: '<path d="M13.2 3 6.4 13.4h4.6L10 21l7.2-10.6h-4.8z"/>',
    flashlight: '<path d="M8.6 3.4h6.8v4l-2 2.6v10.6H10.6V10L8.6 7.4zM10.6 13.2h2.8"/>',
    lock: '<rect x="5.4" y="10.4" width="13.2" height="9.8" rx="2.6"/><path d="M8.6 10.4V8a3.4 3.4 0 0 1 6.8 0v2.4"/>',
    left: '<path d="M14.4 5.6 8 12l6.4 6.4"/>',
    right: '<path d="M9.6 5.6 16 12l-6.4 6.4"/>',
    up: '<path d="M12 19V5.6M6.4 11.2 12 5.6l5.6 5.6"/>',
    down: '<path d="M12 5v13.4M6.4 12.8 12 18.4l5.6-5.6"/>',
    plus: '<path d="M12 5.6v12.8M5.6 12h12.8"/>',
    trash: '<path d="M4.8 7h14.4M9.6 7V4.8h4.8V7M6.8 7l.8 11.6h8.8L17.2 7"/>',
    send: '<path d="M20 4 4 11l6.4 2.6L13 20z"/>',
    play: '<path d="M8.4 5.6 18 12 8.4 18.4z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="8" y="5.6" width="3" height="12.8" rx="1" fill="currentColor" stroke="none"/><rect x="13" y="5.6" width="3" height="12.8" rx="1" fill="currentColor" stroke="none"/>',
    next: '<path d="M6 5.4 15 12l-9 6.6z" fill="currentColor" stroke="none"/><path d="M17.6 5.4v13.2"/>',
    prev: '<path d="M18 5.4 9 12l9 6.6z" fill="currentColor" stroke="none"/><path d="M6.4 5.4v13.2"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.4"/><path d="M15.6 15.6 20.5 20.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.8 9.8 17.6 19 7.4"/>',
    download: '<path d="M12 4v10.4M7.6 10.6 12 15l4.4-4.4M5.6 19.4h12.8"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.4 5.4l1.6 1.6M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6"/>',
    volume: '<path d="M4.6 9.4h3l4-3.4v12l-4-3.4h-3z"/><path d="M15.4 9a4.4 4.4 0 0 1 0 6M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/>',
    swap: '<path d="M4.6 8.4h13l-3-3M19.4 15.6h-13l3 3"/>',
    pin: '<path d="M12 21s6.4-5.6 6.4-10.4A6.4 6.4 0 0 0 5.6 10.6C5.6 15.4 12 21 12 21Z"/><circle cx="12" cy="10.4" r="2.2"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2.4"/><path d="M10 3.4v3.6M14 3.4v3.6M10 17v3.6M14 17v3.6M3.4 10H7M3.4 14H7M17 10h3.6M17 14h3.6"/>',
    watch: '<rect x="7" y="6.4" width="10" height="11.2" rx="3"/><path d="M9.4 6.4 9.8 3h4.4l.4 3.4M9.4 17.6l.4 3.4h4.4l.4-3.4"/>',
    tablet: '<rect x="3.6" y="4.4" width="16.8" height="15.2" rx="2.6"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>',
    laptop: '<rect x="4.4" y="5" width="15.2" height="10" rx="2"/><path d="M2.6 19h18.8"/>'
  };
  Z.icon = function (name) {
    var d = P[name];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  };

  /* ------------------------------------------------------------- time */
  Z.fmtTime = function (d) {
    var h = d.getHours() % 12; if (h === 0) h = 12;
    return h + ':' + Z.pad(d.getMinutes());
  };
  Z.longDate = function (d) {
    try { return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); }
    catch (e) { return d.toDateString(); }
  };
  Z.fmtDur = function (ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + Z.pad(s % 60);
  };
  Z.fmtTrack = function (s) {
    s = Math.max(0, Math.round(s));
    return Math.floor(s / 60) + ':' + Z.pad(s % 60);
  };
  Z.rgba = function (hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  };

  /* ------------------------------------------------------------- state */
  Z.ACCENTS = [
    { n: 'Zeo Blue', a: '#2f7bff', b: '#34e0ff' },
    { n: 'Aqua', a: '#0f9fd6', b: '#63f0ff' },
    { n: 'Violet', a: '#7a3bff', b: '#c39bff' },
    { n: 'Mint', a: '#12a06d', b: '#5ff0c0' },
    { n: 'Rose', a: '#e0407a', b: '#ff9ec4' },
    { n: 'Amber', a: '#d98a1f', b: '#ffcf7a' }
  ];
  Z.WALLS = ['midnight', 'violet', 'ember', 'glacier', 'obsidian'];
  Z.S = {
    locked: true, app: null, battery: 87, charging: false, bright: 100, vol: 60,
    wall: 'midnight', mode: 'dark', glass: 22, easy: false, accent: 0,
    conn: { wifi: true, bt: false, airplane: false, dnd: false },
    timer: null, nav: null, handoff: null, ccOpen: false
  };
  Z.TRACKS = [
    { t: 'Midnight Fabric', a: 'Zeo Sessions', d: 214, c: ['#1a3a8a', '#6b3bd6', '#0f8f7a'], g: 'MF' },
    { t: 'Liquid Glass', a: 'Lena Voss', d: 198, c: ['#0b2a6e', '#10c4e8', '#061a4a'], g: 'LG' },
    { t: 'One Spring', a: 'Zeca Sound', d: 243, c: ['#2a1470', '#8a5bff', '#0b2a6e'], g: 'OS' },
    { t: 'Deep Field', a: 'Northbound', d: 186, c: ['#062b3a', '#2dd4a8', '#0a1f55'], g: 'DF' }
  ];
  Z.M = { i: 0, pos: 43, playing: false };
  Z.SHOTS = [];
  Z.recent = [];
  Z.call = null;

  /* ------------------------------------------------------------- toast */
  var tt;
  Z.toast = function (msg) {
    var el = Z.$('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2400);
  };

  return Z;
})();

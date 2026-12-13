/* =========================================================================
   Darkroom portfolio — film + developing room
   Screen 01: the safelight switches on by itself and flickers every few seconds;
              the hero fades once you scroll.
   Screen 02: (scrubbed) you walk to the tray and develop the print — heading only.
   Screen 03: (scrubbed) the print is hung on the line; its last frame becomes an
              interactive darkroom where every print opens its own case study.
   All text comes from js/config.js.
   ========================================================================= */
(function () {
  "use strict";
  var S = window.SITE, doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileMQ = window.matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)");
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  doc.classList.remove("no-js"); doc.classList.add("on-first");
  document.body.classList.add("is-loading");

  /* ---------- 1. Render text from config ---------- */
  var ICONS = {
    monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    chart: '<path d="M4 20V10M9 20V6M14 20v-8M19 20V4M3 20h18"/>',
    cv: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M12 11v6m-3-3 3 3 3-3"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>'
  };
  $("[data-brand-name]").textContent = S.name.first + " " + S.name.last;
  $("[data-first]").textContent = S.name.first;
  $("[data-last]").textContent = S.name.last;
  $("[data-role]").textContent = S.role;
  $("[data-tagline]").textContent = S.tagline;
  $("[data-caps]").innerHTML = S.capabilities.map(function (c) {
    var icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[c.icon] || "") + "</svg>";
    if (c.link && S.contact[c.link]) {
      var dl = c.link === "cv";
      return '<li class="is-link"><a href="' + esc(S.contact[c.link]) + '"' + (dl ? " download" : ' target="_blank" rel="noopener"') + ">" + icon + "<span>" + esc(c.label) + "</span></a></li>";
    }
    return "<li>" + icon + "<span>" + esc(c.label) + "</span></li>";
  }).join("");
  $("[data-lets-talk]").href = "#contact";
  var mail = $("[data-mail]"); mail.href = "mailto:" + S.contact.email; mail.textContent = S.contact.email;
  $("[data-year]").textContent = new Date().getFullYear();
  $("[data-foot-name]").textContent = S.name.first + " " + S.name.last;
  var CS = S.contactSection;
  $("[data-contact-eyebrow]").textContent = CS.eyebrow;
  $("[data-contact-title]").textContent = CS.title;
  var LINK_ICONS = {
    email: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
    whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 1.8 1.7 3.4 3.5 4.2l1.2-1 1.8.8-.4 1.6c-2.9.3-6.3-3-6.6-6l1.6-.4.7 1.8z"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    cv: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M12 11v6m-3-3 3 3 3-3"/>'
  };
  var links = [
    ["email", "Email", S.contact.email, "mailto:" + S.contact.email],
    ["whatsapp", "WhatsApp", "+971 56 664 9673", S.contact.whatsapp],
    ["linkedin", "LinkedIn", "Seyed Ismail", S.contact.linkedin],
    ["cv", "CV", "Download CV", S.contact.cv]
  ];
  $("[data-contact-links]").innerHTML = links.map(function (l) {
    var ext = /^https?:/.test(l[3]), dl = l[0] === "cv";
    return '<li><a href="' + esc(l[3]) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + (dl ? " download" : "") + ' aria-label="' + esc(l[1] + ": " + l[2]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LINK_ICONS[l[0]] + "</svg>" + esc(l[1]) + "</a></li>";
  }).join("");
  $("[data-work-eyebrow]").textContent = S.develop.eyebrow;
  $("[data-work-lines]").innerHTML = S.develop.lines.map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("");
  $("[data-work-hint]").textContent = S.develop.hint;
  var hero = $("[data-hero]");

  /* ---------- 2. Screens (videos) ---------- */
  var screensEl = $("[data-screens]");
  function makeScreen(key, data) {
    var el = document.createElement("div");
    el.className = "screen screen--" + key;
    var seq = !!data.frames;
    el.innerHTML = '<img alt="" src="' + data.poster + '">' + (seq ? '<canvas aria-hidden="true"></canvas>' : '<video muted playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>');
    screensEl.appendChild(el);
    data.__key = key;
    var s = { el: el, video: el.querySelector("video"), canvas: el.querySelector("canvas"), img: el.querySelector("img"), data: data, ready: false };
    if (seq) s.seq = makeSeq(s);
    return s;
  }

  /* ---------- 2a. Frame sequences: scroll-scrubbed clips are drawn from still frames on a canvas.
     Seeking a <video> backwards and forwards stalls on many devices (most of all Safari/iOS), so the
     scrubbed clips ship as numbered WebP frames. Frames download coarse-to-fine (every 8th first),
     only the frames around the current position are kept decoded, and fractional positions are
     cross-faded between neighbouring frames, so the motion stays continuous at any scroll speed. */
  var SMALL = Math.min(window.innerWidth, window.innerHeight) < 700 || window.innerWidth < 760;
  /* Low-power machines (older laptops, 4 or fewer threads): lighter frames, fewer parallel decodes, no
     in-between blending and no full-screen blend/blur effects. ?lite forces it on, ?full forces it off. */
  var LITE = /[?&]lite\b/.test(location.search) || (!/[?&]full\b/.test(location.search) && (navigator.hardwareConcurrency || 8) <= 4);
  if (LITE) { SMALL = true; doc.classList.add("is-lite"); }
  var DECODES = LITE ? 2 : Math.max(3, Math.min(8, (navigator.hardwareConcurrency || 4) - 1));
  function makeSeq(s) {
    // light mode: every 2nd frame of the full clip (same length and content, half the decoding)
    var d = s.data.frames, st = LITE ? 2 : 1, n = Math.ceil(d.count / st), dir = d.dir + "/" + (SMALL ? "m" : "d") + "/";
    var ctx = s.canvas.getContext("2d", { alpha: false });
    var q = { n: n, blobs: new Array(n), bmp: new Array(n), pend: new Array(n), got: 0, target: 0, active: false,
              focus: "50% 50%", drawn: -1, w: 0, h: 0, dirty: true, decoding: 0 };
    function url(i) { var f = (i === n - 1) ? d.count - 1 : i * st; return dir + String(f).padStart(3, "0") + ".webp" + (d.v ? "?v=" + d.v : ""); }
    // download order: 0, last, then every 8th, 4th, 2nd, 1st
    q.order = function () {
      var seen = {}, out = [];
      function add(i) { if (i >= 0 && i < n && !seen[i]) { seen[i] = 1; out.push(i); } }
      add(0); add(n - 1);
      [8, 4, 2, 1].forEach(function (st) { for (var i = 0; i < n; i += st) add(i); });
      return out;
    };
    q.load = function (onProgress) {
      var list = q.order(), next = 0, live = 0, failed = 0;
      return new Promise(function (res) {
        function pump() {
          while (live < 6 && next < list.length) {
            (function (i) {
              live++;
              fetch(url(i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
                q.blobs[i] = b; q.got++;
              }, function () { failed++; }).then(function () {
                live--; onProgress((q.got + failed) / n); q.dirty = true;
                if (!s.ready && q.got >= Math.min(n, Math.ceil(n / 4)) && q.blobs[0] && q.blobs[n - 1]) { s.ready = true; s.el.classList.add("is-ready"); }
                if (next >= list.length && live === 0) res(); else pump();
              });
            })(list[next++]);
          }
        }
        pump();
      });
    };
    function decode(i) {
      if (q.bmp[i] || q.pend[i] || !q.blobs[i]) return;
      q.pend[i] = true; q.decoding++;
      var done = function (b) { q.pend[i] = false; q.decoding--; if (b) { q.bmp[i] = b; q.dirty = true; } };
      if (window.createImageBitmap) {
        createImageBitmap(q.blobs[i]).then(done, function () { done(null); });
      } else {
        var im = new Image(), u = URL.createObjectURL(q.blobs[i]);
        im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(function () { done(im); }, function () { done(im); }); };
        im.onerror = function () { done(null); }; im.src = u;
      }
    }
    // keep a window of decoded frames around the play head; free the rest
    q.keep = function () {
      var c = Math.round(q.target), w = q.active ? (SMALL ? 10 : 14) : (q.soon ? 8 : 2), ahead = q.active ? w + 16 : w, i, k;
      var fw = q.dirn >= 0 ? ahead : w, bw = q.dirn >= 0 ? w : ahead;
      if (q.decoding < DECODES) decode(c); if (q.decoding < DECODES) decode(Math.min(n - 1, c + 1));
      // every 2nd frame first (keeps pace with fast scrolling), then fill in the in-between frames
      for (var pass = 0; pass < 2; pass++)
        for (k = pass ? 1 : 2; k <= Math.max(fw, bw) && q.decoding < DECODES; k += 2) { if (k <= fw) decode(c + k * q.dirn); if (k <= bw) decode(c - k * q.dirn); }
      for (i = 0; i < n; i++) {
        if (q.bmp[i] && (i - c > fw + 3 || c - i > bw + 3) && !(q.pin >= 0 && Math.abs(i - q.pin) <= 2)) { if (q.bmp[i].close) q.bmp[i].close(); q.bmp[i] = null; }
      }
    };
    function nearest(i) {
      if (q.bmp[i]) return i;
      for (var k = 1; k < n; k++) { if (q.bmp[i - k]) return i - k; if (q.bmp[i + k]) return i + k; }
      return -1;
    }
    // canvas resolution: never more pixels than the frame itself has on screen (less to draw and to upload)
    var IW = SMALL ? 960 : 1280, IH = SMALL ? 540 : 720;
    q.size = function () {
      var cw = s.el.clientWidth, ch = s.el.clientHeight; if (!cw || !ch) return;
      var sc = Math.max(cw / IW, ch / IH), r = Math.min(window.devicePixelRatio || 1, 1 / sc);
      var w = Math.round(cw * r), h = Math.round(ch * r);
      if (w !== q.w || h !== q.h) { q.w = s.canvas.width = w; q.h = s.canvas.height = h; q.dirty = true; }
    };
    q.setFocus = function (f) { if (f !== q.focus) { q.focus = f; q.dirty = true; } };
    q.busy = function () { var a = Math.floor(q.target); return !!(q.blobs[a] && !q.bmp[a]) || (q.active && !q.shown); };
    function blit(b, alpha) {
      var iw = b.width, ih = b.height, sc = Math.max(q.w / iw, q.h / ih), dw = iw * sc, dh = ih * sc, f = q.focus.split(" ");
      ctx.globalAlpha = alpha;
      ctx.drawImage(b, (q.w - dw) * parseFloat(f[0]) / 100, (q.h - dh) * parseFloat(f[1]) / 100, dw, dh);
    }
    q.dirn = 1; q.pin = -1;
    // a jump is coming: decode the destination frames now, while the flash covers the screen
    q.warm = function (p) { var c = Math.round(Math.max(0, Math.min(1, p)) * (n - 1)); q.pin = c; decode(c); decode(Math.min(n - 1, c + 1)); decode(Math.max(0, c - 1)); };
    q.unpin = function () { q.pin = -1; };
    q.set = function (p, active, soon) {
      var t = Math.max(0, Math.min(n - 1, p * (n - 1)));
      if (Math.abs(t - q.target) > 0.01) q.dirn = t > q.target ? 1 : -1;
      q.target = t; q.active = active; q.soon = !!soon;
      q.keep();
      if (!active && !s.blending && q.shown) return;   // (every canvas is painted once up front, so no screen is ever empty)
      if (!q.w) q.size();
      var a = LITE ? Math.round(q.target) : Math.floor(q.target), t = q.target - a, key = LITE ? String(a) : q.target.toFixed(3);
      if (!q.dirty && key === q.drawn) return;
      var i0 = nearest(a); if (i0 < 0) return;
      blit(q.bmp[i0], 1);
      // cross-fade into the next frame for in-between positions (only when both are exact)
      if (!LITE && i0 === a && t > 0.02 && a + 1 < n && q.bmp[a + 1]) blit(q.bmp[a + 1], t);
      ctx.globalAlpha = 1;
      q.drawn = (i0 === a) ? key : ""; q.dirty = false; q.miss = Math.abs(i0 - a);
      if (!q.shown) { q.shown = true; s.el.classList.add("has-frame"); }
    };
    return q;
  }
  var intro = makeScreen("intro", S.film.intro), walk = makeScreen("walk", S.film.walk), hang = makeScreen("hang", S.film.hang);
  var ABOUT_ON = !!S.film.aboutOn;
  var wall = makeScreen("wall", S.film.wall), contact = makeScreen("contact", S.film.contact);
  var ALL = [intro, walk, hang, wall, contact];
  if (/[?&]debug\b/.test(location.search)) window.__film = { walk: walk, hang: hang, wall: wall, contact: contact };
  function applyFocus() {
    walkFocusNow = "";
    ALL.forEach(function (s) {
      var f = s.data.focus[mobileMQ.matches ? "mobile" : "desktop"];
      if (s.seq) { s.seq.setFocus(f); s.seq.size(); } else s.video.style.objectPosition = f;
      s.img.style.objectPosition = f;
    });
  }
  applyFocus();
  intro.el.classList.add("is-active");

  /* ---------- 3. Loader: download both clips as blobs (smooth seeking) ---------- */
  var pctEl = $("[data-load-pct]"), loaderEl = $(".loader");
  var progress = { intro: 0, walk: 0, hang: 0, wall: 0, contact: 0 };
  function showPct() {
    var p = progress.intro * 0.4 + progress.walk * 0.6;
    pctEl.textContent = Math.round(p * 100);
  }
  /* Loader animation — a safelight drop bounces word to word (the background flashes on some
     landings), the line fades, the drop falls to the centre and opens like an iris onto the site. */
  var loaderReady = false;
  /* Loader sound — an original, browser-made score in the reference's spirit: a soft thump and a
     bright "pop" on each landing, a pluck as the line fades, and a whoosh with a ringing hit as the
     iris opens. Browsers only allow sound after a tap/click/key, so a tap during the loader turns it on. */
  var ldAudio = (function () {
    var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return null;
    var ctx; try { ctx = new Ctx(); } catch (e) { return null; }
    var out = ctx.createGain(); out.gain.value = 0.55; out.connect(ctx.destination);
    function unlock() { if (ctx.state === "suspended") ctx.resume(); }
    unlock();
    ["pointerdown", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, unlock, { passive: true }); });
    function live() { return ctx.state === "running"; }
    function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function thump(vol) {
      if (!live()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      env(g, t, 0.004, vol || 0.9, 0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3);
    }
    function pop(freq, vol) {
      if (!live()) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(freq * 1.5, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
      env(g, t, 0.003, vol || 0.35, 0.12); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.2);
    }
    function whoosh(dur) {
      if (!live()) return; var t = ctx.currentTime, n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0);
      for (var i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource(); src.buffer = b;
      var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.9; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur);
      var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(out); src.start(t);
    }
    function chime() {
      if (!live()) return; var t = ctx.currentTime;
      [980, 1470, 1960].forEach(function (fq, k) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = fq;
        env(g, t, 0.006, [0.4, 0.14, 0.07][k], 0.9); o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.1);
      });
      thump(0.7);
    }
    return { land: function (i, last) { thump(i === 0 || last ? 1 : 0.6); pop([1370, 1370, 680, 980][i % 4] || 1200, i === 0 || last ? 0.4 : 0.3); },
             hop: function () { pop(700, 0.18); }, fade: function () { pop(680, 0.25); },
             open: function () { whoosh(0.9); setTimeout(chime, 420); }, ctx: ctx };
  })();
  function ldSfx(name, a, b) { if (ldAudio) ldAudio[name](a, b); }
  (function loaderSequence() {
    var line = $("[data-ld-line]"), ball = $("[data-ld-ball]"), ring = $("[data-ld-ring]");
    var words = (S.loader && S.loader.words) || ["Loading"];
    line.innerHTML = words.map(function (w) { return "<span>" + esc(w) + "</span>"; }).join(" ");
    var spans = $$("span", line);
    function finish() {
      var W = window.innerWidth, H = window.innerHeight, R = Math.hypot(W, H) / 2 + 40, t0 = performance.now();
      loaderEl.classList.add("is-opening"); ball.style.opacity = "0"; ring.style.opacity = "1";
      ldSfx("open");
      (function open(now) {
        var k = Math.min(1, (now - t0) / 1150), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, r = 9 + (R - 9) * e;
        loaderEl.style.setProperty("--hole", r.toFixed(1) + "px");
        ring.style.width = ring.style.height = (r * 2) + "px"; ring.style.opacity = (1 - Math.max(0, (k - .6) / .4)).toFixed(2);
        if (k < 1) requestAnimationFrame(open); else { loaderEl.classList.add("is-done"); }
      })(t0);
      setTimeout(reveal, 320);
    }
    if (reduced) {
      spans.forEach(function (sp) { sp.classList.add("is-in"); }); ball.style.display = "none";
      (function wait() { if (loaderReady) setTimeout(finish, 400); else setTimeout(wait, 120); })();
      return;
    }
    var segs = [], pos = { x: -60, y: -60 }, last = { x: -60, y: -60 };
    function flash() { loaderEl.classList.add("is-flash"); setTimeout(function () { loaderEl.classList.remove("is-flash"); }, 170); }
    function seg(to, dur, apex, onEnd) { segs.push({ to: to, dur: dur, apex: apex, onEnd: onEnd }); }
    function plan() {
      var W = window.innerWidth, H = window.innerHeight;
      pos = { x: -40, y: H * 0.22 };
      spans.forEach(function (sp, i) {
        var r = sp.getBoundingClientRect();
        seg({ x: r.left + r.width / 2, y: r.top - 9 }, i === 0 ? 420 : 340, i === 0 ? 30 : Math.max(70, H * 0.12), function () {
          sp.classList.add("is-in"); if (i === 0 || i === spans.length - 1) flash();
          ldSfx("land", i, i === spans.length - 1);
        });
      });
      seg({ x: W / 2, y: H / 2 }, 560, Math.max(90, H * 0.16), null);
      segs[segs.length - 1].onStart = function () { setTimeout(function () { line.classList.add("is-out"); ldSfx("fade"); }, 120); };
    }
    var cur = null, t = 0, from = null;
    function step(now) {
      if (!cur) {
        if (!segs.length) {
          // at the centre: keep hopping until the film has loaded, then open
          if (loaderReady) { finish(); return; }
          seg({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, 420, 46, function () { ldSfx("hop"); });
        }
        cur = segs.shift(); t = now; from = { x: pos.x, y: pos.y };
        if (cur.onStart) cur.onStart();
      }
      var k = Math.min(1, (now - t) / cur.dur);
      var x = from.x + (cur.to.x - from.x) * k;
      var top = Math.min(from.y, cur.to.y) - cur.apex;
      // quadratic arc through the apex
      var y = (1 - k) * (1 - k) * from.y + 2 * (1 - k) * k * (top * 2 - (from.y + cur.to.y) / 2) + k * k * cur.to.y;
      var vx = x - last.x, vy = y - last.y, sp = Math.hypot(vx, vy);
      var st = 1 + Math.min(1.3, sp * 0.06), ang = Math.atan2(vy, vx) * 180 / Math.PI;
      if (k >= 1) { st = 1; ball.style.transform = "translate(" + x + "px," + y + "px) scale(1.35,.62)"; }
      else ball.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg) scale(" + st.toFixed(2) + "," + (1 / st).toFixed(2) + ")";
      last = { x: x, y: y }; pos = { x: x, y: y };
      if (k >= 1) { if (cur.onEnd) cur.onEnd(); cur = null; }
      requestAnimationFrame(step);
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      plan(); setTimeout(function () { requestAnimationFrame(step); }, 150);
    });
  })();

  function fetchBlob(url, key) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      var total = +r.headers.get("Content-Length") || 0;
      if (!r.body || !total) return r.blob().then(function (b) { progress[key] = 1; showPct(); return b; });
      var reader = r.body.getReader(), got = 0, parts = [];
      return (function pump() {
        return reader.read().then(function (x) {
          if (x.done) { progress[key] = 1; showPct(); return new Blob(parts, { type: "video/mp4" }); }
          parts.push(x.value); got += x.value.length; progress[key] = got / total; showPct(); return pump();
        });
      })();
    }).then(function (b) { return URL.createObjectURL(b); }, function () { progress[key] = 1; showPct(); return url; });
  }
  function prime(s, src) {
    return new Promise(function (res) {
      if (!src) { s.still = true; s.ready = true; s.el.classList.add("is-still"); res(); return; }
      var v = s.video, done = false;
      function ok() { if (done) return; done = true; s.ready = true; s.el.classList.add("is-ready"); res(); }
      v.addEventListener("loadeddata", ok, { once: true });
      // clip not available yet: hold the still frame instead, so the overlays still work
      v.addEventListener("error", function () { if (done) return; done = true; s.still = true; s.ready = true; s.el.classList.add("is-still"); res(); }, { once: true });
      v.src = src; v.load();
      setTimeout(function () { if (!done && v.readyState < 2) { done = true; s.still = true; s.ready = true; s.el.classList.add("is-still"); res(); } else ok(); }, 12000);
    });
  }

  var started = false;
  // the film is ready: let the loader finish its sequence, then open onto the site
  function start() {
    if (started) return; started = true;
    loaderReady = true;
  }
  function reveal() {
    document.body.classList.remove("is-loading");
    setTimeout(function () { hero.classList.add("is-in"); }, 150);
    playIntro();
    if (location.hash === "#work") { setTimeout(function () { goToWork(true); }, 50); }
    else if (location.hash === "#contact") { setTimeout(function () { var c = $("[data-lets-talk]"); if (c) c.click(); }, 300); }
    if (location.hash.indexOf("#project-") === 0) {
      var i = indexOf(location.hash.slice(9));
      if (i > -1) { goToWork(true); setTimeout(function () { openLB(i, null, true); }, 400); }
    }
  }
  function loadClip(s, key) {
    if (s.seq) return s.seq.load(function (f) { progress[key] = f; showPct(); }).then(function () {
      if (!s.seq.got) { s.still = true; s.ready = true; s.el.classList.add("is-still"); }
      else if (!s.ready) { s.ready = true; s.el.classList.add("is-ready"); }
    });
    return (s.data.video ? fetchBlob(s.data.video, key) : Promise.resolve(null)).then(function (src) { return prime(s, src); });
  }
  loadClip(intro, "intro").then(function () { return loadClip(walk, "walk"); }).then(function () {
    start();
    // later screens load in the background, in viewing order
    return loadClip(hang, "hang")
      .then(function () { if (ABOUT_ON) return loadClip(wall, "wall"); })
      .then(function () { if (ABOUT_ON) return loadClip(contact, "contact"); });
  });
  setTimeout(start, 30000);

  /* ---------- 4. Sound: procedural room tone, lamp clicks, shutter ---------- */
  var audio = null, soundOn = false, soundBtn = $("[data-sound]");
  function initAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return null;
    var ctx = new Ctx(), master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    var noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
    var ng = ctx.createGain(); ng.gain.value = 0.35; noise.connect(lp); lp.connect(ng); ng.connect(master); noise.start();
    var hum = ctx.createOscillator(); hum.frequency.value = 100; var hg = ctx.createGain(); hg.gain.value = 0.012; hum.connect(hg); hg.connect(master); hum.start();
    function burst(dur, freq, vol, when) {
      var n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0);
      for (var j = 0; j < n; j++) c[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / n, 3);
      var s = ctx.createBufferSource(); s.buffer = b; var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
      var g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(ctx.currentTime + (when || 0));
    }
    return {
      ctx: ctx, master: master,
      click: function () { burst(0.035, 2400, 0.9); },
      shutter: function () { burst(0.05, 3200, 0.9); burst(0.08, 1400, 0.7, 0.07); },
      paper: function () { burst(0.25, 900, 0.35); }
    };
  }
  soundBtn.addEventListener("click", function () {
    if (!audio) audio = initAudio(); if (!audio) return;
    soundOn = !soundOn;
    if (audio.ctx.state === "suspended") audio.ctx.resume();
    audio.master.gain.setTargetAtTime(soundOn ? 0.55 : 0, audio.ctx.currentTime, 0.25);
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    $("[data-sound-label]").textContent = soundOn ? "Sound on" : "Sound off";
  });
  function sfx(name) { if (soundOn && audio) audio[name](); }

  /* ---------- 5. Screen 01: the safelight flickers by itself ---------- */
  var switches = (S.film.intro.lampSwitches || []).slice(), nextSwitch = 0;
  function playIntro() {
    var v = intro.video;
    if (reduced || !intro.ready) { if (intro.ready) { v.currentTime = Math.max(0, v.duration - 0.05); } startFlicker(); return; }
    v.currentTime = 0;
    v.addEventListener("ended", startFlicker, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () { v.currentTime = Math.max(0, (v.duration || 5) - 0.05); });
    function watch() {
      if (v.paused || v.ended) return;
      var t = v.currentTime / (v.duration || 1);
      while (nextSwitch < switches.length && t >= switches[nextSwitch]) { sfx("click"); nextSwitch++; }
      requestAnimationFrame(watch);
    }
    requestAnimationFrame(watch);
  }
  // After the light is on, the safelight flickers every few seconds while you are on Screen 01.
  var flickerTimer = 0;
  function flicker() {
    if (scene !== "intro" || lbOpen || reduced || document.hidden) return;
    intro.el.classList.remove("is-flicker"); void intro.el.offsetWidth; intro.el.classList.add("is-flicker");
    sfx("click"); setTimeout(function () { sfx("click"); }, 180);
  }
  function startFlicker() {
    clearInterval(flickerTimer);
    flickerTimer = setInterval(flicker, (S.film.flickerEvery || 3) * 1000);
  }

  /* ---------- 6. One continuous flow, driven by scroll ----------
     Everything follows the scroll position at a steady pace. The scroll value is
     smoothed (eased), so wheel steps and touch flicks glide instead of jumping.
     Sequence (all overlapping, no pauses):
       walk  — you walk to the tray and develop the print;
               the hero fades out during the first part of the walk,
               the Screen 02 heading fades in once the hero is gone;
       hang  — the heading fades out as you hang the print;
               when the print is hanging, the prints become clickable.            */
  var film = $("#film"), theatre = $("[data-theatre]"), workEl = $("[data-work]"), devEl = $("[data-develop]"), hint = $("[data-hint]");
  var F = S.film.flow || {};
  var chapterY = {}, chapterFrom = {};
  var vh = 0, walkLen = 0, hangStart = 0, hangLen = 0, wallStart = 0, wallLen = 0, contactStart = 0, contactLen = 0;
  function layout() {
    vh = theatre.clientHeight || window.innerHeight;
    walkLen = Math.round((F.walk || 2.6) * vh);
    hangStart = walkLen;
    hangLen = Math.round((F.hang || 2.8) * vh);
    wallStart = hangStart + hangLen + Math.round((F.workHold || 0.7) * vh);
    wallLen = ABOUT_ON ? Math.round((F.wall || 2.6) * vh) : 0;
    contactStart = wallStart + wallLen + (ABOUT_ON ? Math.round((F.wallHold || 0.8) * vh) : 0);
    contactLen = ABOUT_ON ? Math.round((F.contact || 2.4) * vh) : 0;
    film.style.height = (contactStart + contactLen + (ABOUT_ON ? Math.round((F.endHold || 0.6) * vh) : 0) + vh) + "px";
    chapterY = {
      intro: 0,
      develop: Math.round(walkLen * 0.8),                         // the heading is on screen
      work: hangStart + hangLen,                                   // prints are hanging and clickable
      about: ABOUT_ON ? wallStart + wallLen : hangStart + hangLen, // the finished wall
      contact: ABOUT_ON ? contactStart + contactLen : hangStart + hangLen
    };
    // where each chapter starts counting as "current" in the timeline
    chapterFrom = { intro: 0, develop: Math.round(walkLen * 0.35), work: hangStart, about: ABOUT_ON ? wallStart : 1e9, contact: ABOUT_ON ? contactStart : 1e9 };
    placeFrames();
    applyFocus(); placeStage();
  }
  function ramp(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }
  function smooth(t) { return t * t * (3 - 2 * t); }

  var scene = "intro", workOn = false, sy = 0, lastT = 0, walkFocusNow = "";
  function filmY() { return window.scrollY - film.offsetTop; }
  function setScene(s) {
    if (s === scene) return;
    if (scene === "intro") intro.video.pause();
    scene = s;
    ALL.forEach(function (x) { x.el.classList.toggle("is-active", s === x.data.__key); });
    if (s === "intro" && intro.ready && intro.video.paused) intro.video.currentTime = Math.max(0, intro.video.duration - 0.05);
  }
  function goToWork(instant) {
    var top = film.offsetTop + hangStart + hangLen;
    if (instant || reduced) { window.scrollTo(0, top); sy = top - film.offsetTop; return; }
    window.scrollTo({ top: top, behavior: "smooth" });
  }
  function onScroll() {}

  function setWork(on) {
    if (on === workOn) return; workOn = on;
    workEl.classList.toggle("is-on", on);
    workEl.setAttribute("aria-hidden", String(!on));
    $$("[data-print], [data-sheet] button").forEach(function (el) { el.setAttribute("tabindex", on ? "0" : "-1"); });
  }

  function scrub(s, p, soon) {
    if (s.seq) { if (!s.still) s.seq.set(p, scene === s.data.__key, soon); return; }
    var v = s.video; if (s.still || !s.ready || !v.duration) return;
    var t = p * (v.duration - 0.04);
    if (!v.seeking && Math.abs(v.currentTime - t) > 1 / 90) { try { v.currentTime = t; } catch (e) {} }
  }
  function progAt(y) {
    return { walk: clamp(y / walkLen, 0, 1), hang: clamp((y - hangStart) / hangLen, 0, 1),
             wall: ABOUT_ON ? clamp((y - wallStart) / wallLen, 0, 1) : 0, contact: ABOUT_ON ? clamp((y - contactStart) / contactLen, 0, 1) : 0 };
  }
  function update(now) {
    var dt = Math.min(64, now - (lastT || now)); lastT = now;
    var y = filmY();
    // ease the scroll value: a steady glide that follows the page without lagging far behind
    var k = reduced ? 1 : 1 - Math.pow(1 - (F.smoothing || 0.085), dt / 16.7);
    sy += (y - sy) * k; if (Math.abs(y - sy) < 0.3) sy = y;
    var wp = clamp(sy / walkLen, 0, 1), hp = clamp((sy - hangStart) / hangLen, 0, 1);

    var lp = ABOUT_ON ? clamp((sy - wallStart) / wallLen, 0, 1) : 0, cp = ABOUT_ON ? clamp((sy - contactStart) / contactLen, 0, 1) : 0;
    if (sy < 1.5) setScene("intro");
    else if (cp > 0 && contact.ready) setScene("contact");
    else if (lp > 0 && wall.ready) setScene("wall");
    else if (hp > 0 && hang.ready) setScene("hang");
    else setScene("walk");

    // Screen 01: hero fades as the walk begins
    var heroO = 1 - smooth(ramp(wp, 0, F.heroGone || 0.22));
    hero.style.opacity = heroO.toFixed(3);
    hero.style.pointerEvents = heroO < 0.5 ? "none" : "";
    hint.classList.toggle("is-gone", sy > 4);
    doc.classList.toggle("on-first", sy < vh * 0.2);

    // Screen 02: heading only — in after the hero is gone, out as the hanging starts
    var dIn = F.headingIn || [0.42, 0.62], out = 1 - smooth(ramp(hp, 0, F.headingOut || 0.14));
    var kids = devEl.children;
    for (var i = 0; i < kids.length; i++) {
      var o = smooth(ramp(wp, dIn[0] + i * 0.06, dIn[1] + i * 0.06)) * out;
      kids[i].style.opacity = o.toFixed(3);
      kids[i].style.transform = "translateY(" + ((1 - o) * 18).toFixed(1) + "px)";
    }
    devEl.setAttribute("aria-hidden", String(!(wp > dIn[0] && hp < 0.1)));
    walk.el.style.setProperty("--scrim", ramp(wp, 0.25, 0.6).toFixed(3));
    // keep the first walk frame identical to the intro (same crop and shading), then ease into the walk's own framing
    walk.el.style.setProperty("--intro-scrim", heroO.toFixed(3));
    var fm = mobileMQ.matches ? "mobile" : "desktop", fi = S.film.intro.focus[fm].split(" "), fw = S.film.walk.focus[fm].split(" ");
    var fk = smooth(ramp(wp, 0, 0.35)), fx = parseFloat(fi[0]) + (parseFloat(fw[0]) - parseFloat(fi[0])) * fk, fy = parseFloat(fi[1]) + (parseFloat(fw[1]) - parseFloat(fi[1])) * fk;
    var fpos = fx.toFixed(2) + "% " + fy.toFixed(2) + "%";
    if (fpos !== walkFocusNow) { walkFocusNow = fpos; if (walk.seq) walk.seq.setFocus(fpos); else walk.video.style.objectPosition = fpos; walk.img.style.objectPosition = fpos; }

    // the clip next in line keeps a few more frames ready, so entering it never waits on a decode
    scrub(walk, wp, sy < walkLen * 0.3); scrub(hang, hp, wp > 0.7); scrub(wall, lp, hp > 0.8); scrub(contact, cp, lp > 0.8);

    // Screen 03: prints become clickable once the film shows them hanging (until the next move starts)
    setWork(scene === "hang" && hp >= 0.985);

    // Screen 04 (About): the wall is complete in the film; the story card arrives as it settles
    var dev = smooth(ramp(lp, 0.35, 0.6)) * (1 - smooth(ramp(cp, 0, 0.08)));
    showAb("wall", wall.ready ? dev : 0);
    storyEl.classList.toggle("is-on", wall.ready && lp >= 0.45 && cp < 0.03);
    // Screen 05 (Contact): the sign appears once the sheet is held up, then the message card
    var co = contact.ready ? smooth(ramp(cp, 0.62, 0.85)) : 0;
    showAb("contact", co);
    contactEl.classList.toggle("is-live", co > 0.6);
    blends(lp, cp);
    updateTimeline();
    softFlicker(now, (scene === "hang" && hp >= 0.97) ? hang : (scene === "contact" && cp >= 0.8) ? contact : null);
  }
  function frame(now) { update(now); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- 6b. Screens 04–05: About me ----------
     Overlays live in "frames": boxes that mirror exactly where the 1280×720 video frame
     is drawn (object-fit: cover + focus), so text and photos sit on the paper in the film. */
  var AM = S.aboutMe;
  function coverRect(focus) {
    var W = theatre.clientWidth, H = theatre.clientHeight, sc = Math.max(W / 1280, H / 720);
    var f = focus.split(" "), dw = 1280 * sc, dh = 720 * sc;
    return { x: (W - dw) * parseFloat(f[0]) / 100, y: (H - dh) * parseFloat(f[1]) / 100, s: sc };
  }
  function placeFrames() {
    $$("[data-fx]").forEach(function (fx) {
      var data = fx.getAttribute("data-fx") === "contact" ? S.film.contact : S.film.wall;
      var r = coverRect(data.focus[mobileMQ.matches ? "mobile" : "desktop"]);
      fx.style.transform = "translate(" + r.x.toFixed(1) + "px," + r.y.toFixed(1) + "px) scale(" + r.s.toFixed(4) + ")";
    });
  }
  // perspective: map a w×h box onto four corners (homography → matrix3d)
  function solve8(A, b) {
    for (var i = 0; i < 8; i++) {
      var m = i; for (var r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      var t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t;
      for (r = i + 1; r < 8; r++) { var f = A[r][i] / A[i][i]; for (var c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    var x = []; for (i = 7; i >= 0; i--) { var sum = b[i]; for (c = i + 1; c < 8; c++) sum -= A[i][c] * x[c]; x[i] = sum / A[i][i]; } return x;
  }
  function quad(w, h, q) {
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var X = src[i][0], Y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([X, Y, 1, 0, 0, 0, -u * X, -u * Y]); b.push(u);
      A.push([0, 0, 0, X, Y, 1, -v * X, -v * Y]); b.push(v);
    }
    var k = solve8(A, b);
    return "matrix3d(" + [k[0], k[3], 0, k[6], k[1], k[4], 0, k[7], 0, 0, 1, 0, k[2], k[5], 0, 1].map(function (n) { return +n.toFixed(6); }).join(",") + ")";
  }
  function shrink(q, k) {
    var cx = 0, cy = 0; q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
    return q.map(function (p) { return [p[0] + (cx - p[0]) * k, p[1] + (cy - p[1]) * k]; });
  }

  var contactEl = $('[data-ab="contact"]');
  // On phones the message card sits just below the film so it never covers the printed sign.
  var formEl = $("[data-contact-form]"), formHome = $("[data-form-home]"), formMobile = $("[data-form-mobile]");
  function placeForm() {
    var target = mobileMQ.matches ? formMobile : formHome;
    if (formEl.parentNode !== target) target.appendChild(formEl);
    formMobile.parentNode.hidden = !mobileMQ.matches;
  }
  placeForm();
  var Wd = AM.wall, storyEl = $("[data-story]");
  storyEl.innerHTML = '<p class="eyebrow">' + esc(Wd.eyebrow) + '</p><h2 id="ab-wall-title">' + esc(Wd.title) + "</h2><p>" + esc(Wd.text) + '</p><ul class="story__chips">' +
    Wd.chips.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + '</ul><dl class="story__stats">' +
    Wd.stats.map(function (st) { return "<div><dt>" + esc(st[0]) + "</dt><dd>" + esc(st[1]) + "</dd></div>"; }).join("") + "</dl>";

  var abEls = {}; $$("[data-ab]").forEach(function (el) { abEls[el.getAttribute("data-ab")] = el; });
  function showAb(key, o) {
    var el = abEls[key]; if (!el) return;
    el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.01 ? "visible" : "hidden";
    el.setAttribute("aria-hidden", String(o < 0.5));
  }
  // The wall and contact clips open on a different spot, so each dissolves in from the previous screen.
  function blends(lp, cp) {
    if (!ABOUT_ON) return;
    var B = S.film.blend || {};
    [[hang, wall, lp], [wall, contact, cp]].forEach(function (x) {
      var prev = x[0], cur = x[1], b = B[cur.data.__key] || 0, k = b ? smooth(ramp(x[2], 0, b)) : 1;
      if (scene === cur.data.__key && k < 1) {
        prev.blending = true; prev.el.classList.add("is-active"); prev.el.style.opacity = (1 - k).toFixed(3); prev.el.style.zIndex = 2;
      } else if (prev.blending) {
        prev.blending = false; prev.el.style.opacity = ""; prev.el.style.zIndex = "";
        if (scene !== prev.data.__key) prev.el.classList.remove("is-active");
      }
    });
  }


  /* ---------- 6b-2. Soft safelight flicker on Work and Contact ---------- */
  var nextSoft = 0, SF = S.film.softFlicker || [2.6, 5.2];
  function softFlicker(now, target) {
    if (!target || reduced || document.hidden || lbOpen) { nextSoft = 0; return; }
    if (!nextSoft) { nextSoft = now + 900; return; }
    if (now < nextSoft) return;
    var el = target.el;
    el.classList.remove("is-soft-flicker"); void el.offsetWidth; el.classList.add("is-soft-flicker");
    if (Math.random() < 0.5) sfx("click");
    nextSoft = now + (SF[0] + Math.random() * (SF[1] - SF[0])) * 1000;
  }

  /* ---------- 6b-3. Section jumps (timeline clicks): a glare sweeps across and wipes in the section ----------
     A bright streak of safelight glare crosses the screen; the chosen section is revealed right behind
     it while the current one stays in front of it. Uses the browser's View Transitions (a live snapshot
     of the old screen, so nothing ever goes blank); older browsers get the streak with the swap hidden
     at its brightest point. */
  var jumping = false, glareEl = $("[data-glare]");
  function glareAngle() {
    // the wipe edge leans 18% of the width over the full height; tilt the streak to match
    var W = window.innerWidth, H = window.innerHeight;
    doc.style.setProperty("--glare-skew", (-Math.atan(0.18 * W / H) * 180 / Math.PI).toFixed(2) + "deg");
  }
  function jumpTo(top, done) {
    top = Math.max(0, Math.round(top));
    if (reduced || Math.abs(window.scrollY - top) < 4) {
      window.scrollTo(0, top); sy = top - film.offsetTop; if (done) done(); return;
    }
    if (jumping) return; jumping = true;
    sfx("shutter"); glareAngle();
    var pa = progAt(top - film.offsetTop);
    [walk, hang, wall, contact].forEach(function (x) { if (x.seq) x.seq.warm(pa[x.data.__key]); });
    // move to the section and wait (briefly) until its frame is decoded and drawn
    function swap() {
      return new Promise(function (res) {
        doc.classList.add("is-swapping");
        window.scrollTo({ top: top, behavior: "instant" });
        sy = top - film.offsetTop; update(performance.now());
        var waited = 0;
        (function ready() {
          update(performance.now());
          var busy = ALL.some(function (x) { return x.seq ? x.seq.busy() : x.video.seeking; });
          if (busy && waited < 700) { waited += 25; setTimeout(ready, 25); return; }
          res();
        })();
      });
    }
    function finish() {
      [walk, hang, wall, contact].forEach(function (x) { if (x.seq) x.seq.unpin(); });
      doc.classList.remove("vt-jump", "is-glaring", "is-swapping");
      jumping = false; if (done) done();
    }
    if (document.startViewTransition) {
      doc.classList.add("vt-jump");
      var vt;
      try { vt = document.startViewTransition(swap); } catch (e) { vt = null; }
      if (vt) {
        vt.ready.then(function () { doc.classList.add("is-glaring"); }, function () {});
        vt.finished.then(finish, finish);
        return;
      }
      doc.classList.remove("vt-jump");
    }
    // fallback: the streak sweeps over the live page; the swap happens as it covers the middle
    void glareEl.offsetWidth; doc.classList.add("is-glaring");
    setTimeout(function () { swap().then(function () { requestAnimationFrame(function () { doc.classList.remove("is-swapping"); }); }); }, 430);
    setTimeout(finish, 1150);
  }

  /* ---------- 6c. Timeline navigation ---------- */
  var TL = (S.timeline || []).filter(function (c) { return ABOUT_ON || (c.at !== "about"); });
  var tlList = $("[data-tl-list]"), tlFill = $("[data-tl-fill]"), tlNav = $("[data-timeline]");
  tlList.innerHTML = TL.map(function (c, i) {
    return '<li><button type="button" data-tl="' + i + '"><b>' + String(i + 1).padStart(2, "0") + "</b><span>" + esc(c.label) + "</span></button></li>";
  }).join("");
  var tlBtns = $$("[data-tl]"), tlActive = -1;
  tlBtns.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (lbOpen) closeLB();
      jumpTo(film.offsetTop + (chapterY[TL[i].at] || 0));
    });
  });
  function updateTimeline() {
    var ys = TL.map(function (c) { return chapterY[c.at] || 0; }), fr = TL.map(function (c) { return chapterFrom[c.at] || 0; }), i = 0;
    for (var k = 0; k < fr.length; k++) if (sy >= fr[k]) i = k;
    var f = i >= ys.length - 1 ? 1 : clamp((sy - ys[i]) / Math.max(1, ys[i + 1] - ys[i]), 0, 1);
    tlFill.style.transform = "scaleX(" + ((i + f) / Math.max(1, ys.length - 1)).toFixed(4) + ")";
    if (i !== tlActive) {
      tlActive = i;
      tlBtns.forEach(function (b, k) { b.classList.toggle("is-active", k === i); b.classList.toggle("is-past", k < i); if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    }
    tlNav.classList.toggle("is-hidden", window.scrollY > film.offsetTop + film.offsetHeight - vh * 0.6);
  }

  /* ---------- 7. Screen 02: clickable prints ---------- */
  var stage = $("[data-stage]"), svg = $("[data-prints]"), tagsEl = $("[data-tags]"), sheet = $("[data-sheet]");
  var FW = S.film.hang.frame.width, FH = S.film.hang.frame.height, NS = "http://www.w3.org/2000/svg";
  function indexOf(id) { for (var i = 0; i < S.projects.length; i++) if (S.projects[i].id === id) return i; return -1; }
  function centroid(poly) { var x = 0, y = 0; poly.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / poly.length, y / poly.length]; }

  S.projects.forEach(function (pr, i) {
    var g = document.createElementNS(NS, "g");
    g.setAttribute("class", "print"); g.setAttribute("data-print", i);
    g.setAttribute("role", "button"); g.setAttribute("tabindex", "-1");
    g.setAttribute("aria-label", "Open the " + pr.title + " case study");
    pr.prints.forEach(function (poly) {
      var pg = document.createElementNS(NS, "polygon");
      pg.setAttribute("points", poly.map(function (p) { return p.join(","); }).join(" "));
      g.appendChild(pg);
    });
    svg.appendChild(g);

    var c = centroid(pr.prints[0]);
    var tag = document.createElement("span");
    tag.className = "tag"; tag.setAttribute("data-tag", i);
    tag.style.left = (c[0] / FW * 100) + "%"; tag.style.top = (pr.prints[0].reduce(function (m, p) { return Math.max(m, p[1]); }, 0) / FH * 100 + 4) + "%";
    tag.innerHTML = "<b>" + String(i + 1).padStart(2, "0") + "</b><span>" + esc(pr.title) + "</span>";
    tagsEl.appendChild(tag);

    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("data-chip", i); b.setAttribute("tabindex", "-1");
    b.innerHTML = '<img alt="" src="' + esc(pr.cover.src) + '"><span><small>' + "Print " + String(i + 1).padStart(2, "0") + "</small><strong>" + esc(pr.title) + "</strong></span>";
    b.setAttribute("aria-label", "Open the " + pr.title + " case study");
    sheet.appendChild(b);
  });

  function hot(i, on) {
    $$('[data-print="' + i + '"], [data-tag="' + i + '"], [data-chip="' + i + '"]').forEach(function (el) { el.classList.toggle("is-hot", on); });
  }
  $$("[data-print], [data-chip]").forEach(function (el) {
    var i = +(el.getAttribute("data-print") || el.getAttribute("data-chip"));
    el.addEventListener("mouseenter", function () { hot(i, true); });
    el.addEventListener("mouseleave", function () { hot(i, false); });
    el.addEventListener("focus", function () { hot(i, true); });
    el.addEventListener("blur", function () { hot(i, false); });
    el.addEventListener("click", function () { openLB(i, el); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLB(i, el); } });
  });

  // The stage mirrors exactly where the video frame is drawn (object-fit: cover + focus).
  function placeStage() {
    var W = theatre.clientWidth, H = theatre.clientHeight;
    var sc = Math.max(W / FW, H / FH), dw = FW * sc, dh = FH * sc;
    var f = S.film.hang.focus[mobileMQ.matches ? "mobile" : "desktop"].split(" ");
    var fx = parseFloat(f[0]) / 100, fy = parseFloat(f[1]) / 100;
    stage.style.left = ((W - dw) * fx) + "px"; stage.style.top = ((H - dh) * fy) + "px";
    stage.style.width = dw + "px"; stage.style.height = dh + "px";
  }

  /* ---------- 8. Lightbox: a print lifted out of the tray ---------- */
  var lb = $("[data-lb]"), lbPrint = $("[data-lb-print]"), lbContent = $("[data-lb-content]"), lbScroll = $("[data-lb-scroll]");
  var lbCount = $("[data-lb-count]"), flashEl = $(".flash");
  var lbOpen = false, lbIndex = -1, opener = null;
  var ROT = ["-1.2deg", "0.8deg", "-0.5deg", "1.1deg", "-0.9deg", "0.6deg"];

  function render(i) {
    var p = S.projects[i], h = "";
    h += '<figure class="cs-cover"><img src="' + esc(p.cover.src) + '" alt="' + esc(p.cover.alt) + '"></figure>';
    h += '<p class="cs-eyebrow">' + esc(p.category) + "</p>";
    h += '<h2 class="cs-title" id="lb-title">' + esc(p.title) + "</h2>";
    h += '<p class="cs-sub">' + esc(p.subtitle) + "</p>";
    h += '<dl class="cs-meta">' + p.meta.map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>";
    h += '<section class="cs-sec"><h3>Overview</h3><p class="cs-lead">' + esc(p.overview) + "</p></section>";
    if (p.process && p.process.length) h += '<section class="cs-sec"><h3>Design process</h3><ol class="cs-steps">' + p.process.map(function (s) { return "<li><strong>" + esc(s[0]) + "</strong><p>" + esc(s[1]) + "</p></li>"; }).join("") + "</ol></section>";
    if (p.features && p.features.length) h += '<section class="cs-sec"><h3>Key features</h3><ul class="cs-list">' + p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></section>";
    if (p.solutions && p.solutions.length) h += '<section class="cs-sec"><h3>UX solutions</h3><ul class="cs-sol">' + p.solutions.map(function (s) { return '<li><span class="q">Problem</span><p>' + esc(s[0]) + '</p><span class="q a">Solution</span><p>' + esc(s[1]) + "</p></li>"; }).join("") + "</ul></section>";
    var o = p.outcomes || {};
    if ((o.metrics && o.metrics.length) || o.note) {
      h += '<section class="cs-sec"><h3>Outcomes</h3>';
      if (o.metrics && o.metrics.length) h += '<ul class="cs-metrics">' + o.metrics.map(function (m) { return "<li><b>" + esc(m[0]) + "</b><span>" + esc(m[1]) + "</span></li>"; }).join("") + "</ul>";
      if (o.note) h += '<p class="cs-note">' + esc(o.note) + "</p>";
      h += "</section>";
    }
    if (p.gallery && p.gallery.length) h += '<section class="cs-sec"><h3>Screens</h3><div class="cs-gallery' + (p.gallery.length < 4 ? " is-wide" : "") + '">' + p.gallery.map(function (g, k) { return '<figure style="--r:' + ROT[k % ROT.length] + '"><img loading="lazy" src="' + esc(g.src) + '" alt="' + esc(g.caption) + '"><figcaption>' + esc(g.caption) + "</figcaption></figure>"; }).join("") + "</div></section>";
    var nx = S.projects[(i + 1) % S.projects.length];
    h += '<div class="cs-foot">' + (p.link ? '<a class="cs-link" href="' + esc(p.link.href) + '" target="_blank" rel="noopener">' + esc(p.link.label) + " ↗</a>" : "<span></span>") + '<button class="cs-next" type="button" data-lb-next>Next print: ' + esc(nx.title) + " →</button></div>";
    lbContent.innerHTML = h;
    lbCount.innerHTML = "Print <b>" + String(i + 1).padStart(2, "0") + "</b> / " + String(S.projects.length).padStart(2, "0");
    lbScroll.scrollTop = 0;
    lb.classList.remove("is-developing"); void lb.offsetWidth; lb.classList.add("is-developing");
  }

  function originRect(el) {
    if (!el) { var g = $('[data-print="' + lbIndex + '"]'); el = g; }
    var r = el && el.getBoundingClientRect();
    if (!r || !r.width || r.bottom < 0 || r.top > window.innerHeight) return null;
    return r;
  }
  function flip(fromRect, reverse) {
    if (reduced || !lbPrint.animate) return null;
    var to = lbPrint.getBoundingClientRect(), frames;
    if (fromRect) {
      var sx = fromRect.width / to.width, sy = fromRect.height / to.height;
      var dx = (fromRect.left + fromRect.width / 2) - (to.left + to.width / 2), dy = (fromRect.top + fromRect.height / 2) - (to.top + to.height / 2);
      frames = [
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ") rotate(-3deg)", opacity: 0.2, filter: "sepia(1) saturate(3) hue-rotate(-20deg) brightness(0.6)" },
        { transform: "none", opacity: 1, filter: "none" }
      ];
    } else {
      frames = [{ transform: "translateY(40px) scale(0.92) rotate(-1.5deg)", opacity: 0 }, { transform: "none", opacity: 1 }];
    }
    if (reverse) frames.reverse();
    return lbPrint.animate(frames, { duration: reverse ? 420 : 720, easing: reverse ? "cubic-bezier(.55,0,.8,.2)" : "cubic-bezier(.22,1,.36,1)", fill: "both" });
  }
  function flash() { if (reduced) return; flashEl.classList.remove("is-on"); void flashEl.offsetWidth; flashEl.classList.add("is-on"); }

  function openLB(i, el, fromHistory) {
    if (lbOpen) { show(i, true); return; }
    opener = el || $('[data-print="' + i + '"]');
    lbOpen = true; lbIndex = i;
    render(i);
    lb.hidden = false; doc.classList.add("lb-open");
    var from = originRect(el);
    void lb.offsetWidth; lb.classList.add("is-open");
    flash(); sfx("shutter");
    var a = flip(from); if (a) a.onfinish = function () { a.cancel(); };
    lbPrint.focus({ preventScroll: true });
    if (!fromHistory) history.pushState({ lb: S.projects[i].id }, "", "#project-" + S.projects[i].id);
  }
  function show(i, fromHistory) {
    lbIndex = (i + S.projects.length) % S.projects.length;
    render(lbIndex); sfx("paper");
    if (!fromHistory) history.replaceState({ lb: S.projects[lbIndex].id }, "", "#project-" + S.projects[lbIndex].id);
    lbPrint.focus({ preventScroll: true });
  }
  function closeLB(fromHistory) {
    if (!lbOpen) return;
    if (!fromHistory && history.state && history.state.lb) { history.back(); return; }   // popstate closes it
    lbOpen = false;
    var target = $('[data-print="' + lbIndex + '"]');
    var a = flip(originRect(target), true);
    lb.classList.remove("is-open");
    function done() { lb.hidden = true; doc.classList.remove("lb-open"); lb.classList.remove("is-developing"); if (a) a.cancel(); }
    if (a) a.onfinish = done; else done();
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    if (fromHistory && location.hash) history.replaceState(null, "", location.pathname + location.search);
  }

  lb.addEventListener("click", function (e) {
    if (e.target.closest("[data-lb-close]") || e.target.closest("[data-lb-close-area]")) { closeLB(); return; }
    if (e.target.closest("[data-lb-next]")) { show(lbIndex + 1); return; }
    if (e.target.closest("[data-lb-prev]")) { show(lbIndex - 1); return; }
  });
  document.addEventListener("keydown", function (e) {
    if (!lbOpen) return;
    if (e.key === "Escape") { e.preventDefault(); closeLB(); return; }
    if (e.key === "ArrowRight" && !/INPUT|TEXTAREA/.test(e.target.tagName)) { show(lbIndex + 1); return; }
    if (e.key === "ArrowLeft" && !/INPUT|TEXTAREA/.test(e.target.tagName)) { show(lbIndex - 1); return; }
    if (e.key === "Tab") {   // keep focus inside the print
      var f = $$('button, a[href], [tabindex]:not([tabindex="-1"])', lbPrint).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === lbPrint)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener("popstate", function (e) {
    var id = e.state && e.state.lb;
    if (id) { var i = indexOf(id); if (i > -1) { if (lbOpen) show(i, true); else { goToWork(true); openLB(i, null, true); } } }
    else closeLB(true);
  });

  /* ---------- 8b. Contact form (FormSubmit, AJAX) ---------- */
  var form = $("[data-contact-form]"), statusEl = $("[data-form-status]");
  function fieldErr(el, msg) { var e = el.parentNode.querySelector(".pf-err"); e.textContent = msg || ""; el.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = form.name, m = form.email, t = form.message, ok = true;
    ok = fieldErr(n, n.value.trim() ? "" : "Please add your name.") && ok;
    ok = fieldErr(m, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim()) ? "" : "Please add a valid email.") && ok;
    ok = fieldErr(t, t.value.trim().length > 4 ? "" : "Please write a short message.") && ok;
    if (!ok) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    if (form._honey.value) return;
    var btn = form.querySelector("button"); btn.disabled = true; btn.textContent = "Sending…"; statusEl.textContent = "";
    fetch(CS.formEndpoint, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name: n.value.trim(), email: m.value.trim(), message: t.value.trim(), _subject: "Portfolio enquiry from " + n.value.trim(), _template: "table", _captcha: "false" })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status); }); })
      .then(function () { form.reset(); form.classList.add("is-sent"); statusEl.textContent = "Thanks — your message is on its way. I'll get back to you soon."; sfx("shutter"); })
      .catch(function () { statusEl.innerHTML = 'Something went wrong. Please email me at <a href="mailto:' + esc(S.contact.email) + '">' + esc(S.contact.email) + "</a>."; })
      .then(function () { btn.disabled = false; btn.textContent = "Send message"; });
  });
  ["input", "blur"].forEach(function (ev) { form.addEventListener(ev, function (e) { if (e.target.getAttribute("aria-invalid") === "true") fieldErr(e.target, ""); }, true); });

  /* ---------- 9. Wiring ---------- */
  function goToContact() {
    var top = mobileMQ.matches ? formMobile.parentNode.offsetTop - 12 : film.offsetTop + (ABOUT_ON ? contactStart + contactLen : hangStart + hangLen);
    jumpTo(top);
  }
  $("[data-lets-talk]").addEventListener("click", function (e) { e.preventDefault(); goToContact(); });
  $("[data-brand]").addEventListener("click", function (e) {
    e.preventDefault(); if (lbOpen) closeLB();
    jumpTo(0);
  });
  $(".skip").addEventListener("click", function (e) { e.preventDefault(); jumpTo(film.offsetTop + hangStart + hangLen, function () { var c = $("[data-chip]"); if (c) c.focus({ preventScroll: true }); }); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { layout(); onScroll(); });
  if (mobileMQ.addEventListener) mobileMQ.addEventListener("change", function () { placeForm(); layout(); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  layout(); window.scrollTo(0, 0); onScroll();
})();

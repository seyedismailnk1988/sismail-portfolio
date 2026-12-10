/* =========================================================================
   Darkroom portfolio — scroll-controlled film
   - Renders all text from js/config.js
   - Downloads each page's video fully (blob) with a "Developing… %" loader,
     so seeking is instant and frame-accurate in both directions
   - Maps scroll position to video time with requestAnimationFrame smoothing
   - Camera flash + shutter between pages, optional procedural room sound
   ========================================================================= */
(function () {
  "use strict";
  var S = window.SITE;
  var doc = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileMQ = window.matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  doc.classList.remove("no-js");
  document.body.classList.add("is-loading");

  /* ---------- 1. Render content from config ---------- */
  var ICONS = {
    monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    chart: '<path d="M4 20V10M9 20V6M14 20v-8M19 20V4M3 20h18"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || "") + "</svg>"; }
  var fullName = S.name.first + " " + S.name.last;
  $("[data-brand-name]").textContent = fullName;
  $("[data-first]").textContent = S.name.first;
  $("[data-last]").textContent = S.name.last;
  $("[data-role]").textContent = S.role;
  $("[data-tagline]").textContent = S.tagline;
  $("[data-caps]").innerHTML = S.capabilities.map(function (c) { return "<li>" + icon(c.icon) + "<span>" + c.label + "</span></li>"; }).join("");
  $("[data-lets-talk]").href = S.letsTalk;
  var mail = $("[data-mail]"); mail.href = "mailto:" + S.contact.email; mail.textContent = S.contact.email;
  document.title = fullName + " — " + S.role;

  var D = S.develop, F = D.featured;
  $("[data-develop-lines]").innerHTML = D.lines.map(function (l) { return '<span class="dline">' + l + "</span>"; }).join("");
  $("[data-feature-img]").src = F.image;
  $("[data-feature-img]").alt = F.imageAlt;
  $("[data-feature-eyebrow]").textContent = F.eyebrow;
  $("[data-feature-title]").textContent = F.title;
  $("[data-feature-cat]").textContent = F.category;
  $("[data-feature-summary]").textContent = F.summary;
  $("[data-feature-tags]").innerHTML = F.highlights.map(function (h) { return "<li>" + h + "</li>"; }).join("");
  $("[data-feature-cta]").textContent = F.linkLabel;
  $$("[data-feature-link]").forEach(function (a) { a.href = F.link; a.setAttribute("aria-label", F.linkLabel + ": " + F.title); });
  $$(".feature__media").forEach(function (a) { a.setAttribute("tabindex", "-1"); a.setAttribute("aria-hidden", "true"); });

  /* ---------- 2. Build the screens (one video per page) ---------- */
  var film = $("#film");
  var screensEl = $("[data-screens]");
  var pages = S.pages.map(function (p, i) {
    var wrap = document.createElement("div");
    wrap.className = "screen screen--" + p.id;
    wrap.innerHTML = '<img alt="" src="' + p.poster + '" decoding="async"><video muted playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>';
    screensEl.appendChild(wrap);
    return { cfg: p, el: wrap, video: wrap.querySelector("video"), poster: wrap.querySelector("img"),
      overlay: $('[data-page="' + p.id + '"]'), ready: false, duration: 0, shown: -1, target: 0, index: i };
  });
  $("[data-total]").textContent = String(S.pages.filter(function (p) { return p.counted !== false; }).length).padStart(2, "0");
  var DEV = S.pages.map(function (p) { return p.id; }).indexOf("develop");

  function applyFocus() {
    pages.forEach(function (pg) {
      var f = pg.cfg.focus || {}; var pos = (mobileMQ.matches ? f.mobile : f.desktop) || "50% 50%";
      pg.video.style.objectPosition = pos; pg.poster.style.objectPosition = pos;
    });
  }
  applyFocus();
  (mobileMQ.addEventListener ? mobileMQ.addEventListener("change", applyFocus) : mobileMQ.addListener(applyFocus));

  /* ---------- 3. Layout: film height = sum of page lengths + one screen ---------- */
  var seg = [];
  function layout() {
    var vh = window.innerHeight;
    var total = 0;
    seg = pages.map(function (pg) { var len = pg.cfg.length * vh; var s = { start: total, len: len }; total += len; return s; });
    film.style.height = (total + vh) + "px";
  }
  layout();
  window.addEventListener("resize", function () { layout(); tick(true); });

  /* ---------- 4. Loader: download videos as blobs ---------- */
  var loaderEl = $(".loader"), pctEl = $("[data-load-pct]"), fillEl = $(".loader__fill");
  var progress = pages.map(function () { return 0; });
  function showProgress() {
    var p = progress.reduce(function (a, b) { return a + b; }, 0) / pages.length;
    var pct = Math.min(100, Math.round(p * 100));
    pctEl.textContent = pct; fillEl.style.setProperty("--p", p.toFixed(3));
  }
  function fetchBlob(url, i) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(res.status + " " + url);
      var total = +res.headers.get("Content-Length") || 0;
      if (!res.body || !total) { return res.blob().then(function (b) { progress[i] = 1; showProgress(); return b; }); }
      var reader = res.body.getReader(), chunks = [], got = 0;
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) { progress[i] = 1; showProgress(); return new Blob(chunks, { type: "video/mp4" }); }
          chunks.push(r.value); got += r.value.length; progress[i] = got / total; showProgress(); return pump();
        });
      }
      return pump();
    });
  }
  function prime(pg) {
    return new Promise(function (resolve) {
      var v = pg.video;
      var done = function () { pg.duration = v.duration || 0; pg.ready = pg.duration > 0; if (pg.ready) pg.el.classList.add("is-ready"); resolve(); };
      v.addEventListener("loadeddata", function () {
        // iOS Safari only paints frames for seeking after a play/pause kick.
        var pr = v.play(); if (pr && pr.then) pr.then(function () { v.pause(); done(); }).catch(done); else { v.pause(); done(); }
      }, { once: true });
      v.addEventListener("error", function () { resolve(); }, { once: true });
      v.load();
    });
  }
  function loadPage(pg) {
    return fetchBlob(pg.cfg.video, pg.index)
      .then(function (blob) { pg.video.src = URL.createObjectURL(blob); return prime(pg); })
      .catch(function (err) { progress[pg.index] = 1; showProgress(); if (window.console) console.warn("Video unavailable, using still:", err.message); });
  }
  // Load in order: page 1 first so it is ready soonest, the rest follow.
  var chain = Promise.resolve();
  var all = pages.map(function (pg) { chain = chain.then(function () { return loadPage(pg); }); return chain; });
  var started = false;
  function start() {
    if (started) return; started = true;
    loaderEl.classList.add("is-done");
    document.body.classList.remove("is-loading");
    setTimeout(function () { pages[0].overlay.classList.add("is-in"); }, reduced ? 0 : 250);
    tick(true);
  }
  Promise.all(all).then(start);
  setTimeout(start, 30000); // never trap visitors behind a slow connection

  /* ---------- 5. Sound (procedural, off by default) ---------- */
  var audio = null, soundOn = false, soundBtn = $("[data-sound]");
  function initAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return null;
    var ctx = new Ctx(), master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    // Room tone: brown noise through a low-pass, plus a faint mains hum from the safelight.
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
      shutter: function () { burst(0.05, 3200, 0.9); burst(0.08, 1400, 0.7, 0.07); }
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

  /* ---------- 6. Scroll → page + video time ---------- */
  var active = -1, flashEl = $(".flash"), counterEl = $("[data-counter]");
  var lastLampP = 0;
  function setActive(i, quiet) {
    if (i === active) return;
    var prev = active; active = i;
    pages.forEach(function (pg, k) {
      pg.el.classList.toggle("is-active", k === i);
      if (pg.overlay) {
        pg.overlay.classList.toggle("is-active", k === i);
        pg.overlay.setAttribute("aria-hidden", String(k !== i));
      }
    });
    doc.classList.toggle("on-first", i === 0);
    // Seamless segments (e.g. the walk from lamp to tray) are part of a page, not a page of their own.
    var shown = 0; for (var c = 0; c <= i; c++) if (S.pages[c].counted !== false) shown++;
    counterEl.textContent = String(Math.max(shown, 1)).padStart(2, "0");
    var seamless = prev !== -1 && (S.pages[prev].seamless || S.pages[i].seamless);
    if (prev !== -1 && !quiet && !seamless) {
      if (!reduced) { flashEl.classList.remove("is-on"); void flashEl.offsetWidth; flashEl.classList.add("is-on"); }
      sfx("shutter");
    }
    if (i > 0) pages[0].overlay.classList.add("is-in");
  }

  function pageProgress() {
    var y = window.scrollY - film.offsetTop;
    var i = 0;
    for (var k = 0; k < seg.length; k++) if (y >= seg[k].start) i = k;
    var p = Math.min(Math.max((y - seg[i].start) / seg[i].len, 0), 1);
    return { i: i, p: p };
  }

  var latest = { i: 0, p: 0 };
  function tick(force) {
    latest = pageProgress();
    setActive(latest.i, active === -1);
    var pg = pages[latest.i];
    pg.target = latest.p;
    overlays(latest.i, latest.p);
    if (force) pages.forEach(function (o, k) { if (k !== latest.i) o.target = k < latest.i ? 1 : 0; });
  }

  function overlays(i, p) {
    if (i === 0) {
      $(".hero").style.setProperty("--fade", p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.12).toFixed(3) : 1);
      $(".hint").style.setProperty("--hint", p > 0.04 ? 0 : 1);
      // Lamp switch clicks, in both scroll directions
      (S.pages[0].lampSwitches || []).forEach(function (m) { if ((lastLampP < m && p >= m) || (lastLampP > m && p <= m)) sfx("click"); });
      lastLampP = p;
    }
    if (DEV > -1) {
      var dev = $(".develop"), lines = $$(".dline"), feat = $("[data-feature]");
      var q = i === DEV ? p : (i > DEV ? 1 : -1);
      dev.style.setProperty("--l0", q > 0.03 ? 1 : 0);
      lines.forEach(function (l, n) { l.classList.toggle("is-in", q > 0.08 + n * 0.17); });
      feat.classList.toggle("is-in", q > 0.55);
    }
  }

  // Smoothly chase the scroll target each frame; never seek while a seek is in flight.
  var fps = 30;
  function frame() {
    pages.forEach(function (pg, k) {
      if (!pg.ready) {
        if (k === active) pg.poster.style.transform = "scale(" + (1 + 0.08 * pg.target).toFixed(4) + ")";
        return;
      }
      var want = pg.target * Math.max(pg.duration - 1 / fps, 0);
      if (pg.shown < 0) pg.shown = want;
      pg.shown += (want - pg.shown) * (reduced ? 1 : 0.18);
      if (Math.abs(want - pg.shown) < 0.002) pg.shown = want;
      var v = pg.video;
      if (!v.seeking && Math.abs(v.currentTime - pg.shown) > 0.5 / fps) {
        if (typeof v.fastSeek === "function" && Math.abs(v.currentTime - pg.shown) > 1) v.fastSeek(pg.shown);
        else v.currentTime = pg.shown;
      }
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { tick(); ticking = false; });
  }, { passive: true });

  $("[data-brand]").addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
  tick(true);
})();

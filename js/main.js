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
    chart: '<path d="M4 20V10M9 20V6M14 20v-8M19 20V4M3 20h18"/>'
  };
  $("[data-brand-name]").textContent = S.name.first + " " + S.name.last;
  $("[data-first]").textContent = S.name.first;
  $("[data-last]").textContent = S.name.last;
  $("[data-role]").textContent = S.role;
  $("[data-tagline]").textContent = S.tagline;
  $("[data-caps]").innerHTML = S.capabilities.map(function (c) {
    return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[c.icon] || "") + "</svg><span>" + esc(c.label) + "</span></li>";
  }).join("");
  $("[data-lets-talk]").href = S.letsTalk;
  var mail = $("[data-mail]"); mail.href = "mailto:" + S.contact.email; mail.textContent = S.contact.email;
  $("[data-work-eyebrow]").textContent = S.develop.eyebrow;
  $("[data-work-lines]").innerHTML = S.develop.lines.map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("");
  $("[data-work-hint]").textContent = S.develop.hint;
  var hero = $("[data-hero]"); hero.style.setProperty("--fade-time", (S.film.heroFadeSeconds || 2.5) + "s");

  /* ---------- 2. Screens (videos) ---------- */
  var screensEl = $("[data-screens]");
  function makeScreen(key, data) {
    var el = document.createElement("div");
    el.className = "screen screen--" + key;
    el.innerHTML = '<img alt="" src="' + data.poster + '"><video muted playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>';
    screensEl.appendChild(el);
    return { el: el, video: el.querySelector("video"), img: el.querySelector("img"), data: data, ready: false };
  }
  var intro = makeScreen("intro", S.film.intro), walk = makeScreen("walk", S.film.walk), hang = makeScreen("hang", S.film.hang);
  function applyFocus() {
    [intro, walk, hang].forEach(function (s) {
      var f = s.data.focus[mobileMQ.matches ? "mobile" : "desktop"];
      s.video.style.objectPosition = f; s.img.style.objectPosition = f;
    });
  }
  applyFocus();
  intro.el.classList.add("is-active");

  /* ---------- 3. Loader: download both clips as blobs (smooth seeking) ---------- */
  var pctEl = $("[data-load-pct]"), fillEl = $(".loader__fill"), loaderEl = $(".loader");
  var progress = { intro: 0, walk: 0, hang: 0 };
  function showPct() {
    var p = progress.intro * 0.4 + progress.walk * 0.6;
    pctEl.textContent = Math.round(p * 100); fillEl.style.setProperty("--p", p.toFixed(3));
  }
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
      var v = s.video, done = false;
      function ok() { if (done) return; done = true; s.ready = true; s.el.classList.add("is-ready"); res(); }
      v.addEventListener("loadeddata", ok, { once: true });
      v.addEventListener("error", function () { done = true; res(); }, { once: true });
      v.src = src; v.load();
      setTimeout(ok, 12000);
    });
  }

  var started = false;
  function start() {
    if (started) return; started = true;
    loaderEl.classList.add("is-done"); document.body.classList.remove("is-loading");
    setTimeout(function () { hero.classList.add("is-in"); }, 150);
    playIntro();
    if (location.hash.indexOf("#project-") === 0) {
      var i = indexOf(location.hash.slice(9));
      if (i > -1) { goToWork(true); setTimeout(function () { openLB(i, null, true); }, 400); }
    }
  }
  fetchBlob(S.film.intro.video, "intro").then(function (src) { return prime(intro, src); }).then(function () {
    return fetchBlob(S.film.walk.video, "walk").then(function (src) { return prime(walk, src); });
  }).then(function () {
    start();
    return fetchBlob(S.film.hang.video, "hang").then(function (src) { return prime(hang, src); });   // Screen 03 loads in the background
  });
  setTimeout(start, 30000);
  // iOS: make the scrubbed clips seekable without a user gesture
  [walk, hang].forEach(function (s) {
    s.video.addEventListener("loadeddata", function () { var p = s.video.play(); if (p && p.then) p.then(function () { s.video.pause(); }, function () {}); }, { once: true });
  });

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

  /* ---------- 6. Layout + scroll ---------- */
  var film = $("#film"), theatre = $("[data-theatre]"), workEl = $("[data-work]"), devEl = $("[data-develop]"), hint = $("[data-hint]");
  var vh = 0, walkLen = 0, holdLen = 0, hangStart = 0, hangLen = 0;
  function layout() {
    vh = theatre.clientHeight || window.innerHeight;
    walkLen = Math.round((S.film.scroll || 1.4) * vh);
    hangStart = walkLen;
    hangLen = Math.round((S.film.hangScroll || 1.6) * vh);
    holdLen = Math.round((S.film.endHold || 0.5) * vh);
    film.style.height = (hangStart + hangLen + holdLen + vh) + "px";
    applyFocus(); placeStage();
  }

  var scene = "intro", workOn = false, lastY = 0, dir = 1, idleT = 0, snapping = false;
  function filmY() { return window.scrollY - film.offsetTop; }
  function walkP() { return clamp(filmY() / walkLen, 0, 1); }
  function hangP() { return clamp((filmY() - hangStart) / hangLen, 0, 1); }
  function setScene(s) {
    scene = s;
    intro.el.classList.toggle("is-active", s === "intro"); walk.el.classList.toggle("is-active", s === "walk"); hang.el.classList.toggle("is-active", s === "hang");
  }

  function onScroll() {
    var y = filmY(); dir = y >= lastY ? 1 : -1; lastY = y;
    var moved = y > 4;
    // Screen switch: the walk's first frame equals the intro's last frame, so it is seamless.
    var inHang = y > hangStart + 2 && hang.ready;
    if (inHang && scene !== "hang") setScene("hang");
    else if (!inHang && moved && scene !== "walk") { if (scene === "intro") intro.video.pause(); setScene("walk"); }
    else if (!moved && scene === "walk" && walk.video.currentTime < 0.15) {
      setScene("intro");
      if (intro.ready && intro.video.paused) intro.video.currentTime = Math.max(0, intro.video.duration - 0.05);
    }
    hero.classList.toggle("is-leaving", moved);
    hint.classList.toggle("is-gone", moved);
    doc.classList.toggle("on-first", y < vh * 0.2);
    var p = walkP(), hp = hangP();
    // Screen 02: only the heading — revealed late in the walk, long after the hero has gone
    var devOn = p > (T.devAt || 0.6) && y <= hangStart + 6;
    devEl.classList.toggle("is-on", devOn); devEl.setAttribute("aria-hidden", String(!devOn));
    walk.el.style.setProperty("--scrim", clamp((p - 0.3) / 0.4, 0, 1).toFixed(3));
    if (!tween && !lbOpen) maybeTravel(y);
  }

  /* Cinematic travel: each screen is a resting point. A scroll away from it plays the
     next move at a fixed, slow pace (with pauses), instead of following the wheel. */
  var T = S.film.timing || {};
  var tween = null, rest = 0;
  function rests() { return [0, walkLen, hangStart + hangLen]; }
  function maybeTravel(y) {
    var r = rests(), from = r[rest];
    if (Math.abs(y - from) < 8) return;
    var to = y > from ? Math.min(rest + 1, r.length - 1) : Math.max(rest - 1, 0);
    if (y > r[r.length - 1] + 8) { rest = r.length - 1; return; }   // free scroll below the film (footer)
    if (to === rest) return;
    var fwd = to > rest, step = fwd ? rest : to;                // 0 = Screen 01→02, 1 = Screen 02→03
    var t = fwd ? (step === 0 ? T.toDevelop : T.toHang) : (step === 0 ? T.backToHero : T.backToDevelop);
    travel(to, t || { delay: 0, duration: 2500 });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function travel(toRest, t) {
    var y0 = window.scrollY, y1 = film.offsetTop + rests()[toRest];
    if (reduced) { rest = toRest; window.scrollTo(0, y1); return; }
    var dur = t.duration, delay = t.delay || 0, t0 = performance.now();
    tween = { to: toRest };
    lockInput(true);
    (function step(now) {
      var k = clamp((now - t0 - delay) / dur, 0, 1);
      window.scrollTo(0, y0 + (y1 - y0) * ease(k));
      if (k < 1) { tween.raf = requestAnimationFrame(step); return; }
      rest = toRest; tween = null; lastY = filmY();
      setTimeout(function () { lockInput(false); }, 250);
    })(t0);
  }
  // While a move plays, the wheel, touch and keys don't fight it.
  var locked = false;
  function block(e) { if (locked) e.preventDefault(); }
  function blockKeys(e) { if (locked && /^(ArrowDown|ArrowUp|PageDown|PageUp|Space| |End|Home)$/.test(e.key)) e.preventDefault(); }
  function lockInput(on) { locked = on; }
  window.addEventListener("wheel", block, { passive: false });
  window.addEventListener("touchmove", block, { passive: false });
  window.addEventListener("keydown", blockKeys);
  function snap() {}
  function goToWork(instant) {
    if (instant || reduced) { rest = 2; window.scrollTo(0, film.offsetTop + hangStart + hangLen); return; }
    travel(2, { delay: 0, duration: 3000 });
  }

  function setWork(on) {
    if (on === workOn) return; workOn = on;
    workEl.classList.toggle("is-on", on);
    workEl.setAttribute("aria-hidden", String(!on));
    $$("[data-print], [data-sheet] button").forEach(function (el) { el.setAttribute("tabindex", on ? "0" : "-1"); });
  }

  // Scroll → walk time (smoothed, never seeks while a seek is pending)
  function scrub(s, p) {
    var v = s.video; if (!s.ready || !v.duration) return;
    var target = p * (v.duration - 0.04);
    s.cur = s.cur == null ? target : s.cur + (target - s.cur) * (reduced ? 1 : 0.14);
    if (Math.abs(target - s.cur) < 0.004) s.cur = target;
    if (!v.seeking && Math.abs(v.currentTime - s.cur) > 1 / 60) { try { v.currentTime = s.cur; } catch (e) {} }
  }
  var settledAt = 0;
  function frame() {
    scrub(walk, walkP()); scrub(hang, hangP());
    // Screen 03: prints become clickable only once the film shows them hanging
    var hd = hang.video.duration;
    var settled = scene === "hang" && hang.ready && hd > 0 && hang.cur != null && hang.cur >= (hd - 0.04) * 0.985 && hangP() >= 0.99 && !tween;
    if (settled) { if (!settledAt) settledAt = performance.now(); } else settledAt = 0;
    setWork(settled && performance.now() - settledAt >= (T.revealPause || 900));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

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

  /* ---------- 9. Wiring ---------- */
  $("[data-brand]").addEventListener("click", function (e) {
    e.preventDefault(); if (lbOpen) closeLB();
    if (tween) return;
    if (window.scrollY > film.offsetTop + hangStart + hangLen + 8) { rest = 2; window.scrollTo(0, film.offsetTop + hangStart + hangLen); }
    travel(0, { delay: 0, duration: 3200 });
  });
  $(".skip").addEventListener("click", function (e) { e.preventDefault(); goToWork(); setTimeout(function () { var c = $("[data-chip]"); if (c) c.focus({ preventScroll: true }); }, reduced ? 50 : 900); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { layout(); onScroll(); });
  if (mobileMQ.addEventListener) mobileMQ.addEventListener("change", function () { layout(); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  layout(); window.scrollTo(0, 0); onScroll();
})();

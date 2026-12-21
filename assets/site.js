// mixviu.ai — all page behaviour. Vanilla, no dependencies, no inline script.
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var css = function (name) { return getComputedStyle(root).getPropertyValue(name).trim(); };

  // data-d="ms" → --d, so stagger delays never need inline style attributes.
  $$("[data-d]").forEach(function (el) { el.style.setProperty("--d", el.getAttribute("data-d")); });
  $$("[data-v]").forEach(function (el) { el.style.setProperty("--v", el.getAttribute("data-v")); });
  // SVG strokes that draw themselves: measure their real length.
  $$(".draw").forEach(function (p) {
    if (p.getTotalLength) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) {} }
  });

  // ------------------------------------------------------------ theme + menu
  var tb = $(".theme-btn");
  if (tb) tb.addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("mv-theme", t); } catch (e) {}
    meshes.forEach(function (m) { m.recolour(); });
  });
  var mb = $(".menu-btn"), nav = $("#nav");
  if (mb && nav) mb.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // ------------------------------------------------------------ scroll chrome
  var bar = $(".progress"), top = $(".top"), tl = $(".timeline");
  function onScroll() {
    var h = root.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (top) top.classList.toggle("scrolled", scrollY > 8);
    if (tl) {
      var r = tl.getBoundingClientRect();
      var p = (innerHeight * 0.6 - r.top) / r.height;
      tl.style.setProperty("--tp", Math.max(0, Math.min(1, p)).toFixed(4));
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ------------------------------------------------------------ reveal + counters
  function countUp(el) {
    var end = parseFloat(el.getAttribute("data-count")), dur = 1600, t0 = null;
    var fmt = function (n) { return Math.round(n).toLocaleString("en-AU"); };
    if (reduced) { el.textContent = fmt(end) + (el.getAttribute("data-suffix") || ""); return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(end * e) + (el.getAttribute("data-suffix") || "");
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        if (el.hasAttribute("data-count")) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    $$("[data-reveal],.stage,[data-count]").forEach(function (el) { io.observe(el); });
  } else {
    $$("[data-reveal],.stage").forEach(function (el) { el.classList.add("in"); });
    $$("[data-count]").forEach(countUp);
  }

  // ------------------------------------------------------------ pointer spotlight + logo eye
  doc.addEventListener("pointermove", function (e) {
    var t = e.target.closest && e.target.closest(".card,.btn");
    if (t) {
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
    $$(".logo .pupil").forEach(function (p) {
      var r = p.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 300) * 2.2;
      p.style.transform = "translate(" + (dx / d * m).toFixed(2) + "px," + (dy / d * m).toFixed(2) + "px)";
    });
  }, { passive: true });

  // ------------------------------------------------------------ typed words
  $$("[data-typed]").forEach(function (el) {
    var words = el.getAttribute("data-typed").split("|"), wi = 0, ci = words[0].length, del = true;
    el.textContent = words[0];
    if (reduced) return;
    function tick() {
      var w = words[wi];
      if (del) {
        ci--; el.textContent = w.slice(0, ci);
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; }
        setTimeout(tick, 45);
      } else {
        w = words[wi]; ci++; el.textContent = w.slice(0, ci);
        if (ci >= w.length) { del = true; setTimeout(tick, 2200); } else setTimeout(tick, 85);
      }
    }
    setTimeout(tick, 2600);
  });

  // ------------------------------------------------------------ the hero terminal
  // Lines in <template>: "> text" is typed as input, anything else is printed output.
  $$(".term[data-script]").forEach(function (term) {
    var body = $(".body", term), tpl = $("template", term);
    if (!body || !tpl) return;
    var lines = tpl.content.textContent.replace(/^\n+|\s+$/g, "").split("\n");
    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function plain(s) { var d = doc.createElement("textarea"); d.innerHTML = s; return d.value; }
    if (reduced) {
      body.innerHTML = lines.map(function (l) {
        return l.indexOf("> ") === 0 ? '<span class="ps">mix&gt;</span> ' + esc(plain(l.slice(2))) : '<span class="out">' + esc(plain(l)) + "</span>";
      }).join("\n");
      return;
    }
    var i = 0;
    function next() {
      if (i >= lines.length) { setTimeout(function () { body.innerHTML = ""; i = 0; next(); }, 5200); return; }
      var l = lines[i++];
      if (l.indexOf("> ") === 0) {
        var txt = plain(l.slice(2)), k = 0, row = doc.createElement("div");
        row.innerHTML = '<span class="ps">mix&gt;</span> <span class="in"></span><span class="cur"></span>';
        body.appendChild(row);
        var span = $(".in", row);
        (function type() {
          span.textContent = txt.slice(0, ++k);
          if (k < txt.length) setTimeout(type, 28 + Math.random() * 40);
          else { setTimeout(function () { var c = $(".cur", row); if (c) c.remove(); next(); }, 380); }
        })();
      } else {
        var o = doc.createElement("div");
        o.className = /^(ok|✓)/.test(plain(l)) ? "ok" : "out";
        o.textContent = plain(l);
        body.appendChild(o);
        setTimeout(next, 120);
      }
    }
    var started = false;
    var tio = new IntersectionObserver(function (e) { if (e[0].isIntersecting && !started) { started = true; setTimeout(next, 900); } });
    tio.observe(term);
  });

  // ------------------------------------------------------------ the deck
  $$(".deck").forEach(function (deck) {
    var slides = $$(".slide", deck), n = slides.length, cur = 0, timer = null;
    var dots = $(".dots", deck), count = $(".count", deck), dur = parseInt(deck.getAttribute("data-dur") || "8000", 10);
    var visible = false, hovering = false, user = false;
    deck.style.setProperty("--dur", dur + "ms");
    slides.forEach(function (s, i) {
      var b = doc.createElement("button");
      b.className = "dot"; b.type = "button";
      b.setAttribute("aria-label", "Slide " + (i + 1) + ": " + ((s.querySelector("h3") || {}).textContent || ""));
      b.addEventListener("click", function () { go(i, true); });
      dots.appendChild(b);
    });
    var dotEls = $$(".dot", deck);
    function render() {
      slides.forEach(function (s, i) {
        s.classList.toggle("on", i === cur);
        s.classList.toggle("off", i < cur);
        s.setAttribute("aria-hidden", i === cur ? "false" : "true");
      });
      dotEls.forEach(function (d, i) {
        d.classList.remove("cur");
        d.classList.toggle("done", i < cur);
      });
      void deck.offsetWidth; // restart the fill animation on the current dot
      dotEls[cur].classList.add("cur");
      if (count) count.textContent = (cur + 1) + " / " + n;
    }
    function playing() { return visible && !hovering && !user && !reduced && !doc.hidden; }
    function schedule() {
      clearTimeout(timer);
      deck.classList.toggle("paused", !playing());
      if (playing()) timer = setTimeout(function () { go((cur + 1) % n); }, dur);
    }
    function go(i, byUser) {
      cur = (i + n) % n;
      if (byUser) { user = true; }
      render(); schedule();
    }
    $(".prev", deck).addEventListener("click", function () { go(cur - 1, true); });
    $(".next", deck).addEventListener("click", function () { go(cur + 1, true); });
    $(".play", deck).addEventListener("click", function () { user = !user; hovering = false; render(); schedule(); });
    deck.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { go(cur + 1, true); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(cur - 1, true); e.preventDefault(); }
      if (e.key === " ") { user = !user; schedule(); e.preventDefault(); }
    });
    deck.addEventListener("mouseenter", function () { hovering = true; schedule(); });
    deck.addEventListener("mouseleave", function () { hovering = false; render(); schedule(); });
    var x0 = null;
    deck.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    deck.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), true);
      x0 = null;
    });
    // Deep link: #slide-3 opens the deck on slide 3, paused, and scrolls to it.
    var hm = /^#slide-(\d+)$/.exec(location.hash);
    if (hm) {
      cur = Math.max(0, Math.min(n - 1, parseInt(hm[1], 10) - 1)); user = true;
      setTimeout(function () { deck.scrollIntoView({ block: "center" }); }, 60);
    }
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(deck);
    doc.addEventListener("visibilitychange", schedule);
    render();
  });

  // ------------------------------------------------------------ convergence demo
  $$(".converge[data-demo]").forEach(function (box) {
    var srcs = $$(".source", box), ex = $(".execute", box), log = $(".log", box), i = 0;
    var lines = [
      ['Menu', 'File ▸ Refresh now', 'clicked'],
      ['Shortcut', 'Ctrl+R', 'pressed'],
      ['Shell', 'send monitor monitor.execute', 'typed'],
      ['Agent', '"refresh the process list"', 'asked']
    ];
    if (reduced) return;
    function step() {
      srcs.forEach(function (s, k) { s.classList.toggle("lit", k === i); });
      ex.classList.remove("hit"); void ex.offsetWidth;
      setTimeout(function () {
        ex.classList.add("hit");
        var l = lines[i];
        log.innerHTML = "<b>" + l[0] + "</b> " + l[2] + ": " + l[1].replace(/</g, "&lt;") + "<br>→ execute {id: \"file.refresh\"} → rc 0";
        i = (i + 1) % srcs.length;
      }, 450);
    }
    var t = null;
    new IntersectionObserver(function (e) {
      clearInterval(t);
      if (e[0].isIntersecting) { step(); t = setInterval(step, 2300); }
    }, { threshold: 0.3 }).observe(box);
  });

  // ------------------------------------------------------------ the osd morph: model changes, widget follows
  $$(".morph[data-demo]").forEach(function (m) {
    var t = $(".osd .t", m), b = $(".osd .b", m), mt = $(".osd .meter i", m), json = $(".model", m);
    var states = [
      { title: "Volume", text: "Speakers · 40%", v: 40 },
      { title: "Volume", text: "Speakers · 72%", v: 72 },
      { title: "Brightness", text: "Display 1 · 55%", v: 55 },
      { title: "Workspace", text: "2 of 4 · Code", v: 50 },
      { title: "Muted", text: "Microphone off", v: 0 }
    ], i = 0;
    function show() {
      var s = states[i];
      t.style.opacity = b.style.opacity = 0;
      setTimeout(function () {
        t.textContent = s.title; b.textContent = s.text; mt.style.setProperty("--v", s.v + "%");
        t.style.opacity = b.style.opacity = 1;
      }, 220);
      if (json) json.textContent = '$model = {title: "' + s.title + '", text: "' + s.text + '"}';
      i = (i + 1) % states.length;
    }
    show();
    if (!reduced) setInterval(show, 2400);
  });

  // ------------------------------------------------------------ quote rotator
  $$(".quote-rot").forEach(function (q) {
    var qs = $$("blockquote", q), i = 0;
    if (!qs.length) return;
    qs[0].classList.add("on");
    if (reduced) return;
    setInterval(function () { qs[i].classList.remove("on"); i = (i + 1) % qs.length; qs[i].classList.add("on"); }, 5200);
  });

  // ------------------------------------------------------------ code: highlight + copy
  var KW = /^(fn|end|if|then|else|elif|for|in|to|return|try|catch|finally|on|send|emit|reply|desc|and|or|not|true|false|nil|require|include|async|while)$/;
  function hl(src) {
    var out = "", re = /(--[^\n]*)|("(?:[^"\\]|\\.)*")|(\$[A-Za-z_][\w]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w.]*)(?=\s*\()|([A-Za-z_][\w]*)|([\s\S])/g, m;
    function e(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    while ((m = re.exec(src))) {
      if (m[1]) out += '<span class="tk-c">' + e(m[1]) + "</span>";
      else if (m[2]) out += '<span class="tk-s">' + e(m[2]) + "</span>";
      else if (m[3]) out += '<span class="tk-v">' + e(m[3]) + "</span>";
      else if (m[4]) out += '<span class="tk-n">' + m[4] + "</span>";
      else if (m[5]) out += KW.test(m[5]) ? '<span class="tk-k">' + m[5] + "</span>" : '<span class="tk-f">' + e(m[5]) + "</span>";
      else if (m[6]) out += KW.test(m[6]) ? '<span class="tk-k">' + m[6] + "</span>" : e(m[6]);
      else out += e(m[7]);
    }
    return out;
  }
  $$("pre[data-lang=mix] code").forEach(function (c) { c.innerHTML = hl(c.textContent); });
  $$(".codeblk .copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = $("pre code", btn.closest(".codeblk"));
      if (!code || !navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent).then(function () {
        btn.textContent = "copied"; setTimeout(function () { btn.textContent = "copy"; }, 1400);
      });
    });
  });

  // ------------------------------------------------------------ the mesh canvas
  // Nodes drift; near ones link; Bus packets run along the links in the
  // engine colours. Paused offscreen and in hidden tabs.
  var meshes = [];
  function Mesh(cv) {
    var ctx = cv.getContext("2d"), w = 0, h = 0, dpr = 1, nodes = [], packets = [], cols = [], on = false, raf = 0;
    var mouse = { x: -1e4, y: -1e4 }, density = parseFloat(cv.getAttribute("data-density") || "1");
    var self = { recolour: function () { cols = ["--mix", "--mixd", "--viud", "--viu", "--bus"].map(css); self.line = css("--line2"); self.text = css("--muted"); } };
    self.recolour();
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, (w * h) / 16000) * density);
      nodes = [];
      for (var i = 0; i < count; i++) nodes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
        r: 1.2 + Math.random() * 2.2, c: Math.floor(Math.random() * 5), hub: Math.random() < .12
      });
      packets = [];
    }
    function frame() {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      var L = 150, i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
        dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.hypot(dx, dy);
        if (d < 160) { a.x -= dx / d * .6; a.y -= dy / d * .6; }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
        a = nodes[i]; b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
        if (d < L * L) {
          ctx.globalAlpha = (1 - Math.sqrt(d) / L) * .5;
          ctx.strokeStyle = self.line;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (packets.length < 26 && Math.random() < .0009) packets.push({ a: a, b: b, t: 0, c: cols[a.c], s: .008 + Math.random() * .014 });
        }
      }
      ctx.globalAlpha = 1;
      for (i = packets.length - 1; i >= 0; i--) {
        var p = packets[i]; p.t += p.s;
        if (p.t >= 1) { packets.splice(i, 1); continue; }
        var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill();
      }
      ctx.shadowBlur = 0;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = cols[a.c]; ctx.globalAlpha = a.hub ? .95 : .55;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? a.r + 1.6 : a.r, 0, 6.283); ctx.fill();
        if (a.hub) { ctx.globalAlpha = .18; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 7, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!on && !reduced) { on = true; raf = requestAnimationFrame(frame); } }
    function stop() { on = false; cancelAnimationFrame(raf); }
    size();
    if (reduced) { on = true; frame(); on = false; }
    addEventListener("resize", function () { size(); if (reduced) { on = true; frame(); on = false; } });
    cv.parentElement.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener("pointerleave", function () { mouse.x = mouse.y = -1e4; });
    new IntersectionObserver(function (e) { e[0].isIntersecting && !doc.hidden ? start() : stop(); }).observe(cv);
    doc.addEventListener("visibilitychange", function () { doc.hidden ? stop() : start(); });
    return self;
  }
  $$("canvas.mesh").forEach(function (cv) { meshes.push(Mesh(cv)); });

  // ------------------------------------------------------------ videos, on request
  // MixViu speaks on video through YouTube (Mark, 2026-12-22). A [data-yt]
  // button shows our own still; the player (youtube-nocookie.com) loads only
  // when the visitor presses it, so an untouched page loads nothing from it.
  $$("[data-yt]").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = doc.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(b.getAttribute("data-yt")) + "?autoplay=1&rel=0";
      f.title = b.getAttribute("aria-label") || "YouTube video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      b.replaceWith(f);
      f.focus();
    });
  });
})();

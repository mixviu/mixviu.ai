// Lemnos: the feed (/lemnos/) and the static spike pages (/lemnos/spikes/<id>/).
// The feed comes from feed.json, newest entry first. To publish a spike: put
// its AV1/Opus WebM at media/lemnos/spikes/<id>/video.webm (deploy.mix uploads
// it), its poster at static/lemnos/spikes/<id>/poster.jpg, and add one entry at
// the top of feed.json; lemnos.mix writes the spike's page at build time.
// Strict CSP: no inline script or style; per-element timing goes through CSS
// custom properties.
(function () {
  "use strict";
  var doc = document, body = doc.body;
  var viewer = body.classList.contains("viewer");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs, parent) {
    var e = doc.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function vars(e, o) { Object.keys(o).forEach(function (k) { e.style.setProperty(k, o[k]); }); }
  // seeded noise so the scene is the same on every visit
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // ---------------------------------------------------------- shared bits
  $$("[data-d]").forEach(function (e) { vars(e, { "--d": (parseFloat(e.getAttribute("data-d")) * 0.16 + 0.1) + "s" }); });
  $$(".title span").forEach(function (s, i) { vars(s, { "--ld": (i * 0.18) + "s" }); });
  var pause = $("#pause");
  if (pause) {
    pause.addEventListener("click", function () {
      var on = body.classList.toggle("paused");
      pause.setAttribute("aria-pressed", on ? "true" : "false");
      pause.textContent = on ? "Play motion" : "Pause motion";
    });
  }

  // ---------------------------------------------------------- the island
  function drawIsland(root) {
    var g = svg("g", {}, root);
    for (var i = 0; i < 70; i++) {
      var sx = Math.round(rnd() * 1200), sy = Math.round(rnd() * 230);
      if (sx < 640 && sy > 40) sx = 640 + Math.round(rnd() * 560); // keep the intro text clear
      var s = svg("rect", { x: sx, y: sy, width: rnd() < 0.15 ? 3 : 2, height: rnd() < 0.15 ? 3 : 2, "class": "star" }, g);
      vars(s, { "--d": (rnd() * 4).toFixed(2) + "s" });
    }
    // far ridge, then the island with its forge peak
    svg("path", { d: "M0 330 L140 300 L260 318 L380 290 L470 312 L560 300 L640 326 L720 352 L720 420 L0 420Z", fill: "#0d1a22" }, root);
    var defs = svg("defs", {}, root);
    var rg = svg("radialGradient", { id: "fire", cx: "50%", cy: "50%", r: "50%" }, defs);
    svg("stop", { offset: "0%", "stop-color": "#ffd23f", "stop-opacity": "1" }, rg);
    svg("stop", { offset: "40%", "stop-color": "#ff7a1a", "stop-opacity": ".75" }, rg);
    svg("stop", { offset: "100%", "stop-color": "#c2410c", "stop-opacity": "0" }, rg);
    var lg = svg("linearGradient", { id: "rock", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    svg("stop", { offset: "0%", "stop-color": "#2a2622" }, lg);
    svg("stop", { offset: "100%", "stop-color": "#0c1418" }, lg);
    var peakX = 800, peakY = 168;
    var glow = svg("ellipse", { cx: peakX, cy: peakY + 6, rx: 150, ry: 110, fill: "url(#fire)", "class": "glow" }, root);
    for (var m = 0; m < 5; m++) {
      var sm = svg("circle", { cx: peakX - 10 + m * 6, cy: peakY - 10, r: 18 + m * 3, "class": "smoke" }, root);
      vars(sm, { "--d": (m * 1.8) + "s" });
    }
    svg("path", {
      d: "M520 360 L590 330 L640 300 L690 250 L730 222 L770 176 L788 " + peakY + " L812 " + peakY + " L830 178 L868 214 L910 236 L960 270 L1030 300 L1110 326 L1200 344 L1200 420 L520 420Z",
      fill: "url(#rock)"
    }, root);
    // lava seams catching the glow
    svg("path", { d: "M800 172 L792 214 L806 246 L796 290", stroke: "#ff7a1a", "stroke-width": 3, fill: "none", opacity: ".8", "class": "glow" }, root);
    svg("path", { d: "M812 176 L840 230 L834 262", stroke: "#ffd23f", "stroke-width": 2, fill: "none", opacity: ".6", "class": "glow" }, root);
    for (var k = 0; k < 26; k++) {
      var sp = svg("rect", { x: peakX - 14 + Math.round(rnd() * 28), y: peakY - 4, width: 3, height: 3, "class": "spark" }, root);
      vars(sp, { "--d": (rnd() * 3.5).toFixed(2) + "s", "--t": (2.2 + rnd() * 2.2).toFixed(2) + "s", "--dx": Math.round((rnd() - 0.4) * 140) + "px" });
    }
    // the sea, in three rolling bands
    var bands = [[352, "#0f2a36", "18s"], [374, "#0c2230", "12s"], [396, "#09192a", "8s"]];
    bands.forEach(function (b) {
      var d = "M0 " + b[0];
      for (var x = 0; x <= 1400; x += 50) d += " Q" + (x + 25) + " " + (b[0] - 8) + " " + (x + 50) + " " + b[0];
      d += " L1400 420 L0 420Z";
      var w = svg("path", { d: d, fill: b[1], "class": "wave" }, root);
      vars(w, { "--t": b[2] });
    });
    return glow;
  }
  var island = $("#island");
  if (island) drawIsland(island);

  // ---------------------------------------------------------- data
  function load(done) {
    fetch("feed.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var list = (j.entries || []).slice();
        // spikes are numbered oldest first; the file is newest first
        var n = list.filter(function (e) { return e.kind === "spike"; }).length;
        list.forEach(function (e) { if (e.kind === "spike") { e.n = n; n--; } });
        done(list);
      })
      .catch(function (e) {
        var l = $("#loading");
        if (l) l.textContent = "Could not load the spikes (" + e.message + ").";
      });
  }
  function seconds(s) {
    var len = (s.specs || []).filter(function (p) { return p[0] === "Length"; })[0];
    return len ? parseFloat(len[1]) || 0 : 0;
  }
  function pad(n) { return (n < 10 ? "00" : n < 100 ? "0" : "") + n; }
  function verdict(v) { var b = el("span", "verdict " + (v || "mixed"), v || "open"); return b; }

  // ---------------------------------------------------------- landing page
  function countUp(e, to) {
    if (reduced || to === 0) { e.textContent = to; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1400);
      e.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var KIND = { spike: "Spike", report: "Report", note: "Note", image: "Image", other: "Asset" };
  function href(e) { return e.kind === "spike" ? "spikes/" + encodeURIComponent(e.id) + "/" : e.link; }
  function posterSrc(e) { return e.kind === "spike" ? "spikes/" + encodeURIComponent(e.id) + "/" + e.poster : e.poster; }
  function thumb(e) {
    var a = el("a", "shot");
    a.href = href(e); a.tabIndex = -1; a.setAttribute("aria-hidden", "true");
    if (e.poster) {
      var img = el("img");
      img.src = posterSrc(e); img.alt = ""; img.loading = "lazy"; img.width = 1280; img.height = 720;
      a.appendChild(img);
    } else {
      a.classList.add("tile");
      a.appendChild(el("span", "glyph", (KIND[e.kind] || "Asset").charAt(0)));
    }
    if (e.kind === "spike") {
      a.appendChild(el("span", "num", "#" + pad(e.n)));
      var res = (e.specs || []).filter(function (p) { return p[0] === "Resolution"; })[0];
      if (res && /3840/.test(res[1])) a.appendChild(el("span", "res", "4K"));
      var play = el("span", "play"); play.appendChild(el("i")); a.appendChild(play);
    }
    return a;
  }
  function home(list) {
    var feed = $("#entries");
    feed.textContent = "";
    if (!list.length) { feed.appendChild(el("li", "muted", "Nothing yet. The first spike is on the anvil.")); }
    list.forEach(function (e, i) {
      var li = el("li", "entry reveal" + (i === 0 ? " latest" : ""));
      li.id = "e-" + e.id;
      vars(li, { "--d": Math.min(i, 4) * 0.08 + "s" });
      var when = el("div", "when");
      var t = el("time", null, e.date); t.setAttribute("datetime", e.date);
      when.appendChild(t);
      when.appendChild(el("span", "kind k-" + (e.kind || "other"), KIND[e.kind] || "Asset"));
      if (i === 0) when.appendChild(el("span", "new", "Latest"));
      li.appendChild(when);
      var card = el("article", "post");
      card.appendChild(thumb(e));
      var b = el("div", "body");
      var h = el("h3"); var a = el("a", null, e.title); a.href = href(e); h.appendChild(a);
      b.appendChild(h);
      var meta = el("div", "meta");
      if (e.verdict) meta.appendChild(verdict(e.verdict));
      if (e.engine) meta.appendChild(el("span", null, e.engine));
      if (meta.childNodes.length) b.appendChild(meta);
      if (e.summary) b.appendChild(el("p", "q", e.summary));
      if (e.log && e.log.length) {
        var ul = el("ul", "log");
        e.log.forEach(function (row) {
          var r = el("li");
          r.appendChild(el("span", "tag t-" + row[0], row[0]));
          r.appendChild(el("span", null, row[1]));
          ul.appendChild(r);
        });
        b.appendChild(ul);
      }
      var go = el("a", "go", e.kind === "spike" ? "Watch spike →" : "Open →");
      go.href = href(e);
      b.appendChild(go);
      card.appendChild(b);
      li.appendChild(card);
      feed.appendChild(li);
    });
    var c = { entries: list.length, spikes: 0, seconds: 0 };
    list.forEach(function (s) { if (s.kind === "spike") { c.spikes++; c.seconds += seconds(s); } });
    $$("[data-count]").forEach(function (e) { countUp(e, c[e.getAttribute("data-count")]); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    $$(".reveal").forEach(function (e) { io.observe(e); });
  }

  // ---------------------------------------------------------- spike pages
  // Spike pages are static (lemnos.mix writes /lemnos/spikes/<id>/index.html);
  // here only arrow keys step to the previous and next spike.
  if (viewer) {
    doc.addEventListener("keydown", function (e) {
      if (e.target && /input|textarea|video/i.test(e.target.tagName)) return;
      var a = e.key === "ArrowRight" ? $("#next") : e.key === "ArrowLeft" ? $("#prev") : null;
      if (a && a.href) location.href = a.href;
    });
  } else {
    load(home);
  }
})();

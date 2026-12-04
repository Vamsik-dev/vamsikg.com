/* vamsikg.com — shared behaviour. Plain JS, no dependencies. */
(function () {
  "use strict";
  var S = window.SITE, EMAIL = S.email.join("@");
  var page = document.body.getAttribute("data-page");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.remove("no-js");

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var LABEL = {};
  Object.keys(S.facets).forEach(function (k) { S.facets[k].forEach(function (f) { LABEL[f[0]] = f[1]; }); });
  function linkFor(u) { return u === "LINKEDIN" ? S.linkedin : u; }

  /* every searchable thing, in one shape */
  var ITEMS = [].concat(
    S.work.map(function (w) { return { kind: "Project", id: w.id, title: w.title, summary: w.summary, meta: w.org, tags: w.tags, url: "/projects/#" + w.id, text: [w.title, w.summary, w.org, w.kicker, (w.tech || []).join(" "), (w.did || []).join(" ")].join(" ") }; }),
    S.lab.map(function (l) { return { kind: "Lab", id: l.id, title: l.title, summary: l.trying, meta: l.status, tags: l.tagKeys, url: "/lab/#" + l.id, text: [l.title, l.trying, l.built, l.tags.join(" ")].join(" ") }; }),
    S.design.gallery.map(function (g) { return { kind: "Design", id: g.id, title: g.title, summary: g.note, meta: g.type, tags: [], url: g.url || "/design/#" + g.id, text: [g.title, g.note, g.type, "design"].join(" ") }; }),
    S.thinking.map(function (t) { return { kind: "Thinking", id: t.id, title: t.title, summary: t.summary, meta: t.state, tags: t.tags, url: "/thinking/#" + t.id, text: [t.title, t.summary].join(" ") }; }),
    S.roles.map(function (r) { return { kind: "Career", id: r.id, title: r.org, summary: r.title + " · " + r.years, meta: r.years, tags: [], url: "/projects/#career", text: [r.org, r.title, r.context, r.did.join(" "), r.tech.join(" ")].join(" ") }; })
  );

  /* ---------- motif diagrams ---------- */
  function motif(spec, opt) {
    opt = opt || {};
    var type = spec[0], labels = spec[1];
    if (type === "layers") {
      var w = 360, h = 26, g = 6, H = labels.length * (h + g) - g;
      var out = '<svg class="motif" viewBox="0 0 ' + w + " " + H + '" role="img" aria-label="' + esc(labels.join(", ")) + '">';
      labels.forEach(function (l, i) {
        var y = i * (h + g), on = i === 0;
        out += '<rect x="' + (i * 6) + '" y="' + y + '" width="' + (w - i * 12) + '" height="' + h + '"' + (on ? ' class="on"' : "") + "/>";
        out += '<text x="' + (i * 6 + 12) + '" y="' + (y + 17) + '"' + (on ? ' class="inv"' : "") + ">" + esc(l) + "</text>";
      });
      return out + "</svg>";
    }
    var maxL = Math.max.apply(null, labels.map(function (l) { return l.length; }));
    var bw = Math.max(64, maxL * 6.6 + 22), gap = 26, bh = 34, n = labels.length;
    var W = n * bw + (n - 1) * gap, Hh = bh + 2;
    var s = '<svg class="motif" viewBox="-1 -1 ' + (W + 2) + " " + (Hh + 2) + '" role="img" aria-label="' + esc(labels.join(" → ")) + '">';
    labels.forEach(function (l, i) {
      var x = i * (bw + gap), last = i === n - 1;
      s += '<rect x="' + x + '" y="1" width="' + bw + '" height="' + bh + '"' + (last ? ' class="on"' : "") + "/>";
      s += '<text x="' + (x + bw / 2) + '" y="' + (bh / 2 + 4.5) + '" text-anchor="middle"' + (last ? ' class="inv"' : "") + ">" + esc(l) + "</text>";
      if (!last) {
        var ax = x + bw, ay = bh / 2 + 1;
        s += '<line x1="' + ax + '" y1="' + ay + '" x2="' + (ax + gap - 4) + '" y2="' + ay + '"/>';
        s += '<line class="flow" x1="' + ax + '" y1="' + ay + '" x2="' + (ax + gap - 4) + '" y2="' + ay + '"/>';
        s += '<path d="M' + (ax + gap - 8) + " " + (ay - 3.5) + " L" + (ax + gap - 3) + " " + ay + " L" + (ax + gap - 8) + " " + (ay + 3.5) + '"/>';
      }
    });
    return s + "</svg>";
  }

  /* ---------- header ---------- */
  var top = $(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- explore palette ---------- */
  var pal = document.createElement("dialog");
  pal.className = "palette";
  pal.setAttribute("aria-label", "Explore Vamsi's work");
  pal.innerHTML =
    '<div class="pal-head"><span class="mono">Explore Vamsi’s work</span><button type="button" data-close>ESC</button></div>' +
    '<div class="pal-body">' +
    '<h2>What are you looking for?</h2>' +
    '<div class="lenses">' + S.lenses.map(function (l, i) {
      var n = ITEMS.filter(function (it) { return it.tags.some(function (t) { return l[1].indexOf(t) > -1; }); }).length;
      return '<button type="button" class="lens" data-lens="' + i + '" aria-pressed="false"><span>' + esc(l[0]) + '</span><span class="mono">' + n + "</span></button>";
    }).join("") + "</div>" +
    '<div class="or mono">or</div>' +
    '<label class="search"><span class="mono" aria-hidden="true">⌕</span><input type="search" placeholder="Search everything…" aria-label="Search everything" autocomplete="off"></label>' +
    '<div class="pal-results" role="list"></div>' +
    '<nav class="pal-pages" aria-label="Pages"><a href="/">Home</a><a href="/projects/">Projects</a><a href="/design/">Design</a><a href="/lab/">Lab</a><a href="/thinking/">Thinking</a><a href="/about/">About</a><a href="/talk/">Contact</a></nav>' +
    "</div>";
  document.body.appendChild(pal);
  var palInput = $("input", pal), palRes = $(".pal-results", pal), activeLens = -1;

  function renderPal() {
    var q = palInput.value.trim().toLowerCase(), list = ITEMS;
    if (activeLens > -1) { var lt = S.lenses[activeLens][1]; list = list.filter(function (it) { return it.tags.some(function (t) { return lt.indexOf(t) > -1; }); }); }
    if (q) { var words = q.split(/\s+/); list = list.filter(function (it) { var t = it.text.toLowerCase(); return words.every(function (w) { return t.indexOf(w) > -1; }); }); }
    if (!q && activeLens < 0) { palRes.innerHTML = ""; return; }
    palRes.innerHTML = list.length ? list.slice(0, 40).map(function (it) {
      return '<a role="listitem" href="' + it.url + '"><span class="mono">' + it.kind + "</span><span><b>" + esc(it.title) + '</b><span class="s">' + esc(it.summary || it.meta || "") + "</span></span></a>";
    }).join("") : '<p class="mono muted" style="padding:14px 4px;margin:0">Nothing matches. Try fewer words.</p>';
  }
  $$(".lens", pal).forEach(function (b) {
    b.addEventListener("click", function () {
      var i = +b.getAttribute("data-lens");
      activeLens = activeLens === i ? -1 : i;
      $$(".lens", pal).forEach(function (x) { x.setAttribute("aria-pressed", String(+x.getAttribute("data-lens") === activeLens)); });
      renderPal();
    });
  });
  palInput.addEventListener("input", renderPal);
  palInput.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { var a = $("a", palRes); if (a) { e.preventDefault(); a.focus(); } } });
  palRes.addEventListener("keydown", function (e) {
    var a = document.activeElement; if (!a || a.parentNode !== palRes) return;
    if (e.key === "ArrowDown" && a.nextElementSibling) { e.preventDefault(); a.nextElementSibling.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (a.previousElementSibling || palInput).focus(); }
  });
  palRes.addEventListener("click", function (e) { if (e.target.closest("a")) closePal(); });
  $("[data-close]", pal).addEventListener("click", closePal);
  pal.addEventListener("click", function (e) { if (e.target === pal) closePal(); });
  function openPal(lensIndex) {
    if (typeof lensIndex === "number") { activeLens = lensIndex; $$(".lens", pal).forEach(function (x) { x.setAttribute("aria-pressed", String(+x.getAttribute("data-lens") === activeLens)); }); renderPal(); }
    if (!pal.open) pal.showModal();
    if (window.innerWidth > 560) palInput.focus();
  }
  function closePal() { if (pal.open) pal.close(); }
  $$("[data-explore]").forEach(function (b) { b.addEventListener("click", function () { openPal(); }); });
  document.addEventListener("keydown", function (e) {
    var typing = /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "");
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); openPal(); }
  });

  /* ---------- facet filtering (home + work) ---------- */
  function facetHTML(compact) {
    return Object.keys(S.facets).map(function (k) {
      return '<div class="facet"><span class="mono">' + { domain: "Domain", tech: "Technology", mode: "Mode" }[k] + '</span><div class="chips">' +
        S.facets[k].map(function (f) { return '<button type="button" class="chip" data-tag="' + f[0] + '" aria-pressed="false">' + esc(f[1]) + "</button>"; }).join("") +
        "</div></div>";
    }).join("");
  }
  function score(tags, sel) { var n = 0; sel.forEach(function (t) { if (tags.indexOf(t) > -1) n++; }); return n; }
  function selectedFrom(root) { return $$(".chip[aria-pressed=true]", root).map(function (c) { return c.getAttribute("data-tag"); }); }
  function setURL(sel) {
    var u = new URL(location.href);
    if (sel.length) u.searchParams.set("f", sel.join(",")); else u.searchParams.delete("f");
    history.replaceState(null, "", u.pathname + u.search + u.hash);
  }
  function initialSel() { var f = new URL(location.href).searchParams.get("f"); return f ? f.split(",").filter(function (t) { return LABEL[t]; }) : []; }

  /* ---------- hero system map ---------- */
  function heroMap(el) {
    var N = {
      business: ["BUSINESS", 260, 40, 118, "strategy"],
      process: ["PROCESS", 115, 130, 104, "automation"], data: ["DATA", 260, 130, 104, "data"], people: ["PEOPLE", 405, 130, 104, "leadership"],
      systems: ["ENTERPRISE SYSTEMS", 260, 230, 176, "erp"],
      oracle: ["ORACLE", 115, 330, 104, "oracle"], microsoft: ["MICROSOFT", 260, 330, 112, "microsoft"], ai: ["AI", 405, 330, 104, "ai"],
      arch: ["ARCHITECTURE", 260, 430, 146, "architecture"],
      build: ["BUILD", 260, 520, 104, "build"]
    };
    var E = [["business", "process"], ["business", "data"], ["business", "people"], ["process", "systems"], ["data", "systems"], ["people", "systems", 1],
             ["systems", "oracle"], ["systems", "microsoft"], ["systems", "ai"], ["oracle", "arch"], ["microsoft", "arch"], ["ai", "arch"], ["arch", "build"]];
    var H = 30;
    function d(a, b) {
      var A = N[a], B = N[b], y1 = A[2] + H / 2, y2 = B[2] - H / 2, my = (y1 + y2) / 2;
      if (A[1] === B[1]) return "M" + A[1] + " " + y1 + " V" + y2;
      return "M" + A[1] + " " + y1 + " V" + my + " H" + B[1] + " V" + y2;
    }
    var s = '<svg class="sysmap" viewBox="-92 0 612 560" role="img" aria-labelledby="map-t"><title id="map-t">System map: business leads to process, data and people; these feed enterprise systems; Oracle, Microsoft and AI feed architecture; architecture leads to build. Each node links to related work.</title>';
    s += '<defs><pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 8v4M8 10h4" stroke="var(--line)" stroke-width=".75"/></pattern></defs>';
    s += '<rect x="-92" y="0" width="612" height="560" fill="url(#gp)"/>';
    var layers = [[40, "L0  INTENT"], [130, "L1  INPUTS"], [230, "L2  SYSTEMS"], [330, "L3  PLATFORMS"], [430, "L4  DESIGN"], [520, "L5  DELIVERY"]];
    layers.forEach(function (l) { s += '<line class="tick" x1="-92" x2="-82" y1="' + l[0] + '" y2="' + l[0] + '"/><text class="anno" x="-78" y="' + (l[0] + 3.5) + '">' + l[1] + "</text>"; });
    s += '<line class="tick" x1="-92" x2="-92" y1="40" y2="520"/>';
    E.forEach(function (e, i) { s += '<path class="edge" data-e="' + e[0] + "-" + e[1] + '" d="' + d(e[0], e[1]) + '"' + (e[2] ? ' stroke-dasharray="3 4"' : "") + "/>"; });
    s += '<path class="pulse" d="" style="opacity:0"/>';
    Object.keys(N).forEach(function (k) {
      var n = N[k], x = n[1] - n[3] / 2, y = n[2] - H / 2;
      s += '<a class="node" data-n="' + k + '" href="/projects/?f=' + n[4] + '" aria-label="' + esc(n[0]) + ': related work">' +
           '<rect x="' + x + '" y="' + y + '" width="' + n[3] + '" height="' + H + '"/>' +
           '<text x="' + n[1] + '" y="' + (n[2] + 4) + '" text-anchor="middle">' + n[0] + "</text></a>";
    });
    s += "</svg>";
    el.innerHTML = s;
    var svg = $("svg", el), pulse = $(".pulse", svg), busy = false, hovering = false;

    function hot(k, on) {
      var nd = $('[data-n="' + k + '"]', svg); if (nd) nd.classList.toggle("hot", on);
    }
    $$(".node", svg).forEach(function (nd) {
      var k = nd.getAttribute("data-n");
      function on(v) {
        hovering = v; nd.classList.toggle("hot", v);
        E.forEach(function (e) { if (e[0] === k || e[1] === k) $('[data-e="' + e[0] + "-" + e[1] + '"]', svg).classList.toggle("hot", v); });
      }
      nd.addEventListener("mouseenter", function () { on(true); });
      nd.addEventListener("mouseleave", function () { on(false); });
      nd.addEventListener("focus", function () { on(true); });
      nd.addEventListener("blur", function () { on(false); });
    });

    if (reduce || !pulse.animate) return;
    $$(".edge", svg).forEach(function (p, i) {
      var dashed = p.getAttribute("stroke-dasharray"), L = p.getTotalLength();
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, delay: 120 + i * 70, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" })
        .onfinish = function (ev) { p.style.strokeDasharray = dashed || ""; p.style.strokeDashoffset = ""; ev.target.cancel(); };
    });
    $$(".node", svg).forEach(function (n, i) { n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * 60, fill: "backwards" }); });
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function run() {
      if (busy || hovering || document.hidden) return;
      var route = ["business", pick(["process", "data", "people"]), "systems", pick(["oracle", "microsoft", "ai"]), "arch", "build"];
      var dd = ""; for (var i = 0; i < route.length - 1; i++) dd += d(route[i], route[i + 1]) + " ";
      pulse.setAttribute("d", dd); pulse.style.opacity = 1;
      var len = 0; for (var j = 0; j < route.length - 1; j++) { var p = $('[data-e="' + route[j] + "-" + route[j + 1] + '"]', svg); len += p.getTotalLength(); }
      var seg = 46, dur = 3600; busy = true;
      pulse.style.strokeDasharray = seg + " " + (len + seg);
      var anim = pulse.animate([{ strokeDashoffset: seg }, { strokeDashoffset: -len }], { duration: dur, easing: "cubic-bezier(.4,0,.2,1)" });
      route.forEach(function (k, i) { setTimeout(function () { hot(k, true); setTimeout(function () { if (!hovering) hot(k, false); }, 700); }, (i / (route.length - 1)) * dur * .92); });
      anim.onfinish = function () { pulse.style.opacity = 0; busy = false; };
    }
    setTimeout(run, 900); setInterval(run, 5200);
  }

  /* ---------- result cards ---------- */
  function cardHTML(it, i) {
    return '<a class="r-card" style="animation-delay:' + Math.min(i * 30, 300) + 'ms" href="' + it.url + '"><span class="mono"><span>' + it.kind + "</span><span>" + esc(it.meta || "") + "</span></span><h3>" + esc(it.title) + "</h3><p>" + esc(it.summary || "") + '</p><span class="go">→</span></a>';
  }

  /* ---------- pages ---------- */
  function home() {
    heroMap($("#sysmap"));
    var root = $("#explore");
    if (root) {
    var fac = $(".facets", root), res = $(".results", root), note = $(".r-note", root), count = $("[data-count]", root);
    fac.innerHTML = facetHTML();
    var pool = ITEMS.filter(function (it) { return it.kind !== "Career"; });
    function render() {
      var sel = selectedFrom(root), list, msg = "";
      if (!sel.length) { list = pool.filter(function (it) { return ["ai-erp", "config-intel", "po-hygiene", "cloud-procurement", "lakehouse", "fusion-readiness"].indexOf(it.id) > -1; }); msg = ""; }
      else {
        var scored = pool.map(function (it) { return [score(it.tags, sel), it]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; });
        var full = scored.filter(function (x) { return x[0] === sel.length; });
        if (full.length) { list = full.map(function (x) { return x[1]; }); msg = full.length + " matching " + sel.map(function (t) { return LABEL[t]; }).join(" + "); }
        else { list = scored.slice(0, 9).map(function (x) { return x[1]; }); msg = "Nothing covers all of " + sel.map(function (t) { return LABEL[t]; }).join(" + ") + ". Closest matches:"; }
      }
      note.textContent = msg;
      res.innerHTML = list.map(cardHTML).join("");
      count.textContent = sel.length ? sel.length + " selected" : "";
      setURL(sel);
      var wl = $("[data-worklink]", root); if (wl) wl.href = "/projects/" + (sel.length ? "?f=" + sel.join(",") : "");
    }
    initialSel().forEach(function (t) { var c = $('.chip[data-tag="' + t + '"]', fac); if (c) c.setAttribute("aria-pressed", "true"); });
    fac.addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (!c) return; c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true")); render(); });
    $("[data-clear]", root).addEventListener("click", function () { $$(".chip", fac).forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); render(); });
    render();
    }

    /* living diagram: tap to open on touch */
    $$(".blk").forEach(function (b) {
      b.addEventListener("click", function (e) { if (e.target.closest("a")) return; var was = b.classList.contains("open"); $$(".blk").forEach(function (x) { x.classList.remove("open"); }); if (!was) b.classList.add("open"); });
    });

    var lt = $("#lab-teaser");
    if (lt) lt.innerHTML = S.lab.map(function (l) { return '<a href="/lab/#' + l.id + '"><span class="status mono" data-s="' + l.status + '">' + l.status + "</span><h3>" + esc(l.title) + '</h3><span class="mono">' + l.tags.join(" · ") + "</span></a>"; }).join("");
    var tt = $("#think-teaser");
    if (tt) tt.innerHTML = S.thinking.slice(0, 4).map(ideaHTML).join("");
    nowBlock();
  }

  function ideaHTML(t) {
    var url = t.url ? linkFor(t.url) : "/thinking/#" + t.id, ext = !!t.url;
    return '<a class="idea" id="' + t.id + '" href="' + url + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + '><span class="mono">' + (ext ? "Published" : "Idea") + "</span><div><h3>" + esc(t.title) + "</h3>" + (t.summary ? "<p>" + esc(t.summary) + "</p>" : "") + '</div><span class="mono state">' + esc(t.state) + (ext ? " ↗" : "") + "</span></a>";
  }

  function nowBlock() {
    var n = $("#now"); if (!n) return;
    $(".year", n).innerHTML = S.now.year.slice(0, 2) + "<span>" + S.now.year.slice(2) + "</span>";
    $(".chips", n).innerHTML = S.now.exploring.map(function (x) { return '<span class="chip static">' + esc(x) + "</span>"; }).join("");
    $("blockquote", n).textContent = S.now.line;
  }

  function work() {
    var root = $("#work"), fac = $(".facets", root), grid = $(".mods", root), note = $(".r-note", root);
    fac.innerHTML = facetHTML();
    grid.innerHTML = S.work.map(function (w, i) {
      var head = '<span class="mono"><span>' + esc(w.kicker) + "</span><span>" + esc(w.years) + "</span></span>";
      var metric = w.metric ? '<div class="metric">' + esc(w.metric[0]) + "<small>" + esc(w.metric[1]) + "</small></div>" : "";
      var body = head + "<h3>" + esc(w.title) + "</h3><p>" + esc(w.summary) + "</p>";
      var open = '<span class="open">' + esc(w.org) + "</span>";
      var mot = w.motif ? motif(w.motif) : "";
      var inner;
      if (w.size === "feature") inner = "<div style=\"display:flex;flex-direction:column;gap:16px\">" + body + metric + open + "</div>" + mot;
      else if (w.size === "wide") inner = "<div>" + body + open + "</div><div>" + (metric || "") + mot + "</div>";
      else inner = body + metric + (w.size !== "small" ? mot : "") + open;
      return '<button type="button" class="mod ' + w.size + (w.id === "jpl" ? " note" : "") + '" id="' + w.id + '" data-id="' + w.id + '" style="animation-delay:' + Math.min(i * 25, 250) + 'ms">' + inner + "</button>";
    }).join("");

    function render() {
      var sel = selectedFrom(root), shown = 0;
      $$(".mod", grid).forEach(function (m) {
        var w = S.work.filter(function (x) { return x.id === m.getAttribute("data-id"); })[0];
        var ok = !sel.length || score(w.tags, sel) === sel.length;
        m.hidden = !ok; if (ok) shown++;
      });
      if (sel.length && !shown) {
        $$(".mod", grid).forEach(function (m) { var w = S.work.filter(function (x) { return x.id === m.getAttribute("data-id"); })[0]; if (score(w.tags, sel) > 0) { m.hidden = false; shown++; } });
        note.textContent = "Nothing covers all of " + sel.map(function (t) { return LABEL[t]; }).join(" + ") + ". Showing anything that touches them.";
      } else note.textContent = sel.length ? shown + " of " + S.work.length + " · " + sel.map(function (t) { return LABEL[t]; }).join(" + ") : S.work.length + " projects";
      setURL(sel);
    }
    initialSel().forEach(function (t) { var c = $('.chip[data-tag="' + t + '"]', fac); if (c) c.setAttribute("aria-pressed", "true"); });
    fac.addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (!c) return; c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true")); render(); });
    $("[data-clear]", root).addEventListener("click", function () { $$(".chip", fac).forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); render(); });
    render();

    /* case study sheet */
    var sheet = document.createElement("dialog"); sheet.className = "sheet"; document.body.appendChild(sheet);
    var lastCard = null, canVT = !!document.startViewTransition && !reduce;
    function openCase(id, push, card) {
      var w = S.work.filter(function (x) { return x.id === id; })[0]; if (!w) return;
      function fill() {
      sheet.innerHTML = '<div class="sheet-close"><span class="mono muted">' + esc(w.org) + " · " + esc(w.years) + '</span><button type="button">Close</button></div><div class="sheet-in">' +
        '<div><div class="eyebrow mono">' + esc(w.kicker) + "</div><h2>" + esc(w.title) + "</h2></div>" +
        (w.motif ? motif(w.motif) : "") +
        '<div class="block"><div class="mono">Context</div><p>' + esc(w.context) + "</p></div>" +
        '<div class="block"><div class="mono">Notes</div><ul>' + w.did.slice(0, 3).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
        '<div class="block"><div class="mono">Stack</div><div class="chips">' + w.tech.map(function (x) { return '<span class="chip static">' + esc(x) + "</span>"; }).join("") + "</div></div>" +
        '<div class="block"><div class="mono">Result</div><p class="outcome">' + esc(w.outcome) + "</p></div>" +
        (w.link ? '<a class="btn ghost" href="' + w.link + '">Lab notes →</a>' : "") +
        "</div>";
      $(".sheet-close button", sheet).addEventListener("click", closeCase);
      if (!sheet.open) sheet.showModal();
      sheet.scrollTop = 0;
      }
      lastCard = card || document.getElementById(id);
      if (card && canVT && !sheet.open) {
        sheet.classList.add("vt"); card.style.viewTransitionName = "case";
        var t = document.startViewTransition(function () { card.style.viewTransitionName = ""; fill(); sheet.style.viewTransitionName = "case"; });
        t.ready.catch(function () {});
        t.finished.then(clr, clr);
        function clr() { sheet.style.viewTransitionName = ""; card.style.viewTransitionName = ""; }
      } else { sheet.classList.remove("vt"); fill(); }
      if (push) history.replaceState(null, "", location.pathname + location.search + "#" + id);
    }
    var closing = false;
    function closeCase() {
      if (!sheet.open || closing) return;
      var card = lastCard;
      if (canVT && card && !card.hidden && sheet.classList.contains("vt")) {
        closing = true; sheet.style.viewTransitionName = "case";
        var t = document.startViewTransition(function () { sheet.style.viewTransitionName = ""; sheet.close(); card.style.viewTransitionName = "case"; });
        t.ready.catch(function () {});
        t.finished.then(done, done);
        function done() { card.style.viewTransitionName = ""; sheet.style.viewTransitionName = ""; closing = false; if (sheet.open) sheet.close(); }
      } else sheet.close();
    }
    sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeCase(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeCase(); });
    sheet.addEventListener("close", function () { if (location.hash && location.hash !== "#career") history.replaceState(null, "", location.pathname + location.search); });
    grid.addEventListener("click", function (e) { var m = e.target.closest(".mod"); if (m) openCase(m.getAttribute("data-id"), true, m); });
    var h = location.hash.slice(1); if (h && h !== "career") setTimeout(function () { openCase(h, false); }, 250);
    window.addEventListener("hashchange", function () { var k = location.hash.slice(1); if (k && k !== "career") openCase(k, false); });

    career();
  }

  function career() {
    var el = $("#career-map"), panel = $("#career-panel"), list = $("#career-list"); if (!el) return;
    var x0 = 130, x1 = 1070, y0 = 2001, y1 = 2027;
    function X(y) { return x0 + (y - y0) / (y1 - y0) * (x1 - x0); }
    var lanes = { Research: 190, Oracle: 236, Meta: 282, Independent: 328 };
    var bands = [["ERP", 2005, 2026.9], ["ARCHITECTURE", 2010, 2026.9], ["LEADERSHIP", 2016, 2026.9], ["AI", 2016, 2026.9], ["BUILDING", 2005, 2016], ["BUILDING", 2025, 2026.9]];
    var bandRow = { ERP: 30, ARCHITECTURE: 56, LEADERSHIP: 82, AI: 108, BUILDING: 134 };
    var s = '<svg viewBox="0 0 1100 380" role="img" aria-label="Career map from research through Oracle, Meta and independent consulting. Select a node for details.">';
    s += '<text class="lane-label" x="0" y="18">WHAT</text>';
    bands.forEach(function (b) { var y = bandRow[b[0]]; s += '<rect class="band" x="' + X(b[1]) + '" y="' + (y - 7) + '" width="' + (X(b[2]) - X(b[1])) + '" height="14" rx="1"/>'; });
    Object.keys(bandRow).forEach(function (k) { s += '<text class="band-label" x="0" y="' + (bandRow[k] + 4) + '">' + k + "</text>"; });
    s += '<line class="axis" x1="0" x2="1100" y1="160" y2="160"/><text class="lane-label" x="0" y="176">WHERE</text>';
    [2005, 2010, 2015, 2020, 2025].forEach(function (y) { s += '<line class="axis" x1="' + X(y) + '" x2="' + X(y) + '" y1="20" y2="350" stroke-dasharray="1 5"/><text class="yr" x="' + X(y) + '" y="370" text-anchor="middle">' + y + "</text>"; });
    Object.keys(lanes).forEach(function (k) { s += '<text class="lane-label" x="0" y="' + (lanes[k] + 4) + '">' + k.toUpperCase() + "</text>"; });
    var prev = null;
    S.roles.forEach(function (r) {
      var y = lanes[r.lane], a = X(r.from), b = X(r.to), cx = (a + b) / 2;
      s += '<line class="bar" x1="' + a + '" x2="' + b + '" y1="' + y + '" y2="' + y + '"' + (r.undated ? ' stroke-dasharray="4 4"' : "") + "/>";
      if (prev) s += '<path class="link" d="M' + prev[0] + " " + prev[1] + " C" + (prev[0] + 40) + " " + prev[1] + " " + (cx - 40) + " " + y + " " + cx + " " + y + '"/>';
      s += '<g class="cnode" tabindex="0" role="button" data-r="' + r.id + '" aria-label="' + esc(r.org + ", " + r.years) + '"><circle cx="' + cx + '" cy="' + y + '" r="7"/><text x="' + (cx > 900 ? cx - 13 : cx + 13) + '" y="' + (y - 11) + '"' + (cx > 900 ? ' text-anchor="end"' : "") + ">" + esc(r.title) + "</text></g>";
      prev = [cx, y];
    });
    s += "</svg>";
    el.innerHTML = s;
    function show(id) {
      var r = S.roles.filter(function (x) { return x.id === id; })[0];
      $$(".cnode", el).forEach(function (n) { n.classList.toggle("on", n.getAttribute("data-r") === id); });
      panel.innerHTML = "<h3>" + esc(r.org) + ' <span class="mono muted">' + esc(r.years) + "</span></h3>" +
        '<div><div class="mono">Context</div><p>' + esc(r.context) + "</p></div>" +
        '<div><div class="mono">Role</div><p>' + esc(r.title) + "</p></div>" +
        '<div><div class="mono">Stack</div><p>' + r.tech.map(esc).join(" · ") + "</p></div>";
      panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    }
    $$(".cnode", el).forEach(function (n) {
      n.addEventListener("click", function () { show(n.getAttribute("data-r")); });
      n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(n.getAttribute("data-r")); } });
    });
    show("r-independent");
    list.innerHTML = S.roles.slice().reverse().map(function (r, i) {
      return "<details" + (i === 0 ? " open" : "") + '><summary><span class="mono">' + esc(r.years) + "</span><b>" + esc(r.org) + '</b><div class="muted" style="font-size:15px">' + esc(r.title) + "</div></summary>" +
        '<div class="cbody"><div><div class="mono">Context</div><p>' + esc(r.context) + '</p></div><div><div class="mono">Stack</div><p>' + r.tech.map(esc).join(" · ") + "</p></div></div></details>";
    }).join("");
  }

  function lab() {
    $("#lab-list").innerHTML = S.lab.map(function (l) {
      return '<article class="lab-item" id="' + l.id + '"><div><span class="status mono" data-s="' + l.status + '">' + l.status + "</span><h3>" + esc(l.title) + '</h3><div class="tags mono">' + l.tags.join(" · ") + '</div><div class="fig">' + motif(l.motif) + "</div></div>" +
        "<dl><div><dt class=\"mono\">Question</dt><dd>" + esc(l.trying) + "</dd></div>" +
        '<div><dt class="mono">Built</dt><dd>' + esc(l.built) + "</dd></div>" +
        '<div><dt class="mono">Learned</dt><dd><ul>' + l.learned.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></dd></div></dl></article>";
    }).join("");
  }

  function design() {
    /* annotated piece: numbered pins on the figure, notes beside it */
    var fig = $("#gates-fig"), list = $("#anno-notes");
    list.innerHTML = S.design.notes.map(function (n) {
      return '<li data-note="' + n.pin + '" tabindex="0"><span class="pin-n">' + n.pin + '</span><div><b class="hand">' + esc(n.title) + "</b><p>" + esc(n.text) + "</p></div></li>";
    }).join("");
    $$("[data-pin]", fig).forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.className = "pin"; b.textContent = t.getAttribute("data-pin");
      b.setAttribute("aria-label", "Note " + t.getAttribute("data-pin")); t.appendChild(b);
    });
    function lite(n, on) {
      $$('[data-pin="' + n + '"]', fig).forEach(function (t) { t.classList.toggle("lit", on); });
      $$('[data-note="' + n + '"]', list).forEach(function (t) { t.classList.toggle("lit", on); });
    }
    $$("li", list).forEach(function (li) {
      var n = li.getAttribute("data-note");
      ["mouseenter", "focus"].forEach(function (ev) { li.addEventListener(ev, function () { lite(n, true); }); });
      ["mouseleave", "blur"].forEach(function (ev) { li.addEventListener(ev, function () { lite(n, false); }); });
    });
    $$(".pin", fig).forEach(function (b) {
      var n = b.textContent;
      b.addEventListener("mouseenter", function () { lite(n, true); });
      b.addEventListener("mouseleave", function () { lite(n, false); });
      b.addEventListener("click", function () { var li = $('[data-note="' + n + '"]', list); li.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); li.focus(); });
    });

    /* gallery */
    var G = S.design.gallery, grid = $("#gallery"), chips = $("#g-filter");
    var types = ["All"].concat(G.map(function (g) { return g.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; }));
    chips.innerHTML = types.map(function (t, i) { return '<button type="button" class="chip" data-type="' + t + '" aria-pressed="' + (i === 0) + '">' + t + "</button>"; }).join("");
    grid.innerHTML = G.map(function (g) {
      var media = g.live ? '<div class="g-live" data-live></div>' : '<img src="' + g.src + '" width="' + g.w + '" height="' + g.h + '" alt="' + esc(g.title) + '" loading="lazy" decoding="async">';
      var inner = '<div class="g-media">' + media + '</div><div class="g-cap"><span class="mono">' + g.type + "</span><b>" + esc(g.title) + "</b></div>";
      return g.live ? '<div class="g-item" id="' + g.id + '" data-type="' + g.type + '" data-cursor="Try it">' + inner + "</div>"
                    : '<button type="button" class="g-item" id="' + g.id + '" data-id="' + g.id + '" data-type="' + g.type + '" data-cursor="View">' + inner + "</button>";
    }).join("");
    var live = $("[data-live]", grid); if (live) heroMap(live);
    chips.addEventListener("click", function (e) {
      var c = e.target.closest(".chip"); if (!c) return;
      var t = c.getAttribute("data-type");
      $$(".chip", chips).forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      $$(".g-item", grid).forEach(function (it) { it.hidden = t !== "All" && it.getAttribute("data-type") !== t; });
    });

    /* lightbox */
    var box = document.createElement("dialog"); box.className = "lightbox"; document.body.appendChild(box);
    var imgs = G.filter(function (g) { return !g.live; }), cur = 0;
    function show(i) {
      cur = (i + imgs.length) % imgs.length; var g = imgs[cur];
      box.innerHTML = '<div class="lb-bar"><span class="mono">' + (cur + 1) + " / " + imgs.length + " · " + g.type + '</span><span class="lb-btns"><button type="button" data-prev aria-label="Previous">←</button><button type="button" data-next aria-label="Next">→</button><button type="button" data-x>Close</button></span></div>' +
        '<figure><img src="' + g.src + '" alt="' + esc(g.title) + '"><figcaption><b>' + esc(g.title) + "</b><p>" + esc(g.note) + "</p></figcaption></figure>";
      $("[data-prev]", box).onclick = function () { show(cur - 1); };
      $("[data-next]", box).onclick = function () { show(cur + 1); };
      $("[data-x]", box).onclick = function () { box.close(); };
      if (!box.open) box.showModal();
      history.replaceState(null, "", "#" + g.id);
    }
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
    box.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); });
    box.addEventListener("close", function () { history.replaceState(null, "", location.pathname); });
    grid.addEventListener("click", function (e) {
      var b = e.target.closest("button.g-item"); if (!b) return;
      show(imgs.map(function (g) { return g.id; }).indexOf(b.getAttribute("data-id")));
    });
    var hi = imgs.map(function (g) { return g.id; }).indexOf(location.hash.slice(1));
    if (hi > -1) show(hi);

    /* cursor label, fine pointers only */
    if (window.matchMedia("(pointer: fine)").matches) {
      var lab = document.createElement("div"); lab.className = "cursor-label mono"; lab.setAttribute("aria-hidden", "true"); document.body.appendChild(lab);
      grid.addEventListener("pointermove", function (e) {
        var it = e.target.closest(".g-item");
        if (!it) { lab.classList.remove("on"); return; }
        lab.textContent = it.getAttribute("data-cursor"); lab.classList.add("on");
        lab.style.transform = "translate(" + (e.clientX + 16) + "px," + (e.clientY + 16) + "px)";
      });
      grid.addEventListener("pointerleave", function () { lab.classList.remove("on"); });
    }
  }

  function thinking() { $("#ideas").innerHTML = S.thinking.map(ideaHTML).join(""); }

  function talk() {
    var form = $("#talk-form"), intent = "";
    $$('input[name="intent"]').forEach(function (r) {
      r.addEventListener("change", function () {
        intent = r.value; form.hidden = false;
        $("#t-msg").placeholder = r.getAttribute("data-hint");
        $("#intent-echo").textContent = intent;
        if (window.innerWidth < 860) form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#t-name").value.trim(), org = $("#t-org").value.trim(), msg = $("#t-msg").value.trim(), from = $("#t-email").value.trim();
      var subject = intent + (org ? " — " + org : "");
      var body = msg + "\n\n— " + name + (org ? ", " + org : "") + (from ? "\n" + from : "");
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      $("#sent-note").hidden = false;
    });
  }

  if (page === "home") home();
  if (page === "work") work();
  if (page === "lab") lab();
  if (page === "thinking") thinking();
  if (page === "design") design();
  if (page === "talk") talk();
  if (page === "about") nowBlock();

  /* footer links from data */
  $$("[data-linkedin]").forEach(function (a) { a.href = S.linkedin; });
  $$("[data-email]").forEach(function (a) { a.href = "mailto:" + EMAIL; if (a.hasAttribute("data-show")) a.textContent = EMAIL; });

  /* reveal on scroll */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });
})();

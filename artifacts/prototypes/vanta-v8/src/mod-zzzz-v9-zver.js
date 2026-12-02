// The version bar: one row of buttons in the top bar that shows the screen you are on as each version of the study, live.
//   v1    the v1 app (v1.html, prototype-v1.html with its storage kept apart) in a frame over this one, on the same route
//   v2 · Vanta  this app with V3 off: the Vanta round's screens became v2's (mod-zzz-canon.js), so v2 is the Vanta app
//   V3    this app (the default)
//   Drata this app's Drata screens (the dr-… routes the Drata round built, PA.DRBA): a page that has one opens it, and every
//         click inside them is live; a page with none stays V3 under a note that lists the Drata screens
//   Canvas Kit  this app (V3) in Canvas Kit's look: its tokens, Roboto, pill buttons and blueberry tabs (html.ver-ck in the CSS),
//         so every page, click and edit is live
//   New   the v10 copy built to Joe's Board picks (new.html, artifacts/prototypes/vanta-v10/prototype.html) in a frame
//   v4    New with its work-first layer on (v4.html: the same build with window.PA_V4 set, mod-zzzzzz-v4-work.js): My work as a
//         queue by verb, Controls as a table with the record beside it, Evidence review, one change bar, History and comments
// A frame opens on the route you are on and stays alive while you switch away; leaving it brings this app to where you went.
// The choice is kept for the visit (sessionStorage "pa-ver"). Nothing of v2 or V3 changes.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.h) return;
  const esc = PA.h.esc;
  const KEY = "pa-ver";
  const VERS = [["v1", "v1"], ["v2", "v2 · Vanta"], ["v3", "V3"], ["drata", "Drata"], ["ck", "Canvas Kit"], ["new", "New"], ["v4", "v4 · Work"]];
  const NAME = Object.fromEntries(VERS);
  const FRAMES = { v1: "v1.html", new: "new.html", v4: "v4.html" };
  // ver_frames.py writes the framed copies at publish; a checkout served without them opens the apps they are built from
  // ?ns= keeps each fallback app's storage apart from this one's, as ver_frames.py's prefix does
  const FALLBACK = { v1: "prototype-v1.html?ns=v1", new: "../vanta-v10/prototype.html?ns=v10", v4: "../vanta-v10/prototype.html?ns=v4&v4=1" };
  const fallBack = (f, v) => { if (f.dataset.verFallback) return; f.dataset.verFallback = "1"; f.src = `${FALLBACK[v]}#${raw()}`; };
  const OFF = { v2: 1 }; // the version that is this app with V3 off
  const TIP = { v1: "The v1 app", v2: "The v2 app: the Vanta round's screens, V3 off", v3: "This app", drata: "The Drata round's screens, live", ck: "This app in Workday Canvas Kit's look", new: "The new version, built to your Board picks", v4: "Work-first: queues, edits in place, a change bar with history, comments" };
  let ver = "v3";
  try { ver = sessionStorage.getItem(KEY) || "v3"; } catch (e) { /* private mode: V3 */ }
  if (ver === "vanta") ver = "v2"; // Vanta and v2 were two buttons for one app
  if (!NAME[ver]) ver = "v3";
  const raw = () => (location.hash || "#home").slice(1);
  const cur = () => { try { return decodeURIComponent(raw()); } catch (e) { return raw(); } };

  // ——— Drata: the live dr-… screens, by the route they redo ———
  const DR = () => ((PA.DRBA && PA.DRBA.pairs) || []).filter((p) => p.current && p.current.route && p.after && p.after.route);
  const isDr = (r) => /^dr-/.test(r);
  function drOf(r) {
    if (isDr(r)) return r;
    const was = PA.v3.wasOf ? PA.v3.wasOf(r) : null, p = DR().find((x) => x.current.route === r || (was && x.current.route === was));
    return p ? p.after.route : null;
  }
  const backOf = (r) => { const p = DR().find((x) => x.after.route === r); return p ? p.current.route : null; };
  const drList = () => { const seen = new Set(); return DR().filter((p) => !seen.has(p.after.route) && seen.add(p.after.route)).map((p) => ({ route: p.after.route, title: p.title })); };

  const has = (v, r) => (v === "drata" ? !!drOf(r) : true);

  // ——— The bar ———
  function bar() {
    const top = document.querySelector("#proto .top"); if (!top) return;
    let b = document.getElementById("verbar");
    if (!b) {
      b = document.createElement("div"); b.id = "verbar"; b.className = "verbar"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "Show this screen as");
      const anchor = document.getElementById("v3chip") || top.querySelector(".avatar");
      top.insertBefore(b, anchor || null);
    }
    const r = raw();
    b.innerHTML = `<span class="verbar-l">Version</span><span class="verbar-s">${VERS.map(([k, l]) => {
      const n = has(k, r), tip = n ? TIP[k] : `No ${l} version of this screen`;
      return `<button type="button" class="verbar-b${n ? "" : " is-none"}" data-ver="${k}" aria-pressed="${k === ver}" title="${esc(tip)}">${esc(l)}</button>`;
    }).join("")}</span>`;
    const chip = document.getElementById("v3chip"); if (chip && chip.previousElementSibling !== b) top.insertBefore(b, chip);
    // the chosen version stays in view where the bar scrolls (a phone)
    const sc = b.querySelector(".verbar-s"), on = b.querySelector('[aria-pressed="true"]');
    if (sc && on && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, on.offsetLeft - (sc.clientWidth - on.offsetWidth) / 2);
  }

  // ——— Another app in a frame (v1, New) ———
  const frameOf = (v) => document.querySelector(`#verframes iframe[data-ver-frame="${v}"]`);
  const frameRoute = (f) => { try { return (f.contentWindow.location.hash || "").slice(1); } catch (e) { return ""; } };
  function frames() {
    const shell = document.getElementById("shell"); if (!shell) return;
    let box = document.getElementById("verframes");
    document.documentElement.classList.toggle("ver-framed", !!FRAMES[ver]);
    if (!FRAMES[ver]) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement("section"); box.id = "verframes"; box.className = "verframes"; document.body.appendChild(box); }
    box.hidden = false; place(); box.setAttribute("aria-label", `${NAME[ver]}, the full app`);
    let f = frameOf(ver);
    if (!f) {
      f = document.createElement("iframe"); f.dataset.verFrame = ver; f.className = "verframe"; f.title = `${NAME[ver]}: the full app`;
      f.src = `${FRAMES[ver]}#${raw()}`; box.appendChild(f);
      const v = ver;
      try { fetch(FRAMES[v], { method: "HEAD" }).then((r) => { if (!r.ok) fallBack(f, v); }, () => { /* file://: the load check below decides */ }); } catch (e) { /* no fetch */ }
      f.addEventListener("load", () => { let ok = true; try { ok = !!f.contentWindow.PA; } catch (e) { /* another origin: leave it */ } if (!ok) fallBack(f, v); });
    } else if (frameRoute(f) !== raw()) { try { f.contentWindow.location.hash = raw(); } catch (e) { /* the frame keeps its page */ } }
    box.querySelectorAll("iframe[data-ver-frame]").forEach((x) => { x.hidden = x !== f; });
  }

  // the frame fills the window under this app's top bar (over its phone tab bar too: the framed app has its own)
  function place() {
    const box = document.getElementById("verframes"), top = document.querySelector("#proto .top"); if (!box || box.hidden) return;
    box.style.top = `${Math.max(0, Math.round(top ? top.getBoundingClientRect().bottom : 0))}px`;
  }

  // ——— Canvas Kit: this app in its look (Roboto is fetched the first time) ———
  function skin() {
    const on = ver === "ck";
    document.documentElement.classList.toggle("ver-ck", on);
    if (on && !document.getElementById("ver-ck-font")) {
      const l = document.createElement("link"); l.id = "ver-ck-font"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap";
      document.head.appendChild(l);
    }
  }

  // ——— Drata's note, on a page it has no screen for ———
  let listOpen = false;
  function note() {
    const shell = document.getElementById("shell"); if (!shell) return;
    let n = document.getElementById("vernote");
    if (ver !== "drata" || isDr(raw())) { if (n) n.remove(); listOpen = false; return; }
    if (!n) { n = document.createElement("div"); n.id = "vernote"; n.className = "vernote"; n.setAttribute("role", "status"); shell.appendChild(n); }
    const t = drOf(raw()), L = drList();
    n.innerHTML = t
      ? `<span>This is V3's page. Drata has its own.</span><a class="vernote-a" href="#${esc(t)}">Open Drata's</a>`
      : `<span>Drata has no version of this page, so this is V3.</span><button type="button" class="vernote-a" aria-expanded="${listOpen}" data-ver-list>Drata's ${L.length} screens</button>${listOpen ? `<ul class="vernote-list">${L.map((x) => `<li><a href="#${esc(x.route)}">${esc(x.title)}</a></li>`).join("")}</ul>` : ""}`;
  }

  function draw() { try { bar(); frames(); skin(); note(); } catch (e) { /* the app keeps working without the bar */ } }
  function choose(v) {
    if (!NAME[v]) return;
    const from = ver;
    // leaving a frame brings this app to where you went in it
    if (FRAMES[from] && from !== v) { const f = frameOf(from), fr = f ? frameRoute(f) : ""; if (fr && fr !== raw()) { ver = v; try { sessionStorage.setItem(KEY, v); } catch (e) { /* not kept */ } location.hash = fr; } }
    // leaving Drata on one of its screens goes back to the page it redoes
    if (from === "drata" && v !== "drata" && isDr(raw())) { const b = backOf(raw()); if (b) location.hash = b; }
    ver = v; listOpen = false;
    try { sessionStorage.setItem(KEY, v); } catch (e) { /* not kept */ }
    if (OFF[v] && PA.v3.on()) PA.v3.set(false);
    else if (!OFF[v] && !PA.v3.on()) PA.v3.set(true);
    if (v === "drata") { const t = drOf(raw()); if (t && t !== raw()) location.hash = t; }
    draw();
  }
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const b = t.closest("[data-ver]"); if (b) { e.preventDefault(); choose(b.dataset.ver); return; }
    const l = t.closest("[data-ver-list]"); if (l) { e.preventDefault(); listOpen = !listOpen; note(); return; }
    // V3's own Back to v2 switch keeps the bar in step
    if (t.closest("[data-v3-set]")) setTimeout(() => { ver = PA.v3.on() ? (OFF[ver] ? "v3" : ver) : (OFF[ver] ? ver : "v2"); try { sessionStorage.setItem(KEY, ver); } catch (err) { /* not kept */ } draw(); }, 0);
  });
  // in Drata, moving to a page it redoes opens its screen, except to the page a Drata screen redoes (its See current stays on V3's)
  const sameAs = (dr, r) => DR().some((x) => x.after.route === dr && x.current.route === r);
  let was = raw();
  window.addEventListener("hashchange", () => {
    const r = raw(), prev = was; was = r; listOpen = false;
    if (ver === "drata" && !isDr(r) && !(isDr(prev) && sameAs(prev, r))) { const t = drOf(r); if (t) { location.replace("#" + t); return; } }
    setTimeout(draw, 0);
  });
  window.addEventListener("v3change", (e) => { const on = !!(e.detail && e.detail.on); if (!on && !OFF[ver]) ver = "v2"; else if (on && OFF[ver]) ver = "v3"; draw(); });
  window.addEventListener("resize", place);
  const start = () => {
    // the visit opens where it was left: v2 switches the live app off, every other version keeps V3 on
    if (OFF[ver] && PA.v3.on()) PA.v3.set(false, { redraw: false });
    else if (!OFF[ver] && !PA.v3.on()) PA.v3.set(true); // V3 saved off from an earlier visit: the version shown is the one named
    draw();
  };
  if (PA.v3.ready) PA.v3.ready(start); else setTimeout(start, 0);
  PA.ver = { get: () => ver, set: choose, drOf: () => drOf(raw()) };
})();

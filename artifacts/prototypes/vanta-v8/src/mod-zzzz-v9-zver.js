// The version bar: one row of buttons in the top bar that shows the screen you are on as each version of the study draws it.
// v1 (the v1 screenshot, ba/<id>-v1.png), v2 and V3 (the live app, V3 off or on), Drata (its after-screenshot, dr/aft-<id>.jpg,
// and the Board's Drata mockups), Vanta (the screen drawn closer to Vanta, ba/<id>-after.png, and the Board's Vanta mockups),
// Canvas Kit (its live mockup, PA.ckba) and New (the Board's screens drawn with Joe's picks, the v10 copy's look).
// V3 is the default. v2 and V3 switch the live app; every other version covers the app with that version of the screen, matched by
// the route (or the v2 route a V3 page replaces), else the nearest screen of the same kind, else a list of the screens it has.
// The choice is kept for the visit (sessionStorage "pa-ver"). Nothing of v2 or V3 changes.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.h) return;
  const esc = PA.h.esc;
  const KEY = "pa-ver", W = 1440;
  const VERS = [["v1", "v1"], ["v2", "v2"], ["v3", "V3"], ["drata", "Drata"], ["vanta", "Vanta"], ["ck", "Canvas Kit"], ["new", "New"]];
  const NAME = Object.fromEntries(VERS);
  let ver = "v3";
  try { ver = sessionStorage.getItem(KEY) || "v3"; } catch (e) { /* private mode: V3 */ }
  if (!NAME[ver]) ver = "v3";
  let pick = 0; // which of several versions of one screen is shown

  // Joe's Board picks as the v10 copy bakes them in (mod-zzzzz-v10-1over.js), over the Board's recommendations.
  const PICKS = {
    accent: "blue", approval: "card", avatar: "both", banner: "tint", bulk: "bar", card: "flat", cbreak: "stack", cdue: "cols", cell: "one",
    chip: "pill", cmatrix: "dots", codes: "drata", comment: "thread", comments: "console", corners: "ck", counts: "none", cstat: "ring",
    dborder: "ck", dcrumb: "ck", ddiv: "ck", density: "dense", details: "rail", dhead: "semi", dialog: "ck", dicon: "ck", dicsz: "ck",
    dink: "ck", dlabel: "caps", dline: "tight", dmuted: "light", dnum: "ck", dsat: "ck", dsel: "ck", dshadow: "ck", dsize: "xs",
    dspace: "tight", dtemp: "ck", dtrack: "titles", edit: "popover", empty: "dash", emptyres: "ck", facts: "cols", heading: "drata",
    hover: "card", inputs: "ck", late: "icon", lcard: "vanta", lgroup: "band", link: "blue", lpage: "num", lpills: "pills", lview: "grouped",
    menu: "ck", nav: "light", noowner: "dashed", open: "v3", overview: "band", palette: "ck", panel: "side", planprog: "bar",
    popover: "checks", progress: "ladder", ractions: "menu", related: "cards", rrenew: "days", sbrk: "status", scount: "summary",
    snext: "side", sover: "dash", status: "ck", stodo: "vanta", surface: "drata", tabs: "thin", toast: "ck", toolbar: "v3", top: "v3",
    topbar: "search", type: "drata", wcheck: "vanta", width: "full", wnext: "num", xdiff: "split", xedit: "drop", xkeys: "menu",
    xnote: "panel", xtime: "gantt", xviews: "drop",
  };
  const picks = () => Object.assign({}, PA.board && PA.board.picks ? PA.board.picks() : {}, PICKS);
  const boardScreen = (id) => (PA.dirba ? PA.dirba.draw(id, picks()) : "");

  // ——— What each version has, by route ———
  // An entry: { route, title, img } (a screenshot) or { route, title, draw } (a mockup drawn when shown).
  const once = (f) => { let v = null; return () => v || (v = f()); };
  const dirbaTitle = (id) => ((PA.dirba && PA.dirba.list().find((x) => x[0] === id)) || [, id])[1];
  const mock = (routes, id) => routes.map((route) => ({ route, title: dirbaTitle(id), draw: () => boardScreen(id), id }));
  const SRC = {
    v1: once(() => ((PA.BA2 && PA.BA2.pairs) || []).filter((p) => p.v1 && p.route).map((p) => ({ route: p.route, title: p.title, img: p.v1 }))),
    vanta: once(() => [].concat(
      ...((PA.BA && PA.BA.pairs) || []).filter((p) => p.after && p.route).map((p) => [p.route].concat(p.also || []).map((route) => ({ route, title: `${p.title}, drawn closer to Vanta`, img: p.after }))),
      mock(["controls"], "tctl"), mock(["home", "overview"], "tfam"), mock(["evidence"], "tevi"), mock(["requirements"], "treq"), mock(["poam", "findings-poam"], "tpoam"))),
    drata: once(() => [].concat(
      ((PA.DRBA && PA.DRBA.pairs) || []).filter((p) => p.current && p.current.route && !p.new).map((p) => ({ route: p.current.route, title: `${p.title}, as Drata draws it`, img: p.aft || `dr/aft-${p.id}.jpg` })),
      mock(["assessment--exp", "assessments"], "taud"), mock(["risks"], "trsk"), mock(["assessment--chk-stig", "checks"], "tchk"), mock(["overview"], "tins"))),
    ck: once(() => ((PA.ckba && PA.ckba.meta) || []).filter((m) => m.route && m.now !== false).map((m) => ({ route: m.route, title: m.title, draw: () => PA.ckba.draw(m.id) }))),
    new: once(() => [].concat(
      mock(["system"], "ssys"), mock(["controls"], "sctl"), mock(["requirements"], "sreq"), mock(["evidence"], "sevi"), mock(["documents", "policies"], "sdoc"),
      mock(["assessments"], "sasm"), mock(["findings"], "zdash"), mock(["findings-issues"], "zlist"), mock(["risks"], "srsk"), mock(["poam", "findings-poam"], "spoam"),
      mock(["authorization"], "sauth"), mock(["overview", "home"], "overview"), mock(["control--AC-17(4)"], "control"), mock(["programs"], "programs"))),
  };
  const cur = () => decodeURIComponent((location.hash || "#home").slice(1));
  const kind = (r) => String(r || "").split(/--|-|@/)[0];
  // The versions of the screen at route r: exact (r, or the v2 page a V3 page replaces) first, else the nearest of the same kind.
  function versionsOf(v, r) {
    const L = SRC[v] ? SRC[v]() : [], was = PA.v3.wasOf ? PA.v3.wasOf(r) : null;
    const exact = L.filter((x) => x.route === r || (was && x.route === was));
    if (exact.length) return { items: exact, near: false };
    const k = kind(r), near = L.filter((x) => kind(x.route) === k || (was && kind(x.route) === kind(was)));
    return { items: near, near: near.length > 0 };
  }

  // ——— The bar ———
  function bar() {
    const top = document.querySelector("#proto .top"); if (!top) return;
    let b = document.getElementById("verbar");
    if (!b) {
      b = document.createElement("div"); b.id = "verbar"; b.className = "verbar"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "Show this screen as");
      const anchor = document.getElementById("v3chip") || top.querySelector(".avatar");
      top.insertBefore(b, anchor || null);
    }
    const r = cur();
    b.innerHTML = `<span class="verbar-l">Version</span><span class="verbar-s">${VERS.map(([k, l]) => {
      const live = k === "v2" || k === "v3", n = live ? 1 : versionsOf(k, r).items.length;
      return `<button type="button" class="verbar-b${n ? "" : " is-none"}" data-ver="${k}" aria-pressed="${k === ver}"${n ? "" : ` title="No ${esc(l)} version of this screen"`}>${esc(l)}</button>`;
    }).join("")}</span>`;
    const chip = document.getElementById("v3chip"); if (chip && chip.previousElementSibling !== b) top.insertBefore(b, chip);
    // the chosen version stays in view where the bar scrolls (a phone)
    const sc = b.querySelector(".verbar-s"), on = b.querySelector('[aria-pressed="true"]');
    if (sc && on && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, on.offsetLeft - (sc.clientWidth - on.offsetWidth) / 2);
  }

  // ——— The pane over the app ———
  function pane() {
    const shell = document.getElementById("shell"); if (!shell) return;
    let p = document.getElementById("verpane");
    if (ver === "v2" || ver === "v3") { if (p) p.remove(); shell.classList.remove("ver-covered"); return; }
    if (!p) { p = document.createElement("section"); p.id = "verpane"; p.className = "verpane"; p.tabIndex = -1; shell.appendChild(p); }
    shell.classList.add("ver-covered");
    const r = cur(), { items, near } = versionsOf(ver, r), name = NAME[ver];
    p.setAttribute("aria-label", `${name} version of this screen`);
    if (!items.length) {
      const L = SRC[ver] ? SRC[ver]() : [], seen = new Set(), list = L.filter((x) => !seen.has(x.route) && seen.add(x.route));
      p.innerHTML = `<div class="verpane-h"><h2>No ${esc(name)} version of this screen</h2><p>${esc(name)} has ${list.length} screens. Open one, or go back to V3.</p>
        <div class="verpane-acts"><button type="button" class="btn" data-ver="v3">Back to V3</button></div></div>
        <ul class="verpane-list">${list.map((x) => `<li><a href="#${esc(x.route)}">${esc(x.title)}</a></li>`).join("")}</ul>`;
      return;
    }
    if (pick >= items.length) pick = 0;
    const it = items[pick];
    const body = it.img ? `<img class="verpane-img" src="${esc(it.img)}" alt="${esc(it.title)}">` : `<div class="verpane-fit" data-ver-fit>${it.draw()}</div>`;
    p.innerHTML = `<div class="verpane-h"><h2>${esc(it.title)}</h2><p>${esc(name)}${near ? ", the nearest screen of this kind" : ""}${it.img ? " · a screenshot" : " · a mockup"}${items.length > 1 ? ` · ${pick + 1} of ${items.length}` : ""}</p>
      <div class="verpane-acts">${items.length > 1 ? items.map((x, i) => `<button type="button" class="btn sm" data-ver-pick="${i}" aria-pressed="${i === pick}">${i + 1}</button>`).join("") : ""}<button type="button" class="btn sm" data-ver="v3">Back to V3</button></div></div>
      <div class="verpane-stage">${body}</div>`;
    if (!it.img) {
      // a mockup is inert: it shows, it does not navigate
      p.querySelectorAll(".verpane-fit a[href]").forEach((a) => a.removeAttribute("href"));
      fit();
    }
  }
  function fit() {
    const el = document.querySelector("[data-ver-fit]"); if (!el) return;
    const app = el.firstElementChild; if (!app) return;
    const z = Math.min(1, el.clientWidth / W);
    app.style.transformOrigin = "0 0"; app.style.transform = z < 1 ? `scale(${z})` : ""; app.style.width = W + "px";
    el.style.height = `${Math.ceil(app.offsetHeight * z)}px`;
  }

  function draw() { try { bar(); pane(); } catch (e) { /* the app keeps working without the bar */ } }
  function choose(v) {
    if (!NAME[v]) return;
    ver = v; pick = 0;
    try { sessionStorage.setItem(KEY, v); } catch (e) { /* not kept */ }
    if (v === "v2" && PA.v3.on()) PA.v3.set(false);
    else if (v !== "v2" && !PA.v3.on()) PA.v3.set(true);
    draw();
    const p = document.getElementById("verpane"); if (p) p.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const b = t.closest("[data-ver]"); if (b) { e.preventDefault(); choose(b.dataset.ver); return; }
    const k = t.closest("[data-ver-pick]"); if (k) { e.preventDefault(); pick = +k.dataset.verPick || 0; pane(); }
    // V3's own Back to v2 switch keeps the bar in step
    if (t.closest("[data-v3-set]")) setTimeout(() => { ver = PA.v3.on() ? (ver === "v2" ? "v3" : ver) : "v2"; try { sessionStorage.setItem(KEY, ver); } catch (err) { /* not kept */ } draw(); }, 0);
  });
  window.addEventListener("hashchange", () => { pick = 0; setTimeout(draw, 0); });
  window.addEventListener("v3change", (e) => { const on = !!(e.detail && e.detail.on); if (!on && ver !== "v2") ver = "v2"; else if (on && ver === "v2") ver = "v3"; draw(); });
  window.addEventListener("resize", fit);
  const start = () => {
    // the visit opens where it was left: v2 switches the live app off, every other version keeps V3 on
    if (ver === "v2" && PA.v3.on()) PA.v3.set(false, { redraw: false });
    draw();
  };
  if (PA.v3.ready) PA.v3.ready(start); else setTimeout(start, 0);
  PA.ver = { get: () => ver, set: choose, versionsOf: (v) => versionsOf(v, cur()) };
})();

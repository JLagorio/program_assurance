// About › Before & after › Board (route before-after-board): the design broken into parts and built back up. Atoms first
// (surfaces, type, buttons, statuses, cards, empty values, table cells), then parts made of them (the toolbar, how a row
// opens, a record's top, a control's progress, comments, an overview), then the screens assembled from the recommended
// picks (PA.dirba, mod-zzzz-v8-direction.js). Each row is one small choice: the versions side by side, the recommendation
// chosen until the reader taps another. A pick is saved in the artifact's db collection "feedback" as pick~<row>
// ({ kind: "pick", row, pick, at }), or in this browser's localStorage when the db cannot be reached. Mockups only.
(function () {
  const PA = window.PA; if (!PA || !PA.S || !PA.ckkit) return;
  const { S, ROUTE_NAV, h } = PA;
  const { esc, header } = h;
  const K = PA.ckkit;
  const ROUTE = "before-after-board";
  const LS = "pa-board-picks";

  // ——— The three looks a variant is drawn in ———
  const today = (x) => `<div class="bd-v bd-today">${x}</div>`;
  const ck = (x) => `<div class="ck-app bd-v bd-ck">${x}</div>`;
  const flat = (x) => `<div class="ck-app dir bd-v bd-ck">${x}</div>`;
  const tpill = (t) => h.pill("status", t);
  const kbtn = K.btn, kst = K.status;

  // ——— The rows ———
  const ROWS = [
    // Atoms
    { id: "surface", g: "Atoms", t: "Page and surfaces", rec: "ck", o: [
      ["today", "Today", today(`<div class="bd-page bd-page-w"><div class="card bd-card-s"></div><div class="card bd-card-s"></div></div>`)],
      ["ck", "Canvas Kit", flat(`<div class="bd-page bd-page-s"><div class="ck-card bd-card-s"></div><div class="ck-card bd-card-s"></div></div>`)]] },
    { id: "type", g: "Atoms", t: "Type", rec: "ck", o: [
      ["today", "Today", today(`<div class="bd-type"><b>Privileged Commands and Access</b><span>Remote privileged access exists on two paths.</span></div>`)],
      ["ck", "Canvas Kit", flat(`<div class="bd-type"><b>Privileged Commands and Access</b><span>Remote privileged access exists on two paths.</span></div>`)]] },
    { id: "button", g: "Atoms", t: "Buttons", rec: "ck", o: [
      ["today", "Today", today(`<div class="bd-row"><span class="btn ink">Create risk</span><span class="btn">Cancel</span></div>`)],
      ["ck", "Canvas Kit", flat(`<div class="bd-row">${kbtn("Create risk", "primary")}${kbtn("Cancel", "secondary")}</div>`)]] },
    { id: "status", g: "Atoms", t: "Status badges", rec: "ck", o: [
      ["today", "Today", today(`<div class="bd-row">${tpill("Satisfied")}${tpill("Partially satisfied")}${tpill("Not assessed")}</div>`)],
      ["ck", "Canvas Kit", flat(`<div class="bd-row">${kst("Satisfied")}${kst("Partially satisfied")}${kst("Not assessed")}</div>`)]] },
    { id: "card", g: "Atoms", t: "Cards", rec: "flat", o: [
      ["today", "Today", today(`<div class="bd-pad"><div class="card"><div class="t">Controls satisfied</div><div class="big num">41%</div></div></div>`)],
      ["shadow", "Canvas Kit", ck(`<div class="bd-pad bd-page-s">${K.card("Controls satisfied", `<b class="bd-big">41%</b>`)}</div>`)],
      ["flat", "Canvas Kit, flat", flat(`<div class="bd-pad bd-page-s">${K.card("Controls satisfied", `<b class="bd-big">41%</b>`)}</div>`)]] },
    { id: "empty", g: "Atoms", t: "An empty value", rec: "dash", o: [
      ["words", "In words", flat(`<dl class="dir-dl bd-dl"><div><dt>Owner</dt><dd>${K.avatar("")}</dd></div><div><dt>Due</dt><dd>${K.muted("No due date")}</dd></div></dl>`)],
      ["dash", "A dash (v2, Vanta)", flat(`<dl class="dir-dl bd-dl"><div><dt>Owner</dt><dd>${K.muted("—")}</dd></div><div><dt>Due</dt><dd>${K.muted("—")}</dd></div></dl>`)]] },
    { id: "cell", g: "Atoms", t: "A table cell", rec: "one", o: [
      ["two", "Two lines", flat(`<table class="ck-table bd-tbl"><thead><tr><th>Control</th></tr></thead><tbody><tr><td><span class="ck-t2"><span class="ck-t2a">AC-2 Account Management</span><span class="ck-t2b">Implementation not written</span></span></td></tr></tbody></table>`)],
      ["one", "One value", flat(`<table class="ck-table bd-tbl"><thead><tr><th>Control</th><th>Name</th></tr></thead><tbody><tr><td>${K.code("AC-2")}</td><td><span class="ck-link">Account Management</span></td></tr></tbody></table>`)]] },
    // Parts
    { id: "toolbar", g: "Parts", t: "Above a table", rec: "v3", o: [
      ["v2", "v2", flat(`<div class="bd-stack"><span class="ck-muted">560 controls · 14 with no requirement</span><div class="bd-row">${K.pill("Past due", 27)}${K.pill("No owner", 173)}</div><div class="bd-row">${K.search("Find controls")}${K.select("Status")}</div></div>`)],
      ["v3", "V3", flat(`<div class="bd-row">${K.search("Find controls")}<span class="dir-view on">All<span>560</span></span><span class="dir-view">No evidence<span>185</span></span>${kbtn("Add", "primary", "plus", "sm")}</div>`)]] },
    { id: "open", g: "Parts", t: "Clicking a row", rec: "v3", o: [
      ["v2", "v2: opens a preview", flat(`<div class="bd-flow"><span class="bd-chip">Row</span>${K.ic("right")}<span class="bd-chip">Preview</span>${K.ic("right")}<span class="bd-chip">Page</span></div>`)],
      ["v3", "V3: opens the page; the eye previews", flat(`<div class="bd-flow"><span class="bd-chip">Row</span>${K.ic("right")}<span class="bd-chip">Page</span></div><div class="bd-flow"><span class="bd-chip">Eye</span>${K.ic("right")}<span class="bd-chip">Preview</span></div>`)]] },
    { id: "top", g: "Parts", t: "A record's top", rec: "v3", o: [
      ["ck", "Banner under the title", flat(`<div class="bd-stack"><b class="bd-h">Privileged Commands and Access</b><div class="ck-banner">${K.ic("dot")}<div>Expanded control set assessment holds it.</div></div>${K.tabs([["Overview"], ["Objectives", 5]], "Overview")}</div>`)],
      ["console", "Console (GitHub)", flat(`<div class="bd-stack"><b class="bd-h">Privileged Commands and Access</b><div class="bd-row">${kst("Not assessed")}<span class="ck-muted">Unassigned · NIST High</span></div>${K.tabs([["Overview"], ["Objectives", 5]], "Overview")}</div>`)],
      ["v3", "V3: title, then tabs", flat(`<div class="bd-stack"><b class="bd-h">Privileged Commands and Access</b>${K.tabs([["Overview"], ["Objectives", 5]], "Overview")}</div>`)]] },
    { id: "progress", g: "Parts", t: "Where a control stands", rec: "ladder", o: [
      ["rings", "Rings and bars (v2)", flat(`<div class="bd-row">${K.ring(5, 5)}<span class="ck-muted">objectives with evidence</span></div>${K.bar(41)}`)],
      ["console", "Readiness box (GitHub)", flat(`<div class="bd-ready">${K.ic("alert")}<b>Not ready for a determination</b></div><div class="bd-row"><span class="ck-muted">Checks 2 failing</span><span class="ck-muted">Sign-offs 1 of 3</span></div>`)],
      ["ladder", "Status ladder (the app)", flat(`<ol class="dir-ladder bd-ladder">${[["Requirement", "done"], ["Evidence", "done"], ["Assessed", "now"], ["Satisfied", "todo"]].map(([t, s]) => `<li class="${s}"><span class="dir-ld-i">${s === "done" ? K.ic("check") : ""}</span><b>${t}</b><span></span></li>`).join("")}</ol>`)]] },
    { id: "comments", g: "Parts", t: "Comments and activity", rec: "section", o: [
      ["tab", "An Activity tab (v2)", flat(`${K.tabs([["Overview"], ["Activity"]], "Activity")}<div class="bd-line"><b>D. Okafor</b> judged 5 objectives</div>`)],
      ["console", "A long timeline (GitHub)", flat(`<div class="bd-cbox"><b>Marcus Ryde</b> <span class="ck-muted">commented</span><p>Is AC-17(4) going to be published before PDR?</p><span class="bd-react">👍 2</span></div><div class="bd-line"><b>D. Okafor</b> judged 5 objectives</div>`)],
      ["section", "A section on the record (the app)", flat(`<div class="dir-comp"><span class="ck-av ck-av-me">IS</span><span class="ck-input dir-comp-in"><span class="ck-muted">Comment</span></span></div><div class="bd-line"><b>D. Okafor</b> judged 5 objectives</div>`)]] },
    { id: "overview", g: "Parts", t: "A program's overview", rec: "band", o: [
      ["blocks", "Many blocks (today)", flat(`<div class="bd-grid3">${Array.from({ length: 9 }, () => `<i class="bd-blk"></i>`).join("")}</div>`)],
      ["band", "One band and one chart (Vanta)", flat(`<div class="dir-stats bd-stats">${[["41%", "Satisfied"], ["43", "Issues"], ["40", "Risks"]].map(([v, l]) => `<div class="dir-stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div><div class="dir-strip"><i class="dir-m-sat" style="flex:227"></i><i class="dir-m-part" style="flex:48"></i><i class="dir-m-na" style="flex:86"></i><i class="dir-m-ne" style="flex:185"></i></div>`)]] },
  ];
  const SCREENS = [["overview", "Program overview"], ["control", "Control record"], ["controls", "Controls"], ["checks", "Monitoring checks"], ["phone", "On a phone"]];

  // ——— Picks: the db's feedback collection, else this browser ———
  // A pick is pending until its own write lands: a snapshot never replaces it, and the db's copy is written again once
  // the collection answers (a pick made while it was resolving, or after a failed write, is not lost).
  const PEND = "pa-board-pending";
  const picks = {}; const pending = {};
  let col = null, mode = "loading", replayed = false;
  try { Object.assign(picks, JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) { /* none kept */ }
  try { Object.assign(pending, JSON.parse(localStorage.getItem(PEND) || "{}")); } catch (e) { /* none kept */ }
  Object.keys(pending).forEach((r) => { picks[r] = pending[r].pick; });
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(picks)); localStorage.setItem(PEND, JSON.stringify(pending)); } catch (e) { /* not kept */ } };
  async function write(row) {
    const p = pending[row]; if (!p || !col) return;
    try {
      await col.doc(`pick~${row}`).set({ kind: "pick", row, pick: p.pick, at: p.at });
      if (pending[row] && pending[row].at === p.at) { delete pending[row]; saveLocal(); }
    } catch (e) { mode = "local"; redraw(row); }
  }
  async function init() {
    const c = window.claude;
    if (!c || typeof c.use !== "function") { mode = "local"; return; }
    try {
      const db = await c.use("db"); if (!db) { mode = "local"; return; }
      col = db.collection("feedback");
      col.onSnapshot((snap) => {
        snap.docs.forEach((d) => { const v = d.data(); if (v && v.kind === "pick" && v.row && !pending[v.row]) picks[v.row] = v.pick; });
        mode = "db"; saveLocal(); redraw();
        if (!replayed) { replayed = true; Object.keys(pending).forEach(write); }
      }, () => { col = null; mode = "local"; redraw(); });
    } catch (e) { mode = "local"; }
  }
  async function choose(row, pick) {
    picks[row] = pick; pending[row] = { pick, at: new Date().toISOString() }; saveLocal(); redraw(row);
    await write(row);
  }
  const chosen = (r) => picks[r.id] || r.rec;

  // ——— Drawing ———
  function row(r) {
    const on = chosen(r);
    return `<section class="bd-r" id="bd-${r.id}"><h4>${esc(r.t)}</h4>
      <div class="bd-opts" role="radiogroup" aria-label="${esc(r.t)}">${r.o.map(([k, name, html]) => `<button type="button" class="bd-opt${k === on ? " on" : ""}" role="radio" aria-checked="${k === on}" data-bd="${r.id}:${k}">
        <span class="bd-opt-h"><span class="bd-dot" aria-hidden="true"></span><span>${esc(name)}</span>${k === r.rec ? `<span class="bd-rec">Recommended</span>` : ""}</span>
        <span class="bd-opt-b">${html}</span></button>`).join("")}</div></section>`;
  }
  const kept = () => ROWS.filter((r) => chosen(r) === r.rec).length;
  const store = () => (mode === "db" ? "Saved to the artifact" : mode === "local" ? "Saved on this device" : "");
  function draw() {
    const tabsHtml = S["before-after"] ? (() => { const t = document.createElement("template"); t.innerHTML = S["before-after"](); const el = t.content.querySelector(".ba-tabs"); if (el) el.querySelectorAll('[role="tab"]').forEach((x) => { const sel = x.dataset.go === ROUTE; x.setAttribute("aria-selected", String(sel)); x.classList.toggle("on", sel); }); return el ? el.outerHTML : ""; })() : "";
    setTimeout(fit, 0);
    const groups = [...new Set(ROWS.map((r) => r.g))];
    return `<div class="main ba bd">${header("Before, v1, v2 and V3", `<span class="num">${ROWS.length} choices</span><span class="num" id="bd-kept">${kept()} recommended</span><span id="bd-store">${store()}</span>`, "")}${tabsHtml}
      <h2 class="bd-h2">Board</h2>
      ${groups.map((g) => `<h3 class="bd-g">${esc(g)}</h3>${ROWS.filter((r) => r.g === g).map(row).join("")}`).join("")}
      <h3 class="bd-g">Screens</h3>
      <p class="bd-note">Built from the recommended picks.</p>
      ${SCREENS.map(([id, t]) => `<section class="bd-s"><h4>${esc(t)}</h4><div class="ckba-fit" data-bd-fit>${PA.dirba ? PA.dirba.draw(id) : ""}</div></section>`).join("")}
    </div>`;
  }
  function redraw(id) {
    const ids = id ? [id] : ROWS.map((r) => r.id);
    ids.forEach((x) => { const el = document.getElementById("bd-" + x); const r = ROWS.find((y) => y.id === x); if (el && r) { const t = document.createElement("template"); t.innerHTML = row(r).trim(); el.replaceWith(t.content.firstElementChild); } });
    const k = document.getElementById("bd-kept"); if (k) k.textContent = `${kept()} recommended`;
    const s = document.getElementById("bd-store"); if (s) s.textContent = store();
  }
  function fit() {
    document.querySelectorAll("[data-bd-fit]").forEach((el) => {
      const app = el.firstElementChild; if (!app) return;
      const z = Math.min(1, el.clientWidth / 1440);
      app.style.transformOrigin = "0 0"; app.style.transform = z < 1 ? `scale(${z})` : "";
      el.style.height = `${Math.ceil(app.offsetHeight * z)}px`;
    });
  }
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bd]"); if (!b) return;
    e.preventDefault(); const [r, k] = b.dataset.bd.split(":"); choose(r, k);
    const n = document.querySelector(`[data-bd="${r}:${k}"]`); if (n) n.focus({ preventScroll: true });
  });

  ROUTE_NAV[ROUTE] = "before-after";
  const g = function () { return draw(); }; g.__v2c = true; S[ROUTE] = g;
  if (PA.BA2 && Array.isArray(PA.BA2.groups) && !PA.BA2.groups.some((x) => x.key === "board")) PA.BA2.groups.unshift({ key: "board", short: "Board", label: "Board", intro: "" });
  PA.board = { count: () => ROWS.length, picks: () => ({ ...picks }) };
  init();
})();

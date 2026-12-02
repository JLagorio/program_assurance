// v4, work-first (Joe, 2 Dec 2026: "a system to do work in: add, edit and link records, make and track changes, collaborate").
// A layer over v10 that does nothing unless the page asks for it: the Flow Study's version bar frames v4.html, which sets
// window.PA_V4 before this app starts (sessionStorage "pa-v4" = "1" does the same). Its six rules:
//   1. lead with the queue: My work opens on what needs doing, by verb, with the action on the row
//   2. edit where you read: owners, mappings, evidence and narratives change in place, through pickers on the field
//   3. list and record side by side: a row opens its record beside the list; ↑ ↓ (or J K) move through the records
//   4. changes are visible: every edit is staged in one change bar (Review, Discard, Save), and each record keeps a History
//   5. people on every record: each record's Activity holds comments with @mentions, its history and who is on it
//   6. numbers become filters: a count is a chip that filters the list it counts
// Pages (WS-X90; another program keeps v10's page): my-work (Home opens it), controls, evidence. Every other page is v10's.
// Saving writes the stores v10 already reads (lane C's ctl.own and setImpl, lane D's mapControl/unmapControl/linkEvidence and
// evd.state, lane E's finding owner), so the v10 pages show the same records. State (PA.v2, cleared by Reset): v4.pending
// [change], v4.log [saved change], v4.cmt { record key: [comment] }. Nothing is seeded: a new visit has no comments or history.
(function () {
  const PA = window.PA;
  if (!PA || !PA.v3 || !PA.v2 || !PA.v3k || !PA.h) return;
  let ON = !!window.PA_V4;
  try { if (sessionStorage.getItem("pa-v4") === "1" || /[?&]v4=1(&|$)/.test(location.search)) ON = true; } catch (e) { /* storage off */ }
  if (!ON) return;
  document.documentElement.classList.add("v4");

  const V3 = PA.v3, V = PA.v2, K = PA.v3k, S = PA.S;
  const esc = PA.h.esc, fmt = PA.h.fmt;
  const ME = "Ingrid Solberg", WSX = "PRG-1090";
  const T0 = (PA.data && PA.data.TODAY) || new Date("2026-11-17T12:00:00");
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const TODAY = iso(T0);
  const now = () => { const d = new Date(); return `${TODAY}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const md = (s) => (s ? new Date(String(s).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "");
  const hm = (s) => (s && s.length > 10 ? new Date(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "");
  const daysFrom = (s) => Math.round((new Date(String(s).slice(0, 10) + "T12:00:00") - new Date(TODAY + "T12:00:00")) / 86400000);
  const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many || one + "s"}`;
  const uid = () => Math.random().toString(36).slice(2, 9);
  const cur = () => (location.hash || "#home").slice(1).replace(/[?].*$/, "");
  const wsx = () => V3.wsx();

  // ——— Session data ———
  const get = (k, d) => { const v = V.get("v4." + k); return v == null ? d : v; };
  const put = (k, v) => V.set("v4." + k, v);
  const pending = () => get("pending", []);
  const log = () => get("log", []);
  const cmts = () => get("cmt", {});

  // ——— Records v10 keeps ———
  const C = () => PA.v3c;
  const fact = (n, ...a) => { try { return V3.fact(n, ...a); } catch (e) { return undefined; } };
  const people = () => { const L = (fact("people", WSX) || []).map((p) => ({ name: p.name, role: p.role || "" })); return L.some((p) => p.name === ME) ? L : L.concat([{ name: ME, role: "" }]); };
  const initials = (n) => String(n || "").replace(/^(Capt|Dr|Mr|Ms)\.\s*/, "").split(/[\s.]+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const avatar = (n, cls = "") => (n ? `<span class="w4-av ${cls}" title="${esc(n)}" aria-hidden="true">${esc(initials(n))}</span>` : "");
  const rowsAll = () => (C() && C().rows ? C().rows() : []);
  const rowOf = (code) => rowsAll().find((r) => r.code === code) || null;
  const reqRec = (id) => fact("requirement", id) || null;
  const reqIds = () => { // the bundled and the system's requirements, then those created in a control's panel or the register
    const a = PA.v3s && PA.v3s.allReqs ? PA.v3s.allReqs() : [], ids = Array.isArray(a) ? a.slice() : Object.keys(a || {});
    const made = fact("createdRequirements") || [], seen = new Set(ids);
    for (const r of made) { const id = r && (r.code || r.id); if (id && !seen.has(id)) { seen.add(id); ids.push(id); } }
    return ids;
  };
  const arts = () => fact("artifacts") || [];
  const art = (id) => fact("artifact", id) || null;
  const findings = () => (PA.v3e && PA.v3e.findings ? PA.v3e.findings() : []);

  const ST = {
    no_requirement: ["No requirement", "bad"], no_evidence: ["No evidence", "warn"], not_assessed: ["Not assessed", "none"],
    other_than_satisfied: ["Other than satisfied", "bad"], partially_satisfied: ["Partially satisfied", "warn"], satisfied: ["Satisfied", "ok"],
  };
  const EVS = { pending: ["To review", "info"], revise: ["Sent back", "warn"], accepted: ["Accepted", "ok"] };
  const SEV = { critical: ["Critical", "bad"], high: ["High", "bad"], moderate: ["Moderate", "warn"], low: ["Low", "none"] };
  const pill = (pair) => (pair ? `<span class="w4-pill t-${pair[1]}"><i aria-hidden="true"></i>${esc(pair[0])}</span>` : "");
  const evState = (s) => EVS[s] || EVS[/accept/i.test(s || "") ? "accepted" : /revis|back/i.test(s || "") ? "revise" : "pending"];

  // ═══════════════════════ Changes: staged, reviewed, saved, kept ═══════════════════════
  // A change: { id, key (one per record and field: a second edit replaces the first), rec, label, field, before, after, op }
  const isOp = (c, t) => c.op && c.op.t === t;
  function stage(ch) {
    let L = pending().filter((c) => c.key !== ch.key);
    // mapping then unmapping the same pair (or the reverse) is no change at all
    if (ch.cancels) { const had = pending().some((c) => c.key === ch.cancels); L = L.filter((c) => c.key !== ch.cancels); if (had) { put("pending", prune(L)); bump(); return; } }
    if (ch.before !== undefined && String(ch.before || "") === String(ch.after || "") && !ch.keepSame) { put("pending", prune(L)); bump(); return; }
    put("pending", prune(L.concat([Object.assign({ id: uid(), at: now() }, ch)])));
    bump();
  }
  const unstage = (id) => { put("pending", prune(pending().filter((c) => c.id !== id))); bump(); };
  // evidence staged through a requirement stands only while that requirement maps the control
  function prune(L) {
    const maps = (code, req) => L.some((c) => isOp(c, "ctl.map") && c.op.code === code && c.op.req === req) ||
      ((C() ? C().reqsOf(code) : []).some((r) => r.id === req) && !L.some((c) => isOp(c, "ctl.unmap") && c.op.code === code && c.op.req === req));
    return L.filter((c) => !isOp(c, "ctl.ev") || maps(c.op.code, c.op.req));
  }
  const stagedOf = (key) => pending().find((c) => c.key === key) || null;

  function apply(op) {
    const own = (code, name) => { const o = Object.assign({}, K.get("ctl.own") || {}); if (name) o[code] = name; else delete o[code]; K.set("ctl.own", o); };
    switch (op.t) {
      case "ctl.owner": own(op.code, op.name); break;
      case "ctl.map": fact("mapControl", op.req, op.code); break;
      case "ctl.unmap": fact("unmapControl", op.req, op.code); break;
      case "ctl.ev": {
        const t = (art(op.art) || {}).title, un = Object.assign({}, K.get("ctl.unev") || {});
        if (t && (un[op.code] || []).includes(t)) { un[op.code] = un[op.code].filter((x) => x !== t); K.set("ctl.unev", un); }
        fact("linkEvidence", op.req, op.art); break;
      }
      case "ctl.unev": {
        // as lane C's own Remove evidence: the citation, then wherever the control keeps the artifact (its walk, its own list, or a mark)
        fact("unlinkEvidence", op.req, op.art);
        const t = (art(op.art) || {}).title || op.art, ch = V.chain, st = (ch && ch.st ? ch.st(op.code) : null) || {};
        const mine = Object.assign({}, K.get("ctl.ev") || {}), un = Object.assign({}, K.get("ctl.unev") || {});
        if ((st.ev === op.art || st.evTitle === t) && ch && ch.put) ch.put(op.code, { ev: null, evTitle: null, evReq: null });
        else if ((mine[op.code] || []).some((x) => x.id === op.art || x.title === t)) { mine[op.code] = mine[op.code].filter((x) => x.id !== op.art && x.title !== t); K.set("ctl.ev", mine); }
        if ((C() ? C().evOf(op.code) : []).some((x) => x.id === op.art || x.title === t)) { un[op.code] = (un[op.code] || []).concat([t]); K.set("ctl.unev", un); }
        break;
      }
      case "ctl.impl": fact("setImpl", op.code, null, { text: op.text }); break;
      case "ev.state": { const s = Object.assign({}, K.get("evd.state") || {}); if (op.state === "pending") delete s[op.id]; else s[op.id] = { state: op.state, at: TODAY, by: ME, note: op.note || "" }; K.set("evd.state", s); break; }
      case "rsk.owner": { // a risk made here lives in the chain record, as lane E's own Assign owner writes it
        const CH = V.chain, L = (CH && (CH.list ? CH.list("risks") : CH.risks ? CH.risks() : [])) || [];
        if (L.some((x) => x.id === op.id)) V.set("chain.risks", L.map((x) => (x.id === op.id ? Object.assign({}, x, { owner: op.name || "" }) : x)));
        else V.set("v3.R.own.risk." + op.id, op.name || ""); break;
      }
      case "req.ev": { // as ctl.ev: relinking lifts a control's mark that hid this artifact
        const t = (art(op.art) || {}).title, un = Object.assign({}, K.get("ctl.unev") || {}); let du = false;
        if (t) for (const code of (reqRec(op.req) || {}).controls || []) if ((un[code] || []).includes(t)) { un[code] = un[code].filter((x) => x !== t); du = true; }
        if (du) K.set("ctl.unev", un);
        fact("linkEvidence", op.req, op.art); break;
      }
      case "req.unev": { // as ctl.unev: the citation, then wherever each control the requirement maps keeps the artifact
        fact("unlinkEvidence", op.req, op.art);
        const t = (art(op.art) || {}).title || op.art, ch = V.chain;
        const mine = Object.assign({}, K.get("ctl.ev") || {}), un = Object.assign({}, K.get("ctl.unev") || {});
        let dm = false, du = false;
        ((reqRec(op.req) || {}).controls || []).forEach((code) => {
          const st = (ch && ch.st ? ch.st(code) : null) || {};
          if ((st.ev === op.art || st.evTitle === t) && ch && ch.put) ch.put(code, { ev: null, evTitle: null, evReq: null });
          else if ((mine[code] || []).some((x) => x.id === op.art || x.title === t)) { mine[code] = mine[code].filter((x) => x.id !== op.art && x.title !== t); dm = true; }
          // a mark only for what still shows through this requirement: another requirement's citation keeps the artifact on the control
          const still = (C() ? C().evOf(code) : []).filter((x) => x.id === op.art || x.title === t);
          if (still.length && still.every((x) => x.req === op.req) && !(un[code] || []).includes(t)) { un[code] = (un[code] || []).concat([t]); du = true; }
        });
        if (dm) K.set("ctl.ev", mine); if (du) K.set("ctl.unev", un); break;
      }
      case "fnd.owner": {
        const E = PA.v3e, f = E && E.findingById ? E.findingById(op.id) : null; if (!f) break;
        if (f.issueId && !f.chain) V.set("v3.R.own.issue." + f.issueId, op.name || "");
        else if (f.made && E.get && E.set) E.set("made", E.get("made", []).map((m) => (m.id === f.id ? Object.assign({}, m, { owner: op.name || "" }) : m)));
        else if (E.mapSet) E.mapSet("own", f.id, op.name || null);
        break;
      }
      default: break;
    }
  }
  // What undoes a saved change: staged like any other edit, so a reversal is itself reviewed and kept in History.
  function inverse(e) {
    const o = e.op || {};
    const back = { ctl: { "ctl.map": "ctl.unmap", "ctl.unmap": "ctl.map", "ctl.ev": "ctl.unev", "ctl.unev": "ctl.ev", "req.ev": "req.unev", "req.unev": "req.ev" } }.ctl[o.t];
    if (back) return Object.assign({}, e, { id: uid(), key: e.key + ":undo", before: e.after, after: e.before, op: Object.assign({}, o, { t: back }), revert: true });
    // the reversal's own "was" is the value it reverses, so reverting a reversal writes what its diff shows
    if (o.t === "ctl.owner" || o.t === "fnd.owner" || o.t === "rsk.owner") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { name: o.was || "", was: o.name || "" }), revert: true });
    if (o.t === "ctl.impl") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { text: o.was || "", was: o.text || "" }), revert: true });
    if (o.t === "ev.state") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { state: o.was || "pending", note: o.wasNote || "", was: o.state, wasNote: o.note || "" }), revert: true });
    return null;
  }
  function save() {
    const L = pending(); if (!L.length) return;
    // every change was made on WS-X90, and v10's stores write to the program in view: save there only
    if (!wsx()) { toast("These changes are WS-X90's. Open WS-X90 to save them"); return; }
    const at = now(), done = [];
    for (const c of L) { try { apply(c.op); done.push(Object.assign({}, c, { at, by: ME })); } catch (e) { console.error("v4 save", e); } }
    put("log", done.concat(log()));
    put("pending", []);
    closeDlg();
    toast(`${plural(done.length, "change")} saved`, { label: "View history", fn: () => historyDlg() });
    redraw();
  }
  function discard() { put("pending", []); closeDlg(); toast("Changes discarded"); redraw(); }

  // ═══════════════════════ The change bar ═══════════════════════
  function bar() {
    let b = document.getElementById("w4bar");
    if (!b) { b = document.createElement("div"); b.id = "w4bar"; b.className = "w4-bar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Unsaved changes"); document.body.appendChild(b); }
    const n = pending().length;
    b.hidden = !n;
    if (!n) { b.innerHTML = ""; return; }
    const recs = new Set(pending().map((c) => c.rec)).size;
    b.innerHTML = `<span class="w4-bar-dot" aria-hidden="true"></span><span class="w4-bar-t"><b>${plural(n, "unsaved change")}</b></span>
      <button type="button" class="w4-bar-b" data-w4="review">Review</button><button type="button" class="w4-bar-b" data-w4="discard">Discard</button>${wsx() ? `<button type="button" class="w4-bar-b ink" data-w4="save">Save</button>` : `<button type="button" class="w4-bar-b ink" aria-disabled="true" data-w4="save" title="These changes are WS-X90's. Open WS-X90 to save them">Save in WS-X90</button>`}`;
  }
  function bump() { bar(); redraw(); }

  // ═══════════════════════ A dialog, a picker, a toast ═══════════════════════
  let dlgOpener = null;
  function dlg(title, body, foot, wide) {
    closeDlg(true);
    dlgOpener = document.activeElement;
    const d = document.createElement("div"); d.id = "w4dlg"; d.className = "w4-scrim";
    d.innerHTML = `<div class="w4-dlg${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="w4dlgT"><div class="w4-dlg-h"><h2 id="w4dlgT">${esc(title)}</h2><button type="button" class="w4-x" data-w4="dlg.close" aria-label="Close">✕</button></div><div class="w4-dlg-b">${body}</div>${foot ? `<div class="w4-dlg-f">${foot}</div>` : ""}</div>`;
    document.body.appendChild(d);
    const f = d.querySelector("[data-autofocus]") || d.querySelector(".w4-dlg-f .ink") || d.querySelector("button"); if (f) f.focus();
  }
  function closeDlg(quiet) { const d = document.getElementById("w4dlg"); if (d) d.remove(); if (!quiet && dlgOpener && document.contains(dlgOpener)) dlgOpener.focus(); }
  const RECK = { fnd: "findings", rsk: "risks", req: "reqs", asm: "asm", doc: "docs" }; // a conversation's record kind → its register
  const recLink = (c) => (c.rec && c.rec.startsWith("ctl:") ? `<a href="#controls" data-w4="open.ctl" data-arg="${esc(c.rec.slice(4))}">${esc(c.label)}</a>` : c.rec && c.rec.startsWith("ev:") ? `<a href="#evidence" data-w4="open.ev" data-arg="${esc(c.rec.slice(3))}">${esc(c.label)}</a>` : c.rec && /^(fnd|rsk|req|asm|doc):/.test(c.rec) ? `<a href="#" data-w4="g.open" data-arg="${RECK[c.rec.slice(0, 3)]}|${esc(c.rec.slice(4))}">${esc(c.label)}</a>` : esc(c.label));
  const val = (v) => (v == null || v === "" ? `<span class="w4-none">None</span>` : `<span>${esc(String(v).length > 120 ? String(v).slice(0, 117) + "…" : v)}</span>`);
  // Long text: only the part that changed, with a little of what stands around it
  function diffPair(a, b) {
    a = String(a || ""); b = String(b || "");
    if (!a || !b || (a.length < 120 && b.length < 120)) return [val(a), val(b)];
    let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
    const C = 40, pre = p > C ? "…" + a.slice(p - C, p) : a.slice(0, p);
    const side = (t, cls) => { const mid = t.slice(p, t.length - q), post = q > C ? t.slice(t.length - q, t.length - q + C) + "…" : t.slice(t.length - q); return `<span>${esc(pre)}${mid ? `<span class="${cls}">${esc(mid.length > 400 ? mid.slice(0, 397) + "…" : mid)}</span>` : ""}${esc(post)}</span>`; };
    return [side(a, "w4-d-del"), side(b, "w4-d-ins")];
  }
  function changeRow(c, undo) {
    return `<li class="w4-ch"><div class="w4-ch-r">${recLink(c)}<span class="w4-ch-f">${esc(c.field)}</span>${c.revert ? `<span class="w4-tag">Reverts</span>` : ""}</div>
      ${(([x, y]) => `<div class="w4-ch-v${String(c.before || "").length >= 120 || String(c.after || "").length >= 120 ? " long" : ""}"><span class="w4-was">${x}</span><span class="w4-arr" aria-label="becomes">→</span><span class="w4-now">${y}</span></div>`)(diffPair(c.before, c.after))}
      ${undo ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(c.id)}" aria-label="Undo ${esc(c.field)} on ${esc(c.label)}">Undo</button>` : ""}</li>`;
  }
  function reviewDlg() {
    const L = pending();
    if (!L.length) { closeDlg(); return; }
    dlg(`Review ${plural(L.length, "change")}`, `<ul class="w4-chs">${L.map((c) => changeRow(c, true)).join("")}</ul>`,
      `<button type="button" class="w4-btn quiet" data-w4="discard">Discard all</button><span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="dlg.close">Keep editing</button><button type="button" class="w4-btn ink" data-w4="save"${wsx() ? "" : ' aria-disabled="true" title="These changes are WS-X90\'s. Open WS-X90 to save them"'}>Save ${plural(L.length, "change")}</button>`, true);
  }
  function historyDlg(rec) {
    const L = log().filter((e) => !rec || e.rec === rec);
    dlg(rec ? `History of ${L[0] ? L[0].label : rec}` : "History", L.length ? `<ul class="w4-chs">${L.map((e) => `${changeRow(e, false).replace("</li>", "")}<div class="w4-ch-m">${avatar(e.by, "sm")}${esc(e.by)} · ${md(e.at)} ${hm(e.at)}${inverse(e) ? ` · <button type="button" class="w4-lk" data-w4="revert" data-arg="${esc(e.id)}">Revert</button>` : ""}</div></li>`).join("")}</ul>`
      : `<div class="w4-empty"><b>No changes</b></div>`, `<span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="dlg.close">Close</button>`, true);
  }

  let pk = null; // the open picker
  function picker(anchor, spec) {
    closePicker();
    const box = document.createElement("div"); box.className = "w4-pk"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", spec.title);
    box.innerHTML = `<div class="w4-pk-h">${esc(spec.title)}</div><input class="w4-pk-q" type="search" placeholder="${esc(spec.search || "Search")}" aria-label="${esc(spec.search || "Search")}"><ul class="w4-pk-l" role="listbox" aria-label="${esc(spec.title)}"></ul>${spec.foot ? `<div class="w4-pk-f">${spec.foot}</div>` : ""}`;
    document.body.appendChild(box);
    const r = anchor.getBoundingClientRect(), W = 360;
    box.style.left = `${Math.max(8, Math.min(window.innerWidth - W - 8, r.left))}px`;
    const below = window.innerHeight - r.bottom > 320;
    box.style.top = below ? `${r.bottom + 4}px` : ""; box.style.bottom = below ? "" : `${window.innerHeight - r.top + 4}px`;
    const q = box.querySelector(".w4-pk-q"), list = box.querySelector(".w4-pk-l");
    let shown = [], at = 0;
    const draw = () => {
      const s = q.value.trim().toLowerCase();
      shown = spec.items.filter((x) => !s || `${x.label} ${x.sub || ""} ${x.meta || ""}`.toLowerCase().includes(s)).slice(0, 60);
      at = Math.min(at, Math.max(0, shown.length - 1));
      list.innerHTML = shown.length ? shown.map((x, i) => `<li role="option" id="w4pk${i}" aria-selected="${i === at}" aria-disabled="${!!x.held}" data-i="${i}" class="${x.held ? "held" : ""}">${x.av ? avatar(x.av, "sm") : ""}<span class="w4-pk-x"><b>${esc(x.label)}</b>${x.sub ? `<span>${esc(x.sub)}</span>` : ""}</span>${x.held ? `<span class="w4-mu">${esc(x.held)}</span>` : x.meta ? `<span class="w4-mu">${esc(x.meta)}</span>` : ""}</li>`).join("")
        : `<li class="w4-pk-none">No matches</li>`;
      q.setAttribute("aria-activedescendant", shown.length ? "w4pk" + at : "");
    };
    const choose = (i) => { const x = shown[i]; if (!x || x.held) return; closePicker(); spec.onPick(x); };
    q.addEventListener("input", () => { at = 0; draw(); });
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); at = Math.min(shown.length - 1, at + 1); draw(); list.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "ArrowUp") { e.preventDefault(); at = Math.max(0, at - 1); draw(); list.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter") { e.preventDefault(); choose(at); }
      else if (e.key === "Escape") { e.preventDefault(); closePicker(); anchor.focus(); }
    });
    list.addEventListener("mousedown", (e) => { const li = e.target.closest("li[data-i]"); if (li) { e.preventDefault(); choose(+li.dataset.i); } });
    pk = { box, anchor };
    draw(); q.focus();
  }
  function closePicker() { if (pk) { pk.box.remove(); pk = null; } }
  document.addEventListener("mousedown", (e) => { if (pk && !pk.box.contains(e.target) && !pk.anchor.contains(e.target)) closePicker(); });

  let tt = null;
  function toast(text, link) {
    let el = document.getElementById("w4toast");
    if (!el) { el = document.createElement("div"); el.id = "w4toast"; el.className = "w4-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = `<span>${esc(text)}</span>${link ? `<button type="button" class="w4-lk">${esc(link.label)}</button>` : ""}`;
    el.hidden = false;
    const b = el.querySelector("button"); if (b) b.onclick = () => { el.hidden = true; link.fn(); };
    clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, 5000);
  }

  // ═══════════════════════ Pickers for the fields ═══════════════════════
  const peopleItems = (cur, bulk) => [{ id: "", label: "No owner", held: !bulk && !cur ? "Current" : "" }].concat(people().map((p) => ({ id: p.name, label: p.name, sub: p.role, av: p.name, held: !bulk && p.name === cur ? "Current" : "" })));
  function reqItems(code) {
    const fam = (code || "").split("-")[0], have = new Set(effReqs(code).map((r) => r.id));
    return reqIds().map((id) => { const r = reqRec(id) || {}; return { id, label: `${id} ${r.title || ""}`.trim(), sub: (r.controls || []).slice(0, 4).join(", "), fam: String(r.title || "").startsWith(fam + " ") || (r.controls || []).some((c) => c.split("-")[0] === fam), held: have.has(id) ? "Mapped" : "" }; })
      .sort((a, b) => (b.fam - a.fam) || a.id.localeCompare(b.id));
  }
  function artItems(code) {
    const have = new Set(effEv(code).map((e) => e.id).filter(Boolean)), W = { accepted: 0, pending: 1, revise: 2 };
    return arts().map((a) => ({ id: a.id, label: a.title, sub: `${a.kind} · ${a.owner || "No owner"} · collected ${md(a.collected)}`, meta: evState(a.state)[0], st: a.state, held: have.has(a.id) ? "Linked" : "" }))
      .sort((a, b) => (W[a.st] ?? 3) - (W[b.st] ?? 3));
  }

  // ——— A control as v10 reads it, with what is staged laid over it ———
  const ownerKey = (code) => `ctl:${code}:owner`;
  function effOwner(code) { const s = stagedOf(ownerKey(code)); if (s) return { v: s.op.name || null, staged: true }; const r = rowOf(code); return { v: r ? r.owner : null, staged: false }; }
  function effReqs(code) {
    const base = (C() ? C().reqsOf(code) : []).map((r) => ({ id: r.id, title: r.title }));
    const add = pending().filter((c) => isOp(c, "ctl.map") && c.op.code === code).map((c) => ({ id: c.op.req, title: (reqRec(c.op.req) || {}).title || "", staged: "add", cid: c.id }));
    const rm = new Set(pending().filter((c) => isOp(c, "ctl.unmap") && c.op.code === code).map((c) => c.op.req));
    return base.map((r) => (rm.has(r.id) ? Object.assign({}, r, { staged: "rm", cid: (pending().find((c) => isOp(c, "ctl.unmap") && c.op.code === code && c.op.req === r.id) || {}).id }) : r)).concat(add.filter((a) => !base.some((b) => b.id === a.id)));
  }
  function effEv(code) {
    const seen = new Set(), base = [];
    for (const e of C() ? C().evOf(code) : []) { const k = e.id || e.title; if (seen.has(k)) continue; seen.add(k); const a = (e.id && art(e.id)) || arts().find((x) => x.title === e.title); base.push({ id: e.id || (a && a.id) || "", title: e.title, req: e.req, state: a && a.state ? a.state : e.state }); }
    const add = pending().filter((c) => isOp(c, "ctl.ev") && c.op.code === code).map((c) => { const a = art(c.op.art) || {}; return { id: c.op.art, title: a.title || c.op.art, req: c.op.req, state: a.state, staged: "add", cid: c.id }; });
    const rm = pending().filter((c) => isOp(c, "ctl.unev") && c.op.code === code);
    return base.map((e) => { const x = rm.find((c) => c.op.art === e.id); return x ? Object.assign({}, e, { staged: "rm", cid: x.id }) : e; }).concat(add.filter((a) => !base.some((b) => b.id === a.id)));
  }
  const implKey = (code) => `ctl:${code}:impl`;
  function effImpl(code) { const s = stagedOf(implKey(code)); if (s) return { v: s.op.text, staged: true }; const r = rowOf(code); return { v: r ? r.line : "", staged: false }; }
  const ctlLabel = (code) => code;

  function stageOwner(code, name) {
    const r = rowOf(code), was = r ? r.owner || "" : "";
    stage({ key: ownerKey(code), rec: `ctl:${code}`, label: ctlLabel(code), field: "Owner", before: was, after: name || "", op: { t: "ctl.owner", code, name, was } });
  }
  function stageMap(code, req) {
    const rm = pending().find((c) => isOp(c, "ctl.unmap") && c.op.code === code && c.op.req === req);
    if (rm) { unstage(rm.id); return; }
    stage({ key: `ctl:${code}:map:${req}`, rec: `ctl:${code}`, label: code, field: "Requirement mapped", before: "", after: `${req} ${(reqRec(req) || {}).title || ""}`.trim(), op: { t: "ctl.map", code, req } });
  }
  function stageUnmap(code, req) {
    const add = pending().find((c) => isOp(c, "ctl.map") && c.op.code === code && c.op.req === req);
    if (add) { unstage(add.id); return; }
    stage({ key: `ctl:${code}:unmap:${req}`, rec: `ctl:${code}`, label: code, field: "Requirement unmapped", before: `${req} ${(reqRec(req) || {}).title || ""}`.trim(), after: "", op: { t: "ctl.unmap", code, req } });
  }
  function stageEv(code, id) {
    const reqs = effReqs(code).filter((r) => r.staged !== "rm"); if (!reqs.length) { toast(`Map a requirement to ${code} first`); return false; }
    const rm = pending().find((c) => isOp(c, "ctl.unev") && c.op.code === code && c.op.art === id);
    if (rm) { unstage(rm.id); return true; }
    const a = art(id) || {};
    stage({ key: `ctl:${code}:ev:${id}`, rec: `ctl:${code}`, label: code, field: `Evidence linked, cited by ${reqs[0].id}`, before: "", after: a.title || id, op: { t: "ctl.ev", code, art: id, req: reqs[0].id } });
    return true;
  }
  function stageUnev(code, id, req) {
    const add = pending().find((c) => isOp(c, "ctl.ev") && c.op.code === code && c.op.art === id);
    if (add) { unstage(add.id); return; }
    const a = art(id) || {};
    stage({ key: `ctl:${code}:unev:${id}`, rec: `ctl:${code}`, label: code, field: `Evidence unlinked from ${req}`, before: a.title || id, after: "", op: { t: "ctl.unev", code, art: id, req } });
  }
  function stageImpl(code, text) {
    const r = rowOf(code), was = r ? r.line || "" : "";
    stage({ key: implKey(code), rec: `ctl:${code}`, label: code, field: "Implementation", before: was, after: text, op: { t: "ctl.impl", code, text, was } });
  }
  const evKey = (id) => `ev:${id}:state`;
  function effEvState(id) { const s = stagedOf(evKey(id)); const a = art(id) || {}; return s ? { v: s.op.state, note: s.op.note, staged: true, cid: s.id } : { v: a.state || "pending", staged: false }; }
  function stageReview(id, state, note) {
    const a = art(id) || {}, was = a.state || "pending";
    stage({ key: evKey(id), rec: `ev:${id}`, label: a.title ? (a.title.length > 60 ? a.title.slice(0, 57) + "…" : a.title) : id, field: "Review", before: evState(was)[0], after: evState(state)[0] + (note ? `: ${note}` : ""), keepSame: false, op: { t: "ev.state", id, state, note, was, wasNote: ((K.get("evd.state") || {})[id] || {}).note || "" } });
  }
  const fKey = (id) => `fnd:${id}:owner`;
  function effFOwner(f) { const s = stagedOf(fKey(f.id)); return s ? { v: s.op.name, staged: true } : { v: f.owner || "", staged: false }; }
  function stageFOwner(f, name) {
    stage({ key: fKey(f.id), rec: `fnd:${f.id}`, label: f.title.length > 60 ? f.title.slice(0, 57) + "…" : f.title, field: "Owner", before: f.owner || "", after: name || "", op: { t: "fnd.owner", id: f.id, name, was: f.owner || "" } });
  }

  // ═══════════════════════ Comments, @mentions, history: one Activity a record ═══════════════════════
  const mentionsIn = (text) => people().map((p) => p.name).filter((n) => text.includes("@" + n));
  function postComment(rec, label, text) {
    const t = text.trim(); if (!t) return;
    const m = Object.assign({}, cmts());
    m[rec] = (m[rec] || []).concat([{ id: uid(), by: ME, at: now(), text: t, mentions: mentionsIn(t), label }]);
    put("cmt", m);
    const who = mentionsIn(t).filter((n) => n !== ME);
    toast("Posted");
    redraw();
  }
  const fmtText = (t) => esc(t).replace(new RegExp("@(" + people().map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g"), '<b class="w4-at">@$1</b>');
  function activity(rec, label) {
    const cs = (cmts()[rec] || []).map((c) => ({ k: "c", at: c.at, c }));
    const hs = log().filter((e) => e.rec === rec).map((e) => ({ k: "h", at: e.at, e }));
    const ps = pending().filter((e) => e.rec === rec);
    const all = cs.concat(hs).sort((a, b) => (a.at < b.at ? 1 : -1));
    const who = [...new Set([].concat(cs.map((x) => x.c.by), hs.map((x) => x.e.by), ...cs.map((x) => x.c.mentions || [])))];
    return `<div class="w4-act">
      <div class="w4-cmp" data-rec="${esc(rec)}" data-label="${esc(label)}"><div class="w4-cmp-r">${avatar(ME)}<textarea class="w4-cmp-t" rows="2" placeholder="Comment" aria-label="Comment on ${esc(label)}"></textarea></div>
        <div class="w4-cmp-f"><span class="w4-sp"></span><button type="button" class="w4-btn sm ink" data-w4="post">Comment</button></div></div>
      ${who.length ? `<div class="w4-who">${who.map((n) => avatar(n, "sm")).join("")}</div>` : ""}
      ${ps.length ? `<div class="w4-feed-pend"><b>${plural(ps.length, "change")} not saved</b><button type="button" class="w4-lk" data-w4="review">Review</button></div>` : ""}
      ${all.length ? `<ol class="w4-feed">${all.map((x) => x.k === "c"
        ? `<li class="w4-fi c">${avatar(x.c.by, "sm")}<div><div class="w4-fi-h"><b>${esc(x.c.by)}</b><span class="w4-mu">${md(x.c.at)} ${hm(x.c.at)}</span></div><p>${fmtText(x.c.text)}</p></div></li>`
        : `<li class="w4-fi h"><span class="w4-fi-i" aria-hidden="true">✎</span><div><div class="w4-fi-h"><b>${esc(x.e.by)}</b> changed <b>${esc(x.e.field)}</b><span class="w4-mu">${md(x.e.at)} ${hm(x.e.at)}</span></div>${(([d1, d2]) => `<div class="w4-ch-v sm${String(x.e.before || "").length >= 120 || String(x.e.after || "").length >= 120 ? " long" : ""}"><span class="w4-was">${d1}</span><span class="w4-arr">→</span><span class="w4-now">${d2}</span></div>`)(diffPair(x.e.before, x.e.after))}${inverse(x.e) ? `<button type="button" class="w4-lk" data-w4="revert" data-arg="${esc(x.e.id)}">Revert</button>` : ""}</div></li>`).join("")}</ol>`
        : ""}
    </div>`;
  }
  // The @ list under the composer
  let at = null;
  function mentionList(ta) {
    const pos = ta.selectionStart, before = ta.value.slice(0, pos), m = /@([\w. ]{0,20})$/.exec(before);
    if (!m || /\s{2}/.test(m[1])) { closeAt(); return; }
    const q = m[1].toLowerCase(), L = people().filter((p) => p.name.toLowerCase().startsWith(q) || p.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q))).slice(0, 6);
    if (!L.length) { closeAt(); return; }
    if (!at) { at = { el: document.createElement("ul"), i: 0 }; at.el.className = "w4-atl"; at.el.setAttribute("role", "listbox"); at.el.setAttribute("aria-label", "Mention"); document.body.appendChild(at.el); }
    at.ta = ta; at.start = pos - m[0].length; at.L = L; at.i = Math.min(at.i, L.length - 1);
    const r = ta.getBoundingClientRect(); at.el.style.left = `${r.left}px`; at.el.style.top = `${r.bottom + 4}px`;
    at.el.innerHTML = L.map((p, i) => `<li role="option" aria-selected="${i === at.i}" data-i="${i}">${avatar(p.name, "sm")}<b>${esc(p.name)}</b><span class="w4-mu">${esc(p.role)}</span></li>`).join("");
  }
  function pickAt(i) {
    if (!at) return; const p = at.L[i], ta = at.ta; if (!p) return;
    const end = ta.selectionStart; ta.value = ta.value.slice(0, at.start) + "@" + p.name + " " + ta.value.slice(end);
    const c = at.start + p.name.length + 2; ta.setSelectionRange(c, c); closeAt(); ta.focus();
  }
  function closeAt() { if (at) { at.el.remove(); at = null; } }
  document.addEventListener("input", (e) => { if (e.target.matches && e.target.matches(".w4-cmp-t")) mentionList(e.target); });
  document.addEventListener("mousedown", (e) => { const li = e.target.closest && e.target.closest(".w4-atl li[data-i]"); if (li) { e.preventDefault(); pickAt(+li.dataset.i); } });
  document.addEventListener("keydown", (e) => {
    if (!e.target.matches || !e.target.matches(".w4-cmp-t")) return;
    if (at) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at.i = (at.i + (e.key === "ArrowDown" ? 1 : at.L.length - 1)) % at.L.length; mentionList(e.target); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); pickAt(at.i); return; }
      if (e.key === "Escape") { e.preventDefault(); closeAt(); return; }
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); const c = e.target.closest(".w4-cmp"), v = e.target.value; e.target.value = ""; postComment(c.dataset.rec, c.dataset.label, v); }
  }, true);

  // ═══════════════════════ UI state for the three pages (this visit) ═══════════════════════
  const UI = { w: { chip: "all", more: {} }, c: { chip: "all", fam: "", q: "", page: 0, sel: new Set(), open: null, tab: "work", edit: false }, e: { chip: "pending", q: "", open: null } };
  const PAGE = 50;

  // ═══════════════════════ My work: the queue, by verb ═══════════════════════
  function queues() {
    const R = rowsAll();
    const issues = findings().filter((f) => f.kind === "issue" && f.state === "open");
    const evq = arts().filter((a) => a.state === "pending" || stagedOf(evKey(a.id)));
    const mine = [];
    for (const [rec, L] of Object.entries(cmts())) for (const c of L) {
      const others = (c.mentions || []).filter((n) => n !== c.by);
      if (others.includes(ME) || (c.by === ME && others.length)) mine.push(Object.assign({ rec, toMe: others.includes(ME) }, c));
    }
    mine.sort((a, b) => (a.at < b.at ? 1 : -1));
    return [
      { key: "review", verb: "Review", title: "To review", items: evq, n: evq.filter((a) => !stagedOf(evKey(a.id))).length, open: "evidence", openLabel: "Start reviewing" },
      { key: "map", verb: "Map", title: "No requirement", items: R.filter((r) => r.status === "no_requirement" || pending().some((c) => isOp(c, "ctl.map") && c.op.code === r.code && r.status === "no_requirement")), open: "controls", chip: "no_requirement", openLabel: "Open in Controls" },
      { key: "evidence", verb: "Link", title: "No evidence", items: R.filter((r) => r.status === "no_evidence"), open: "controls", chip: "no_evidence", openLabel: "Open in Controls" },
      { key: "own", verb: "Own", title: "Late, unowned", items: issues.filter((f) => f.late && (!f.owner || stagedOf(fKey(f.id)))), openLabel: "" },
      { key: "mention", verb: "Talk", title: "Mentions", items: mine, openLabel: "" },
    ].map((q) => Object.assign(q, { n: q.n != null ? q.n : q.key === "own" ? q.items.filter((f) => !stagedOf(fKey(f.id))).length : q.key === "map" ? q.items.filter((r) => !effReqs(r.code).some((x) => x.staged === "add")).length : q.key === "evidence" ? q.items.filter((r) => !effEv(r.code).some((x) => x.staged === "add")).length : q.items.length }));
  }
  const doneToday = () => log().filter((e) => e.by === ME && String(e.at).slice(0, 10) === TODAY).length;

  function qRow(q, x) {
    if (q.key === "review") {
      const s = effEvState(x.id);
      return `<li class="w4-qr${s.staged ? " is-staged" : ""}"><div class="w4-qr-x"><button type="button" class="w4-qr-n" data-w4="open.ev" data-arg="${esc(x.id)}">${esc(x.title)}</button><span class="w4-qr-m">${avatar(x.owner, "xs")}${esc(x.kind)} · ${md(x.collected)}</span></div>
        <div class="w4-qr-a">${s.staged ? `${pill(evState(s.v))}<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(s.cid)}">Undo</button>` : `<button type="button" class="w4-btn sm" data-w4="ev.revise" data-arg="${esc(x.id)}">Send back</button><button type="button" class="w4-btn sm ok" data-w4="ev.accept" data-arg="${esc(x.id)}">Accept</button>`}</div></li>`;
    }
    if (q.key === "map" || q.key === "evidence") {
      const staged = q.key === "map" ? effReqs(x.code).filter((r) => r.staged === "add") : effEv(x.code).filter((r) => r.staged === "add");
      return `<li class="w4-qr${staged.length ? " is-staged" : ""}"><div class="w4-qr-x"><button type="button" class="w4-qr-n" data-w4="open.ctl" data-arg="${esc(x.code)}"><span class="w4-code">${esc(x.code)}</span> ${esc(x.title)}</button></div>
        <div class="w4-qr-a">${staged.length ? `<span class="w4-qr-st">${esc(staged.map((s) => (q.key === "map" ? s.id : "Evidence")).join(", "))} staged</span><button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(staged[0].cid)}">Undo</button>`
        : q.key === "map" ? `<button type="button" class="w4-btn sm ink" data-w4="pick.req" data-arg="${esc(x.code)}">Map</button>` : `<button type="button" class="w4-btn sm ink" data-w4="pick.ev" data-arg="${esc(x.code)}">Link</button>`}</div></li>`;
    }
    if (q.key === "own") {
      const o = effFOwner(x), d = x.due ? -daysFrom(x.due) : 0;
      return `<li class="w4-qr${o.staged ? " is-staged" : ""}"><div class="w4-qr-x"><button type="button" class="w4-qr-n" data-w4="g.open" data-arg="findings|${esc(x.id)}">${esc(x.title)}</button><span class="w4-qr-m">${pill(SEV[x.sev])}${x.control ? ` <span>${esc(x.control)}</span> ·` : ""} <span class="w4-late">${d}d late</span></span></div>
        <div class="w4-qr-a">${o.staged ? `${avatar(o.v, "sm")}<span class="w4-qr-st">${esc(o.v || "No owner")} staged</span><button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(stagedOf(fKey(x.id)).id)}">Undo</button>` : `<button type="button" class="w4-btn sm" data-w4="pick.fowner" data-arg="${esc(x.id)}">Assign</button><button type="button" class="w4-btn sm ink" data-w4="f.mine" data-arg="${esc(x.id)}">Take it</button>`}</div></li>`;
    }
    if (q.key === "mention") {
      const rec = x.rec, kind = rec.split(":")[0], id = rec.slice(kind.length + 1);
      const to = (x.mentions || []).filter((n) => n !== x.by);
      return `<li class="w4-qr"><div class="w4-qr-x"><span class="w4-qr-n">${avatar(x.by, "xs")}${x.toMe ? `<b>${esc(x.by)}</b> mentioned you` : `You asked <b>${esc(to.join(", "))}</b>`} on ${esc(x.label || id)}</span><span class="w4-qr-m">${fmtText(x.text)} · ${md(x.at)} ${hm(x.at)}</span></div><div class="w4-qr-a"><button type="button" class="w4-btn sm${x.toMe ? " ink" : ""}" data-w4="${kind === "ctl" ? "open.ctl" : kind === "ev" ? "open.ev" : "g.open"}" data-arg="${kind === "ctl" || kind === "ev" ? esc(id) : `${RECK[kind] || kind}|${esc(id)}`}" data-tab="act">${x.toMe ? "Reply" : "Open"}</button></div></li>`;
    }
    return "";
  }
  function workPage() {
    const Q = queues(), W = UI.w, total = Q.reduce((a, q) => a + q.n, 0), done = doneToday();
    const chips = [["all", "Everything", total]].concat(Q.map((q) => [q.key, q.title, q.n]));
    const shown = W.chip === "all" ? Q : Q.filter((q) => q.key === W.chip);
    const sec = (q) => {
      const lim = W.chip === "all" ? 5 + (W.more[q.key] || 0) : 25 + (W.more[q.key] || 0), items = q.items.slice(0, lim);
      return `<section class="w4-q" aria-labelledby="w4q-${q.key}"><div class="w4-q-h"><h2 id="w4q-${q.key}">${esc(q.title)}</h2><span class="w4-n">${fmt(q.n)}</span><span class="w4-sp"></span>
        ${q.open ? `<button type="button" class="w4-lk" data-w4="q.open" data-arg="${esc(q.key)}">View all</button>` : ""}</div>
        ${items.length ? `<ul class="w4-ql">${items.map((x) => qRow(q, x)).join("")}</ul>${q.items.length > lim ? `<button type="button" class="w4-more" data-w4="q.more" data-arg="${esc(q.key)}">Show more</button>` : ""}`
        : `<div class="w4-q0">${q.key === "mention" ? "None" : "All clear"}</div>`}</section>`;
    };
    const ib = fact("inbox") || {};
    return `<div class="main w4-main"><div class="w4 w4-work">
      <header class="w4-ph"><div><h1>My work</h1></div><span class="w4-sp"></span>
        <div class="w4-meter" title="Changes you saved today"><span class="w4-ring" style="--p:${Math.min(100, Math.round((done / Math.max(1, done + Math.min(total, 20))) * 100))}"><b>${fmt(done)}</b></span></div>
        <button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-chips" role="group" aria-label="Show">${chips.map(([k, l, n]) => `<button type="button" class="w4-chip${W.chip === k ? " on" : ""}" aria-pressed="${W.chip === k}" data-w4="w.chip" data-arg="${esc(k)}">${esc(l)} <span>${fmt(n)}</span></button>`).join("")}</div>
      <div class="w4-qs">${shown.map(sec).join("")}</div>
    </div></div>`;
  }

  // ═══════════════════════ Controls: the table first, the record beside it ═══════════════════════
  const CHIPS_C = [["all", "All"], ["no_requirement", "No requirement"], ["no_evidence", "No evidence"], ["not_assessed", "Not assessed"], ["other_than_satisfied", "Other than satisfied"], ["partially_satisfied", "Partially satisfied"], ["satisfied", "Satisfied"], ["noowner", "No owner"]];
  // Views the old Controls took (K "ctl.view", set by the Overview's counts and a gate's drill-down) open the same records here.
  const MORE_C = { has_req: ["With requirement", (r) => r.status !== "no_requirement"], has_ev: ["With evidence", (r) => r.status !== "no_requirement" && r.status !== "no_evidence"],
    assessed: ["Assessed", (r) => /satisfied/.test(r.status)], short: ["Short of satisfied", (r) => r.status === "partially_satisfied" || r.status === "other_than_satisfied"], codes: ["Chosen", (r) => (UI.c.codes || []).includes(r.code)] };
  const OLD_C = { noreq: "no_requirement", noev: "no_evidence", notassessed: "not_assessed", short: "short" }, MINI_C = { req: "has_req", ev: "has_ev", assessed: "assessed" };
  function takeView() {
    const v = K.get && K.get("ctl.view"); if (!v || typeof v !== "object" || !Object.keys(v).length) return;
    const U = UI.c, st = v.status || OLD_C[v.chip] || MINI_C[v.mini] || "";
    U.chip = Array.isArray(v.codes) && v.codes.length ? "codes" : st && (CHIPS_C.some(([k]) => k === st) || MORE_C[st]) ? st : v.owner === "none" ? "noowner" : "all";
    U.codes = Array.isArray(v.codes) ? v.codes.slice() : null; U.fam = v.fam || ""; U.q = v.q || ""; U.page = 0; U.sel.clear(); U.open = null;
    K.set("ctl.view", {});
  }
  function ctlRows() {
    const U = UI.c, s = U.q.trim().toLowerCase(), m = MORE_C[U.chip];
    return rowsAll().filter((r) => (U.chip === "all" || (m ? m[1](r) : U.chip === "noowner" ? !effOwner(r.code).v : r.status === U.chip)) && (!U.fam || r.fam === U.fam) && (!s || `${r.code} ${r.title}`.toLowerCase().includes(s)));
  }
  function ctlPage() {
    takeView();
    const U = UI.c, all = rowsAll(), R = ctlRows(), n = R.length, pages = Math.max(1, Math.ceil(n / PAGE));
    U.page = Math.min(U.page, pages - 1);
    const slice = R.slice(U.page * PAGE, U.page * PAGE + PAGE), count = (k) => (k === "all" ? all.length : MORE_C[k] ? all.filter(MORE_C[k][1]).length : k === "noowner" ? all.filter((r) => !effOwner(r.code).v).length : all.filter((r) => r.status === k).length);
    const fams = [...new Set(all.map((r) => r.fam))].sort();
    const sel = [...U.sel].filter((c) => all.some((r) => r.code === c));
    const allOn = slice.length && slice.every((r) => U.sel.has(r.code)), wide = !U.open;
    const row = (r) => {
      const o = effOwner(r.code), rq = effReqs(r.code), ev = effEv(r.code), edited = pending().some((c) => c.rec === `ctl:${r.code}`);
      return `<tr class="${U.open === r.code ? "on" : ""}${edited ? " is-edited" : ""}" data-w4row="${esc(r.code)}" tabindex="-1">
        <td class="w4-cb"><input type="checkbox" aria-label="Select ${esc(r.code)}" data-w4="sel" data-arg="${esc(r.code)}"${U.sel.has(r.code) ? " checked" : ""}></td>
        <td class="w4-nm"><button type="button" class="w4-rn" data-w4="open.ctl" data-arg="${esc(r.code)}"><span class="w4-code">${esc(r.code)}</span><span class="w4-rt">${esc(r.title)}</span></button>${edited ? `<span class="w4-dot" title="Unsaved changes"></span>` : ""}</td>
        <td>${pill(ST[r.status])}</td>
        <td><button type="button" class="w4-cell${o.staged ? " is-staged" : ""}" data-w4="pick.owner" data-arg="${esc(r.code)}" aria-label="Owner of ${esc(r.code)}: ${esc(o.v || "none")}. Change">${o.v ? `${avatar(o.v, "xs")}${esc(o.v)}` : `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button></td>
        ${wide ? `        <td class="num"><button type="button" class="w4-cell n" data-w4="pick.req" data-arg="${esc(r.code)}" aria-label="${plural(rq.filter((x) => x.staged !== "rm").length, "requirement")} on ${esc(r.code)}. Map another">${rq.filter((x) => x.staged !== "rm").length || `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button></td>
        <td class="num"><button type="button" class="w4-cell n" data-w4="pick.ev" data-arg="${esc(r.code)}" aria-label="${plural(ev.filter((x) => x.staged !== "rm").length, "evidence artifact")} on ${esc(r.code)}. Link another">${ev.filter((x) => x.staged !== "rm").length || `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button></td>
        <td class="num w4-obj">${r.ob ? `<span class="w4-mini" aria-hidden="true"><i style="width:${Math.round((r.oe / r.ob) * 100)}%"></i></span>${fmt(r.oe)}/${fmt(r.ob)}` : `<span class="w4-mu">—</span>`}</td>` : ""}</tr>`;
    };
    return `<div class="main w4-main"><div class="w4 w4-split${U.open ? " has-rec" : ""}" data-w4page="controls">
      <div class="w4-list">
        <header class="w4-ph"><div><h1>Controls <span class="w4-n">${fmt(all.length)}</span></h1></div><span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="history">History</button></header>
        <div class="w4-chips" role="group" aria-label="Filter by status">${CHIPS_C.concat(MORE_C[U.chip] ? [[U.chip, MORE_C[U.chip][0]]] : []).map(([k, l]) => `<button type="button" class="w4-chip${U.chip === k ? " on" : ""}" aria-pressed="${U.chip === k}" data-w4="c.chip" data-arg="${k}">${ST[k] ? `<i class="w4-sw t-${ST[k][1]}" aria-hidden="true"></i>` : ""}${esc(l)} <span>${fmt(count(k))}</span></button>`).join("")}</div>
        <div class="w4-tb">${sel.length ? `<div class="w4-bulk" role="toolbar" aria-label="${plural(sel.length, "control")} selected"><b>${plural(sel.length, "control")} selected</b>
            <button type="button" class="w4-btn sm" data-w4="bulk.owner">Owner</button><button type="button" class="w4-btn sm" data-w4="bulk.req">Map</button><button type="button" class="w4-btn sm" data-w4="bulk.ev">Link</button><span class="w4-sp"></span><button type="button" class="w4-lk" data-w4="sel.clear">Clear</button></div>`
          : `<input type="search" class="w4-q-in" placeholder="Search" aria-label="Find a control" value="${esc(U.q)}" data-w4in="c.q"><select class="w4-sel" aria-label="Family" data-w4in="c.fam"><option value="">Family</option>${fams.map((f) => `<option${U.fam === f ? " selected" : ""}>${esc(f)}</option>`).join("")}</select><span class="w4-sp"></span>`}</div>
        <div class="w4-tbox"><table class="w4-t"><colgroup><col class="c-cb"><col><col class="c-st"><col class="c-ow">${wide ? `<col class="c-n"><col class="c-n"><col class="c-ob">` : ""}</colgroup><thead><tr><th class="w4-cb"><input type="checkbox" aria-label="Select this page" data-w4="sel.page"${allOn ? " checked" : ""}></th><th>Control</th><th>Status</th><th>Owner</th>${wide ? `<th class="num">Reqs</th><th class="num">Evidence</th><th class="num" title="Assessment objectives with evidence">Objectives</th>` : ""}</tr></thead>
          <tbody>${slice.length ? slice.map(row).join("") : `<tr><td colspan="${wide ? 7 : 4}"><div class="w4-empty"><b>No controls match</b><button type="button" class="w4-lk" data-w4="c.clear">Clear the filters</button></div></td></tr>`}</tbody></table></div>
        <div class="w4-pager"><span class="w4-mu">${n ? `${fmt(U.page * PAGE + 1)}–${fmt(Math.min(n, U.page * PAGE + PAGE))} of ${fmt(n)}` : "0"}</span><span class="w4-sp"></span><button type="button" class="w4-btn sm" data-w4="c.page" data-arg="-1"${U.page ? "" : " disabled"}>Previous</button><button type="button" class="w4-btn sm" data-w4="c.page" data-arg="1"${U.page < pages - 1 ? "" : " disabled"}>Next</button></div>
      </div>
      ${U.open ? `<aside class="w4-rec" aria-label="${esc(U.open)} record">${ctlRec(U.open)}</aside>` : ""}
    </div></div>`;
  }
  function ctlRec(code) {
    const r = rowOf(code); if (!r) return `<div class="w4-empty"><b>${esc(code)} is not in the baseline</b></div>`;
    const U = UI.c, R = ctlRows(), i = R.findIndex((x) => x.code === code), o = effOwner(code), rq = effReqs(code), ev = effEv(code), im = effImpl(code);
    const fs = (fact("findingsOf", code) || []).filter((f) => (PA.v3e && PA.v3e.isOpen ? PA.v3e.isOpen(f) : f.state === "open" || f.state === "draft"));
    const nAct = (cmts()[`ctl:${code}`] || []).length + log().filter((e) => e.rec === `ctl:${code}`).length;
    const full = K.recRoute ? K.recRoute("k3c-control", code) : "";
    const head = `<div class="w4-rh"><div class="w4-rh-n"><button type="button" class="w4-ib" data-w4="c.step" data-arg="-1" aria-label="Previous control"${i > 0 ? "" : " disabled"}>↑</button><button type="button" class="w4-ib" data-w4="c.step" data-arg="1" aria-label="Next control"${i >= 0 && i < R.length - 1 ? "" : " disabled"}>↓</button><span class="w4-mu">${i >= 0 ? `${fmt(i + 1)} of ${fmt(R.length)}` : ""}</span><span class="w4-sp"></span>${full ? `<a class="w4-lk" href="#${esc(full)}">Full page</a>` : ""}<button type="button" class="w4-ib" data-w4="c.close" aria-label="Close ${esc(code)}">✕</button></div>
      <p class="w4-code lg">${esc(code)}</p><h2>${esc(r.title)}</h2><div class="w4-rh-f">${pill(ST[r.status])}</div></div>`;
    const tabs = `<div class="w4-tabs" role="tablist"><button type="button" role="tab" aria-selected="${U.tab === "work"}" data-w4="c.tab" data-arg="work">Details</button><button type="button" role="tab" aria-selected="${U.tab === "act"}" data-w4="c.tab" data-arg="act">Activity${nAct ? ` <span class="w4-n sm">${fmt(nAct)}</span>` : ""}</button></div>`;
    if (U.tab === "act") return head + tabs + `<div class="w4-rb">${activity(`ctl:${code}`, code)}</div>`;
    const reqLi = (x) => `<li class="${x.staged ? "is-" + x.staged : ""}"><span class="w4-code">${esc(x.id)}</span><button type="button" class="w4-li-t as-link" data-w4="g.open" data-arg="reqs|${esc(x.id)}">${esc(x.title)}</button>${x.staged === "add" ? `<span class="w4-tag ok">Staged</span>` : x.staged === "rm" ? `<span class="w4-tag bad">Unmapping</span>` : ""}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : `<button type="button" class="w4-ix" data-w4="unmap" data-arg="${esc(code)}|${esc(x.id)}" aria-label="Unmap ${esc(x.id)}">✕</button>`}</li>`;
    const evLi = (x) => `<li class="${x.staged ? "is-" + x.staged : ""}">${pill(evState(x.state))}<button type="button" class="w4-li-t as-link" data-w4="open.ev" data-arg="${esc(x.id)}"${x.id ? "" : " disabled"}>${esc(x.title)}</button>${x.staged === "add" ? `<span class="w4-tag ok">Staged</span>` : x.staged === "rm" ? `<span class="w4-tag bad">Unlinking</span>` : ""}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : x.id ? `<button type="button" class="w4-ix" data-w4="unev" data-arg="${esc(code)}|${esc(x.id)}|${esc(x.req)}" aria-label="Unlink ${esc(x.title)}">✕</button>` : ""}</li>`;
    const body = `<div class="w4-rb">
      <dl class="w4-props">
        <dt>Owner</dt><dd><button type="button" class="w4-cell${o.staged ? " is-staged" : ""}" data-w4="pick.owner" data-arg="${esc(code)}">${o.v ? `${avatar(o.v, "xs")}${esc(o.v)}` : `<span class="w4-add">+</span>`}</button></dd>
        <dt>Objectives</dt><dd>${r.ob ? `<span class="w4-mini wide" aria-hidden="true"><i style="width:${Math.round((r.oe / r.ob) * 100)}%"></i></span>${fmt(r.oe)}/${fmt(r.ob)}` : ``}</dd>
      </dl>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Requirements <span class="w4-n sm">${fmt(rq.filter((x) => x.staged !== "rm").length)}</span></h3><button type="button" class="w4-btn sm" data-w4="pick.req" data-arg="${esc(code)}" aria-label="Map requirement">+</button></div>
        ${rq.length ? `<ul class="w4-li">${rq.map(reqLi).join("")}</ul>` : ``}</section>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Evidence <span class="w4-n sm">${fmt(ev.filter((x) => x.staged !== "rm").length)}</span></h3><button type="button" class="w4-btn sm" data-w4="pick.ev" data-arg="${esc(code)}" aria-label="Link evidence">+</button></div>
        ${ev.length ? `<ul class="w4-li">${ev.map(evLi).join("")}</ul>` : ""}</section>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Implementation</h3>${U.edit ? "" : `<button type="button" class="w4-btn sm" data-w4="impl.edit">Edit</button>`}</div>
        ${U.edit ? `<textarea id="w4impl" data-rec="${esc(code)}" class="w4-ta" rows="7" aria-label="Implementation of ${esc(code)}" data-autofocus>${esc(im.v || "")}</textarea><div class="w4-row-r"><button type="button" class="w4-btn sm" data-w4="impl.cancel">Cancel</button><button type="button" class="w4-btn sm ink" data-w4="impl.done" data-arg="${esc(code)}">Stage edit</button></div>`
        : im.v ? `<p class="w4-prose${im.staged ? " is-staged" : ""}">${esc(im.v)}</p>` : `<button type="button" class="w4-add as-link" data-w4="impl.edit">+ Add</button>`}</section>
      ${fs.length ? `<section class="w4-rs"><div class="w4-rs-h"><h3>Open findings <span class="w4-n sm">${fmt(fs.length)}</span></h3></div><ul class="w4-li">${fs.map((f) => `<li>${pill(SEV[f.sev] || ST[f.det])}<button type="button" class="w4-li-t as-link" data-w4="g.open" data-arg="findings|${esc(f.id)}">${esc(f.title)}</button>${fLate(f) ? `<span class="w4-tag bad">Late</span>` : ""}</li>`).join("")}</ul></section>` : ""}
    </div>`;
    return head + tabs + body;
  }

  // ═══════════════════════ Evidence review: the queue, the artifact, the decision ═══════════════════════
  const CHIPS_E = [["pending", "To review"], ["revise", "Sent back"], ["accepted", "Accepted"], ["all", "All"]];
  function evRows() {
    const U = UI.e, s = U.q.trim().toLowerCase();
    return arts().filter((a) => (U.chip === "all" || a.state === U.chip || (U.chip === "pending" && stagedOf(evKey(a.id)) && a.state === "pending")) && (!s || `${a.title} ${a.owner} ${a.kind}`.toLowerCase().includes(s)));
  }
  function evPage() {
    const U = UI.e, all = arts(), R = evRows();
    if (!U.open || !all.some((a) => a.id === U.open)) U.open = (R.find((a) => !stagedOf(evKey(a.id))) || R[0] || {}).id || null;
    const n = (k) => (k === "all" ? all.length : all.filter((a) => a.state === k).length);
    const lim = Math.max(U.lim || 60, R.findIndex((a) => a.id === U.open) + 20);
    const left = `<div class="w4-evq"><div class="w4-chips sm" role="group" aria-label="Show">${CHIPS_E.map(([k, l]) => `<button type="button" class="w4-chip${U.chip === k ? " on" : ""}" aria-pressed="${U.chip === k}" data-w4="e.chip" data-arg="${k}">${esc(l)} <span>${fmt(n(k))}</span></button>`).join("")}</div>
      <input type="search" class="w4-q-in" placeholder="Search" aria-label="Find evidence" value="${esc(U.q)}" data-w4in="e.q">
      <ul class="w4-evl" role="listbox" aria-label="Evidence">${R.slice(0, lim).map((a) => { const s = effEvState(a.id); return `<li role="option" aria-selected="${a.id === U.open}" class="${s.staged ? "is-staged" : ""}" data-w4="e.open" data-arg="${esc(a.id)}" tabindex="-1"><b>${esc(a.title)}</b><span class="w4-mu">${esc(a.kind)} · ${md(a.collected)}</span>${s.staged ? `<span class="w4-evl-s">${pill(evState(s.v))}</span>` : ""}</li>`; }).join("") || `<li class="w4-q0">None</li>`}</ul>${R.length > lim ? `<button type="button" class="w4-lk w4-more" data-w4="e.more">Show more <span class="w4-mu">${fmt(R.length - lim)}</span></button>` : ""}</div>`;
    return `<div class="main w4-main"><div class="w4 w4-ev" data-w4page="evidence">
      <header class="w4-ph"><div><h1>Evidence review</h1></div><span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-ev3">${left}${U.open ? evDoc(U.open) : `<div class="w4-empty"><b>All clear</b></div>`}</div></div></div>`;
  }
  function evDoc(id) {
    const a = art(id) || {}, s = effEvState(id), reqs = (a.requirements || []).map((r) => reqRec(r) || { code: r, title: "", statement: "" });
    const ctls = [...new Set(reqs.flatMap((r) => r.controls || []))];
    const vers = (K.get("evd.vers") || {})[id] || [];
    const full = K.recRoute ? K.recRoute("k3d-ev", id) : "";
    const R = evRows(), i = R.findIndex((x) => x.id === id);
    const mid = `<article class="w4-evd" aria-label="${esc(a.title)}">
      <div class="w4-rh-n"><button type="button" class="w4-ib" data-w4="e.step" data-arg="-1" aria-label="Previous artifact"${i > 0 ? "" : " disabled"}>↑</button><button type="button" class="w4-ib" data-w4="e.step" data-arg="1" aria-label="Next artifact"${i >= 0 && i < R.length - 1 ? "" : " disabled"}>↓</button><span class="w4-mu">${i >= 0 ? `${fmt(i + 1)} of ${fmt(R.length)}` : ""}</span><span class="w4-sp"></span>${full ? `<a class="w4-lk" href="#${esc(full)}">Full page</a>` : ""}</div>
      <div class="w4-evd-h"><span class="w4-kind">${esc(a.kind || "")}</span><h2>${esc(a.title || id)}</h2>
        <div class="w4-evd-m">${pill(evState(a.state))}<span>${avatar(a.owner, "xs")}${esc(a.owner || "No owner")}</span><span>${md(a.collected)}</span>${vers.length ? `<span>${plural(vers.length + 1, "version")}</span>` : ""}</div></div>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Requirements <span class="w4-n sm">${fmt(reqs.length)}</span></h3></div>
        ${reqs.length ? reqs.map((r) => `<div class="w4-claim"><div class="w4-claim-h"><span class="w4-code">${esc(r.code || r.id)}</span><b>${esc(r.title || "")}</b></div>${r.statement ? `<blockquote>${esc(r.statement)}</blockquote>` : ""}${(r.controls || []).length ? `<div class="w4-claim-c">${(r.controls || []).map((c) => `<button type="button" class="w4-tagbtn" data-w4="open.ctl" data-arg="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}</div>`).join("") : ``}</section>
    </article>`;
    const decided = s.staged ? `<div class="w4-dec-s">${pill(evState(s.v))}${s.note ? `<span>${esc(s.note)}</span>` : ""}<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(s.cid)}">Undo</button></div>` : "";
    const right = `<aside class="w4-dec" aria-label="Decision">
      ${decided || `<div class="w4-dec-b"><button type="button" class="w4-btn ok big" data-w4="e.accept" data-arg="${esc(id)}"><span>Accept</span><kbd>A</kbd></button><button type="button" class="w4-btn big" data-w4="e.revise" data-arg="${esc(id)}"><span>Send back</span><kbd>S</kbd></button></div>
        <label class="w4-lbl" for="w4note">Note</label><textarea id="w4note" data-rec="${esc(id)}" class="w4-ta" rows="3" ></textarea>`}
      <div class="w4-dec-a"><h3>Activity</h3>${activity(`ev:${id}`, (a.title || id).length > 60 ? (a.title || id).slice(0, 57) + "…" : a.title || id)}</div></aside>`;
    return mid + right;
  }

  // ═══════════════════════ Registers: findings, risks, requirements (one shape) ═══════════════════════
  const RG = {}, UG = {};
  const ug = (k) => (UG[k] = UG[k] || { chip: "all", q: "", open: null, tab: "work", sel: new Set(), page: 0, extra: null });
  // a view another page sets (rsk.view, fnd.view) opens the register on it: its chip, search and one more filter (a technique, a control, a severity)
  function gTake(k) {
    const c = RG[k]; if (!c.take || !K.get) return; const key = c.take.key, v = K.get(key); if (!v || typeof v !== "object") return;
    const used = c.take.keys.filter((x) => v[x] != null && v[x] !== ""); if (!used.length) return;
    const U = ug(k), t = c.take.map(v); U.chip = c.chips.some((x) => x[0] === t.chip) ? t.chip : "all"; U.q = v.q || ""; U.extra = t.extra || null; U.page = 0; U.sel.clear(); U.open = null;
    const rest = Object.assign({}, v); for (const x of c.take.keys) delete rest[x]; K.set(key, rest);
  }
  function gRows(k) { const c = RG[k], U = ug(k), s = U.q.trim().toLowerCase(), ch = c.chips.find((x) => x[0] === U.chip) || c.chips[0], ex = U.extra; return c.rows().filter((r) => ch[2](r) && (!ex || ex.pred(r)) && (!s || c.text(r).toLowerCase().includes(s))); }
  function gPage(k) {
    gTake(k);
    const c = RG[k], U = ug(k), all = c.rows(), R = gRows(k), n = R.length, pages = Math.max(1, Math.ceil(n / PAGE));
    U.page = Math.min(U.page, pages - 1);
    const slice = R.slice(U.page * PAGE, U.page * PAGE + PAGE), sel = [...U.sel].filter((id) => all.some((r) => c.id(r) === id));
    const wide = !U.open, cols = c.cols.filter((x) => wide || !x.wide), allOn = slice.length && slice.every((r) => U.sel.has(c.id(r)));
    const row = (r) => { const id = c.id(r), edited = pending().some((x) => x.rec === `${c.rec}:${id}`);
      return `<tr class="${U.open === id ? "on" : ""}" data-w4g="${esc(k)}" data-w4row="${esc(id)}" tabindex="-1">${c.owner ? `<td class="w4-cb"><input type="checkbox" aria-label="Select" data-w4="g.sel" data-arg="${esc(k)}|${esc(id)}"${U.sel.has(id) ? " checked" : ""}></td>` : ""}
        <td class="w4-nm"><button type="button" class="w4-rn" data-w4="g.open" data-arg="${esc(k)}|${esc(id)}">${c.name(r)}</button>${edited ? `<span class="w4-dot" title="Unsaved"></span>` : ""}</td>${cols.map((x) => `<td class="${x.cls || ""}">${x.cell(r)}</td>`).join("")}</tr>`; };
    const chipN = (ch) => all.filter(ch[2]).length;
    return `<div class="main w4-main"><div class="w4 w4-split${U.open ? " has-rec" : ""}" data-w4page="${esc(k)}">
      <div class="w4-list">
        <header class="w4-ph"><div><h1>${esc(c.title)} <span class="w4-n">${fmt(all.length)}</span></h1></div><span class="w4-sp"></span>${c.create ? c.create() : ""}<button type="button" class="w4-btn" data-w4="history">History</button></header>
        <div class="w4-chips" role="group" aria-label="Filter">${c.chips.map((ch) => `<button type="button" class="w4-chip${U.chip === ch[0] ? " on" : ""}" aria-pressed="${U.chip === ch[0]}" data-w4="g.chip" data-arg="${esc(k)}|${esc(ch[0])}">${ch[3] ? `<i class="w4-sw t-${ch[3]}" aria-hidden="true"></i>` : ""}${esc(ch[1])} <span>${fmt(chipN(ch))}</span></button>`).join("")}${U.extra ? `<button type="button" class="w4-chip on" data-w4="g.unextra" data-arg="${esc(k)}" aria-label="Remove filter ${esc(U.extra.label)}">${esc(U.extra.label)} <span aria-hidden="true">×</span></button>` : ""}</div>
        <div class="w4-tb">${sel.length ? `<div class="w4-bulk" role="toolbar" aria-label="${fmt(sel.length)} selected"><b>${fmt(sel.length)} selected</b><button type="button" class="w4-btn sm" data-w4="g.bulkowner" data-arg="${esc(k)}">Owner</button><span class="w4-sp"></span><button type="button" class="w4-lk" data-w4="g.selclear" data-arg="${esc(k)}">Clear</button></div>`
          : `<input type="search" class="w4-q-in" placeholder="Search" aria-label="Search ${esc(c.title)}" value="${esc(U.q)}" data-w4in="g.q:${esc(k)}">`}</div>
        <div class="w4-tbox"><table class="w4-t"><colgroup>${c.owner ? `<col class="c-cb">` : ""}<col>${cols.map((x) => `<col class="${x.col || ""}">`).join("")}</colgroup><thead><tr>${c.owner ? `<th class="w4-cb"><input type="checkbox" aria-label="Select this page" data-w4="g.selpage" data-arg="${esc(k)}"${allOn ? " checked" : ""}></th>` : ""}<th>${esc(c.noun)}</th>${cols.map((x) => `<th class="${x.cls || ""}">${esc(x.h)}</th>`).join("")}</tr></thead>
          <tbody>${slice.length ? slice.map(row).join("") : `<tr><td colspan="${cols.length + 2}"><div class="w4-empty"><b>No matches</b><button type="button" class="w4-lk" data-w4="g.clear" data-arg="${esc(k)}">Clear</button></div></td></tr>`}</tbody></table></div>
        ${n > PAGE ? `<div class="w4-pager"><span class="w4-mu">${fmt(U.page * PAGE + 1)}–${fmt(Math.min(n, U.page * PAGE + PAGE))} of ${fmt(n)}</span><span class="w4-sp"></span><button type="button" class="w4-btn sm" data-w4="g.page" data-arg="${esc(k)}|-1"${U.page ? "" : " disabled"}>Previous</button><button type="button" class="w4-btn sm" data-w4="g.page" data-arg="${esc(k)}|1"${U.page < pages - 1 ? "" : " disabled"}>Next</button></div>` : ""}
      </div>
      ${U.open ? `<aside class="w4-rec" aria-label="Record">${gRec(k, U.open)}</aside>` : ""}
    </div></div>`;
  }
  function gRec(k, id) {
    const c = RG[k], U = ug(k), r = c.rows().find((x) => c.id(x) === id); if (!r) return `<div class="w4-empty"><b>Not found</b></div>`;
    const R = gRows(k), i = R.findIndex((x) => c.id(x) === id), key = `${c.rec}:${id}`, label = c.label(r);
    const nAct = (cmts()[key] || []).length + log().filter((e) => e.rec === key).length;
    const head = `<div class="w4-rh"><div class="w4-rh-n"><button type="button" class="w4-ib" data-w4="g.step" data-arg="${esc(k)}|-1" aria-label="Previous"${i > 0 ? "" : " disabled"}>↑</button><button type="button" class="w4-ib" data-w4="g.step" data-arg="${esc(k)}|1" aria-label="Next"${i >= 0 && i < R.length - 1 ? "" : " disabled"}>↓</button><span class="w4-mu">${i >= 0 ? `${fmt(i + 1)} of ${fmt(R.length)}` : ""}</span><span class="w4-sp"></span>${c.full && K.recRoute ? `<a class="w4-lk" href="#${esc(K.recRoute(c.full, id))}">Full page</a>` : ""}<button type="button" class="w4-ib" data-w4="g.close" data-arg="${esc(k)}" aria-label="Close">✕</button></div>
      ${c.code ? `<p class="w4-code lg">${esc(c.code(r))}</p>` : ""}<h2>${esc(c.heading(r))}</h2><div class="w4-rh-f">${c.pills(r)}</div></div>`;
    const tabs = `<div class="w4-tabs" role="tablist"><button type="button" role="tab" aria-selected="${U.tab === "work"}" data-w4="g.tab" data-arg="${esc(k)}|work">Details</button><button type="button" role="tab" aria-selected="${U.tab === "act"}" data-w4="g.tab" data-arg="${esc(k)}|act">Activity${nAct ? ` <span class="w4-n sm">${fmt(nAct)}</span>` : ""}</button></div>`;
    return head + tabs + `<div class="w4-rb">${U.tab === "act" ? activity(key, label) : c.body(r)}</div>`;
  }
  const props = (L) => `<dl class="w4-props">${L.filter(Boolean).map(([t, d]) => `<dt>${esc(t)}</dt><dd>${d}</dd>`).join("")}</dl>`;
  const ownerCell = (act, id, o) => `<button type="button" class="w4-cell${o.staged ? " is-staged" : ""}" data-w4="${act}" data-arg="${esc(id)}" aria-label="Owner: ${esc(o.v || "none")}">${o.v ? `${avatar(o.v, "xs")}${esc(o.v)}` : `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button>`;
  const dueCell = (d, late) => (d ? `<span class="${late ? "w4-late" : ""}">${md(d)}</span>` : "");
  const chipsOf = (L, act) => L.map((x) => `<button type="button" class="w4-tagbtn" data-w4="${act}" data-arg="${esc(x)}">${esc(x)}</button>`).join("");
  const sec = (title, n, add, inner) => `<section class="w4-rs"><div class="w4-rs-h"><h3>${esc(title)}${n != null ? ` <span class="w4-n sm">${fmt(n)}</span>` : ""}</h3>${add || ""}</div>${inner || ""}</section>`;

  // ——— Findings ———
  const KIND = { issue: "Issue", af: "Assessment", stig: "STIG", vuln: "Vulnerability" };
  const fOpen = () => findings().filter((f) => (PA.v3e.isOpen ? PA.v3e.isOpen(f) : f.state === "open"));
  const fLate = (f) => (PA.v3e && PA.v3e.CHIPF && PA.v3e.CHIPF.late ? PA.v3e.CHIPF.late(f) : false) || !!(f.due && f.due < TODAY);
  const fSev = (f) => SEV[f.sev] || ST[f.det] || null;
  const k3btn = (label, act) => `<button type="button" class="w4-btn ink"${K.a ? K.a(act) : ""}>${esc(label)}</button>`;
  RG.findings = { title: "Findings", noun: "Finding", rec: "fnd", full: "k3e-finding", create: () => k3btn("Add finding", "k3e.f.add"), owner: true, rows: fOpen, id: (f) => f.id, text: (f) => `${f.title} ${f.control || ""} ${f.req || ""} ${effFOwner(f).v}`,
    label: (f) => (f.title.length > 60 ? f.title.slice(0, 57) + "…" : f.title), heading: (f) => f.title,
    name: (f) => `<span class="w4-rt">${esc(f.title)}</span>`,
    chips: [["all", "All", () => true], ["issue", "Issues", (f) => f.kind === "issue"], ["af", "Assessment", (f) => f.kind === "af"], ["stig", "STIG", (f) => f.kind === "stig"], ["vuln", "Vulnerabilities", (f) => f.kind === "vuln"], ["late", "Late", fLate, "bad"], ["noowner", "No owner", (f) => !effFOwner(f).v]],
    take: { key: "fnd.view", keys: ["chip", "q", "sev", "ctl"], map: (v) => {
      const P = [], L = []; if (v.ctl) { L.push(v.ctl); P.push((f) => f.control === v.ctl); } if (v.sev) { L.push((SEV[v.sev] || [v.sev])[0]); P.push((f) => f.sev === v.sev); }
      if (v.chip === "poam" && PA.v3e && PA.v3e.CHIPF) { L.push("POA&M"); P.push(PA.v3e.CHIPF.poam); }
      return { chip: v.chip === "late" || v.chip === "noowner" ? v.chip : "all", extra: P.length ? { label: L.join(" · "), pred: (f) => P.every((q) => q(f)) } : null }; } },
    cols: [{ h: "Severity", col: "c-st", cell: (f) => pill(fSev(f)) }, { h: "Control", col: "c-n2", wide: true, cell: (f) => (f.control ? `<button type="button" class="w4-tagbtn" data-w4="open.ctl" data-arg="${esc(f.control)}">${esc(f.control)}</button>` : "") },
      { h: "Owner", col: "c-ow", cell: (f) => ownerCell("pick.fowner", f.id, effFOwner(f)) }, { h: "Due", col: "c-n2", wide: true, cell: (f) => dueCell(f.due, fLate(f)) }],
    pills: (f) => `${pill(fSev(f))}<span class="w4-tag">${esc(KIND[f.kind] || f.kind)}</span>${fLate(f) ? `<span class="w4-tag bad">Late</span>` : ""}`,
    body: (f) => props([["Owner", ownerCell("pick.fowner", f.id, effFOwner(f))], ["Due", dueCell(f.due, fLate(f)) || ""], ["Opened", md(f.opened)],
        f.control && ["Control", chipsOf([f.control], "open.ctl")], f.req && ["Requirement", `<button type="button" class="w4-tagbtn" data-w4="g.open" data-arg="reqs|${esc(f.req)}">${esc(f.req)}</button>`],
        (f.components || []).length && ["Components", `<span class="w4-mu">${esc(f.components.join(", "))}</span>`]]),
    bulk: (ids, name) => { for (const id of ids) { const f = findings().find((x) => x.id === id); if (f) stageFOwner(f, name); } } };

  // ——— Risks ———
  const LV = { low: "Low", moderate: "Mod", high: "High", "very high": "V. high", "very low": "V. low" };
  const RESPW = { mitigate: "Mitigate", accept: "Accept", avoid: "Avoid", transfer: "Transfer", share: "Share" };
  const risks = () => (PA.v3e && PA.v3e.risksNow ? PA.v3e.risksNow() : []);
  const rKey = (id) => `rsk:${id}:owner`;
  function effROwner(r) { const s = stagedOf(rKey(r.id)); return s ? { v: s.op.name, staged: true } : { v: r.owner || "", staged: false }; }
  function stageROwner(r, name) { stage({ key: rKey(r.id), rec: `rsk:${r.id}`, label: r.title.length > 60 ? r.title.slice(0, 57) + "…" : r.title, field: "Owner", before: r.owner || "", after: name || "", op: { t: "rsk.owner", id: r.id, name, was: r.owner || "" } }); }
  const rLate = (r) => !!r.due && r.due < TODAY && !(r.acc && r.acc.state === "accepted");
  RG.risks = { title: "Risks", noun: "Risk", rec: "rsk", full: "k3e-risk", create: () => k3btn("Create risk", "k3e.r.new"), owner: true, rows: risks, id: (r) => r.id, text: (r) => `${r.title} ${effROwner(r).v} ${(r.tech || []).map((t) => t.join(" ")).join(" ")}`,
    label: (r) => (r.title.length > 60 ? r.title.slice(0, 57) + "…" : r.title), heading: (r) => r.title, name: (r) => `<span class="w4-rt">${esc(r.title)}</span>`,
    chips: [["all", "All", () => true], ["critical", "Critical", (r) => r.sev === "critical", "bad"], ["high", "High", (r) => r.sev === "high", "bad"], ["late", "Late", rLate, "warn"], ["noowner", "No owner", (r) => !effROwner(r).v]],
    take: { key: "rsk.view", keys: ["chip", "q", "sev", "tech"], map: (v) => {
      const sevChip = v.sev === "critical" || v.sev === "high", chip = v.chip === "noowner" || v.chip === "late" ? v.chip : sevChip ? v.sev : "all";
      const ex = v.tech ? { label: v.tech, pred: (r) => (r.tech || []).some((t) => t[0] === v.tech) } : v.sev && !(sevChip && chip === v.sev) ? { label: (SEV[v.sev] || [v.sev])[0], pred: (r) => r.sev === v.sev } : null;
      return { chip, extra: ex && v.tech && v.sev ? { label: `${ex.label} · ${(SEV[v.sev] || [v.sev])[0]}`, pred: (r) => ex.pred(r) && r.sev === v.sev } : ex }; } },
    cols: [{ h: "Severity", col: "c-st", cell: (r) => pill(SEV[r.sev]) }, { h: "L × I", col: "c-n2", wide: true, cell: (r) => `<span class="w4-mu">${esc(LV[r.lik] || r.lik || "")} × ${esc(LV[r.imp] || r.imp || "")}</span>` },
      { h: "Owner", col: "c-ow", cell: (r) => ownerCell("pick.rowner", r.id, effROwner(r)) }, { h: "Due", col: "c-n2", wide: true, cell: (r) => dueCell(r.due, rLate(r)) }],
    pills: (r) => `${pill(SEV[r.sev])}${r.resp ? `<span class="w4-tag">${esc(RESPW[r.resp] || r.resp)}</span>` : ""}${rLate(r) ? `<span class="w4-tag bad">Late</span>` : ""}`,
    body: (r) => props([["Owner", ownerCell("pick.rowner", r.id, effROwner(r))], ["Due", dueCell(r.due, rLate(r))], ["Likelihood", esc(LV[r.lik] || r.lik || "")], ["Impact", esc(LV[r.imp] || r.imp || "")]])
      + (r.threat ? sec("Threat", null, "", `<p class="w4-prose">${esc(r.threat)}</p>`) : "")
      + ((r.tech || []).length ? sec("ATT&CK", r.tech.length, "", `<ul class="w4-li">${r.tech.map((t) => `<li><span class="w4-code">${esc(t[0])}</span><span class="w4-li-t">${esc(t[1])}</span></li>`).join("")}</ul>`) : ""),
    bulk: (ids, name) => { for (const id of ids) { const r = risks().find((x) => x.id === id); if (r) stageROwner(r, name); } } };

  // ——— Requirements ———
  const RQS = { Supported: "ok", "No evidence": "warn", "No control mapped": "bad", "Mapping to review": "info", "Evidence to revise": "warn" };
  const reqs = () => reqIds().map(reqRec).filter(Boolean);
  function effRCtl(id) {
    const base = ((reqRec(id) || {}).controls || []).map((c) => ({ code: c }));
    const rm = new Set(pending().filter((c) => isOp(c, "ctl.unmap") && c.op.req === id).map((c) => c.op.code));
    const add = pending().filter((c) => isOp(c, "ctl.map") && c.op.req === id && !base.some((b) => b.code === c.op.code)).map((c) => ({ code: c.op.code, staged: "add", cid: c.id }));
    return base.map((b) => (rm.has(b.code) ? Object.assign({}, b, { staged: "rm", cid: pending().find((c) => isOp(c, "ctl.unmap") && c.op.req === id && c.op.code === b.code).id }) : b)).concat(add);
  }
  function effREv(id) {
    const base = arts().filter((a) => (a.requirements || []).includes(id)).map((a) => ({ id: a.id, title: a.title, state: a.state }));
    const rm = pending().filter((c) => (isOp(c, "req.unev") || isOp(c, "ctl.unev")) && c.op.req === id);
    const add = pending().filter((c) => (isOp(c, "req.ev") || isOp(c, "ctl.ev")) && c.op.req === id && !base.some((b) => b.id === c.op.art)).map((c) => { const a = art(c.op.art) || {}; return { id: c.op.art, title: a.title || c.op.art, state: a.state, staged: "add", cid: c.id }; });
    return base.map((b) => { const x = rm.find((c) => c.op.art === b.id); return x ? Object.assign({}, b, { staged: "rm", cid: x.id }) : b; }).concat(add);
  }
  function stageReqEv(req, id) {
    const rm = pending().find((c) => isOp(c, "req.unev") && c.op.req === req && c.op.art === id); if (rm) { unstage(rm.id); return; }
    const a = art(id) || {}; stage({ key: `req:${req}:ev:${id}`, rec: `req:${req}`, label: req, field: "Evidence linked", before: "", after: a.title || id, op: { t: "req.ev", req, art: id } });
  }
  function stageReqUnev(req, id) {
    const add = pending().find((c) => (isOp(c, "req.ev") || isOp(c, "ctl.ev")) && c.op.req === req && c.op.art === id); if (add) { unstage(add.id); return; }
    const a = art(id) || {}; stage({ key: `req:${req}:unev:${id}`, rec: `req:${req}`, label: req, field: "Evidence unlinked", before: a.title || id, after: "", op: { t: "req.unev", req, art: id } });
  }
  const ctlItems = (req) => { const have = new Set(effRCtl(req).filter((x) => x.staged !== "rm").map((x) => x.code)); return rowsAll().map((r) => ({ id: r.code, label: `${r.code} ${r.title}`, sub: "", meta: (ST[r.status] || [""])[0], held: have.has(r.code) ? "Mapped" : "" })); };
  const artItemsReq = (req) => { const have = new Set(effREv(req).filter((x) => x.staged !== "rm").map((x) => x.id)), W = { accepted: 0, pending: 1, revise: 2 }; return arts().map((a) => ({ id: a.id, label: a.title, sub: `${a.kind} · ${md(a.collected)}`, meta: evState(a.state)[0], st: a.state, held: have.has(a.id) ? "Linked" : "" })).sort((a, b) => (W[a.st] ?? 3) - (W[b.st] ?? 3)); };
  RG.reqs = { title: "Requirements", noun: "Requirement", rec: "req", full: "k3d-req", owner: false, rows: reqs, id: (r) => r.id, text: (r) => `${r.id} ${r.title} ${(r.controls || []).join(" ")}`,
    label: (r) => r.id, code: (r) => r.id, heading: (r) => r.title, name: (r) => `<span class="w4-code">${esc(r.id)}</span><span class="w4-rt">${esc(r.title)}</span>`,
    chips: [["all", "All", () => true]].concat(Object.keys(RQS).map((s) => [s, s, (r) => r.state === s, RQS[s]])),
    cols: [{ h: "Status", col: "c-st", cell: (r) => pill([r.state, RQS[r.state] || "none"]) },
      { h: "Controls", col: "c-n", cls: "num", cell: (r) => { const n = effRCtl(r.id).filter((x) => x.staged !== "rm").length; return `<button type="button" class="w4-cell n" data-w4="pick.rctl" data-arg="${esc(r.id)}" aria-label="${fmt(n)} controls">${n || `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button>`; } },
      { h: "Evidence", col: "c-n", cls: "num", wide: true, cell: (r) => { const n = effREv(r.id).filter((x) => x.staged !== "rm").length; return `<button type="button" class="w4-cell n" data-w4="pick.rev" data-arg="${esc(r.id)}" aria-label="${fmt(n)} evidence">${n || `<span class="w4-add w4-hov" aria-hidden="true">+</span>`}</button>`; } }],
    pills: (r) => `${pill([r.state, RQS[r.state] || "none"])}${r.type ? `<span class="w4-tag">${esc(r.type)}</span>` : ""}`,
    body: (r) => {
      const cs = effRCtl(r.id), ev = effREv(r.id), tag = (x, rm) => (x.staged === "add" ? `<span class="w4-tag ok">Staged</span>` : x.staged === "rm" ? `<span class="w4-tag bad">${rm}</span>` : "");
      return (r.statement ? `<blockquote class="w4-stmt">${esc(r.statement)}</blockquote>` : "")
        + sec("Controls", cs.filter((x) => x.staged !== "rm").length, `<button type="button" class="w4-btn sm" data-w4="pick.rctl" data-arg="${esc(r.id)}" aria-label="Map control">+</button>`,
          cs.length ? `<ul class="w4-li">${cs.map((x) => { const row = rowOf(x.code); return `<li class="${x.staged ? "is-" + x.staged : ""}">${row ? pill(ST[row.status]) : ""}<button type="button" class="w4-li-t as-link" data-w4="open.ctl" data-arg="${esc(x.code)}"><span class="w4-code">${esc(x.code)}</span> ${esc(row ? row.title : "")}</button>${tag(x, "Unmapping")}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : `<button type="button" class="w4-ix" data-w4="unmap" data-arg="${esc(x.code)}|${esc(r.id)}" aria-label="Unmap ${esc(x.code)}">✕</button>`}</li>`; }).join("")}</ul>` : "")
        + sec("Evidence", ev.filter((x) => x.staged !== "rm").length, `<button type="button" class="w4-btn sm" data-w4="pick.rev" data-arg="${esc(r.id)}" aria-label="Link evidence">+</button>`,
          ev.length ? `<ul class="w4-li">${ev.map((x) => `<li class="${x.staged ? "is-" + x.staged : ""}">${pill(evState(x.state))}<button type="button" class="w4-li-t as-link" data-w4="open.ev" data-arg="${esc(x.id)}">${esc(x.title)}</button>${tag(x, "Unlinking")}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : `<button type="button" class="w4-ix" data-w4="r.unev" data-arg="${esc(r.id)}|${esc(x.id)}" aria-label="Unlink">✕</button>`}</li>`).join("")}</ul>` : "")
        + ((r.components || []).length ? sec("Allocated to", r.components.length, "", `<p class="w4-mu">${esc(r.components.join(", "))}</p>`) : "");
    } };
  const gStep = (k, d) => { const c = RG[k], U = ug(k), R = gRows(k), i = R.findIndex((x) => c.id(x) === U.open), j = Math.max(0, Math.min(R.length - 1, i < 0 ? 0 : i + d)); if (!R[j]) return; U.open = c.id(R[j]); U.page = Math.floor(j / PAGE); redraw(); showRow(`[data-w4g="${k}"][data-w4row="${CSS.escape(U.open)}"]`); };
  const ROUTE = { findings: "findings", risks: "risks", reqs: "requirements", asm: "assessments", docs: "documents" };
  function gOpen(k, id) { const c = RG[k], U = ug(k); U.open = id; U.tab = "work"; if (!gRows(k).some((x) => c.id(x) === id)) { U.chip = "all"; U.q = ""; } const i = gRows(k).findIndex((x) => c.id(x) === id); if (i >= 0) U.page = Math.floor(i / PAGE); if (cur() !== ROUTE[k]) location.hash = ROUTE[k]; else redraw(); showRow(`[data-w4g="${k}"][data-w4row="${CSS.escape(id)}"]`); }
  const split2 = (a) => { const i = a.indexOf("|"); return [a.slice(0, i), a.slice(i + 1)]; };
  const GACT = {
    "g.unextra": (k) => { const U = ug(k); U.extra = null; U.page = 0; redraw(); },
    "g.chip": (a) => { const [k, v] = split2(a); const U = ug(k); U.chip = v; U.page = 0; redraw(); },
    "g.open": (a, el) => { const [k, id] = split2(a); gOpen(k, id); if (el && el.dataset.tab === "act") { ug(k).tab = "act"; redraw(); } },
    "g.close": (k) => { const U = ug(k), id = U.open; U.open = null; redraw(); setTimeout(() => { const b = document.querySelector(`[data-w4g="${k}"][data-w4row="${CSS.escape(id)}"] .w4-rn`); if (b) b.focus(); }, 30); },
    "g.tab": (a) => { const [k, t] = split2(a); ug(k).tab = t; redraw(); }, "g.step": (a) => { const [k, d] = split2(a); gStep(k, +d); },
    "g.page": (a) => { const [k, d] = split2(a); ug(k).page += +d; redraw(); },
    "g.clear": (k) => { const U = ug(k); U.chip = "all"; U.q = ""; U.page = 0; redraw(); },
    "g.sel": (a, el) => { const [k, id] = split2(a); el.checked ? ug(k).sel.add(id) : ug(k).sel.delete(id); redraw(); },
    "g.selpage": (k, el) => { const U = ug(k), c = RG[k]; gRows(k).slice(U.page * PAGE, U.page * PAGE + PAGE).forEach((r) => (el.checked ? U.sel.add(c.id(r)) : U.sel.delete(c.id(r)))); redraw(); },
    "g.selclear": (k) => { ug(k).sel.clear(); redraw(); },
    "g.bulkowner": (k, el) => picker(el, { title: "Owner", search: "Search", items: peopleItems(null, true), onPick: (x) => { RG[k].bulk([...ug(k).sel], x.id); toast(`${plural(ug(k).sel.size, "owner")} set`); } }),
    "pick.rowner": (id, el) => { const r = risks().find((x) => x.id === id); if (r) picker(el, { title: "Owner", search: "Search", items: peopleItems(effROwner(r).v), onPick: (x) => stageROwner(r, x.id) }); },
    "pick.rctl": (id, el) => picker(el, { title: "Map control", search: "Search", items: ctlItems(id), onPick: (x) => stageMap(x.id, id) }),
    "pick.rev": (id, el) => picker(el, { title: "Link evidence", search: "Search", items: artItemsReq(id), onPick: (x) => stageReqEv(id, x.id) }),
    "r.unev": (a) => { const [req, id] = split2(a); stageReqUnev(req, id); },
  };

  // ═══════════════════════ Drawing ═══════════════════════
  const ORIG = {};

  // ——— Assessments: campaigns, cyber tests and monitoring checks ———
  const who = (n) => (n ? `<span class="w4-who">${avatar(n, "xs")}<span>${esc(n)}</span></span>` : "");
  const ASTP = { Active: "info", Planned: "none", Proposed: "none", Completed: "ok", Overdue: "bad", "Due soon": "warn", "On schedule": "ok" };
  const AKIND = { control: "Control assessment", cyber: "Cyber test", check: "Monitoring check" };
  const asms = () => (PA.v3e && PA.v3e.assessmentList ? PA.v3e.assessmentList() : []);
  const asmFindings = (id) => fOpen().filter((f) => f.asm === id);
  const asmWin = (a) => (a.kind === "check" ? `${esc(a.cadence || "")}${a.due ? ` · <span class="${a.status === "Overdue" ? "w4-late" : ""}">${md(a.due)}</span>` : ""}` : a.window ? esc(a.window) : a.from ? `${md(a.from)} – ${md(a.to)}` : "");
  RG.asm = { title: "Assessments", noun: "Assessment", rec: "asm", owner: false, rows: asms, id: (a) => a.id, text: (a) => `${a.name} ${a.lead || ""} ${AKIND[a.kind]}`,
    label: (a) => a.short || a.name, heading: (a) => a.short || a.name, name: (a) => `<span class="w4-rt">${esc(a.short || a.name)}</span>`,
    chips: [["all", "All", () => true], ["control", "Control", (a) => a.kind === "control"], ["cyber", "Cyber tests", (a) => a.kind === "cyber"], ["check", "Checks", (a) => a.kind === "check"], ["overdue", "Overdue", (a) => a.status === "Overdue", "bad"]],
    cols: [{ h: "Status", col: "c-st", cell: (a) => pill([a.status, ASTP[a.status] || "none"]) }, { h: "Window", col: "c-ow", wide: true, cell: (a) => `<span class="w4-mu">${asmWin(a)}</span>` },
      { h: "Findings", col: "c-n", cls: "num", cell: (a) => { const n = asmFindings(a.id).length + (a.cyf || 0); return n ? fmt(n) : ""; } },
      { h: "Lead", col: "c-ow", cell: (a) => who(a.lead) }],
    pills: (a) => `${pill([a.status, ASTP[a.status] || "none"])}<span class="w4-tag">${esc(AKIND[a.kind] || a.kind)}</span>`,
    body: (a) => { const fs = asmFindings(a.id);
      return props([["Lead", a.lead ? `${avatar(a.lead, "xs")}${esc(a.lead)}` : ""], [a.kind === "check" ? "Cadence" : "Window", asmWin(a)], a.lastRun && ["Last run", esc(a.lastRun)], a.nruns && ["Runs", fmt(a.nruns)], a.phase && ["Phase", esc(a.phase)], a.ssp && ["SSP", esc(a.ssp)],
          a.route && ["Page", `<a class="w4-lk" href="#${esc(a.route)}">Open</a>`]])
        + sec("Findings", fs.length, "", fs.length ? `<ul class="w4-li">${fs.slice(0, 50).map((f) => `<li>${pill(fSev(f))}<button type="button" class="w4-li-t as-link" data-w4="g.open" data-arg="findings|${esc(f.id)}">${esc(f.title)}</button></li>`).join("")}</ul>` : "")
        + ((a.covers || []).length ? sec("Controls", a.covers.length, "", `<div class="w4-claim-c">${chipsOf(a.covers, "open.ctl")}</div>`) : ""); } };

  // ——— Documents ———
  const DST = { Approved: "ok", "In review": "info", Draft: "none", "Changes requested": "warn", Expired: "bad", "Not started": "none" };
  const DKIND = { plan: "Plan", policy: "Policy", categorization: "Categorization", agreement: "Agreement" };
  const docs = () => fact("documents") || [];
  RG.docs = { title: "Documents", noun: "Document", rec: "doc", owner: false, rows: docs, id: (d) => d.id, text: (d) => `${d.name} ${d.kind} ${d.state}`,
    label: (d) => d.name, heading: (d) => d.name, name: (d) => `<span class="w4-rt">${esc(d.name)}</span>`,
    chips: [["all", "All", () => true]].concat(Object.keys(DST).map((s) => [s, s, (d) => d.state === s, DST[s]])),
    cols: [{ h: "State", col: "c-st", cell: (d) => pill([d.state, DST[d.state] || "none"]) }, { h: "Kind", col: "c-n2", cell: (d) => `<span class="w4-mu">${esc(DKIND[d.kind] || d.kind)}</span>` },
      { h: "Revision", col: "c-n", cls: "num", wide: true, cell: (d) => esc(d.revision || "") }],
    pills: (d) => `${pill([d.state, DST[d.state] || "none"])}<span class="w4-tag">${esc(DKIND[d.kind] || d.kind)}</span>`,
    body: (d) => props([["Revision", esc(d.revision || "")], ["Kind", esc(DKIND[d.kind] || d.kind)], d.route && ["Document", `<a class="w4-btn sm" href="#${esc(d.route)}">Open</a>`]]) };

  // ——— Authorization: the decision in force, its conditions, the decisions, the checks ———
  const longD = (d) => (d ? new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
  const grantInForce = (A) => A.filter((a) => a.decided && !/^(DATO|Not approved)$/i.test(a.type || "") && (!a.atd || a.atd >= TODAY)).slice(-1)[0] || null; // a denial grants nothing
  function authPage() {
    const A = fact("authorizations") || [], inForce = grantInForce(A);
    const conds = fact("conditions") || [], open = conds.filter((c) => !c.closed), checks = asms().filter((a) => a.kind === "check");
    const tile = (label, n, tone, href) => `<a class="w4-tile${tone ? " t-" + tone : ""}" href="#${esc(href)}"><b>${fmt(n)}</b><span>${esc(label)}</span></a>`;
    const late = (d) => d && d < TODAY;
    return `<div class="main w4-main"><div class="w4 w4-page" data-w4page="authorization">
      <header class="w4-ph"><div><h1>Authorization</h1></div>${inForce ? pill([inForce.type, "ok"]) : ""}<span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-tiles">${tile("Open conditions", open.length, open.some((c) => late(c.due)) ? "bad" : "", "authorization")}${tile("Checks overdue", checks.filter((c) => c.status === "Overdue").length, "bad", "assessments")}${tile("Checks due soon", checks.filter((c) => c.status === "Due soon").length, "warn", "assessments")}</div>
      ${inForce ? `<section class="w4-card"><h2>In force</h2>${props([["Decision", esc(inForce.type)], ["Signed", longD(inForce.decided)], ["By", `${avatar(inForce.by, "xs")}${esc(inForce.by || "")}`], ["Ends", longD(inForce.atd)], ["Covers", esc(inForce.scope || "")]])}</section>` : ""}
      <section class="w4-card"><h2>Conditions <span class="w4-n sm">${fmt(open.length)}</span></h2>
        ${conds.length ? `<div class="w4-tbox"><table class="w4-t"><thead><tr><th>Condition</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead><tbody>${conds.map((c) => `<tr><td class="w4-nm"><span class="w4-rt">${esc(c.t)}</span></td><td>${who(c.owner)}</td><td>${dueCell(c.due, !c.closed && late(c.due))}</td><td>${c.closed ? pill(["Closed", "ok"]) : pill(["Open", late(c.due) ? "bad" : "info"])}</td></tr>`).join("")}</tbody></table></div>` : `<div class="w4-q0">None</div>`}</section>
      <section class="w4-card"><h2>Decisions <span class="w4-n sm">${fmt(A.length)}</span></h2>
        <ul class="w4-li">${A.map((a) => `<li>${pill([a.type, a.decided ? (a.atd && a.atd < TODAY ? "none" : "ok") : "none"])}<span class="w4-li-t">Increment ${esc(a.inc)}</span><span class="w4-mu">${a.decided ? `${md(a.decided)} · ${esc(a.by || "")}` : a.planned ? `Planned ${md(a.planned)}` : ""}</span></li>`).join("")}</ul></section>
      <section class="w4-card"><h2>Monitoring checks <span class="w4-n sm">${fmt(checks.length)}</span></h2>
        <div class="w4-tbox"><table class="w4-t"><thead><tr><th>Check</th><th>Status</th><th>Next</th><th>Owner</th><th class="num">Failing</th></tr></thead><tbody>${checks.map((c) => `<tr><td class="w4-nm"><button type="button" class="w4-rn" data-w4="g.open" data-arg="asm|${esc(c.id)}"><span class="w4-rt">${esc(c.name)}</span></button></td><td>${pill([c.status, ASTP[c.status] || "none"])}</td><td>${dueCell(c.due, c.status === "Overdue")}</td><td>${who(c.lead)}</td><td class="num">${c.failing ? `<span class="w4-late">${fmt(c.failing)}</span>` : ""}</td></tr>`).join("")}</tbody></table></div></section>
    </div></div>`;
  }

  // ——— Overview: where the program stands, and what is next ———
  function overviewPage() {
    const sys = (PA.SSP && PA.SSP.system) || {}, R = rowsAll(), sat = R.filter((r) => r.status === "satisfied").length;
    const F = fOpen(), Rk = risks(), A = fact("authorizations") || [], inForce = grantInForce(A);
    const ng = fact("nextGate"), g = ng ? fact("gate", ng.id) || ng : null, setup = fact("setup") || { steps: [] }, team = (fact("people") || []).filter((p) => p.rmf);
    const pend = arts().filter((a) => a.state === "pending").length;
    const tile = (label, n, sub, tone, act, arg) => `<button type="button" class="w4-tile${tone ? " t-" + tone : ""}" data-w4="${act}" data-arg="${esc(arg)}"><b>${n}</b><span>${esc(label)}</span>${sub ? `<i>${sub}</i>` : ""}</button>`;
    const ctlTile = `<button type="button" class="w4-tile" data-w4="ov.ctl" data-arg="satisfied"><span class="w4-ring sm" style="--p:${Math.round((sat / Math.max(1, R.length)) * 100)}"></span><b>${fmt(sat)}<small>/${fmt(R.length)}</small></b><span>Controls satisfied</span></button>`;
    return `<div class="main w4-main"><div class="w4 w4-page" data-w4page="overview">
      <header class="w4-ph"><div><h1>${esc(sys.name || "Overview")}</h1></div>${inForce ? pill([inForce.type, "ok"]) : ""}<span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-tiles">${ctlTile}
        ${tile("Open findings", fmt(F.length), `${fmt(F.filter(fLate).length)} late`, F.some(fLate) ? "bad" : "", "ov.go", "findings|all")}
        ${tile("Open risks", fmt(Rk.length), `${fmt(Rk.filter((r) => !effROwner(r).v).length)} no owner`, "", "ov.go", "risks|all")}
        ${tile("Evidence to review", fmt(pend), "", pend ? "warn" : "", "ov.ev", "pending")}
        ${tile("No requirement", fmt(R.filter((r) => r.status === "no_requirement").length), "", "", "ov.ctl", "no_requirement")}</div>
      <div class="w4-cols">
        ${g ? `<section class="w4-card"><h2>Next gate</h2><div class="w4-gate"><b>${esc(g.title || g.name)}</b>${g.status ? pill([g.status, "info"]) : ""}<span class="w4-sp"></span>${g.due ? `<span class="${g.due < TODAY ? "w4-late" : "w4-mu"}">${md(g.due)}</span>` : ""}</div>
          <div class="w4-bar" role="img" aria-label="${fmt(g.ready)} of ${fmt(g.total)} ready"><i style="width:${Math.round((g.ready / Math.max(1, g.total)) * 100)}%"></i></div><p class="w4-mu">${fmt(g.ready)} / ${fmt(g.total)} ready</p></section>` : ""}
        <section class="w4-card"><h2>Next up <span class="w4-n sm">${fmt(setup.steps.filter((s) => !s.done).length)}</span></h2>
          <ul class="w4-li">${setup.steps.map((s) => `<li class="${s.done ? "is-done" : ""}"><span class="w4-chk${s.done ? " on" : ""}" aria-hidden="true">${s.done ? "✓" : ""}</span>${s.route ? `<a class="w4-li-t as-link" href="#${esc(s.route)}">${esc(s.label)}</a>` : `<span class="w4-li-t">${esc(s.label)}</span>`}</li>`).join("")}</ul></section>
        <section class="w4-card"><h2>Team <span class="w4-n sm">${fmt(team.length)}</span></h2>
          <ul class="w4-li">${team.map((p) => `<li>${avatar(p.name, "xs")}<span class="w4-li-t">${esc(p.name)}</span><span class="w4-tag">${esc(p.rmf)}</span></li>`).join("")}</ul></section>
      </div>
    </div></div>`;
  }
  Object.assign(GACT, {
    "ov.go": (a) => { const [k, chip] = split2(a); const U = ug(k); U.chip = chip; U.q = ""; U.page = 0; U.open = null; location.hash = ROUTE[k]; },
    "ov.ctl": (st) => { const U = UI.c; U.chip = st; U.fam = ""; U.q = ""; U.page = 0; U.open = null; U.codes = null; location.hash = "controls"; },
    "ov.ev": () => { UI.e.chip = "pending"; UI.e.q = ""; UI.e.open = null; location.hash = "evidence"; },
  });

  const pages = { "my-work": workPage, controls: ctlPage, evidence: evPage, findings: () => gPage("findings"), risks: () => gPage("risks"), requirements: () => gPage("reqs"), assessments: () => gPage("asm"), documents: () => gPage("docs"), authorization: authPage, overview: overviewPage };
  function install() {
    for (const [route, fn] of Object.entries(pages)) {
      const old = S[route]; ORIG[route] = old;
      const g = function () { if (!wsx()) return old ? old.apply(this, arguments) : ""; try { return fn(); } catch (e) { console.error("v4", e); return old ? old.apply(this, arguments) : ""; } };
      if (old) { Object.keys(old).forEach((k) => { g[k] = old[k]; }); g.__v3marks = (old.__v3marks || []).slice(); }
      g.__v4 = true; S[route] = g;
    }
    V3.redirect("home", "my-work");
    bar();
    if (cur() === "home" || pages[cur()]) V3.refresh(); // the first page was drawn before v4 was in place
  }
  let rdq = false;
  function redraw() {
    if (rdq) return; rdq = true;
    Promise.resolve().then(() => {
      rdq = false; bar();
      const r = cur(); if (!pages[r]) { if (V3.refresh) V3.refresh(); return; } // a v10 page shows a save too
      const main = document.getElementById("main"); if (!main || !S[r]) return;
      const keep = {}; main.querySelectorAll(".w4-tbox, .w4-evl, .w4-rec, .w4-evd, .w4-dec").forEach((el, i) => { keep[el.className.split(" ")[0] + i] = el.scrollTop; });
      const top = main.scrollTop, fo = document.activeElement, fsel = fo && main.contains(fo) ? focusKey(fo) : null;
      const drafts = [...main.querySelectorAll("textarea")].map((t) => [focusKey(t), t.value, t === fo ? [t.selectionStart, t.selectionEnd] : null, t.value !== t.defaultValue]);
      main.innerHTML = S[r]();
      main.scrollTop = top;
      main.querySelectorAll(".w4-tbox, .w4-evl, .w4-rec, .w4-evd, .w4-dec").forEach((el, i) => { const k = el.className.split(" ")[0] + i; if (keep[k] != null) el.scrollTop = keep[k]; });
      for (const [k, v, sel, dirty] of drafts) { const t = k && main.querySelector(k); if (t && t.tagName === "TEXTAREA" && (!t.value || (dirty && t.value !== v))) { t.value = v; if (sel) { t.focus(); t.setSelectionRange(sel[0], sel[1]); } } }
      if (fsel) { const el = main.querySelector(fsel); if (el && document.activeElement !== el) el.focus({ preventScroll: true }); }
    });
  }
  function focusKey(el) {
    if (el.id && el.dataset && el.dataset.rec) return `#${CSS.escape(el.id)}[data-rec="${CSS.escape(el.dataset.rec)}"]`;
    if (el.id) return "#" + CSS.escape(el.id);
    const w = el.getAttribute && el.getAttribute("data-w4"), a = el.getAttribute && el.getAttribute("data-arg");
    if (w) return `[data-w4="${CSS.escape(w)}"]${a != null ? `[data-arg="${CSS.escape(a)}"]` : ""}`;
    const i = el.getAttribute && el.getAttribute("data-w4in"); if (i) return `[data-w4in="${CSS.escape(i)}"]`;
    if (el.matches && el.matches(".w4-cmp-t")) { const c = el.closest(".w4-cmp"); return c ? `.w4-cmp[data-rec="${CSS.escape(c.dataset.rec)}"] .w4-cmp-t` : null; }
    if (el.matches && el.matches(".w4-ta")) return ".w4-rs .w4-ta";
    return null;
  }
  // a row in view after a step
  const showRow = (sel) => setTimeout(() => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block: "nearest" }); }, 30);

  // ═══════════════════════ What a click does ═══════════════════════
  const ACT = {
    review: () => reviewDlg(), save: () => save(), discard: () => discard(), "dlg.close": () => closeDlg(), unstage: (a) => { unstage(a); if (document.getElementById("w4dlg")) reviewDlg(); },
    history: () => historyDlg(), revert: (id) => { const e = log().find((x) => x.id === id), inv = e && inverse(e); if (!inv) return; closeDlg(true); stage(inv); toast("Revert staged", { label: "Review", fn: reviewDlg }); },
    "w.chip": (k) => { UI.w.chip = k; redraw(); }, "q.more": (k) => { UI.w.more[k] = (UI.w.more[k] || 0) + (UI.w.chip !== "all" ? 25 : 10); redraw(); },
    "q.open": (k) => { const q = queues().find((x) => x.key === k); if (!q) return; if (q.chip) { UI.c.chip = q.chip; UI.c.page = 0; UI.c.fam = ""; UI.c.q = ""; } if (k === "review") { UI.e.chip = "pending"; UI.e.q = ""; UI.e.open = null; UI.e.lim = 60; } location.hash = q.open; },
    "open.ctl": (code, el) => { UI.c.open = code; UI.c.tab = el && el.dataset.tab === "act" ? "act" : "work"; UI.c.edit = false; if (cur() !== "controls") { const R = ctlRows(); if (!R.some((r) => r.code === code)) { UI.c.chip = "all"; UI.c.fam = ""; UI.c.q = ""; } const i = ctlRows().findIndex((r) => r.code === code); UI.c.page = Math.max(0, Math.floor(i / PAGE)); location.hash = "controls"; } else redraw(); showRow(`[data-w4row="${CSS.escape(code)}"]`); },
    "open.ev": (id) => { if (!id) return; UI.e.open = id; if (!evRows().some((a) => a.id === id)) UI.e.chip = "all"; if (cur() !== "evidence") location.hash = "evidence"; else redraw(); },
    "c.chip": (k) => { UI.c.chip = k; UI.c.page = 0; redraw(); }, "c.page": (d) => { UI.c.page += +d; redraw(); setTimeout(() => { const t = document.querySelector(".w4-tbox"); if (t) t.scrollTop = 0; }, 0); },
    "c.clear": () => { UI.c.chip = "all"; UI.c.fam = ""; UI.c.q = ""; UI.c.page = 0; redraw(); },
    "c.close": () => { const c = UI.c.open; UI.c.open = null; UI.c.edit = false; redraw(); setTimeout(() => { const b = document.querySelector(`[data-w4row="${CSS.escape(c)}"] .w4-rn`); if (b) b.focus(); }, 30); },
    "c.tab": (t) => { UI.c.tab = t; UI.c.edit = false; redraw(); }, "c.step": (d) => stepCtl(+d),
    sel: (code, el) => { if (el.checked) UI.c.sel.add(code); else UI.c.sel.delete(code); redraw(); },
    "sel.page": (a, el) => { const R = ctlRows().slice(UI.c.page * PAGE, UI.c.page * PAGE + PAGE); R.forEach((r) => (el.checked ? UI.c.sel.add(r.code) : UI.c.sel.delete(r.code))); redraw(); },
    "sel.clear": () => { UI.c.sel.clear(); redraw(); },
    "pick.owner": (code, el) => picker(el, { title: "Owner", search: "Search", items: peopleItems(effOwner(code).v), onPick: (x) => { stageOwner(code, x.id); } }),
    "pick.req": (code, el) => picker(el, { title: "Map requirement", search: "Search", items: reqItems(code), onPick: (x) => stageMap(code, x.id) }),
    "pick.ev": (code, el) => { if (!effReqs(code).filter((r) => r.staged !== "rm").length) { toast(`Map a requirement to ${code} first`); return; } picker(el, { title: "Link evidence", search: "Search", items: artItems(code), onPick: (x) => stageEv(code, x.id) }); },
    "pick.fowner": (id, el) => { const f = findings().find((x) => x.id === id); if (f) picker(el, { title: "Owner", search: "Search", items: peopleItems(effFOwner(f).v), onPick: (x) => stageFOwner(f, x.id) }); },
    "f.mine": (id) => { const f = findings().find((x) => x.id === id); if (f) stageFOwner(f, ME); },
    unmap: (a) => { const [code, req] = a.split("|"); stageUnmap(code, req); },
    unev: (a) => { const [code, id, req] = a.split("|"); stageUnev(code, id, req); },
    "impl.edit": () => { UI.c.edit = true; redraw(); setTimeout(() => { const t = document.querySelector(".w4-rs .w4-ta"); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 20); },
    "impl.cancel": () => { UI.c.edit = false; redraw(); },
    "impl.done": (code) => { const t = document.querySelector(".w4-rs .w4-ta"); UI.c.edit = false; if (t) stageImpl(code, t.value.trim()); else redraw(); },
    "bulk.owner": (a, el) => picker(el, { title: "Owner", search: "Search", items: peopleItems(null, true), onPick: (x) => { for (const c of UI.c.sel) stageOwner(c, x.id); toast(`${plural(UI.c.sel.size, "owner")} set`); } }),
    "bulk.req": (a, el) => { const first = [...UI.c.sel][0]; picker(el, { title: "Map requirement", search: "Search", items: reqItems(first).map((x) => Object.assign({}, x, { held: "" })), onPick: (x) => { let n = 0; for (const c of UI.c.sel) if (!effReqs(c).some((r) => r.id === x.id)) { stageMap(c, x.id); n++; } toast(`Mapped to ${plural(n, "control")}`); } }); },
    "bulk.ev": (a, el) => picker(el, { title: "Link evidence", search: "Search", items: artItems(null).map((x) => Object.assign({}, x, { held: "" })), onPick: (x) => { let n = 0, skip = 0; for (const c of UI.c.sel) { if (effEv(c).some((e) => e.id === x.id)) continue; if (effReqs(c).filter((r) => r.staged !== "rm").length) { stageEv(c, x.id); n++; } else skip++; } toast(`Linked to ${plural(n, "control")}${skip ? `, ${skip} skipped` : ""}`); } }),
    "e.chip": (k) => { UI.e.chip = k; UI.e.open = null; UI.e.lim = 60; redraw(); }, "e.more": () => { UI.e.lim = (UI.e.lim || 60) + 60; redraw(); }, "e.open": (id) => { UI.e.open = id; redraw(); }, "e.step": (d) => stepEv(+d),
    "e.accept": (id) => decide(id, "accepted"), "e.revise": (id) => decide(id, "revise"),
    "ev.accept": (id) => stageReview(id, "accepted", ""), "ev.revise": (id) => { UI.e.open = id; UI.e.chip = "pending"; location.hash = "evidence"; setTimeout(() => { const t = document.getElementById("w4note"); if (t) t.focus(); }, 60); },
    post: (a, el) => { const c = el.closest(".w4-cmp"), t = c && c.querySelector(".w4-cmp-t"); if (t && t.value.trim()) { const v = t.value; t.value = ""; postComment(c.dataset.rec, c.dataset.label, v); } },
  };
  Object.assign(ACT, GACT);
  function decide(id, state) {
    const t = document.getElementById("w4note"), note = t ? t.value.trim() : "";
    if (state === "revise" && !note) { if (t) { t.focus(); t.classList.add("is-bad"); t.setAttribute("aria-invalid", "true"); t.placeholder = "Say what to fix before sending it back"; } toast("Note required"); return; }
    if (t) t.value = "";
    stageReview(id, state, note);
    const R = evRows(), i = R.findIndex((a) => a.id === id), next = R.slice(i + 1).concat(R.slice(0, i)).find((a) => !stagedOf(evKey(a.id)) && a.state === "pending");
    if (next) { UI.e.open = next.id; showRow(`.w4-evl [data-arg="${CSS.escape(next.id)}"]`); }
  }
  function stepCtl(d) {
    const R = ctlRows(), i = R.findIndex((r) => r.code === UI.c.open), j = Math.max(0, Math.min(R.length - 1, (i < 0 ? 0 : i + d)));
    if (!R[j]) return; UI.c.open = R[j].code; UI.c.edit = false; UI.c.page = Math.floor(j / PAGE); redraw(); showRow(`[data-w4row="${CSS.escape(R[j].code)}"]`);
  }
  function stepEv(d) {
    const R = evRows(), i = R.findIndex((a) => a.id === UI.e.open), j = Math.max(0, Math.min(R.length - 1, i + d)); if (!R[j]) return;
    UI.e.open = R[j].id; redraw(); showRow(`.w4-evl [data-arg="${CSS.escape(R[j].id)}"]`);
  }
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target.closest("[data-w4]") : null; if (!t) return;
    if (t.tagName === "A" && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
    const fn = ACT[t.dataset.w4]; if (!fn) return;
    if (/^(open\.ctl|open\.ev|g\.open)$/.test(t.dataset.w4) && t.closest("#w4dlg")) closeDlg(true); // a record link in Review or History goes to the record
    if (t.type !== "checkbox") e.preventDefault();
    fn(t.dataset.arg, t);
  });
  let typing = null;
  document.addEventListener("input", (e) => {
    const k = e.target && e.target.dataset ? e.target.dataset.w4in : null; if (!k) return;
    const v = e.target.value;
    if (k === "c.fam") { UI.c.fam = v; UI.c.page = 0; redraw(); return; }
    if (k.startsWith("g.q:")) { clearTimeout(typing); typing = setTimeout(() => { const U = ug(k.slice(4)); U.q = v; U.page = 0; redraw(); }, 160); return; }
    clearTimeout(typing); typing = setTimeout(() => { if (k === "c.q") { UI.c.q = v; UI.c.page = 0; } if (k === "e.q") { UI.e.q = v; UI.e.open = null; UI.e.lim = 60; } redraw(); }, 160);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("w4dlg") && !pk) { e.preventDefault(); closeDlg(); return; }
    const tg = e.target, typingIn = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    if (typingIn || e.metaKey || e.ctrlKey || e.altKey || document.getElementById("w4dlg") || pk) return;
    const r = cur();
    if (r === "controls" && wsx()) {
      const R = ctlRows(), k = e.key.toLowerCase();
      if (k === "arrowdown" || k === "j" || k === "arrowup" || k === "k") {
        if (!tg.closest || !tg.closest(".w4-split")) return;
        e.preventDefault();
        if (UI.c.open) { stepCtl(k === "arrowdown" || k === "j" ? 1 : -1); return; }
        const row = tg.closest("[data-w4row]"), i = row ? R.findIndex((x) => x.code === row.dataset.w4row) : -1, j = Math.max(0, Math.min(R.length - 1, i + (k === "arrowdown" || k === "j" ? 1 : -1)));
        if (R[j]) { if (Math.floor(j / PAGE) !== UI.c.page) { UI.c.page = Math.floor(j / PAGE); redraw(); } setTimeout(() => { const b = document.querySelector(`[data-w4row="${CSS.escape(R[j].code)}"] .w4-rn`); if (b) { b.focus(); b.scrollIntoView({ block: "nearest" }); } }, 20); }
        return;
      }
      if (k === "x") { const row = tg.closest && tg.closest("[data-w4row]"), code = row ? row.dataset.w4row : UI.c.open; if (!code) return; e.preventDefault(); UI.c.sel.has(code) ? UI.c.sel.delete(code) : UI.c.sel.add(code); redraw(); return; }
      if (k === "escape" && UI.c.open) { e.preventDefault(); ACT["c.close"](); return; }
    }
    const gk = { findings: "findings", risks: "risks", requirements: "reqs", assessments: "asm", documents: "docs" }[r];
    if (gk && wsx()) {
      const k = e.key.toLowerCase(), U = ug(gk);
      if ((k === "j" || k === "arrowdown" || k === "k" || k === "arrowup") && U.open) { e.preventDefault(); gStep(gk, k === "j" || k === "arrowdown" ? 1 : -1); return; }
      if (k === "escape" && U.open) { e.preventDefault(); GACT["g.close"](gk); return; }
    }
    if (r === "evidence" && wsx() && UI.e.open) {
      const k = e.key.toLowerCase();
      if (k === "j" || k === "arrowdown") { e.preventDefault(); stepEv(1); }
      else if (k === "k" || k === "arrowup") { e.preventDefault(); stepEv(-1); }
      else if (k === "a" && !effEvState(UI.e.open).staged) { e.preventDefault(); decide(UI.e.open, "accepted"); }
      else if (k === "s" && !effEvState(UI.e.open).staged) { e.preventDefault(); decide(UI.e.open, "revise"); }
    }
  });
  window.addEventListener("hashchange", () => { closePicker(); closeAt(); setTimeout(bar, 0); });
  if (V.on) V.on(() => setTimeout(bar, 0)); // a program switched keeps the bar's Save honest
  V.on((path) => { if (path === "*") { UI.c.sel.clear(); Object.values(UG).forEach((u) => u.sel.clear()); setTimeout(bar, 0); } });

  if (V3.ready) V3.ready(install); else setTimeout(install, 0);
  PA.v4 = { pending, log, comments: cmts, save, discard, stage, redraw };
})();

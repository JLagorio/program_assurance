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
  try { if (sessionStorage.getItem("pa-v4") === "1") ON = true; } catch (e) { /* storage off */ }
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
  const reqIds = () => { const a = PA.v3s && PA.v3s.allReqs ? PA.v3s.allReqs() : []; return Array.isArray(a) ? a : Object.keys(a || {}); };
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
      case "fnd.owner": {
        const E = PA.v3e, f = E && E.findingById ? E.findingById(op.id) : null; if (!f) break;
        if (f.issueId && !f.chain) V.set("v3.R.own.issue." + f.issueId, op.name || "");
        else if (E.mapSet) E.mapSet("own", f.id, op.name || null);
        break;
      }
      default: break;
    }
  }
  // What undoes a saved change: staged like any other edit, so a reversal is itself reviewed and kept in History.
  function inverse(e) {
    const o = e.op || {};
    const back = { ctl: { "ctl.map": "ctl.unmap", "ctl.unmap": "ctl.map", "ctl.ev": "ctl.unev", "ctl.unev": "ctl.ev" } }.ctl[o.t];
    if (back) return Object.assign({}, e, { id: uid(), key: e.key + ":undo", before: e.after, after: e.before, op: Object.assign({}, o, { t: back }), revert: true });
    // the reversal's own "was" is the value it reverses, so reverting a reversal writes what its diff shows
    if (o.t === "ctl.owner" || o.t === "fnd.owner") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { name: o.was || "", was: o.name || "" }), revert: true });
    if (o.t === "ctl.impl") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { text: o.was || "", was: o.text || "" }), revert: true });
    if (o.t === "ev.state") return Object.assign({}, e, { id: uid(), before: e.after, after: e.before, op: Object.assign({}, o, { state: o.was || "pending", note: "", was: o.state }), revert: true });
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
    b.innerHTML = `<span class="w4-bar-dot" aria-hidden="true"></span><span class="w4-bar-t"><b>${plural(n, "change")}</b> on ${plural(recs, "record")}, not saved</span>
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
  const recLink = (c) => (c.rec && c.rec.startsWith("ctl:") ? `<a href="#controls" data-w4="open.ctl" data-arg="${esc(c.rec.slice(4))}">${esc(c.label)}</a>` : c.rec && c.rec.startsWith("ev:") ? `<a href="#evidence" data-w4="open.ev" data-arg="${esc(c.rec.slice(3))}">${esc(c.label)}</a>` : esc(c.label));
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
    dlg(`Review ${plural(L.length, "change")}`, `<p class="w4-mu">Nothing is written until you save. Each change goes into its record's history.</p><ul class="w4-chs">${L.map((c) => changeRow(c, true)).join("")}</ul>`,
      `<button type="button" class="w4-btn quiet" data-w4="discard">Discard all</button><span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="dlg.close">Keep editing</button><button type="button" class="w4-btn ink" data-w4="save"${wsx() ? "" : ' aria-disabled="true" title="These changes are WS-X90\'s. Open WS-X90 to save them"'}>Save ${plural(L.length, "change")}</button>`, true);
  }
  function historyDlg(rec) {
    const L = log().filter((e) => !rec || e.rec === rec);
    dlg(rec ? `History of ${L[0] ? L[0].label : rec}` : "History", L.length ? `<ul class="w4-chs">${L.map((e) => `${changeRow(e, false).replace("</li>", "")}<div class="w4-ch-m">${avatar(e.by, "sm")}${esc(e.by)} · ${md(e.at)} ${hm(e.at)}${inverse(e) ? ` · <button type="button" class="w4-lk" data-w4="revert" data-arg="${esc(e.id)}">Revert</button>` : ""}</div></li>`).join("")}</ul>`
      : `<div class="w4-empty"><b>No saved changes yet</b><span>Edits you save in this visit are listed here, newest first, with what each record read before.</span></div>`, `<span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="dlg.close">Close</button>`, true);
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
        : `<li class="w4-pk-none">Nothing matches</li>`;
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
  const peopleItems = (cur) => [{ id: "", label: "No owner", sub: "Leave it unassigned", held: !cur ? "Current" : "" }].concat(people().map((p) => ({ id: p.name, label: p.name, sub: p.role, av: p.name, held: p.name === cur ? "Current" : "" })));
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
    const reqs = effReqs(code).filter((r) => r.staged !== "rm"); if (!reqs.length) { toast(`Map a requirement to ${code} first: a requirement cites the evidence`); return false; }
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
    stage({ key: evKey(id), rec: `ev:${id}`, label: a.title ? (a.title.length > 60 ? a.title.slice(0, 57) + "…" : a.title) : id, field: "Review", before: evState(was)[0], after: evState(state)[0] + (note ? `: ${note}` : ""), keepSame: false, op: { t: "ev.state", id, state, note, was } });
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
    toast(who.length ? `Comment posted. ${who.join(", ")} ${who.length === 1 ? "was" : "were"} notified` : "Comment posted");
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
      <div class="w4-cmp" data-rec="${esc(rec)}" data-label="${esc(label)}"><div class="w4-cmp-r">${avatar(ME)}<textarea class="w4-cmp-t" rows="2" placeholder="Comment, or type @ to mention someone" aria-label="Comment on ${esc(label)}"></textarea></div>
        <div class="w4-cmp-f"><span class="w4-mu">⌘ Enter to post</span><span class="w4-sp"></span><button type="button" class="w4-btn sm ink" data-w4="post">Comment</button></div></div>
      ${who.length ? `<div class="w4-who"><span class="w4-mu">On this record</span>${who.map((n) => avatar(n, "sm")).join("")}</div>` : ""}
      ${ps.length ? `<div class="w4-feed-pend"><b>${plural(ps.length, "change")} not saved</b><button type="button" class="w4-lk" data-w4="review">Review</button></div>` : ""}
      ${all.length ? `<ol class="w4-feed">${all.map((x) => x.k === "c"
        ? `<li class="w4-fi c">${avatar(x.c.by, "sm")}<div><div class="w4-fi-h"><b>${esc(x.c.by)}</b><span class="w4-mu">${md(x.c.at)} ${hm(x.c.at)}</span></div><p>${fmtText(x.c.text)}</p></div></li>`
        : `<li class="w4-fi h"><span class="w4-fi-i" aria-hidden="true">✎</span><div><div class="w4-fi-h"><b>${esc(x.e.by)}</b> changed <b>${esc(x.e.field)}</b><span class="w4-mu">${md(x.e.at)} ${hm(x.e.at)}</span></div>${(([d1, d2]) => `<div class="w4-ch-v sm${String(x.e.before || "").length >= 120 || String(x.e.after || "").length >= 120 ? " long" : ""}"><span class="w4-was">${d1}</span><span class="w4-arr">→</span><span class="w4-now">${d2}</span></div>`)(diffPair(x.e.before, x.e.after))}${inverse(x.e) ? `<button type="button" class="w4-lk" data-w4="revert" data-arg="${esc(x.e.id)}">Revert</button>` : ""}</div></li>`).join("")}</ol>`
        : `<p class="w4-mu w4-feed-0">No comments or saved changes yet.</p>`}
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
      { key: "review", verb: "Review", title: "Evidence to review", items: evq, n: evq.filter((a) => !stagedOf(evKey(a.id))).length, open: "evidence", openLabel: "Start reviewing" },
      { key: "map", verb: "Map", title: "Controls with no requirement", items: R.filter((r) => r.status === "no_requirement" || pending().some((c) => isOp(c, "ctl.map") && c.op.code === r.code && r.status === "no_requirement")), open: "controls", chip: "no_requirement", openLabel: "Open in Controls" },
      { key: "evidence", verb: "Link", title: "Controls with no evidence", items: R.filter((r) => r.status === "no_evidence"), open: "controls", chip: "no_evidence", openLabel: "Open in Controls" },
      { key: "own", verb: "Own", title: "Late issues nobody owns", items: issues.filter((f) => f.late && (!f.owner || stagedOf(fKey(f.id)))), openLabel: "" },
      { key: "mention", verb: "Talk", title: "Conversations", items: mine, openLabel: "" },
    ].map((q) => Object.assign(q, { n: q.n != null ? q.n : q.key === "own" ? q.items.filter((f) => !stagedOf(fKey(f.id))).length : q.key === "map" ? q.items.filter((r) => !effReqs(r.code).some((x) => x.staged === "add")).length : q.key === "evidence" ? q.items.filter((r) => !effEv(r.code).some((x) => x.staged === "add")).length : q.items.length }));
  }
  const doneToday = () => log().filter((e) => e.by === ME && String(e.at).slice(0, 10) === TODAY).length;

  function qRow(q, x) {
    if (q.key === "review") {
      const s = effEvState(x.id);
      return `<li class="w4-qr${s.staged ? " is-staged" : ""}"><div class="w4-qr-x"><button type="button" class="w4-qr-n" data-w4="open.ev" data-arg="${esc(x.id)}">${esc(x.title)}</button><span class="w4-qr-m">${esc(x.kind)} · ${avatar(x.owner, "xs")}${esc(x.owner || "No owner")} · collected ${md(x.collected)}</span></div>
        <div class="w4-qr-a">${s.staged ? `${pill(evState(s.v))}<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(s.cid)}">Undo</button>` : `<button type="button" class="w4-btn sm" data-w4="ev.revise" data-arg="${esc(x.id)}">Send back</button><button type="button" class="w4-btn sm ok" data-w4="ev.accept" data-arg="${esc(x.id)}">Accept</button>`}</div></li>`;
    }
    if (q.key === "map" || q.key === "evidence") {
      const staged = q.key === "map" ? effReqs(x.code).filter((r) => r.staged === "add") : effEv(x.code).filter((r) => r.staged === "add");
      return `<li class="w4-qr${staged.length ? " is-staged" : ""}"><div class="w4-qr-x"><button type="button" class="w4-qr-n" data-w4="open.ctl" data-arg="${esc(x.code)}"><span class="w4-code">${esc(x.code)}</span> ${esc(x.title)}</button><span class="w4-qr-m">${esc(x.fam)} family · ${esc(x.resp && x.resp.word ? x.resp.word : "")}${q.key === "evidence" ? ` · ${plural(effReqs(x.code).length, "requirement")}` : ""}</span></div>
        <div class="w4-qr-a">${staged.length ? `<span class="w4-qr-st">${esc(staged.map((s) => (q.key === "map" ? s.id : "Evidence")).join(", "))} staged</span><button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(staged[0].cid)}">Undo</button>`
        : q.key === "map" ? `<button type="button" class="w4-btn sm ink" data-w4="pick.req" data-arg="${esc(x.code)}">Map requirement</button>` : `<button type="button" class="w4-btn sm ink" data-w4="pick.ev" data-arg="${esc(x.code)}">Link evidence</button>`}</div></li>`;
    }
    if (q.key === "own") {
      const o = effFOwner(x), d = x.due ? -daysFrom(x.due) : 0;
      return `<li class="w4-qr${o.staged ? " is-staged" : ""}"><div class="w4-qr-x"><a class="w4-qr-n" href="#${esc(K.recRoute ? K.recRoute("k3e-finding", x.id) || "findings" : "findings")}">${esc(x.title)}</a><span class="w4-qr-m">${pill(SEV[x.sev])}${x.control ? ` <span>${esc(x.control)}</span> ·` : ""} <span class="w4-late">due ${md(x.due)}, ${plural(d, "day")} late</span></span></div>
        <div class="w4-qr-a">${o.staged ? `${avatar(o.v, "sm")}<span class="w4-qr-st">${esc(o.v || "No owner")} staged</span><button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(stagedOf(fKey(x.id)).id)}">Undo</button>` : `<button type="button" class="w4-btn sm" data-w4="pick.fowner" data-arg="${esc(x.id)}">Assign</button><button type="button" class="w4-btn sm ink" data-w4="f.mine" data-arg="${esc(x.id)}">Take it</button>`}</div></li>`;
    }
    if (q.key === "mention") {
      const rec = x.rec, kind = rec.split(":")[0], id = rec.slice(kind.length + 1);
      const to = (x.mentions || []).filter((n) => n !== x.by);
      return `<li class="w4-qr"><div class="w4-qr-x"><span class="w4-qr-n">${avatar(x.by, "xs")}${x.toMe ? `<b>${esc(x.by)}</b> mentioned you` : `You asked <b>${esc(to.join(", "))}</b>`} on ${esc(x.label || id)}</span><span class="w4-qr-m">${fmtText(x.text)} · ${md(x.at)} ${hm(x.at)}</span></div><div class="w4-qr-a">${x.toMe ? "" : `<span class="w4-mu">Waiting on a reply</span>`}<button type="button" class="w4-btn sm${x.toMe ? " ink" : ""}" data-w4="${kind === "ctl" ? "open.ctl" : "open.ev"}" data-arg="${esc(id)}" data-tab="act">${x.toMe ? "Reply" : "Open"}</button></div></li>`;
    }
    return "";
  }
  function workPage() {
    const Q = queues(), W = UI.w, total = Q.reduce((a, q) => a + q.n, 0), done = doneToday();
    const chips = [["all", "Everything", total]].concat(Q.map((q) => [q.key, q.title, q.n]));
    const shown = W.chip === "all" ? Q : Q.filter((q) => q.key === W.chip);
    const sec = (q) => {
      const lim = W.chip === "all" ? 5 + (W.more[q.key] || 0) : 25 + (W.more[q.key] || 0), items = q.items.slice(0, lim);
      return `<section class="w4-q" aria-labelledby="w4q-${q.key}"><div class="w4-q-h"><span class="w4-verb v-${q.key}">${esc(q.verb)}</span><h2 id="w4q-${q.key}">${esc(q.title)}</h2><span class="w4-n">${fmt(q.n)}</span><span class="w4-sp"></span>
        ${q.open ? `<button type="button" class="w4-lk" data-w4="q.open" data-arg="${esc(q.key)}">${esc(q.openLabel)} →</button>` : ""}</div>
        ${items.length ? `<ul class="w4-ql">${items.map((x) => qRow(q, x)).join("")}</ul>${q.items.length > lim ? `<button type="button" class="w4-more" data-w4="q.more" data-arg="${esc(q.key)}">Show ${fmt(Math.min(W.chip !== "all" ? 25 : 10, q.items.length - lim))} more of ${fmt(q.items.length)}</button>` : ""}`
        : `<div class="w4-q0">${q.key === "mention" ? "No conversations yet. A comment that @mentions someone, or mentions you, lands here." : "Nothing here. Done."}</div>`}</section>`;
    };
    const ib = fact("inbox") || {};
    return `<div class="main w4-main"><div class="w4 w4-work">
      <header class="w4-ph"><div><p class="w4-eyebrow">WS-X90 · ${new Date(TODAY + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p><h1>My work</h1></div><span class="w4-sp"></span>
        <div class="w4-meter" title="Changes you saved today"><span class="w4-ring" style="--p:${Math.min(100, Math.round((done / Math.max(1, done + Math.min(total, 20))) * 100))}"><b>${fmt(done)}</b></span><span><b>${fmt(done)} done today</b><span class="w4-mu">${fmt(total)} waiting</span></span></div>
        <button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-chips" role="group" aria-label="Show">${chips.map(([k, l, n]) => `<button type="button" class="w4-chip${W.chip === k ? " on" : ""}" aria-pressed="${W.chip === k}" data-w4="w.chip" data-arg="${esc(k)}">${esc(l)} <span>${fmt(n)}</span></button>`).join("")}</div>
      <div class="w4-qs">${shown.map(sec).join("")}</div>
      <p class="w4-also">Also in your inbox: <a href="#my-work-mine">${plural(ib.assigned || 0, "task")} assigned to you</a> · <a href="#my-work-approval">${plural(ib.approval || 0, "approval")}</a> · <a href="#my-work-waiting">${fmt(ib.waiting || 0)} waiting on others</a></p>
    </div></div>`;
  }

  // ═══════════════════════ Controls: the table first, the record beside it ═══════════════════════
  const CHIPS_C = [["all", "All"], ["no_requirement", "No requirement"], ["no_evidence", "No evidence"], ["not_assessed", "Not assessed"], ["other_than_satisfied", "Other than satisfied"], ["partially_satisfied", "Partially satisfied"], ["satisfied", "Satisfied"], ["noowner", "No owner"]];
  function ctlRows() {
    const U = UI.c, s = U.q.trim().toLowerCase();
    return rowsAll().filter((r) => (U.chip === "all" || (U.chip === "noowner" ? !effOwner(r.code).v : r.status === U.chip)) && (!U.fam || r.fam === U.fam) && (!s || `${r.code} ${r.title}`.toLowerCase().includes(s)));
  }
  function ctlPage() {
    const U = UI.c, all = rowsAll(), R = ctlRows(), n = R.length, pages = Math.max(1, Math.ceil(n / PAGE));
    U.page = Math.min(U.page, pages - 1);
    const slice = R.slice(U.page * PAGE, U.page * PAGE + PAGE), count = (k) => (k === "all" ? all.length : k === "noowner" ? all.filter((r) => !effOwner(r.code).v).length : all.filter((r) => r.status === k).length);
    const fams = [...new Set(all.map((r) => r.fam))].sort();
    const sel = [...U.sel].filter((c) => all.some((r) => r.code === c));
    const allOn = slice.length && slice.every((r) => U.sel.has(r.code)), wide = !U.open;
    const row = (r) => {
      const o = effOwner(r.code), rq = effReqs(r.code), ev = effEv(r.code), edited = pending().some((c) => c.rec === `ctl:${r.code}`);
      return `<tr class="${U.open === r.code ? "on" : ""}${edited ? " is-edited" : ""}" data-w4row="${esc(r.code)}" tabindex="-1">
        <td class="w4-cb"><input type="checkbox" aria-label="Select ${esc(r.code)}" data-w4="sel" data-arg="${esc(r.code)}"${U.sel.has(r.code) ? " checked" : ""}></td>
        <td class="w4-nm"><button type="button" class="w4-rn" data-w4="open.ctl" data-arg="${esc(r.code)}"><span class="w4-code">${esc(r.code)}</span><span class="w4-rt">${esc(r.title)}</span></button>${edited ? `<span class="w4-dot" title="Unsaved changes"></span>` : ""}</td>
        <td>${pill(ST[r.status])}</td>
        <td><button type="button" class="w4-cell${o.staged ? " is-staged" : ""}" data-w4="pick.owner" data-arg="${esc(r.code)}" aria-label="Owner of ${esc(r.code)}: ${esc(o.v || "none")}. Change">${o.v ? `${avatar(o.v, "xs")}${esc(o.v)}` : `<span class="w4-add">+ Owner</span>`}</button></td>
        ${wide ? `        <td class="num"><button type="button" class="w4-cell n" data-w4="pick.req" data-arg="${esc(r.code)}" aria-label="${plural(rq.filter((x) => x.staged !== "rm").length, "requirement")} on ${esc(r.code)}. Map another">${rq.filter((x) => x.staged !== "rm").length || `<span class="w4-add">+ Map</span>`}</button></td>
        <td class="num"><button type="button" class="w4-cell n" data-w4="pick.ev" data-arg="${esc(r.code)}" aria-label="${plural(ev.filter((x) => x.staged !== "rm").length, "evidence artifact")} on ${esc(r.code)}. Link another">${ev.filter((x) => x.staged !== "rm").length || `<span class="w4-add">+ Link</span>`}</button></td>
        <td class="num w4-obj">${r.ob ? `<span class="w4-mini" aria-hidden="true"><i style="width:${Math.round((r.oe / r.ob) * 100)}%"></i></span>${fmt(r.oe)}/${fmt(r.ob)}` : `<span class="w4-mu">—</span>`}</td>` : ""}</tr>`;
    };
    return `<div class="main w4-main"><div class="w4 w4-split${U.open ? " has-rec" : ""}" data-w4page="controls">
      <div class="w4-list">
        <header class="w4-ph"><div><p class="w4-eyebrow">WS-X90 · control baseline</p><h1>Controls <span class="w4-n">${fmt(all.length)}</span></h1></div><span class="w4-sp"></span><button type="button" class="w4-btn" data-w4="history">History</button></header>
        <div class="w4-chips" role="group" aria-label="Filter by status">${CHIPS_C.map(([k, l]) => `<button type="button" class="w4-chip${U.chip === k ? " on" : ""}" aria-pressed="${U.chip === k}" data-w4="c.chip" data-arg="${k}">${k !== "all" && k !== "noowner" ? `<i class="w4-sw t-${ST[k][1]}" aria-hidden="true"></i>` : ""}${esc(l)} <span>${fmt(count(k))}</span></button>`).join("")}</div>
        <div class="w4-tb">${sel.length ? `<div class="w4-bulk" role="toolbar" aria-label="${plural(sel.length, "control")} selected"><b>${plural(sel.length, "control")} selected</b>
            <button type="button" class="w4-btn sm" data-w4="bulk.owner">Assign owner</button><button type="button" class="w4-btn sm" data-w4="bulk.req">Map a requirement</button><button type="button" class="w4-btn sm" data-w4="bulk.ev">Link evidence</button><span class="w4-sp"></span><button type="button" class="w4-lk" data-w4="sel.clear">Clear</button></div>`
          : `<input type="search" class="w4-q-in" placeholder="Find a control by code or title" aria-label="Find a control" value="${esc(U.q)}" data-w4in="c.q"><select class="w4-sel" aria-label="Family" data-w4in="c.fam"><option value="">Every family</option>${fams.map((f) => `<option${U.fam === f ? " selected" : ""}>${esc(f)}</option>`).join("")}</select><span class="w4-sp"></span><span class="w4-mu w4-keys">↑ ↓ to move · Enter to open · X to select</span>`}</div>
        <div class="w4-tbox"><table class="w4-t"><colgroup><col class="c-cb"><col><col class="c-st"><col class="c-ow">${wide ? `<col class="c-n"><col class="c-n"><col class="c-ob">` : ""}</colgroup><thead><tr><th class="w4-cb"><input type="checkbox" aria-label="Select this page" data-w4="sel.page"${allOn ? " checked" : ""}></th><th>Control</th><th>Status</th><th>Owner</th>${wide ? `<th class="num">Reqs</th><th class="num">Evidence</th><th class="num" title="Assessment objectives with evidence">Evidenced</th>` : ""}</tr></thead>
          <tbody>${slice.length ? slice.map(row).join("") : `<tr><td colspan="${wide ? 7 : 4}"><div class="w4-empty"><b>No controls match</b><button type="button" class="w4-lk" data-w4="c.clear">Clear the filters</button></div></td></tr>`}</tbody></table></div>
        <div class="w4-pager"><span class="w4-mu">${n ? `${fmt(U.page * PAGE + 1)}–${fmt(Math.min(n, U.page * PAGE + PAGE))} of ${fmt(n)}` : "0"}</span><span class="w4-sp"></span><button type="button" class="w4-btn sm" data-w4="c.page" data-arg="-1"${U.page ? "" : " disabled"}>Previous</button><button type="button" class="w4-btn sm" data-w4="c.page" data-arg="1"${U.page < pages - 1 ? "" : " disabled"}>Next</button></div>
      </div>
      ${U.open ? `<aside class="w4-rec" aria-label="${esc(U.open)} record">${ctlRec(U.open)}</aside>` : ""}
    </div></div>`;
  }
  function ctlRec(code) {
    const r = rowOf(code); if (!r) return `<div class="w4-empty"><b>${esc(code)} is not in the baseline</b></div>`;
    const U = UI.c, R = ctlRows(), i = R.findIndex((x) => x.code === code), o = effOwner(code), rq = effReqs(code), ev = effEv(code), im = effImpl(code);
    const fs = (fact("findingsOf", code) || []).filter((f) => f.state === "open");
    const nAct = (cmts()[`ctl:${code}`] || []).length + log().filter((e) => e.rec === `ctl:${code}`).length;
    const full = K.recRoute ? K.recRoute("k3c-control", code) : "";
    const head = `<div class="w4-rh"><div class="w4-rh-n"><button type="button" class="w4-ib" data-w4="c.step" data-arg="-1" aria-label="Previous control"${i > 0 ? "" : " disabled"}>↑</button><button type="button" class="w4-ib" data-w4="c.step" data-arg="1" aria-label="Next control"${i >= 0 && i < R.length - 1 ? "" : " disabled"}>↓</button><span class="w4-mu">${i >= 0 ? `${fmt(i + 1)} of ${fmt(R.length)}` : "Outside the filter"}</span><span class="w4-sp"></span>${full ? `<a class="w4-lk" href="#${esc(full)}">Full page</a>` : ""}<button type="button" class="w4-ib" data-w4="c.close" aria-label="Close ${esc(code)}">✕</button></div>
      <p class="w4-code lg">${esc(code)}</p><h2>${esc(r.title)}</h2><div class="w4-rh-f">${pill(ST[r.status])}<span class="w4-mu">${esc(r.fam)} family</span></div></div>`;
    const tabs = `<div class="w4-tabs" role="tablist"><button type="button" role="tab" aria-selected="${U.tab === "work"}" data-w4="c.tab" data-arg="work">Details</button><button type="button" role="tab" aria-selected="${U.tab === "act"}" data-w4="c.tab" data-arg="act">Activity${nAct ? ` <span class="w4-n sm">${fmt(nAct)}</span>` : ""}</button></div>`;
    if (U.tab === "act") return head + tabs + `<div class="w4-rb">${activity(`ctl:${code}`, code)}</div>`;
    const reqLi = (x) => `<li class="${x.staged ? "is-" + x.staged : ""}"><span class="w4-code">${esc(x.id)}</span><a href="#${esc(K.recRoute ? K.recRoute("k3d-req", x.id) || "requirement--" + x.id : "requirement--" + x.id)}" class="w4-li-t">${esc(x.title)}</a>${x.staged === "add" ? `<span class="w4-tag ok">Staged</span>` : x.staged === "rm" ? `<span class="w4-tag bad">Unmapping</span>` : ""}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : `<button type="button" class="w4-ix" data-w4="unmap" data-arg="${esc(code)}|${esc(x.id)}" aria-label="Unmap ${esc(x.id)}">✕</button>`}</li>`;
    const evLi = (x) => `<li class="${x.staged ? "is-" + x.staged : ""}">${pill(evState(x.state))}<button type="button" class="w4-li-t as-link" data-w4="open.ev" data-arg="${esc(x.id)}"${x.id ? "" : " disabled"}>${esc(x.title)}</button>${x.staged === "add" ? `<span class="w4-tag ok">Staged</span>` : x.staged === "rm" ? `<span class="w4-tag bad">Unlinking</span>` : ""}${x.staged ? `<button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(x.cid)}">Undo</button>` : x.id ? `<button type="button" class="w4-ix" data-w4="unev" data-arg="${esc(code)}|${esc(x.id)}|${esc(x.req)}" aria-label="Unlink ${esc(x.title)}">✕</button>` : ""}</li>`;
    const body = `<div class="w4-rb">
      <dl class="w4-props">
        <dt>Owner</dt><dd><button type="button" class="w4-cell${o.staged ? " is-staged" : ""}" data-w4="pick.owner" data-arg="${esc(code)}">${o.v ? `${avatar(o.v, "xs")}${esc(o.v)}` : `<span class="w4-add">+ Assign an owner</span>`}</button></dd>
        <dt>Responsibility</dt><dd>${esc(r.resp && r.resp.word ? r.resp.word : "")}</dd>
        <dt>Objectives</dt><dd>${r.ob ? `<span class="w4-mini wide" aria-hidden="true"><i style="width:${Math.round((r.oe / r.ob) * 100)}%"></i></span>${fmt(r.oe)} of ${fmt(r.ob)} with evidence` : `<span class="w4-mu">None counted</span>`}</dd>
      </dl>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Requirements <span class="w4-n sm">${fmt(rq.filter((x) => x.staged !== "rm").length)}</span></h3><button type="button" class="w4-btn sm" data-w4="pick.req" data-arg="${esc(code)}">+ Map</button></div>
        ${rq.length ? `<ul class="w4-li">${rq.map(reqLi).join("")}</ul>` : `<p class="w4-q0">No requirement maps ${esc(code)} yet.</p>`}</section>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Evidence <span class="w4-n sm">${fmt(ev.filter((x) => x.staged !== "rm").length)}</span></h3><button type="button" class="w4-btn sm" data-w4="pick.ev" data-arg="${esc(code)}">+ Link</button></div>
        ${ev.length ? `<ul class="w4-li">${ev.map(evLi).join("")}</ul>` : `<p class="w4-q0">${rq.length ? "No evidence is cited for it." : "Map a requirement first: a requirement cites the evidence."}</p>`}</section>
      <section class="w4-rs"><div class="w4-rs-h"><h3>Implementation</h3>${U.edit ? "" : `<button type="button" class="w4-btn sm" data-w4="impl.edit">Edit</button>`}</div>
        ${U.edit ? `<textarea id="w4impl" data-rec="${esc(code)}" class="w4-ta" rows="7" aria-label="Implementation of ${esc(code)}" data-autofocus>${esc(im.v || "")}</textarea><div class="w4-row-r"><button type="button" class="w4-btn sm" data-w4="impl.cancel">Cancel</button><button type="button" class="w4-btn sm ink" data-w4="impl.done" data-arg="${esc(code)}">Stage edit</button></div>`
        : im.v ? `<p class="w4-prose${im.staged ? " is-staged" : ""}">${esc(im.v)}</p>` : `<button type="button" class="w4-add as-link" data-w4="impl.edit">+ Write how the system meets ${esc(code)}</button>`}</section>
      ${fs.length ? `<section class="w4-rs"><div class="w4-rs-h"><h3>Open findings <span class="w4-n sm">${fmt(fs.length)}</span></h3></div><ul class="w4-li">${fs.map((f) => `<li>${pill(SEV[f.sev] || ST[f.det])}<a class="w4-li-t" href="#${esc(K.recRoute ? K.recRoute("k3e-finding", f.id) || "findings" : "findings")}">${esc(f.title)}</a>${f.late ? `<span class="w4-tag bad">Late</span>` : ""}</li>`).join("")}</ul></section>` : ""}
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
    const lim = Math.max(60, R.findIndex((a) => a.id === U.open) + 20);
    const left = `<div class="w4-evq"><div class="w4-chips sm" role="group" aria-label="Show">${CHIPS_E.map(([k, l]) => `<button type="button" class="w4-chip${U.chip === k ? " on" : ""}" aria-pressed="${U.chip === k}" data-w4="e.chip" data-arg="${k}">${esc(l)} <span>${fmt(n(k))}</span></button>`).join("")}</div>
      <input type="search" class="w4-q-in" placeholder="Find evidence" aria-label="Find evidence" value="${esc(U.q)}" data-w4in="e.q">
      <ul class="w4-evl" role="listbox" aria-label="Evidence">${R.slice(0, lim).map((a) => { const s = effEvState(a.id); return `<li role="option" aria-selected="${a.id === U.open}" class="${s.staged ? "is-staged" : ""}" data-w4="e.open" data-arg="${esc(a.id)}" tabindex="-1"><b>${esc(a.title)}</b><span class="w4-mu">${esc(a.kind)} · ${esc(a.owner || "No owner")} · ${md(a.collected)}</span>${s.staged ? `<span class="w4-evl-s">${pill(evState(s.v))}</span>` : ""}</li>`; }).join("") || `<li class="w4-q0">Nothing to review here.</li>`}</ul></div>`;
    return `<div class="main w4-main"><div class="w4 w4-ev" data-w4page="evidence">
      <header class="w4-ph"><div><p class="w4-eyebrow">WS-X90 · evidence</p><h1>Evidence review</h1></div><span class="w4-sp"></span><span class="w4-mu w4-keys">J K to move · A accept · S send back</span><button type="button" class="w4-btn" data-w4="history">History</button></header>
      <div class="w4-ev3">${left}${U.open ? evDoc(U.open) : `<div class="w4-empty"><b>Nothing to review</b><span>Every artifact here has a decision.</span></div>`}</div></div></div>`;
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
        <div class="w4-evd-m">${pill(evState(a.state))}<span>${avatar(a.owner, "xs")}${esc(a.owner || "No owner")}</span><span>Collected ${md(a.collected)}</span>${vers.length ? `<span>${plural(vers.length + 1, "version")}</span>` : ""}</div></div>
      <section class="w4-rs"><div class="w4-rs-h"><h3>What it has to show <span class="w4-n sm">${fmt(reqs.length)}</span></h3></div>
        ${reqs.length ? reqs.map((r) => `<div class="w4-claim"><div class="w4-claim-h"><span class="w4-code">${esc(r.code || r.id)}</span><b>${esc(r.title || "")}</b></div>${r.statement ? `<blockquote>${esc(r.statement)}</blockquote>` : ""}${(r.controls || []).length ? `<div class="w4-claim-c">${(r.controls || []).map((c) => `<button type="button" class="w4-tagbtn" data-w4="open.ctl" data-arg="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}</div>`).join("") : `<p class="w4-q0">No requirement cites it yet.</p>`}</section>
      ${ctls.length ? `<p class="w4-mu">Supports ${plural(ctls.length, "control")} through ${plural(reqs.length, "requirement")}.</p>` : ""}
    </article>`;
    const decided = s.staged ? `<div class="w4-dec-s">${pill(evState(s.v))}<span>${s.note ? esc(s.note) : "No note"}</span><span class="w4-mu">Staged · saved with your other changes</span><button type="button" class="w4-lk" data-w4="unstage" data-arg="${esc(s.cid)}">Undo</button></div>` : "";
    const right = `<aside class="w4-dec" aria-label="Decision">
      <h3>Decision</h3>${decided || `<div class="w4-dec-b"><button type="button" class="w4-btn ok big" data-w4="e.accept" data-arg="${esc(id)}"><span>Accept</span><kbd>A</kbd></button><button type="button" class="w4-btn big" data-w4="e.revise" data-arg="${esc(id)}"><span>Send back</span><kbd>S</kbd></button></div>
        <label class="w4-lbl" for="w4note">Note to ${esc(a.owner || "the collector")}</label><textarea id="w4note" data-rec="${esc(id)}" class="w4-ta" rows="3" placeholder="What is missing or what to fix (needed to send back)"></textarea>`}
      <div class="w4-dec-a"><h3>Activity</h3>${activity(`ev:${id}`, (a.title || id).length > 60 ? (a.title || id).slice(0, 57) + "…" : a.title || id)}</div></aside>`;
    return mid + right;
  }

  // ═══════════════════════ Drawing ═══════════════════════
  const ORIG = {};
  const pages = { "my-work": workPage, controls: ctlPage, evidence: evPage };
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
      const r = cur(); if (!pages[r]) return;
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
    history: () => historyDlg(), revert: (id) => { const e = log().find((x) => x.id === id), inv = e && inverse(e); if (!inv) return; closeDlg(true); stage(inv); toast(`Reverting ${e.field} on ${e.label} is staged`, { label: "Review", fn: reviewDlg }); },
    "w.chip": (k) => { UI.w.chip = k; redraw(); }, "q.more": (k) => { UI.w.more[k] = (UI.w.more[k] || 0) + (UI.w.chip !== "all" ? 25 : 10); redraw(); },
    "q.open": (k) => { const q = queues().find((x) => x.key === k); if (!q) return; if (q.chip) { UI.c.chip = q.chip; UI.c.page = 0; UI.c.fam = ""; UI.c.q = ""; } if (k === "review") UI.e.chip = "pending"; location.hash = q.open; },
    "open.ctl": (code, el) => { UI.c.open = code; UI.c.tab = el && el.dataset.tab === "act" ? "act" : "work"; UI.c.edit = false; if (cur() !== "controls") { const R = ctlRows(); if (!R.some((r) => r.code === code)) { UI.c.chip = "all"; UI.c.fam = ""; UI.c.q = ""; } const i = ctlRows().findIndex((r) => r.code === code); UI.c.page = Math.max(0, Math.floor(i / PAGE)); location.hash = "controls"; } else redraw(); showRow(`[data-w4row="${CSS.escape(code)}"]`); },
    "open.ev": (id) => { if (!id) return; UI.e.open = id; if (!evRows().some((a) => a.id === id)) UI.e.chip = "all"; if (cur() !== "evidence") location.hash = "evidence"; else redraw(); },
    "c.chip": (k) => { UI.c.chip = k; UI.c.page = 0; redraw(); }, "c.page": (d) => { UI.c.page += +d; redraw(); setTimeout(() => { const t = document.querySelector(".w4-tbox"); if (t) t.scrollTop = 0; }, 0); },
    "c.clear": () => { UI.c.chip = "all"; UI.c.fam = ""; UI.c.q = ""; UI.c.page = 0; redraw(); },
    "c.close": () => { const c = UI.c.open; UI.c.open = null; UI.c.edit = false; redraw(); setTimeout(() => { const b = document.querySelector(`[data-w4row="${CSS.escape(c)}"] .w4-rn`); if (b) b.focus(); }, 30); },
    "c.tab": (t) => { UI.c.tab = t; UI.c.edit = false; redraw(); }, "c.step": (d) => stepCtl(+d),
    sel: (code, el) => { if (el.checked) UI.c.sel.add(code); else UI.c.sel.delete(code); redraw(); },
    "sel.page": (a, el) => { const R = ctlRows().slice(UI.c.page * PAGE, UI.c.page * PAGE + PAGE); R.forEach((r) => (el.checked ? UI.c.sel.add(r.code) : UI.c.sel.delete(r.code))); redraw(); },
    "sel.clear": () => { UI.c.sel.clear(); redraw(); },
    "pick.owner": (code, el) => picker(el, { title: `Owner of ${code}`, search: "Find a person", items: peopleItems(effOwner(code).v), onPick: (x) => { stageOwner(code, x.id); } }),
    "pick.req": (code, el) => picker(el, { title: `Map a requirement to ${code}`, search: "Find a requirement", items: reqItems(code), foot: `<span class="w4-mu">${esc(code.split("-")[0])} family's requirements first</span>`, onPick: (x) => stageMap(code, x.id) }),
    "pick.ev": (code, el) => { if (!effReqs(code).filter((r) => r.staged !== "rm").length) { toast(`Map a requirement to ${code} first: a requirement cites the evidence`); return; } picker(el, { title: `Link evidence to ${code}`, search: "Find evidence", items: artItems(code), foot: `<span class="w4-mu">Cited by ${esc(effReqs(code)[0].id)}. Accepted evidence first</span>`, onPick: (x) => stageEv(code, x.id) }); },
    "pick.fowner": (id, el) => { const f = findings().find((x) => x.id === id); if (f) picker(el, { title: "Owner", search: "Find a person", items: peopleItems(effFOwner(f).v), onPick: (x) => stageFOwner(f, x.id) }); },
    "f.mine": (id) => { const f = findings().find((x) => x.id === id); if (f) stageFOwner(f, ME); },
    unmap: (a) => { const [code, req] = a.split("|"); stageUnmap(code, req); },
    unev: (a) => { const [code, id, req] = a.split("|"); stageUnev(code, id, req); },
    "impl.edit": () => { UI.c.edit = true; redraw(); setTimeout(() => { const t = document.querySelector(".w4-rs .w4-ta"); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 20); },
    "impl.cancel": () => { UI.c.edit = false; redraw(); },
    "impl.done": (code) => { const t = document.querySelector(".w4-rs .w4-ta"); UI.c.edit = false; if (t) stageImpl(code, t.value.trim()); else redraw(); },
    "bulk.owner": (a, el) => picker(el, { title: `Owner of ${plural(UI.c.sel.size, "control")}`, search: "Find a person", items: peopleItems(null), onPick: (x) => { for (const c of UI.c.sel) stageOwner(c, x.id); toast(`${plural(UI.c.sel.size, "owner change")} staged`); } }),
    "bulk.req": (a, el) => { const first = [...UI.c.sel][0]; picker(el, { title: `Map one requirement to ${plural(UI.c.sel.size, "control")}`, search: "Find a requirement", items: reqItems(first).map((x) => Object.assign({}, x, { held: "" })), onPick: (x) => { let n = 0; for (const c of UI.c.sel) if (!effReqs(c).some((r) => r.id === x.id)) { stageMap(c, x.id); n++; } toast(`${x.id} mapped to ${plural(n, "control")}, staged`); } }); },
    "bulk.ev": (a, el) => picker(el, { title: `Link evidence to ${plural(UI.c.sel.size, "control")}`, search: "Find evidence", items: artItems(null).map((x) => Object.assign({}, x, { held: "" })), onPick: (x) => { let n = 0, skip = 0; for (const c of UI.c.sel) { if (effEv(c).some((e) => e.id === x.id)) continue; if (effReqs(c).filter((r) => r.staged !== "rm").length) { stageEv(c, x.id); n++; } else skip++; } toast(`Evidence linked to ${plural(n, "control")}, staged${skip ? `. ${plural(skip, "control")} with no requirement skipped` : ""}`); } }),
    "e.chip": (k) => { UI.e.chip = k; UI.e.open = null; redraw(); }, "e.open": (id) => { UI.e.open = id; redraw(); }, "e.step": (d) => stepEv(+d),
    "e.accept": (id) => decide(id, "accepted"), "e.revise": (id) => decide(id, "revise"),
    "ev.accept": (id) => stageReview(id, "accepted", ""), "ev.revise": (id) => { UI.e.open = id; UI.e.chip = "pending"; location.hash = "evidence"; setTimeout(() => { const t = document.getElementById("w4note"); if (t) t.focus(); }, 60); },
    post: (a, el) => { const c = el.closest(".w4-cmp"), t = c && c.querySelector(".w4-cmp-t"); if (t && t.value.trim()) { const v = t.value; t.value = ""; postComment(c.dataset.rec, c.dataset.label, v); } },
  };
  function decide(id, state) {
    const t = document.getElementById("w4note"), note = t ? t.value.trim() : "";
    if (state === "revise" && !note) { if (t) { t.focus(); t.classList.add("is-bad"); t.setAttribute("aria-invalid", "true"); t.placeholder = "Say what to fix before sending it back"; } toast("Add a note: it tells the collector what to fix"); return; }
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
    if (t.type !== "checkbox") e.preventDefault();
    fn(t.dataset.arg, t);
  });
  let typing = null;
  document.addEventListener("input", (e) => {
    const k = e.target && e.target.dataset ? e.target.dataset.w4in : null; if (!k) return;
    const v = e.target.value;
    if (k === "c.fam") { UI.c.fam = v; UI.c.page = 0; redraw(); return; }
    clearTimeout(typing); typing = setTimeout(() => { if (k === "c.q") { UI.c.q = v; UI.c.page = 0; } if (k === "e.q") { UI.e.q = v; UI.e.open = null; } redraw(); }, 160);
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
  V.on((path) => { if (path === "*") { UI.c.sel.clear(); setTimeout(bar, 0); } });

  if (V3.ready) V3.ready(install); else setTimeout(install, 0);
  PA.v4 = { pending, log, comments: cmts, save, discard, stage, redraw };
})();

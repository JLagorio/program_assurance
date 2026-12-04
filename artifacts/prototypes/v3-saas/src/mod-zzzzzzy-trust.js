// v3 SaaS: numbers a reader can trust (Joe, Dec 4 2026: the first three fixes of the workflow audit).
// 1. A control reads Satisfied (or any determination) only while an implementation is written; with none it reads
//    Not implemented. A determination made before a change that touches the control reads To reassess.
// 2. The change loop: each change to the system (a component version, new interfaces, connections) is a change record with a
//    security impact analysis on Authorization › Monitoring. Significant plans a reauthorization; Not significant clears
//    the controls it would have flagged.
// 3. Default owners: a finding takes its component's owner, a risk the system owner, a control the owner of the component
//    that carries it (else the ISSO), a gate waiting on nobody its deciding role. Written once a session into the same stores
//    Assign owner writes, so every count and filter agrees.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.v3k) return;
  const V3 = PA.v3, K = PA.v3k, V = PA.v2, esc = PA.h.esc;
  const wsx = () => (typeof V3.wsx === "function" ? V3.wsx() : true);
  const fact = (n, ...a) => { try { return typeof V3.facts[n] === "function" ? V3.fact(n, ...a) : null; } catch (e) { return null; } };
  const TODAY = "2026-11-17";
  const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const md = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const DETS = new Set(["satisfied", "partially_satisfied", "other_than_satisfied"]);
  if (PA.SSP && PA.SSP.STATUS) Object.assign(PA.SSP.STATUS, { not_implemented: ["Not implemented", "bad"], to_reassess: ["To reassess", "warn"] });

  // ——— The changes since the decision in force ———
  const ISO = ["CA-3", "CA-3(6)", "SC-7", "SC-7(3)", "SC-7(4)", "SC-7(5)", "SC-7(7)", "AC-4", "SC-8", "SC-8(1)"];
  const CHANGES = [
    { id: "CR-014", title: "Mission Computer firmware 4.3.0", source: "Component version", at: "2026-11-02", ctl: () => fact("controlsOf", "CN-109101") || [] },
    { id: "CR-015", title: "Two external interfaces added", source: "Interconnections", at: "2026-11-09", ctl: () => ISO },
    { id: "CR-016", title: "Four connections without an agreement", source: "Boundary", at: "2026-11-12", ctl: () => ["CA-3", "CA-3(6)", "CA-9"] },
  ];
  const sia = (id) => K.get("trust.sia." + id, null);
  let SC = null, SCAT = 0;
  const staleMap = () => {
    if (SC && Date.now() - SCAT < 400) return SC;
    const m = new Map();
    CHANGES.forEach((c) => { const a = sia(c.id); if (a && a.result === "Not significant") return; c.ctl().forEach((code) => { if (!m.has(code)) m.set(code, c); }); });
    SC = m; SCAT = Date.now(); return m;
  };
  let IC = new Map(), ICAT = 0;
  const implemented = (code) => {
    if (Date.now() - ICAT > 400) { IC = new Map(); ICAT = Date.now(); }
    if (IC.has(code)) return IC.get(code);
    let ok = !!fact("impl", code);
    if (!ok) ok = (fact("componentsOf", code) || []).some((c) => !!fact("impl", code, c));
    IC.set(code, ok); return ok;
  };
  let BUSY = 0;
  const wrapStatus = () => {
    const s0 = V3.facts.status; if (typeof s0 !== "function" || s0.__trust) return;
    const s1 = function (code, prog) {
      const s = s0.apply(this, arguments);
      if (BUSY || !wsx() || (prog && prog !== "PRG-1090") || !DETS.has(s)) return s;
      BUSY++; try { if (!implemented(code)) return "not_implemented"; if (staleMap().has(code)) return "to_reassess"; return s; } finally { BUSY--; }
    };
    s1.__trust = true; V3.facts.status = s1;
  };
  wrapStatus();

  // A control's record says why.
  V3.S(/^control--/, (orig, route) => {
    const html = orig(); if (!wsx()) return html;
    let code = route.replace(/^control--/, ""); try { code = decodeURIComponent(code); } catch (e) { /* as typed */ } code = code.split("@")[0];
    const s = fact("status", code); let note = "";
    if (s === "not_implemented") note = K.next({ label: "Not implemented", text: "Its determination stands on no written implementation.", action: K.btn("Write implementation", { sm: true, primary: true, go: "ssp" }) });
    else if (s === "to_reassess") { const c = staleMap().get(code); note = K.next({ label: "To reassess", text: esc(c ? c.title : "A change since its determination"), action: K.btn("Open change", { sm: true, primary: true, go: "authorization-monitoring" }) }); }
    if (!note) return html;
    const at = html.indexOf("</header>"); return at > 0 ? html.slice(0, at + 9) + note + html.slice(at + 9) : html;
  });

  // ——— Monitoring: each change with its security impact analysis ———
  const siaPill = (c) => { const a = sia(c.id); return !a ? K.status("To analyze", "warn") : a.result === "Significant" ? K.status("Significant", "bad") : K.status("Not significant", "ok"); };
  const changesSection = () => K.section({ title: "Changes", count: CHANGES.length, body: K.table({ keep: true, label: "Changes", cols: [{ label: "Change" }, { label: "Source" }, { label: "Reported", cls: "nw" }, { label: "Controls", cls: "end" }, { label: "Impact analysis" }, { label: "", cls: "tight" }],
    rows: CHANGES.map((c) => { const a = sia(c.id); return { cells: [K.name(c.title), esc(c.source), `<span class="num">${esc(md(c.at))}</span>`, `<span class="num">${c.ctl().length}</span>`, siaPill(c), a ? "" : K.btn("Analyze", { sm: true, act: "trust.sia", arg: c.id })] }; }) }) });
  V3.S("authorization-monitoring", (orig) => {
    const html = orig(); if (!wsx()) return html;
    const sec = changesSection(), at = html.indexOf("</nav>", html.indexOf("k3-tabs"));
    return at > 0 ? html.slice(0, at + 6) + sec + html.slice(at + 6) : html;
  });
  K.on("trust.sia", (id) => {
    const c = CHANGES.find((x) => x.id === id); if (!c) return;
    K.form({ title: "Security impact analysis", submit: "Record analysis", fields: [
      { key: "change", label: "Change", value: c.title, type: "text" },
      { key: "result", label: "Result", type: "select", required: true, options: ["Significant", "Not significant"] },
      { key: "why", label: "Rationale", type: "textarea", rows: 3, required: true },
    ], onSubmit: (o) => {
      K.set("trust.sia." + id, { result: o.result, why: o.why, by: "Ingrid Solberg", at: TODAY }); SC = null;
      if (o.result === "Significant") {
        const E = PA.v3e; if (E && E.get && E.set) E.set("scn", (E.get("scn", []) || []).concat([{ what: c.title, by: "Security impact analysis", at: TODAY, effect: "Reauthorization" }]));
        K.set("trust.reauth." + id, { id: "reauth-" + id, type: "ATO", planned: addDays(TODAY, 90), scope: `Reauthorization: ${c.title}` });
        K.toast(`${c.title}: significant. Reauthorization planned`, { label: "Open decisions", route: "authorization-decisions" });
      } else K.toast(`${c.title}: not significant. ${c.ctl().length} controls keep their determinations`);
      K.redraw(); return null;
    } });
  });
  const a0 = V3.facts.authorizations;
  if (typeof a0 === "function") V3.facts.authorizations = function (prog) {
    const L = a0.apply(this, arguments) || []; if (prog && prog !== "PRG-1090") return L;
    const add = CHANGES.map((c) => K.get("trust.reauth." + c.id, null)).filter(Boolean).map((r) => ({ id: r.id, inc: 2, type: r.type, decided: null, by: null, atd: null, scope: r.scope, conditions: [], planned: r.planned }));
    return L.concat(add.filter((r) => !L.some((x) => x.id === r.id)));
  };

  // ——— Default owners ———
  const ISSO = "Priya Raghavan", SO = "Ray Colston", ENG = "Victor Amsel";
  const GS = () => { const comps = fact("components") || [], kids = {}; comps.forEach((c) => { (kids[c.parent] = kids[c.parent] || []).push(c.code); }); const s = new Set(); const w = (c) => { s.add(c); (kids[c] || []).forEach(w); }; w("CN-109006"); return s; };
  const compOwner = (code, gs) => { if (!code) return null; const c = fact("component", code); if (c && c.owner) return c.owner; if (c && c.kind === "System") return SO; return gs.has(code) ? ISSO : ENG; };
  function defaultOwners() {
    if (!wsx() || K.get("trust.owners", false)) return;
    const E = PA.v3e; if (!E || typeof E.findings !== "function") return;
    const gs = GS();
    // Findings: the component's owner, else the ISSO.
    E.findings().forEach((f) => { if (f.owner) return; const who = compOwner((f.components || []).find((c) => c !== "CN-109000"), gs) || ISSO;
      if (f.issueId && !f.chain) V.set("v3.R.own.issue." + f.issueId, who); else if (!f.made) E.mapSet("own", f.id, who); });
    // Risks: the system owner.
    (E.rsk ? E.rsk.risks() : []).forEach((r) => { if (!r.owner) V.set("v3.R.own.risk." + r.id, SO); });
    // Controls: the owner of the first component that carries it, else the ISSO.
    const own = Object.assign({}, K.get("ctl.own", {}) || {});
    ((PA.SSP && PA.SSP.controls) || []).forEach((c) => { if (own[c.c]) return; const comp = (fact("componentsOf", c.c) || []).find((x) => x !== "CN-109000"); own[c.c] = comp ? compOwner(comp, gs) : ISSO; });
    K.set("ctl.own", own);
    K.set("trust.owners", true);
  }
  // A gate or package waiting on nobody waits on its deciding role.
  const decider = (t) => (/IATT|ATO|package|authoriz/i.test(t) ? "R. Calloway" : /milestone/i.test(t) ? "R. Feldman" : /SRR|SFR|PDR|CDR|TRR|review/i.test(t) ? "Marcus Ryde" : "Joel Barrantes");
  const T0 = K.table;
  K.table = function (spec) {
    try {
      if (wsx() && spec && Array.isArray(spec.cols) && Array.isArray(spec.rows)) {
        const ix = spec.cols.findIndex((c) => c && /^(Waiting on|Decides|Decider)$/.test(c.label || ""));
        if (ix > 0) spec = Object.assign({}, spec, { rows: spec.rows.map((r) => { if (!r || r.group || !r.cells) return r; const v = String(r.cells[ix] == null ? "" : r.cells[ix]); if (v.replace(/<[^>]+>/g, "").trim() && !/k3-none|>—</.test(v) && v.replace(/<[^>]+>/g, "").trim() !== "—") return r; const t = r.cells.map((c) => String(c == null ? "" : c).replace(/<[^>]+>/g, " ")).join(" "); const cells = r.cells.slice(); cells[ix] = K.owner(decider(t)); return Object.assign({}, r, { cells }); }) });
      }
    } catch (e) { /* as drawn */ }
    return T0.apply(this, arguments);
  };
  // The workspace's Review queue (drawn outside the kit): a row waiting on nobody waits on its deciding role.
  const roleOf = (t) => (/Package to decide|IATT|ATO/i.test(t) ? "Authorizing official" : /Gate to decide/i.test(t) && /Milestone|Capability|Production Readiness/i.test(t) ? "Milestone decision authority" : /Gate to decide/i.test(t) ? "Chief engineer" : "ISSM");
  const fillQueue = () => {
    document.querySelectorAll("#main table").forEach((tb) => {
      const ths = [...tb.querySelectorAll("thead th")], ix = ths.findIndex((th) => /^Waiting on$/i.test(th.textContent.trim())); if (ix < 0) return;
      tb.querySelectorAll("tbody tr").forEach((tr) => { const td = tr.children[ix]; if (!td || td.dataset.trust) return; if (td.textContent.trim() !== "—" && td.textContent.trim() !== "") return; td.dataset.trust = "1"; td.textContent = roleOf(tr.textContent); });
    });
  };
  new MutationObserver(() => { if (/review/.test(location.hash)) fillQueue(); }).observe(document.body, { childList: true, subtree: true });
  const boot = () => { wrapStatus(); try { defaultOwners(); } catch (e) { /* the stores are not ready */ } K.redraw(); };
  if (V3.ready) V3.ready(boot); else setTimeout(boot, 0);
})();

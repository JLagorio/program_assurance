// v3 SaaS: a program holds more than one system. WS-X90 is two authorization boundaries: the Air vehicle (the airborne
// subsystems, the boundary the existing ATO covers) and Ground support (the Ground Support Subsystem, CN-109006, split out
// as its own boundary for Increment 2). Each system has its own categorization, control baseline, SSP and authorization.
// The program keeps the team, the lifecycle and gates, requirements, findings and risks; those carry a System.
// The scope ("all", "av", "gs") is chosen in the side nav under the program and kept for the session (K "sys.scope").
//   All systems: Controls and Authorization list the systems; program-wide lists show a System column.
//   One system:  Controls, System and Authorization show that boundary; program-wide lists keep its rows.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.v3k) return;
  const V3 = PA.v3, K = PA.v3k, esc = PA.h.esc;
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const GS_ROOT = "CN-109006";
  const SYS = {
    av: { id: "av", name: "Air vehicle", code: "SYS-WSX90-AV", conf: "High", integ: "High", avail: "Moderate", impact: "High",
      auth: "ATO with conditions", tone: "ok", until: "2029-09-17", ao: "R. Calloway", ssp: "SSP 3 · published Oct 30", next: "Sep 17, 2029", nextWhat: "ATO expires" },
    gs: { id: "gs", name: "Ground support", code: "SYS-WSX90-GS", conf: "Moderate", integ: "Moderate", avail: "Low", impact: "Moderate",
      auth: "IATT", tone: "warn", until: "2027-02-28", ao: "R. Calloway", ssp: "SSP 1 · draft", next: "Feb 26, 2027", nextWhat: "ATO decision" },
  };
  const ORDER = ["av", "gs"];
  const wsx = () => (typeof V3.wsx === "function" ? V3.wsx() : true);
  const scope = () => (wsx() ? K.get("sys.scope", "all") || "all" : "all");
  const base = () => (location.hash || "#home").slice(1).split(/[?&]/)[0];
  const md = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fact = (n, ...a) => { try { return typeof V3.facts[n] === "function" ? V3.fact(n, ...a) : null; } catch (e) { return null; } };

  // ——— Which components, and so which controls, each boundary holds ———
  let CACHE = null;
  const model = () => {
    if (CACHE) return CACHE;
    const comps = fact("components") || [];
    const kids = {}; comps.forEach((c) => { (kids[c.parent] = kids[c.parent] || []).push(c.code); });
    const gs = new Set(); const walk = (c) => { gs.add(c); (kids[c] || []).forEach(walk); }; walk(GS_ROOT);
    const names = comps.filter((c) => gs.has(c.code)).map((c) => c.name);
    const gsCtl = new Set(); gs.forEach((c) => (fact("controlsOf", c) || []).forEach((x) => gsCtl.add(x)));
    const order = (a, b) => { const p = (s) => { const m = /^([A-Z]+)-(\d+)(?:\((\d+)\))?/.exec(s) || []; return [m[1] || s, +(m[2] || 0), +(m[3] || 0)]; }; const x = p(a), y = p(b); return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1] || x[2] - y[2]; };
    // v2: Ground support's baseline in three layers, from where each control entered the program's stack; a layer switched
    // off in Edit baseline leaves the system's controls (K "sys.gs.off").
    const all = [...gsCtl].sort(order), src = (PA.v3c && PA.v3c.model && PA.v3c.model().src) || new Map();
    const lyOf = (c) => { const k = src.get(c); return k === "high" || !k ? "base" : k === "cnssi" ? "cnssi" : "tailor"; };
    const off = new Set(K.get("sys.gs.off", []) || []);
    const layers = [["base", "NIST SP 800-53 Rev 5 Moderate"], ["cnssi", "CNSSI 1253"], ["tailor", "Ground support tailoring"]].map(([key, name]) => ({ key, name, on: !off.has(key), codes: all.filter((c) => lyOf(c) === key) }));
    const codes = all.filter((c) => !off.has(lyOf(c)));
    CACHE = { gs, names, codes, layers, lyOf, count: comps.filter((c) => gs.has(c.code)).length };
    return CACHE;
  };
  const ctl = (code) => fact("control", code) || { code, title: code, family: code.split("-")[0] };
  const status = (code) => fact("status", code) || ctl(code).status || "no_requirement";
  const STW = (s) => (PA.SSP && PA.SSP.STATUS && (PA.SSP.STATUS[s] || PA.SSP.STATUS.no_requirement)) || [s, ""];
  const pill = (s) => K.status(STW(s)[0], STW(s)[1]);
  const LADDER = ["no_requirement", "no_evidence", "not_assessed", "other_than_satisfied", "partially_satisfied", "satisfied"];
  const stats = (id) => {
    if (id === "av") { const c = fact("controls") || {}; const t = c.total || 0; return { total: t, sat: c.satisfied || 0, req: t - (c.no_requirement || 0), ev: t - (c.no_requirement || 0) - (c.no_evidence || 0), asd: (c.satisfied || 0) + (c.partially_satisfied || 0) + (c.other_than_satisfied || 0) }; }
    const L = model().codes.map(status), n = (s) => L.filter((x) => LADDER.indexOf(x) >= LADDER.indexOf(s)).length;
    return { total: L.length, sat: L.filter((x) => x === "satisfied").length, req: n("no_evidence"), ev: n("not_assessed"), asd: n("other_than_satisfied") };
  };
  const sysOfText = (t) => (model().names.some((n) => t.includes(n)) ? "gs" : "av");

  // ——— Choosing the scope ———
  const fndScope = (id) => { const v = Object.assign({}, K.get("fnd.view", {}) || {}); if (id === "gs") { v.comp = GS_ROOT; v.page = 0; } else if (v.comp === GS_ROOT) { v.comp = ""; v.page = 0; } K.set("fnd.view", v); };
  const setScope = (id) => { K.set("sys.scope", id); fndScope(id); CACHE = null; K.redraw(); };
  K.on("sys.scope", (id) => setScope(id));
  K.on("sys.open", ([id, route]) => { K.set("sys.scope", id); fndScope(id); K.go(route); });
  const scopeLabel = () => (scope() === "all" ? "All systems" : SYS[scope()].name);
  const switcher = () => `<div class="sys-sw"><span class="sys-sw-l">System</span>${K.menu(scopeLabel(), [{ label: "All systems", act: "sys.scope", arg: "all" }].concat(ORDER.map((id) => ({ label: SYS[id].name, act: "sys.scope", arg: id }))), { sm: true })}</div>`;
  const drawNav = () => {
    const nav = document.getElementById("nav"); if (!nav) return; NAVS = scope();
    const old = nav.querySelector(".sys-sw"); if (old) old.remove();
    if (!wsx()) return;
    const facts = nav.querySelector(".pn-facts");
    if (facts) { const s = scope(); facts.innerHTML = `<span>PRG-1090</span><span>Impact ${esc(s === "all" ? "High" : SYS[s].impact)}</span>`; facts.insertAdjacentHTML("afterend", switcher()); }
  };
  if (typeof V3.navDrawn === "function") V3.navDrawn(drawNav);
  let NAVS = null;
  new MutationObserver(() => { const nav = document.getElementById("nav"); if (nav && wsx() && (!nav.querySelector(".sys-sw") || NAVS !== scope())) drawNav(); }).observe(document.body, { childList: true, subtree: true });

  // ——— The systems, one row each ———
  const sysRows = (route) => ORDER.map((id) => { const s = SYS[id], st = stats(id); return { act: "sys.open", arg: [id, route], cells: [esc(s.name), esc(s.impact), `<span class="num">${fmt(st.total)}</span>`, `<span class="num">${pct(st.sat, st.total)}%</span>`, K.status(s.auth, s.tone), esc(md(s.until))] }; });
  const SYSCOLS = [{ label: "System" }, { label: "Impact" }, { label: "Controls", cls: "end" }, { label: "Satisfied", cls: "end" }, { label: "Authorization" }, { label: "Until", cls: "nw" }];
  const systemsSection = (route) => K.section({ title: "Systems", count: ORDER.length, actions: K.btn("Add system", { sm: true, act: "sys.add" }), body: K.table({ cols: SYSCOLS, rows: sysRows(route), label: "Systems", keep: true }) });
  K.on("sys.add", () => K.form({ title: "Add system", submit: "Add system", fields: [
    { key: "name", label: "Name", required: true },
    { key: "impact", label: "Impact", type: "select", half: true, options: ["Low", "Moderate", "High"], value: "Moderate" },
    { key: "baseline", label: "Baseline", type: "select", half: true, options: ["NIST SP 800-53 Rev 5 Low", "NIST SP 800-53 Rev 5 Moderate", "NIST SP 800-53 Rev 5 High"], value: "NIST SP 800-53 Rev 5 Moderate" },
    { key: "root", label: "Components", type: "select", options: (fact("components") || []).filter((c) => c.kind === "Subsystem").map((c) => [c.code, c.name]) },
  ], onSubmit: (v) => { K.toast(`${v.name} added as a system of WS-X90`); return null; } }));

  // ——— Overview: the systems under the header ———
  V3.S("overview", (orig) => {
    const html = orig(); if (!wsx()) return html;
    const sec = systemsSection("controls");
    const at = html.indexOf("</nav>", html.indexOf("k3-tabs")); if (at > 0) return html.slice(0, at + 6) + sec + html.slice(at + 6);
    const h = html.indexOf("</header>"); return h > 0 ? html.slice(0, h + 9) + sec + html.slice(h + 9) : html;
  });

  // ——— Controls: one baseline a system ———
  const gsLayers = () => { let run = 0; return model().layers.map((l, i) => { if (l.on) run += l.codes.length; return [l.name, !l.on ? "Not applied" : i ? `+${l.codes.length}` : "", run, l.key]; }); };
  const baseCard = (n, layers) => `<section class="k3-card k3c-base" aria-label="Baseline"><div class="k3-sec-h"><h2 class="k3-card-t">Baseline</h2>${K.btn("Edit baseline", { sm: true, act: "sys.base" })}</div><div class="k3c-base-n"><span class="num">${fmt(n)}</span> controls</div><ul class="k3c-lys">${layers.map(([l, d, c, k]) => `<li><button type="button" class="k3c-ly${K.get("sys.ly", "") === k ? " on" : ""}" title="${esc(`See what ${l} tailors in`)}"${K.a("sys.layer", k)}><span class="l">${esc(l)}</span><span class="d num">${esc(d)}</span><span class="n num">${fmt(c)}</span></button></li>`).join("")}</ul></section>`;
  K.on("sys.base", () => { const L = model().layers;
    K.form({ title: "Edit baseline", submit: "Save baseline", intro: `<b>${esc(L[0].name)}</b> is the reference baseline and always applies (${fmt(L[0].codes.length)} controls). Choose the layers applied on top of it.`,
      fields: [{ key: "layers", label: "Layers", type: "checks", options: L.slice(1).map((l) => [l.key, `${l.name} · +${l.codes.length} controls`]), value: L.slice(1).filter((l) => l.on).map((l) => l.key) }],
      onSubmit: (v) => { const on = new Set([].concat(v.layers || [])); K.set("sys.gs.off", L.slice(1).filter((l) => !on.has(l.key)).map((l) => l.key)); K.set("sys.ly", ""); CACHE = null; K.redraw(); K.toast(`Ground support baseline saved · ${fmt(model().codes.length)} controls`); return null; } }); });
  K.on("sys.layer", (key) => { const m = model(), l = m.layers.find((x) => x.key === key); if (!l) return;
    const i = m.layers.indexOf(l), before = m.layers.slice(0, i).filter((x) => x.on).reduce((n, x) => n + x.codes.length, 0);
    const list = l.codes.length ? `<ul class="hb-ly-l">${l.codes.map((c) => `<li><b>${esc(c)}</b><span>${esc(ctl(c).title || "")}</span></li>`).join("")}</ul>` : '<p class="k3-muted">None.</p>';
    const sum = !l.on ? `${esc(l.name)} is not applied, so it changes nothing.` : i ? `${esc(l.name)} took the baseline from ${fmt(before)} to ${fmt(before + l.codes.length)} controls.` : `${esc(l.name)} is the reference baseline: it selects ${fmt(l.codes.length)} of Ground support's controls.`;
    K.dialog({ title: l.name, wide: true, cancel: "Close", submit: l.on && l.codes.length ? "Show in the list" : false,
      body: `<p class="hb-ly-s">${sum}</p><label class="k3-search wide"><span class="k3-sr">Find a control</span><input type="search" placeholder="Find a control" data-hb-lyq autocomplete="off"></label><div class="hb-ly"><h5 class="hb-ly-h">${i ? "Tailored in" : "Selected"} <span class="num">${l.codes.length}</span></h5>${list}${i ? '<h5 class="hb-ly-h">Tailored out <span class="num">0</span></h5><p class="k3-muted">None.</p>' : ""}</div>`,
      onOk: () => { K.set("sys.ly", key); K.redraw(); } }); });
  K.on("sys.ly.clear", () => { K.set("sys.ly", ""); K.redraw(); });
  const GROUPF = { has_req: "no_evidence", has_ev: "not_assessed", assessed: "other_than_satisfied" };
  K.on("sys.pick", (v) => { K.set("sys.f", K.get("sys.f", "") === v ? "" : v); K.redraw(); });
  const comp = (st) => K.completion({ label: "Controls satisfied", done: st.sat, total: st.total, unit: "controls", act: "sys.pick", arg: "satisfied", minis: [{ label: "With a requirement", done: st.req, total: st.total, act: "sys.pick", arg: "has_req" }, { label: "With evidence", done: st.ev, total: st.total, act: "sys.pick", arg: "has_ev" }, { label: "Assessed", done: st.asd, total: st.total, act: "sys.pick", arg: "assessed" }] });
  const head = (title, s) => K.head({ title, chip: s ? `<span class="sys-chip">${esc(SYS[s].name)}</span>` : "" });
  const gsControls = () => {
    const m = model(), st = stats("gs"), q = (K.get("sys.q", "") || "").toLowerCase(), f = K.get("sys.f", "") || "", ly = K.get("sys.ly", "") || "";
    const rows = m.codes.map((code) => ({ code, c: ctl(code), s: status(code) })).filter((x) => (!f || (GROUPF[f] ? LADDER.indexOf(x.s) >= LADDER.indexOf(GROUPF[f]) : x.s === f)) && (!ly || m.lyOf(x.code) === ly) && (!q || `${x.code} ${x.c.title}`.toLowerCase().includes(q)));
    const counts = {}; m.codes.forEach((c) => { const s = status(c); counts[s] = (counts[s] || 0) + 1; });
    const opts = LADDER.slice().reverse().filter((s) => counts[s]).map((s) => ({ id: s, label: STW(s)[0], count: counts[s] }));
    return K.page({ head: head("Controls", "gs"), body: [
      K.cards(comp(st), baseCard(st.total, gsLayers())),
      f || ly ? `<p class="hb-fnote" role="status">Showing ${fmt(rows.length)} of ${fmt(m.codes.length)} controls${GROUPF[f] ? `: ${{ has_req: "with a requirement", has_ev: "with evidence", assessed: "assessed" }[f]}` : f ? `: ${esc(STW(f)[0].toLowerCase())}` : ""}${ly ? `${f ? "," : ":"} from ${esc((m.layers.find((l) => l.key === ly) || {}).name || "")}` : ""}. ${K.actLink("Show every control", "sys.clearall")}</p>` : "",
      K.toolbar({ search: { act: "sys.q", value: K.get("sys.q", ""), placeholder: "Search controls" }, filters: [{ label: "Status", key: "status", act: "sys.f", value: f, options: opts }] }),
      K.table({ cols: [{ label: "Control" }, { label: "Status" }, { label: "Family" }, { label: "Responsibility" }], label: "Ground support controls", rows: rows.map((x) => ({ panel: "k3c-control", id: x.code, cells: [K.name(x.c.title, "", x.code), pill(x.s), esc(x.c.family || ""), esc(String(x.c.responsibility || "This system").replace(/ with .*/, ""))] })), empty: { title: "No controls match" } }),
    ] });
  };
  K.on("sys.clearall", () => { K.set("sys.f", ""); K.set("sys.ly", ""); K.redraw(); });
  K.on("sys.q", (v) => { K.set("sys.q", v || ""); K.redraw(); });
  K.on("sys.f", (v) => { K.set("sys.f", v || ""); K.redraw(); });
  const sysComp = (id, route) => { const st = stats(id); return K.completion({ title: SYS[id].name, label: "Controls satisfied", done: st.sat, total: st.total, unit: "controls", act: "sys.open", arg: [id, route], minis: [{ label: "With a requirement", done: st.req, total: st.total }, { label: "With evidence", done: st.ev, total: st.total }, { label: "Assessed", done: st.asd, total: st.total }] }); };
  const chooser = (title, route) => K.page({ head: head(title), body: [route === "controls" ? K.cards(sysComp("av", route), sysComp("gs", route)) : "", K.table({ cols: SYSCOLS, rows: sysRows(route), label: "Systems", keep: true })] });
  V3.S("controls", (orig) => { if (!wsx()) return orig(); const s = scope(); if (s === "all") return chooser("Controls", "controls"); if (s === "gs") return gsControls(); return chip(orig(), "av"); });

  // ——— Authorization: one decision a system ———
  const gsAuth = () => K.page({ head: head("Authorization", "gs"), body: [K.aside([
    K.details("Authorization", [["Decision", K.status("IATT", "warn")], ["Decided", "Nov 20, 2026"], ["Until", md(SYS.gs.until)], ["Authorizing official", "R. Calloway"], ["Scope", "Ground Support Subsystem, Increment 2"]]),
    K.section({ title: "Next decision", body: K.table({ keep: true, cols: [{ label: "Decision" }, { label: "Planned", cls: "nw" }, { label: "Status" }], rows: [{ cells: ["ATO", "Feb 26, 2027", K.status("Planned", "")] }] }) }),
    K.section({ title: "Package", body: K.table({ keep: true, cols: [{ label: "Part" }, { label: "Status" }], rows: [["SSP", "Draft", ""], ["Security assessment report", "Not started", ""], ["POA&M", "Draft", ""], ["Risk assessment report", "Not started", ""]].map(([a, b]) => ({ cells: [esc(a), K.status(b, b === "Draft" ? "warn" : "")] })) }) }),
  ], [K.details("Ground support", [["Code", SYS.gs.code], ["Impact", "Moderate"], ["Confidentiality", "Moderate"], ["Integrity", "Moderate"], ["Availability", "Low"], ["SSP", SYS.gs.ssp]])])] });
  V3.S("authorization", (orig) => { if (!wsx()) return orig(); const s = scope(); if (s === "all") return chooser("Authorization", "authorization"); if (s === "gs") return gsAuth(); return chip(orig(), "av"); });

  const chip = (html, s) => (html.includes("sys-chip") ? html : html.replace(/(<h1 class="k3-title"[^>]*>[\s\S]*?<\/h1>)/, `$1<span class="sys-chip">${esc(SYS[s].name)}</span>`));

  // ——— System (the component tree): the boundary's own components ———
  const T0 = K.table;
  const isInv = (r) => /^(system|inventory)$/.test(r);
  const LISTS = /^(findings|risks|evidence|requirements|issues|poam)(-|$)/;
  const rowText = (r) => (r.cells || []).map((c) => String(c == null ? "" : c).replace(/<[^>]+>/g, " ")).join(" ");
  K.table = function (spec) {
    try {
      if (!wsx() || !spec || !Array.isArray(spec.rows) || !Array.isArray(spec.cols)) return T0.apply(this, arguments);
      const r = base(), s = scope(), inModal = document.getElementById("modal") && !document.getElementById("modal").hidden;
      if (inModal) return T0.apply(this, arguments);
      if (isInv(r) && s !== "all" && spec.cols[0] && /Component/.test(spec.cols[0].label || "")) {
        const keepRow = (row) => { if (row.group) return true; const t = rowText(row), g = sysOfText(t); return /WS-X90 Sentinel/.test(t) ? s === "av" : g === s; };
        return T0.call(this, Object.assign({}, spec, { rows: spec.rows.filter(keepRow) }));
      }
      if (LISTS.test(r) && spec.rows.length && spec.label !== "Systems") {
        if (s === "all") {
          const cols = spec.cols.slice(); cols.splice(1, 0, { label: "System", cls: "nw" });
          const rows = spec.rows.map((row) => (row.group || !row.cells ? row : Object.assign({}, row, { cells: [row.cells[0], esc(SYS[sysOfText(rowText(row))].name)].concat(row.cells.slice(1)) })));
          return T0.call(this, Object.assign({}, spec, { cols, rows }));
        }
        return T0.call(this, Object.assign({}, spec, { rows: spec.rows.filter((row) => row.group || sysOfText(rowText(row)) === s) }));
      }
    } catch (e) { /* fall through */ }
    return T0.apply(this, arguments);
  };
  V3.S(/^(system|inventory)$/, (orig) => {
    const html = orig(); const s = scope(); if (!wsx() || s === "all") return html;
    const t = document.createElement("template"); t.innerHTML = chip(html, s);
    const n = s === "gs" ? model().count : (fact("components") || []).length - model().count, A = SYS[s];
    const card = t.content.querySelector(".k3-cards");
    if (card && s === "gs") card.outerHTML = K.cards(`<section class="k3-card"><h2 class="k3-card-t">Authorization in force</h2>${K.facts([["Decision", K.status(A.auth, A.tone)], ["Until", md(A.until)], ["Components", fmt(n)]])}</section>`, `<section class="k3-card"><h2 class="k3-card-t">Categorization</h2>${K.facts([["Confidentiality", A.conf], ["Integrity", A.integ], ["Availability", A.avail]])}</section>`);
    t.content.querySelectorAll(".k3-tab .k3-ct").forEach((c, i) => { if (i === 0) c.textContent = fmt(n); });
    t.content.querySelectorAll(".pager").forEach((f) => { f.innerHTML = f.innerHTML.replace(/\b\d+ components\b/, `${fmt(n)} components`); });
    t.content.querySelectorAll("a, button, span").forEach((e) => { if (e.children.length === 0 && /^\d+ components in the boundary$/.test(e.textContent.trim())) e.textContent = `${fmt(n)} components in the boundary`; });
    const code = t.content.querySelector(".k3-head .k3-code"); if (code) code.textContent = A.code;
    return t.innerHTML;
  });
  V3.S(/^(findings|risks|evidence|requirements)$/, (orig) => { const html = orig(); const s = scope(); return wsx() && s !== "all" ? chip(html, s) : html; });

  V3.facts.systems = () => ORDER.map((id) => Object.assign({}, SYS[id], stats(id)));
  V3.facts.systemScope = scope;
})();

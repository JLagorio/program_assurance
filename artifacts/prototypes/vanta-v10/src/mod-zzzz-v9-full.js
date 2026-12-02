// About › Before & after › Board: the rest of what Vanta, Drata, Linear, GitHub and Notion draw, each a Board row with the
// other ways beside it, and the screens that use them. Three groups: Checks and sources (a check's result, connected sources,
// progress by control family, adding evidence, policies, getting started), Readiness, renewals and audits (a control's
// readiness, renewal dates, a risk's rating, an auditor's request, arranging a dashboard) and Working in the app (editing a
// cell, saved views, notifications, a timeline, keyboard hints, mentions, what changed between versions, loading, a failed
// load, first run). Every row is a record the prototype already holds (PA.bdData, exported read-only by the after-* modules,
// and PA.riskLookup); what the records do not hold says so ("Not assessed", "Not recorded") or carries Example, as the
// prototype's own screens do. Looks in mod-zzzz-v9-full.css. Mockups only: the prototype does not change.
(function () {
  const PA = window.PA; if (!PA || !PA.board || !PA.board.addRows || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const K = PA.ckkit, X = PA.dirba._;
  const { esc } = PA.h;
  const { ic, btn, iconBtn, status, avatar, crumbs, card, table, code, muted, tabs } = K;
  const { pk, frame, ph, link, withPanel } = X;
  const B = () => PA.bdData || {};
  const RL = () => (PA.riskLookup ? PA.riskLookup.all() : { ISS: [], RISKS: [], POAM: [] });
  const TODAY = new Date("2026-11-17T12:00:00Z");
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = (s) => (s instanceof Date ? `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}` : String(s)).slice(0, 10);
  const dd = (s) => { const d = new Date(iso(s) + "T12:00:00Z"); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; };
  const dy = (s) => `${dd(s)}, ${iso(s).slice(0, 4)}`;
  const days = (s) => Math.round((new Date(iso(s) + "T12:00:00Z") - TODAY) / 86400000);
  const EX = `<span class="zf-ex">Example</span>`;
  const chip = (tone, t, icon) => `<span class="zf-chip zf-${tone}">${icon ? ic(icon) : ""}${esc(t)}</span>`;
  const who = (n) => (n ? avatar(n) : muted("No owner"));
  const DET = { satisfied: "Satisfied", partially_satisfied: "Partially satisfied", other_than_satisfied: "Other than satisfied", not_assessed: "Not assessed", no_evidence: "No evidence", no_requirement: "No requirement" };
  const T = (f) => (k) => { try { return `<div class="zm-th">${f(k)}</div>`; } catch (e) { return ""; } };

  // ═══ Checks and sources ═══
  // A check's result: the recorded state (overdue, due soon, ok) in each product's words.
  const CKW = { vanta: { overdue: ["bad", "Failing"], soon: ["warn", "Needs attention"], ok: ["ok", "Passing"] }, drata: { overdue: ["bad", "Failed"], soon: ["warn", "Warning"], ok: ["ok", "Passed"] },
    ck: { overdue: ["bad", "Overdue"], soon: ["warn", "Due soon"], ok: ["ok", "OK"] }, dot: { overdue: ["bad", "Overdue"], soon: ["warn", "Due soon"], ok: ["ok", "OK"] } };
  const ckState = (v, c) => { const [tone, t] = (CKW[v] || CKW.ck)[c.state]; return v === "dot" ? `<span class="zf-dot zf-${tone}">${esc(t)}</span>` : chip(tone, t, v === "vanta" ? (tone === "ok" ? "check" : "alert") : ""); };
  const hist = (c) => `<span class="zf-hist" title="Recent runs">${c.hist.slice().reverse().map((h) => `<i class="zf-h-${h[3]}" title="${esc(h[0])}: ${esc(h[3])}"></i>`).join("") || muted("No runs yet")}</span>`;
  function checks(v, n) {
    const xs = (B().checks || []).slice(0, n || 99);
    if (v === "drata") return `<div class="zf-ckcards">${xs.map((c) => `<div class="zf-ckcard"><div class="ck-row">${ckState(v, c)}<span class="ck-sp"></span>${c.ctl.map(code).join(" ")}</div><b>${esc(c.name)}</b>${c.ex ? EX : ""}<div class="ck-row"><span class="ck-muted">Recent runs</span>${hist(c)}<span class="ck-sp"></span>${c.fail ? `<span class="zf-fail">${c.fail} failing</span>` : muted("None failing")}</div></div>`).join("")}</div>`;
    return table([{ t: "Check" }, { t: "Result", w: "170px" }, { t: "Controls", w: "120px" }, { t: "Failing", w: "90px", n: 1 }, { t: "Owner", w: "170px" }, { t: "Due", w: "100px" }],
      xs.map((c) => [`<span class="zf-t">${esc(c.name)}</span>${c.ex ? ` ${EX}` : ""}`, ckState(v, c), c.ctl.map(code).join(" "), c.fail ? `<b class="zf-fail">${c.fail}</b>` : muted("0"), who(c.owner), esc(dd(c.due))]));
  }
  function sources(v) {
    const xs = B().ints || [];
    const use = (i) => (/^Not connected/.test(i.use) ? muted("Not connected") : esc(i.use));
    const tag = (i) => (i.real ? "" : EX);
    if (v === "table") return table([{ t: "Source" }, { t: "Reads" }, { t: "In use" }], xs.map((i) => [`<span class="zf-src"><span class="zf-logo">${esc(i.logo)}</span><b>${esc(i.name)}</b>${tag(i)}</span>`, `<span class="ck-muted zf-t">${esc(i.reads)}</span>`, use(i)]));
    if (v === "list") return `<div class="zf-srclist">${xs.map((i) => `<div><span class="zf-logo">${esc(i.logo)}</span><b>${esc(i.name)}</b>${tag(i)}<span class="ck-sp"></span>${use(i)}${ic("right")}</div>`).join("")}</div>`;
    if (v === "tiles") return `<div class="zf-srctiles">${xs.map((i) => `<div class="${/^Not connected/.test(i.use) ? "off" : ""}"><span class="zf-logo">${esc(i.logo)}</span><span>${esc(i.name)}</span>${tag(i)}</div>`).join("")}</div>`;
    return `<div class="zf-srccards">${xs.map((i) => `<div class="zf-srccard"><div class="ck-row"><span class="zf-logo zf-logo-l">${esc(i.logo)}</span><span class="ck-sp"></span>${/^Not connected/.test(i.use) ? btn("Connect", "secondary", "", "sm") : chip("ok", "In use", "check")}</div><b>${esc(i.name)}</b>${tag(i)}<span class="ck-muted zf-t">${esc(i.reads)}</span><span class="zf-use">${use(i)}</span></div>`).join("")}</div>`;
  }
  // Progress by control family: [code, name, controls, in baseline, satisfied, …, not in baseline].
  function families(v, n) {
    const xs = (B().fams || []).slice(0, n || 99), pc = (f) => (f[3] ? Math.round((100 * f[4]) / f[3]) : 0);
    const ring = (p) => { const r = 16, C = 2 * Math.PI * r; return `<svg class="zf-ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="zm-arc-t" r="${r}" cx="20" cy="20"/><circle class="zm-arc zf-ring-v" r="${r}" cx="20" cy="20" stroke-dasharray="${((p / 100) * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 20 20)"/></svg>`; };
    if (v === "table") return table([{ t: "Family" }, { t: "Satisfied", w: "40%" }, { t: "In baseline", n: 1, w: "110px" }], xs.map((f) => [`${code(f[0])} ${esc(f[1])}`, `<span class="zf-pbar"><i><b style="width:${pc(f)}%"></b></i><span class="zm-n">${f[4]}</span></span>`, `<span class="zm-n">${f[3]}</span>`]));
    if (v === "rings") return `<div class="zf-fwgrid">${xs.map((f) => `<div class="zf-fwc zf-fwring">${ring(pc(f))}<div><b>${esc(f[0])}</b><span class="ck-muted">${esc(f[1])}</span><span><b class="zm-n">${pc(f)}%</b> <span class="ck-muted">${f[4]} of ${f[3]}</span></span></div></div>`).join("")}</div>`;
    if (v === "list") return `<div class="zf-fwlist">${xs.map((f) => `<div><b>${esc(f[0])}</b><span class="zf-t">${esc(f[1])}</span><span class="zf-seg"><i style="flex:${f[4]}"></i><i style="flex:${Math.max(0, f[3] - f[4])}"></i></span><span class="zm-n">${pc(f)}%</span></div>`).join("")}</div>`;
    return `<div class="zf-fwgrid">${xs.map((f) => `<div class="zf-fwc"><div class="ck-row"><b>${esc(f[0])}</b><span class="ck-sp"></span><b class="zm-n">${pc(f)}%</b></div><span class="ck-muted zf-t">${esc(f[1])}</span><span class="zf-pbar"><i><b style="width:${pc(f)}%"></b></i></span><span class="ck-muted">${f[4]} of ${f[3]} satisfied</span></div>`).join("")}</div>`;
  }
  // Adding evidence: the requests the assessor sent back, which wait on a revised upload.
  const openReq = () => (B().requests || []).filter((r) => r[5] === "needs_revision");
  function addEvidence(v) {
    const r = openReq()[0]; if (!r) return "";
    const head = `<div class="zf-reqh">${code(r[1])}<b>${esc(r[3])}</b></div>`;
    if (v === "rows") return `<div class="zf-reqrows">${openReq().slice(0, 4).map((x) => `<div>${code(x[1])}<span class="zf-t">${esc(x[3])}</span>${who(x[4])}${btn("Upload", "secondary", "plus", "sm")}</div>`).join("")}</div>`;
    if (v === "dialog") return `<div class="zf-dlg"><div class="zf-dlg-h"><b>Upload evidence</b>${iconBtn("x", "Close")}</div><div class="zf-dlg-b">${head}<label class="zf-lab">File</label><span class="ck-input">${ic("clip")}<span class="ck-muted">Choose a file</span></span><label class="zf-lab">Kind</label>${K.select(r[7])}</div><div class="zf-dlg-f">${btn("Cancel", "secondary", "", "sm")}${btn("Upload evidence", "primary", "", "sm")}</div></div>`;
    if (v === "inline") return `<div class="zf-inline-up">${head}<div class="ck-row">${btn("Choose file", "secondary", "clip", "sm")}<span class="ck-muted">or paste a link</span></div></div>`;
    return `<div class="zf-drop">${head}<div class="zf-dropz">${ic("plus")}<b>Drop files here</b><span class="ck-muted">or ${link("browse")} · ${esc(r[7])} asked for</span></div></div>`;
  }
  // Policies: the -1 controls' policy documents, their state and next review.
  const POLST = { accepted: ["ok", "Approved"], pending: ["warn", "In review"], needs_revision: ["bad", "Sent back"] };
  const pols = () => (B().pol || []).filter((p) => p[5]);
  function policies(v, n) {
    const xs = pols().slice(0, n || 99), st = (p) => chip(...POLST[p[5]]);
    if (v === "cards") return `<div class="zf-polcards">${xs.map((p) => `<div class="zf-polcard">${ic("doc")}<b>${esc(p[1])} policy</b><span class="ck-muted">${esc(p[0])}${p[6] ? ` · ${esc(p[6])}` : ""}</span><div class="ck-row">${st(p)}<span class="ck-sp"></span><span class="ck-muted">Review ${esc(dd(p[8]))}</span></div></div>`).join("")}</div>`;
    if (v === "list") return `<div class="zf-pollist">${xs.map((p) => `<div>${ic("doc")}<span class="zf-t"><b>${esc(p[1])}</b> <span class="ck-muted">${esc(p[0])}</span></span>${st(p)}</div>`).join("")}</div>`;
    return table([{ t: "Policy" }, { t: "Control", w: "90px" }, { t: "State", w: "130px" }, { t: "Version", w: "130px" }, { t: "Collected", w: "110px" }, { t: "Next review", w: "120px" }],
      xs.map((p) => [link(p[1]), code(p[0]), st(p), p[6] ? esc(p[6]) : muted("Not recorded"), esc(dd(p[7])), esc(dy(p[8]))]));
  }
  // Getting started: the recorded checklist.
  const GSN = `<p class="ck-muted zt-cap">${EX} the checklist's steps, their order and their wording are invented; its numbers are WS-X90's.</p>`;
  function started(v) { return startedBody(v) + GSN; }
  function startedBody(v) {
    const S = B().gs || [], all = S.flatMap((s) => s.groups.flatMap((g) => g.items)), done = all.filter((x) => x[1]).length;
    const it = (x) => `<div class="zf-gsi${x[1] ? " on" : ""}"><span class="zw-mk ${x[1] ? "zw-mk-completed" : ""}">${x[1] ? ic("check") : ""}</span><span>${esc(x[0])}</span>${x[1] ? "" : `<span class="ck-sp"></span>${link(x[3] || "Start")}`}</div>`;
    const head = `<div class="zw-head"><span><b class="zm-n">${done} of ${all.length}</b> done</span><i class="zw-bar"><b style="width:${(100 * done) / Math.max(1, all.length)}%"></b></i></div>`;
    if (v === "steps") return `<ol class="zf-gssteps">${S.map((s, k) => { const its = s.groups.flatMap((g) => g.items), d = its.filter((x) => x[1]).length; return `<li class="${d === its.length ? "done" : d ? "on" : ""}"><span class="zw-num">${k + 1}</span><div><b>${esc(s.label)}</b><span class="ck-muted">${d} of ${its.length} done</span></div></li>`; }).join("")}</ol>${S[0].groups.flatMap((g) => g.items).map(it).join("")}`;
    if (v === "cards") return `<div class="zf-gscards">${S.map((s) => { const its = s.groups.flatMap((g) => g.items), d = its.filter((x) => x[1]).length; return `<div class="zf-gscard"><b>${esc(s.label)}</b><span class="ck-muted">${esc(s.line)}</span><span class="zf-pbar"><i><b style="width:${(100 * d) / its.length}%"></b></i></span><span class="ck-muted">${d} of ${its.length}</span></div>`; }).join("")}</div>`;
    return `${head}${S.map((s) => `<div class="zf-gsg"><b>${esc(s.label)}</b>${s.groups.flatMap((g) => g.items).map(it).join("")}</div>`).join("")}`;
  }

  // ═══ Readiness, renewals and audits ═══
  // A control's readiness: requirement, evidence and assessment, from its recorded status and objectives.
  const steps3 = (st) => { const has = (a) => a.includes(st); return [["Requirement", !has(["no_requirement"])], ["Evidence", !has(["no_requirement", "no_evidence"])], ["Assessed", has(["satisfied", "partially_satisfied", "other_than_satisfied"])]]; };
  function readiness(v, c) {
    const s3 = steps3(c[2]);
    if (v === "chips") return `<span class="zf-r3c">${s3.map(([t, ok]) => chip(ok ? "ok" : "none", t, ok ? "check" : "")).join("")}</span>`;
    if (v === "bar") return `<span class="zf-pbar zf-r3bar"><i><b style="width:${c[4] ? (100 * c[3]) / c[4] : 0}%"></b></i><span class="ck-muted">${c[3]} of ${c[4]} objectives</span></span>`;
    if (v === "words") return `<span class="ck-muted">${esc(DET[c[2]] || c[2])}${c[6] ? ` · ${esc(c[6])}` : ""}</span>`;
    return `<span class="zf-r3">${s3.map(([t, ok]) => `<span class="zf-r3m${ok ? " on" : ""}" title="${esc(t)}: ${ok ? "yes" : "not yet"}">${ic(t === "Requirement" ? "list" : t === "Evidence" ? "clip" : "check")}</span>`).join("")}</span>`;
  }
  function readyTable(v, n) {
    const xs = (B().ctrl || []).slice(0, n || 99);
    return table([{ t: "Control" }, { t: "Readiness", w: v === "bar" ? "220px" : "260px" }, { t: "Control status", w: "190px" }, { t: "Requirement", w: "120px" }],
      xs.map((c) => [`${code(c[0])} ${esc(c[1])}`, readiness(v, c), status(DET[c[2]] || c[2]), c[7] ? link(c[7]) : muted("None")]));
  }
  // Renewal dates: each policy's next review.
  function renewDate(v, s) {
    const n = days(s), soon = n <= 120;
    if (v === "days") return `<span class="zf-renew">${esc(dy(s))}<span class="${soon ? "zf-warnt" : "ck-muted"}">in ${n} days</span></span>`;
    if (v === "bar") return `<span class="zf-renewbar"><span>${esc(dd(s))}</span><i><b style="width:${Math.max(4, Math.min(100, 100 - (n / 183) * 100))}%" class="${soon ? "soon" : ""}"></b></i></span>`;
    return `<span class="zf-renew">${esc(dy(s))}${soon ? chip("warn", "Due soon") : ""}</span>`;
  }
  function renewals(v) {
    const xs = pols().slice().sort((a, b) => (a[8] < b[8] ? -1 : 1));
    if (v === "calendar") {
      const months = {}; xs.forEach((p) => { const m = iso(p[8]).slice(0, 7); (months[m] = months[m] || []).push(p); });
      return `<div class="zf-cal">${Object.keys(months).sort().map((m) => `<div><b>${MON[+m.slice(5) - 1]} ${m.slice(0, 4)}</b>${months[m].map((p) => `<span class="zf-calit"><span class="zf-cald">${new Date(p[8] + "T12:00:00Z").getUTCDate()}</span>${esc(p[1])}</span>`).join("")}</div>`).join("")}</div>`;
    }
    return table([{ t: "Policy" }, { t: "Control", w: "90px" }, { t: "Collected", w: "120px" }, { t: "Next review", w: v === "bar" ? "220px" : "230px" }], xs.map((p) => [link(p[1]), code(p[0]), esc(dd(p[7])), renewDate(v, p[8])]));
  }
  // A risk's rating: the recorded assessment, and the residual nobody has assessed.
  const L3 = ["low", "moderate", "high"], LW = { low: "Low", moderate: "Moderate", high: "High" };
  const grid3 = (lik, imp, empty) => `<div class="zf-g3">${L3.slice().reverse().map((l) => L3.map((i) => `<i class="zm-t${L3.indexOf(l) + L3.indexOf(i)}${!empty && l === lik && i === imp ? " on" : ""}${empty ? " off" : ""}"></i>`).join("")).join("")}</div>`;
  function rating(v, r) {
    if (!r) return "";
    const sev = status(LW[r.sev] || (r.sev === "critical" ? "Critical" : r.sev));
    if (v === "chip") return `<div class="zf-rate1">${sev}<span class="ck-muted">Likelihood ${esc(LW[r.lik])} · Impact ${esc(LW[r.imp])}</span></div>`;
    if (v === "matrix") return `<div class="zf-rate">${grid3(r.lik, r.imp)}<div><b>Current</b>${sev}<span class="ck-muted">${esc(LW[r.lik])} likelihood, ${esc(LW[r.imp])} impact</span></div></div>`;
    return `<div class="zf-rate2"><div class="zf-rate">${grid3(r.lik, r.imp)}<div><b>Inherent</b>${sev}<span class="ck-muted">${esc(LW[r.lik])} likelihood, ${esc(LW[r.imp])} impact</span></div></div><span class="zf-arrow">${ic("right")}</span><div class="zf-rate">${grid3("", "", true)}<div><b>Residual</b>${muted("Not assessed")}<span class="ck-muted">Assessed once the response is in place</span></div></div></div>`;
  }
  // An auditor's request: the assessor's recorded requests.
  const RQST = { accepted: ["ok", "Accepted"], pending: ["info", "Waiting on the assessor"], needs_revision: ["bad", "Changes asked"] };
  const RQN = `<p class="ck-muted zt-cap">${EX} due dates: WS-X90 records none for an evidence request.</p>`;
  function auditReq(v, n) {
    const xs = (B().requests || []).slice(0, n || 99), st = (r) => chip(...RQST[r[5]]);
    if (v === "cards") return `<div class="zf-rqcards">${xs.map((r) => `<div class="zf-rqcard"><div class="ck-row">${code(r[1])}<span class="ck-sp"></span>${st(r)}</div><b>${esc(r[3])}</b><div class="ck-row">${who(r[4])}<span class="ck-sp"></span><span class="ck-muted">Due ${esc(dd(r[10]))}</span>${EX}</div></div>`).join("")}</div>${RQN}`;
    if (v === "grouped") return Object.keys(RQST).map((k) => { const g = xs.filter((r) => r[5] === k); return g.length ? `<div class="zl-gh zl-gh-caps">${esc(RQST[k][1])}<span class="zm-n">${g.length}</span></div><div class="zf-pollist">${g.map((r) => `<div>${code(r[1])}<span class="zf-t">${esc(r[3])}</span>${who(r[4])}</div>`).join("")}</div>` : ""; }).join("");
    return table([{ t: "Control", w: "100px" }, { t: "Asked for" }, { t: "State", w: "170px" }, { t: "Owner", w: "160px" }, { t: "Due", w: "90px" }], xs.map((r) => [code(r[1]), `<span class="zf-t">${esc(r[3])}</span>`, st(r), who(r[4]), `${esc(dd(r[10]))} ${EX}`])) + RQN;
  }

  // ═══ Working in the app ═══
  const ISS = () => RL().ISS.slice().sort((a, b) => a.left - b.left);
  const short = (t) => t.replace(/\s*\([A-Z]{2}-[\d()]+\)\s*$/, "");
  const SEVW = { critical: "Critical", high: "High", moderate: "Moderate", low: "Low" };
  // Editing one cell: the owner of the first issue, open.
  const OWN = ["Ingrid Solberg", "Priya Raghavan", "Joel Barrantes", "Ray Colston"];
  function cellEdit(v) {
    const opts = OWN.map((n, k) => `<span class="zf-opt${k === 0 ? " on" : ""}">${avatar(n)}${k === 0 ? `<kbd>↵</kbd>` : ""}</span>`).join("");
    if (v === "popover") return `<div class="zf-cell zf-cell-pop"><span class="zf-cellv">${muted("No owner")}</span><div class="zf-pop">${K.search("Find a person")}${opts}<span class="zf-opt">${muted("No owner")}</span></div></div>`;
    if (v === "row") return `<div class="zf-rowedit">${K.select("High")}<span class="ck-input"><span class="ck-muted">No owner</span>${ic("chev")}</span><span class="ck-input"><span>Sep 6, 2026</span></span>${btn("Save", "primary", "", "sm")}${btn("Cancel", "secondary", "", "sm")}</div>`;
    return `<div class="zf-cell zf-cell-drop"><span class="zf-cellv on">${muted("No owner")}${ic("chev")}</span><div class="zf-pop zf-pop-tight">${opts}</div></div>`;
  }
  // Saved views with their counts, counted from the recorded issues.
  const views = () => { const I = RL().ISS; return [["All operational issues", I.length], ["Past remediate by", I.filter((x) => x.late).length], ["No owner", I.filter((x) => !x.owner).length], ["Critical or high", I.filter((x) => x.sev === "critical" || x.sev === "high").length]]; };
  function savedViews(v, on) {
    const xs = views(); on = on || xs[0][0];
    if (v === "tabs") return `<div class="ck-tabs zf-vtabs">${xs.map(([t, n]) => `<span class="ck-tab${t === on ? " on" : ""}">${esc(t)}${K.count(n)}</span>`).join("")}<span class="ck-tab zf-vadd">${ic("plus")}</span></div>`;
    if (v === "drop") return `<div class="ck-row">${K.select(`View: ${on}`)}<span class="ck-muted">${xs[0][1]} operational issues</span>${btn("Save view", "secondary", "", "sm")}</div>`;
    return `<div class="zf-vside"><div class="zf-vsh">Views ${ic("plus")}</div>${xs.map(([t, n]) => `<span class="${t === on ? "on" : ""}">${ic("list")}${esc(t)}<span class="zm-n">${n}</span></span>`).join("")}</div>`;
  }
  // Notifications: the recorded inbox.
  function inbox(v) {
    const xs = B().inbox || [];
    const item = (n) => `<div class="zf-nt${n.unread ? " unread" : ""}">${avatar(n.who).replace(/<\/span>([^<]*)<\/span>$/, "</span></span>")}<div><span><b>${esc(n.who)}</b> commented on <b>${esc(n.on)}</b> ${EX}</span><span class="ck-muted zf-t">${esc(n.text)}</span></div><span class="ck-muted">${esc(n.age)}</span></div>`;
    if (v === "bell") return `<div class="zf-bellw"><span class="zf-bell">${ic("bell")}<i>${xs.filter((n) => n.unread).length}</i></span><div class="zf-bellpop"><div class="zf-bellh"><b>Notifications</b>${link("Mark all read")}</div>${xs.map(item).join("")}</div></div>`;
    if (v === "panel") return `<div class="zf-npanel"><div class="zf-bellh"><b>Notifications</b>${iconBtn("x", "Close")}</div>${tabs([["Unread", xs.filter((n) => n.unread).length], ["All", xs.length]], "All")}${xs.map(item).join("")}</div>`;
    return `<div class="zf-inbox"><div class="zf-inl">${xs.map(item).join("")}</div><div class="zf-inr"><b>${esc(xs[0] ? xs[0].on : "")}</b><div class="zf-cm">${avatar(xs[0] ? xs[0].who : "")}<span>${mention(pk("xment", "chip"), xs[0] ? xs[0].text : "")} ${EX}</span></div>${K.search("Reply")}</div></div>`;
  }
  // Mentions in a comment.
  function mention(v, text) {
    return esc(text).replace(/@([A-Z][a-z]+ [A-Z][a-z]+)/g, (m, n) => (v === "plain" ? `@${n}` : v === "bold" ? `<b class="zf-mb">@${n}</b>` : `<span class="zf-mchip">${n}</span>`));
  }
  // A timeline: the Schedule's recorded tasks and gates.
  function timeline(v) {
    const T0 = (B().tasks || []), G = (B().gates || []);
    const lo = new Date("2026-10-01T00:00:00Z"), hi = new Date("2027-06-15T00:00:00Z"), span = hi - lo, x = (s) => ((new Date(iso(s) + "T12:00:00Z") - lo) / span) * 100;
    const TS = { completed: "ok", in_progress: "info", blocked: "bad", ready: "none", planned: "none", cancelled: "off" };
    if (v === "list") return `<div class="zf-tlist">${[...T0.map((t) => [t.b, t.t, t.s, t.o]), ...G.map((g) => [g.due, `${g.t} · ${g.long}`, g.st, ""])].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([d, t, s, o]) => `<div><span class="zf-tdate">${esc(dd(d))}</span><span class="zf-tdot zf-${TS[s] || "info"}"></span><span class="zf-t">${esc(t)}</span>${o ? who(o) : chip("info", "Gate")}</div>`).join("")}</div>`;
    if (v === "month") {
      const nov = T0.filter((t) => iso(t.b).startsWith("2026-11") || iso(t.a).startsWith("2026-11"));
      return `<div class="zf-month"><b>November 2026</b><div class="zf-mgrid">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span class="zf-mh">${d}</span>`).join("")}${Array.from({ length: 6 }, () => "<span></span>").join("")}${Array.from({ length: 30 }, (_, k) => { const d = `2026-11-${String(k + 1).padStart(2, "0")}`; const ts = nov.filter((t) => iso(t.b) === d), gs = G.filter((g) => iso(g.due) === d); return `<span class="zf-md${d === "2026-11-17" ? " today" : ""}"><i>${k + 1}</i>${ts.map((t) => `<em class="zf-${TS[t.s]}">${esc(t.t.replace(/ —.*| \(.*/, ""))}</em>`).join("")}${gs.map((g) => `<em class="zf-gate">${esc(g.t)}</em>`).join("")}</span>`; }).join("")}</div></div>`;
    }
    const months = []; for (let d = new Date(lo); d < hi; d.setUTCMonth(d.getUTCMonth() + 1)) months.push([MON[d.getUTCMonth()], x(d)]);
    return `<div class="zf-gantt"><div class="zf-gh"><span></span><div class="zf-gm">${months.map(([m, l]) => `<span style="left:${l}%">${m}</span>`).join("")}<i class="zf-today" style="left:${x(TODAY)}%"></i></div></div>
      ${G.map((g) => `<div class="zf-gr"><span class="zf-t"><b>${esc(g.t)}</b> ${esc(g.long)}</span><div class="zf-gt"><i class="zf-diamond" style="left:${x(g.due)}%"></i><i class="zf-today" style="left:${x(TODAY)}%"></i></div></div>`).join("")}
      ${T0.map((t) => `<div class="zf-gr"><span class="zf-t">${esc(t.t)}</span><div class="zf-gt"><b class="zf-bar zf-${TS[t.s]}" style="left:${x(t.a)}%;width:${Math.max(1, x(t.b) - x(t.a))}%"></b><i class="zf-today" style="left:${x(TODAY)}%"></i></div></div>`).join("")}</div>`;
  }
  // Keyboard hints.
  const KEYS = [["Search and actions", "⌘ K"], ["Create", "C"], ["Assign owner", "A"], ["Change status", "S"], ["Open preview", "Space"], ["Next record", "J"], ["Previous record", "K"], ["Show shortcuts", "?"]];
  function keys(v) {
    if (v === "sheet") return `<div class="zf-keys"><div class="zf-bellh"><b>Keyboard shortcuts</b>${iconBtn("x", "Close")}</div>${KEYS.map(([t, k]) => `<div><span>${esc(t)}</span><span>${k.split(" ").map((x) => `<kbd>${esc(x)}</kbd>`).join("")}</span></div>`).join("")}</div>`;
    const menu = [["Assign owner", "A", "user"], ["Change status", "S", "dot"], ["Add to assessment campaign", "", "plus"], ["Open record", "↵", "ext"]];
    return `<div class="zf-menu">${menu.map(([t, k, i]) => `<div>${ic(i)}<span>${esc(t)}</span>${v === "none" || !k ? "" : `<kbd>${esc(k)}</kbd>`}</div>`).join("")}</div>`;
  }
  // What changed between Mission Computer version 1 and version 2.
  const MCV = { "To review": ["warn", "To review"], "Not claimed": ["none", "Not claimed"] };
  function diff(v) {
    const xs = B().mc || [];
    if (v === "inline") return `<div class="zf-diff zf-diff-u">${xs.map(([c, t, s]) => `<div class="del"><span>−</span>${code(c)} ${esc(t)} ${muted("Carried from version 1")}</div><div class="add"><span>+</span>${code(c)} ${esc(t)} ${chip(...MCV[s])}</div>`).join("")}</div>`;
    if (v === "list") return `<div class="zf-pollist">${xs.map(([c, t, s]) => `<div>${code(c)}<span class="zf-t">${esc(t)}</span>${chip(...MCV[s])}</div>`).join("")}</div>`;
    return `<div class="zf-diff zf-diff-s"><div class="zf-dh">Version 1</div><div class="zf-dh">Version 2</div>${xs.map(([c, t, s]) => `<div class="del">${code(c)} ${esc(t)}<span class="ck-muted">Carried</span></div><div class="add">${code(c)} ${esc(t)}${chip(...MCV[s])}</div>`).join("")}</div>`;
  }
  // Loading, a failed load, first run.
  const COLS = [{ t: "Control", w: "110px" }, { t: "Operational issue" }, { t: "Severity", w: "120px" }, { t: "Owner", w: "150px" }];
  function loading(v) {
    if (v === "spinner") return `<div class="zf-spin"><i></i><span class="ck-muted">Loading operational issues</span></div>`;
    if (v === "bar") return `<div class="zf-topbar"><i></i></div>${table(COLS, [])}`;
    return table(COLS, Array.from({ length: 4 }, () => COLS.map(() => `<i class="zf-sk"></i>`)));
  }
  function failed(v) {
    if (v === "inline") return table(COLS, [[`<span class="zf-errrow" style="grid-column:1/-1">${ic("alert")}Could not load operational issues. ${link("Retry")}</span>`, "", "", ""]]);
    if (v === "page") return `<div class="zf-errpage">${ic("alert")}<b>Could not load operational issues</b><span class="ck-muted">The rows you had stay as they were. Try again in a moment.</span>${btn("Retry", "primary", "", "sm")}</div>`;
    return `<div class="zf-alert">${ic("alert")}<span><b>Could not load operational issues.</b> The rows below are from the last read.</span><span class="ck-sp"></span>${btn("Retry", "secondary", "", "sm")}</div>`;
  }
  function firstRun(v) {
    const pic = pk("dillus", "line");
    const art = pic === "none" ? "" : `<span class="zf-ill zf-ill-${pic}">${ic("flag")}</span>`;
    if (v === "check") return `<div class="zf-first zf-first-l"><b>No operational issues yet</b><span class="ck-muted">They come from assessment findings, imports and what you record.</span>${["Record an operational issue", "Import ACAS results", "Publish assessment results"].map((t) => `<div class="zf-gsi"><span class="zw-mk"></span><span>${esc(t)}</span></div>`).join("")}</div>`;
    if (v === "plain") return `<div class="zf-first zf-first-p"><span class="ck-muted">No operational issues. ${link("Create operational issue")}</span></div>`;
    return `<div class="zf-first">${art}<b>No operational issues yet</b><span class="ck-muted">Record what the program finds in operation, or import scanner results.</span>${btn("Create operational issue", "primary", "plus", "sm")}</div>`;
  }

  // ═══ The Board's rows ═══
  const G1 = "Checks and sources", G2 = "Readiness, renewals and audits", G3 = "Working in the app";
  const REQ100 = () => RL().RISKS.find((r) => r.title === "Risk arising from REQ-100");
  PA.board.addRows([
    { id: "tcheck", g: G1, t: "A check's result", rec: "vanta", scr: "zchecks", snip: T((k) => checks(k, 3)), o: [["vanta", "Passing, Needs attention, Failing (Vanta)"], ["drata", "A card with recent runs (Drata)"], ["ck", "Overdue, Due soon, OK (Canvas Kit)"], ["dot", "Dot and words (V3)"]] },
    { id: "tsrc", g: G1, t: "Connected sources", rec: "cards", scr: "zsources", snip: T((k) => sources(k)), o: [["cards", "A card a source (Vanta)"], ["table", "A table (Drata)"], ["list", "A list (Canvas Kit)"], ["tiles", "Logo tiles (new)"]] },
    { id: "tfw", g: G1, t: "Progress by control family", rec: "cards", scr: "zfw", snip: T((k) => families(k, 4)), o: [["cards", "Cards with a bar (Vanta)"], ["rings", "Rings (Drata)"], ["table", "A table with bars (Canvas Kit)"], ["list", "A compact list (new)"]] },
    { id: "tup", g: G1, t: "Adding evidence", rec: "drop", scr: "zupload", snip: T((k) => addEvidence(k)), o: [["drop", "A drop zone (Vanta)"], ["rows", "Upload on each request (Drata)"], ["dialog", "A dialog (Canvas Kit)"], ["inline", "A button and a link (V3)"]] },
    { id: "tpol", g: G1, t: "Policies", rec: "table", scr: "zpol", snip: T((k) => policies(k, 3)), o: [["table", "A table with review dates (Drata)"], ["cards", "Cards (Vanta)"], ["list", "A list (Canvas Kit)"]] },
    { id: "tgs", g: G1, t: "Getting started", rec: "check", scr: "zgs", snip: T((k) => started(k)), o: [["check", "One checklist with progress (Vanta)"], ["steps", "Numbered sections (Drata)"], ["cards", "A card a section (new)"]] },
    { id: "rready", g: G2, t: "A control's readiness", rec: "marks", scr: "zready", snip: T((k) => readyTable(k, 3)), o: [["marks", "Three marks (Drata)"], ["chips", "Three chips (new)"], ["bar", "Objectives bar (Canvas Kit)"], ["words", "Status and next step (V3)"]] },
    { id: "rrenew", g: G2, t: "Renewal dates", rec: "badge", scr: "zrenew", snip: T((k) => renewals(k)), o: [["badge", "Date and Due soon (Canvas Kit)"], ["days", "Days left (Drata)"], ["bar", "Time left as a bar (new)"], ["calendar", "By month (Vanta)"]] },
    { id: "rrisk", g: G2, t: "A risk's rating", rec: "pair", scr: "zriskr", snip: T((k) => rating(k, REQ100())), o: [["pair", "Inherent and residual (Drata)"], ["matrix", "One grid (Vanta)"], ["chip", "Severity and words (V3)"]] },
    { id: "raudit", g: G2, t: "An auditor's request", rec: "table", scr: "zaudit", snip: T((k) => auditReq(k, 3)), o: [["table", "A table (Drata)"], ["cards", "Cards (Vanta)"], ["grouped", "Grouped by state (Canvas Kit)"]] },
    { id: "rdash", g: G2, t: "Arranging a dashboard", rec: "fixed", scr: "zdash", snip: T((k) => `<div class="zf-dashmini${k === "edit" ? " edit" : ""}${k === "one" ? " one" : ""}">${["Next steps", "Headline numbers", "By severity", "By month"].map((t) => `<div>${k === "edit" ? `<span class="zf-grip">⋮⋮</span>` : ""}${esc(t)}</div>`).join("")}${k === "edit" ? `<div class="zf-addw">${ic("plus")}Add widget</div>` : ""}</div>`),
      o: [["fixed", "Fixed layout (Canvas Kit)"], ["edit", "Move and add widgets (Drata)"], ["one", "One column (V3)"]] },
    { id: "xedit", g: G3, t: "Editing a cell", rec: "drop", scr: "zviews", snip: T((k) => cellEdit(k)), o: [["drop", "A list under the cell (Linear)"], ["popover", "A popover with search (Notion)"], ["row", "The whole row edits (v1)"]] },
    { id: "xviews", g: G3, t: "Saved views", rec: "side", scr: "zviews", snip: T((k) => savedViews(k)), o: [["side", "In the side list (Linear)"], ["tabs", "As tabs (Notion)"], ["drop", "A dropdown (Jira)"]] },
    { id: "xnote", g: G3, t: "Notifications", rec: "inbox", scr: "zinbox", snip: T((k) => inbox(k)), o: [["inbox", "An inbox page (Linear)"], ["bell", "Under the bell (GitHub)"], ["panel", "A side panel (new)"]] },
    { id: "xtime", g: G3, t: "A timeline", rec: "gantt", scr: "ztime", snip: T((k) => timeline(k)), o: [["gantt", "Bars over months (Linear)"], ["list", "Dated list (GitHub)"], ["month", "A month (Notion)"]] },
    { id: "xkeys", g: G3, t: "Keyboard hints", rec: "menu", scr: "zkeys", snip: T((k) => keys(k)), o: [["menu", "Keys in menus (Linear)"], ["sheet", "A shortcut sheet (GitHub)"], ["none", "None (v1)"]] },
    { id: "xment", g: G3, t: "Mentions", rec: "chip", scr: "zinbox", snip: T((k) => `<div class="zf-cm">${avatar("Nadia Fournier")}<span>${mention(k, (B().inbox || [{ text: "" }])[0].text)} ${EX}</span></div>`), o: [["chip", "A chip (Linear)"], ["bold", "Bold (GitHub)"], ["plain", "Plain text (v1)"]] },
    { id: "xdiff", g: G3, t: "What changed between versions", rec: "split", scr: "zdiff", snip: T((k) => diff(k)), o: [["split", "Side by side (GitHub)"], ["inline", "One column (GitHub)"], ["list", "A list of changes (Notion)"]] },
    { id: "xload", g: G3, t: "Loading", rec: "skeleton", scr: "zstates", snip: T((k) => loading(k)), o: [["skeleton", "Skeleton rows (Linear)"], ["bar", "A bar along the top (GitHub)"], ["spinner", "A spinner (v1)"]] },
    { id: "xerr", g: G3, t: "A failed load", rec: "banner", scr: "zstates", snip: T((k) => failed(k)), o: [["banner", "An alert over the rows (Canvas Kit)"], ["inline", "In the table (Notion)"], ["page", "In place of the page (v1)"]] },
    { id: "xfirst", g: G3, t: "First run", rec: "art", scr: "zstates", snip: T((k) => firstRun(k)), o: [["art", "A picture and one action (Vanta)"], ["check", "What to do first (Drata)"], ["plain", "One line (V3)"]] },
  ]);

  // ═══ Screens ═══
  const G = "Checks, renewals and working";
  const page = (on, trail, title, actions, body) => frame(on, `${crumbs(trail)}${ph(title, actions)}${body}`);
  PA.dirba.add("zchecks", "Checks", () => { const xs = B().checks || []; const c = (s) => xs.filter((x) => x.state === s).length; const v = pk("tcheck", "vanta");
    return page("Controls", ["Programs", "WS-X90", "Checks"], "Checks", btn("Create check", "primary", "plus", "sm"),
      `<div class="zm-strow">${[["overdue", "Failing"], ["soon", "Needs attention"], ["ok", "Passing"]].map(([s]) => `<div class="zm-st zm-st-sub"><span>${ckState(v, { state: s })}</span><b class="zm-n">${c(s)}</b><span class="ck-muted">of ${xs.length} checks</span></div>`).join("")}</div>${checks(v)}`); }, G);
  PA.dirba.add("zsources", "Connected sources", () => page("Evidence", ["Workspace", "Settings", "Integrations"], "Integrations", "", `${muted("Example marks a source the workspace does not hold.")}${sources(pk("tsrc", "cards"))}`), G);
  PA.dirba.add("zfw", "Progress by control family", () => { const f = B().fams || []; const s = f.reduce((a, x) => a + x[4], 0), n = f.reduce((a, x) => a + x[3], 0);
    return page("Controls", ["Programs", "WS-X90", "Controls"], "Progress by control family", "", `<div class="zm-strow"><div class="zm-st zm-st-sub"><span>Satisfied</span><b class="zm-n">${s}</b><span class="ck-muted">of ${n} in the baseline, these ${f.length} families</span></div></div>${families(pk("tfw", "cards"))}`); }, G);
  PA.dirba.add("zupload", "Adding evidence", () => page("Evidence", ["Programs", "WS-X90", "Assessments", "Requests"], "Evidence requests", "", `<div class="zm-grid zm-grid-w">${card("Sent back for a revision", table([{ t: "Control", w: "100px" }, { t: "Asked for" }, { t: "Owner", w: "160px" }], openReq().map((r) => [code(r[1]), `<span class="zf-t">${esc(r[3])}</span>`, who(r[4])])))}${card("Add evidence", addEvidence(pk("tup", "drop")))}</div>`), G);
  PA.dirba.add("zpol", "Policies", () => page("Documents", ["Programs", "WS-X90", "Documents"], "Policies", btn("Create policy", "primary", "plus", "sm"), policies(pk("tpol", "table"))), G);
  PA.dirba.add("zgs", "Getting started", () => page("Overview", ["Workspace", "Getting started"], "Getting started", "", card("Set up WS-X90", started(pk("tgs", "check")))), G);
  PA.dirba.add("zready", "Controls with readiness", () => page("Controls", ["Programs", "WS-X90", "Controls"], "Controls", btn("Export", "secondary", "", "sm"), readyTable(pk("rready", "marks"))), G);
  PA.dirba.add("zrenew", "Policy renewals", () => page("Documents", ["Programs", "WS-X90", "Documents"], "Renewals", "", renewals(pk("rrenew", "badge"))), G);
  PA.dirba.add("zriskr", "A risk's rating", () => { const r = REQ100(); if (!r) return frame("Risks", ph("Risk"));
    return page("Risks", ["Programs", "WS-X90", "POA&M & risk"], r.title, btn("Assess risk", "primary", "", "sm"), `${card("Rating", rating(pk("rrisk", "pair"), r))}${card("Threat", `<p class="zf-p">${esc(r.threat)}</p>`)}`); }, G);
  PA.dirba.add("zaudit", "Auditor requests", () => page("Assessments", ["Programs", "WS-X90", "Assessments"], "Requests from the assessor", btn("Create request", "primary", "plus", "sm"), auditReq(pk("raudit", "table"))), G);
  PA.dirba.add("zviews", "Saved views and editing a cell", () => {
    const v = pk("xviews", "side"), xs = ISS().slice(0, 8), ed = pk("xedit", "drop");
    const rows = xs.map((i, k) => [i.from && i.from[0] ? code(i.from[0][0]) : muted("None"), link(short(i.title)), status(SEVW[i.sev]), k === 0 ? cellEdit(ed) : who(i.owner)]);
    const tbl = `<div class="zf-edtable">${table([{ t: "Control", w: "110px" }, { t: "Operational issue" }, { t: "Severity", w: "120px" }, { t: "Owner", w: "230px" }], rows)}</div>`;
    const body = v === "side" ? `<div class="zl-wside">${savedViews(v)}<div class="ck-stack">${K.search("Find operational issues")}${tbl}</div></div>` : `${savedViews(v)}${K.search("Find operational issues")}${tbl}`;
    return page("Findings", ["Programs", "WS-X90", "Findings"], "Operational issues", btn("Create operational issue", "primary", "plus", "sm"), body); }, G);
  PA.dirba.add("zinbox", "Notifications", () => { const v = pk("xnote", "inbox");
    if (v === "inbox") return page("Overview", ["Workspace", "Inbox"], "Inbox", "", inbox(v));
    const base = frame("Overview", `${crumbs(["Workspace", "Home"])}${ph("Home")}${card("My work", `<div class="zm-strow">${(B().ptasks || []).map((t) => `<div class="zm-st zm-st-sub"><span>${esc(t[1])}</span><b class="zm-n">${esc(dd(t[4]))}</b><span class="ck-muted">${esc(t[5])}</span></div>`).join("")}</div>`)}`);
    return v === "panel" ? withPanel(base, `<aside class="ck-spanel dir-panel zf-npw">${inbox(v)}</aside>`) : base.replace("</main>", `${inbox(v)}</main>`); }, G);
  PA.dirba.add("ztime", "Schedule timeline", () => page("Overview", ["Programs", "WS-X90", "Schedule"], "Schedule", btn("Create task", "primary", "plus", "sm"), timeline(pk("xtime", "gantt"))), G);
  PA.dirba.add("zkeys", "Keyboard hints and mentions", () => page("Findings", ["Programs", "WS-X90", "Findings"], "Unmet requirement REQ-100", "", `<div class="zm-grid">${card("Row actions", keys(pk("xkeys", "menu") === "sheet" ? "menu" : pk("xkeys", "menu")))}${pk("xkeys", "menu") === "sheet" ? card("", keys("sheet")) : ""}${card("Comments", `${muted("Both comments are examples.")} ${EX}` + (B().inbox || []).map((n) => `<div class="zf-cm">${avatar(n.who)}<span>${mention(pk("xment", "chip"), n.text)}</span></div>`).join("") + `<div class="zf-comp">${mention(pk("xment", "chip"), "@Priya Raghavan can you take this one?")}</div>`)}</div>`), G);
  PA.dirba.add("zdiff", "What changed in version 2", () => page("System", ["Library", "Components", "Mission Computer"], "Mission Computer · version 2", btn("Take version 2", "primary", "", "sm"), card("Controls that change from version 1", diff(pk("xdiff", "split")))), G);
  PA.dirba.add("zstates", "Loading, failure and first run", () => page("Findings", ["Programs", "WS-X90", "Findings"], "Operational issues", "", `<div class="zf-states">${card("While it loads", loading(pk("xload", "skeleton")))}${card("When it fails", failed(pk("xerr", "banner")))}${card("Before there is any", firstRun(pk("xfirst", "art")))}</div>`), G);

  // Arranging a dashboard (rdash) is drawn on the Findings overview by mod-zzzz-v9-full.css, from the frame's data-x-rdash.
})();

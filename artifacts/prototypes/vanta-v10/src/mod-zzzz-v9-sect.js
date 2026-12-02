// About › Before & after › Board: a section overview, the mini dashboard Vanta and Drata put over each list. One screen a
// section of WS-X90 (Controls, Requirements, Evidence, Documents, Assessments, Risks, POA&M, System, Authorization): the
// numbers a reader acts on, next steps, two to four charts, then the list itself. Every number is counted from what the
// prototype records (PA.SSP, PA.SCTMD, PA.bdData, PA.riskLookup, PA.data); what it does not record says Not recorded,
// and a recorded example keeps its Example tag. The charts are the parts of mod-zzzz-v9-more.js (PA.zm), so the Board's
// picks for them apply here too. Looks in mod-zzzz-v9-sect.css. Mockups only: the prototype does not change.
(function () {
  const PA = window.PA; if (!PA || !PA.board || !PA.board.addRows || !PA.dirba || !PA.dirba._ || !PA.ckkit || !PA.zm) return;
  const K = PA.ckkit, X = PA.dirba._, Z = PA.zm;
  const { esc } = PA.h;
  const { ic, btn, status, avatar, crumbs, card, table, code, muted } = K;
  const { pk, frame, ph, link } = X;
  const EX = `<span class="zf-ex">Example</span>`;
  const TODAY = "2026-11-17";
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mlab = (m) => `${MON[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
  const B = () => PA.bdData || {};
  const cnt = (xs, f) => xs.filter(f).length;
  const pct = (a, n) => (n ? Math.round((100 * a) / n) : 0);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
  // Months in order with how many fall in each: [[label, n]].
  const months = (xs, f) => { const o = {}; xs.forEach((x) => { const v = f(x); if (v) { const m = String(v).slice(0, 7); o[m] = (o[m] || 0) + 1; } }); return Object.keys(o).sort().map((m) => [mlab(m), o[m]]); };
  const who = (n) => (n ? avatar(n) : muted("No owner"));
  const dd = (s) => (s ? Z.dd(s) + (Z.iso(s).slice(0, 4) !== "2026" ? `, ${Z.iso(s).slice(0, 4)}` : "") : "");

  // ——— The words for each recorded state ———
  const CST = [["satisfied", "Satisfied"], ["partially_satisfied", "Partially satisfied"], ["other_than_satisfied", "Other than satisfied"], ["not_assessed", "Not assessed"], ["no_evidence", "No evidence"], ["no_requirement", "No requirement"]];
  const IMP = [["implemented", "Implemented"], ["partial", "Partially implemented"], ["planned", "Planned"], ["not_implemented", "Not implemented"]];
  const EVS = [["accepted", "Accepted"], ["pending", "Waiting on a reviewer"], ["needs_revision", "Sent back"]];
  const POLS = [["accepted", "Approved"], ["pending", "In review"], ["needs_revision", "Sent back"], ["", "No document"]];
  const DET = [["satisfied", "Satisfied"], ["partially_satisfied", "Partially satisfied"], ["other_than_satisfied", "Other than satisfied"], ["not_assessed", "Not assessed"]];
  const KIND = [["hardware", "Hardware"], ["subsystem", "Subsystem"], ["software", "Software"], ["other", "Other"]];
  const CHK = [["ok", "Passing"], ["soon", "Due soon"], ["overdue", "Overdue"]];
  const word = (L, k) => (L.find((x) => x[0] === k) || [, k ? String(k).replace(/_/g, " ") : "Not recorded"])[1];
  const split3 = (L, xs, f, pre) => L.map(([k, l]) => [l, cnt(xs, (x) => (f(x) || "") === k), pre + (k || "none")]);

  // ——— One section: numbers, next steps, charts, then its list ———
  function section(o) {
    const sv = pk("cstat", "sub"), v = pk("sover", "dash"), wide = pk("swide", "2"), nx = pk("snext", "top");
    const stats = `<div class="zm-strow">${o.stats.map(([val, label, sub, icon, of]) => Z.stat(sv, val, label, sub, icon, of)).join("")}</div>`;
    const steps = o.steps.length ? Z.steps(pk("wnext", "list"), o.steps) : "";
    const grid = `<div class="zm-grid zs-grid zs-w${wide}">${o.widgets.join("")}</div>`;
    const body = nx === "side" && steps ? `<div class="zs-side">${grid}<div class="zs-rail">${steps}</div></div>` : `${nx === "top" ? steps : ""}${grid}${nx === "end" ? steps : ""}`;
    const listHead = `<div class="zs-lh"><b>${esc(o.listTitle)}</b>${K.count(o.listN)}<span class="ck-sp"></span>${K.search(`Find ${o.listTitle.toLowerCase()}`)}</div>`;
    const list = `${listHead}${o.list}<div class="zl-pg"><span class="ck-sp"></span><span class="ck-muted">1–${Math.min(o.shown, o.listN)} of ${o.listN}</span>${K.iconBtn("left", "Previous page")}${K.iconBtn("right", "Next page")}</div>`;
    const head = `${crumbs(o.crumbs)}${ph(o.title, o.action || "")}`;
    let main;
    if (v === "tabs") main = `${head}${K.tabs([["Overview"], [o.listTitle, o.listN]], "Overview")}${stats}${body}`;
    else if (v === "strip") main = `${head}${stats}${list}`;
    else if (v === "list") main = `${head}${list}`;
    else main = `${head}${stats}${body}<div class="zs-list">${list}</div>`;
    return frame(o.on, `<div class="zs zs-${v}">${main}</div>`);
  }
  const rows = (cols, xs) => table(cols, xs);
  // A card with a line under it that says what its numbers include.
  const noted = (html, note) => (note ? html.replace(/<\/section>$/, `<span class="ck-muted">${esc(note)}</span></section>`) : html);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // Each family of WS-X90's whole control baseline (PA.SSP.controls, 560): its controls and how many are satisfied.
  // On WS-X90 with the working register loaded, the baseline and each status are the register's (tailoring and results included).
  const famsAll = () => {
    const nm = {}; ((PA.SSP && PA.SSP.families) || []).forEach((x) => { nm[x.f] = x.t; }); (B().fams || []).forEach((f) => { nm[f[0]] = nm[f[0]] || f[1]; });
    const by = {}, add = (f, sat) => { const r = by[f] || (by[f] = [f, nm[f] || f, 0, 0, 0]); r[2]++; r[3]++; if (sat) r[4]++; };
    const SC = (PA.SSP && PA.SSP.controls) || [], F = PA.v3 && PA.v3.fact, base = F && PA.v3.wsx && PA.v3.wsx() && typeof PA.v3.facts.control === "function" ? F("baseline") : null;
    if (base) {
      const codes = new Set(SC.map((c) => c.c || c.code).concat(base.added || []));
      codes.forEach((code) => { const c = F("control", code); if (c && c.inBaseline) add(c.family, c.status === "satisfied"); });
    } else SC.forEach((c) => add(c.f, c.cs === "satisfied"));
    return Object.values(by);
  };
  // the working baseline's controls by implementation (they follow tailoring and Edit implementation), else the SSP's as recorded;
  // a control a layer added that the SSP holds no implementation for counts as Not recorded
  const impAll = () => {
    const F = PA.v3 && PA.v3.fact, base = F && PA.v3.wsx && PA.v3.wsx() && typeof PA.v3.facts.control === "function" ? F("baseline") : null;
    if (!base || !PA.SSP || typeof PA.SSP.ctl !== "function") return null;
    const SC = PA.SSP.controls || [], out = {}, codes = new Set(SC.map((c) => c.c || c.code).concat(base.added || []));
    codes.forEach((code) => { const c = F("control", code); if (!c || !c.inBaseline) return; const b = PA.SSP.ctl(code), k = b && b.s ? b.s : "none"; out[k] = (out[k] || 0) + 1; });
    return out;
  };
  // ——— Controls ———
  function controls() {
    // the live register's counts (they follow tailoring and status changes), else the SSP's as recorded
    const L = PA.v3 && PA.v3.fact ? PA.v3.fact("controls") : null, S = PA.SSP.counts;
    const cs = L && L.total ? { satisfied: L.satisfied, partially_satisfied: L.partially_satisfied, other_than_satisfied: L.other_than_satisfied, not_assessed: L.not_assessed, no_evidence: L.no_evidence, no_requirement: L.no_requirement } : S.controlStatus;
    const n = L && L.total ? L.total : Object.values(cs).reduce((a, b) => a + b, 0), im = impAll() || S.implementation, F = famsAll(), C = B().ctrl || [];
    const short = cs.partially_satisfied + cs.other_than_satisfied;
    const famCard = card("Satisfied by control family", `<div class="zs-fam">${F.slice().sort((a, b) => b[3] - a[3]).slice(0, 8).map(([c, nm, , inb, sat]) => `<div><span>${code(c)} ${esc(nm)}</span><i><b style="width:${pct(sat, inb)}%"></b></i><span class="zm-n">${sat} of ${inb}</span></div>`).join("")}</div><span class="ck-muted">The eight families with the most controls in WS-X90's baseline.</span>`);
    return section({ on: "Controls", crumbs: ["Programs", "WS-X90", "Controls"], title: "Controls",
      stats: [[n, "Controls", "in WS-X90's control baseline", "shield"], [cs.satisfied, "Satisfied", `${pct(cs.satisfied, n)}% of ${n}`, "check", n], [cs.no_evidence, "No evidence", `of ${n} controls`, "clip", n], [short, "Short of satisfied", `${cs.partially_satisfied} partially, ${cs.other_than_satisfied} other than satisfied`, "alert", n]],
      steps: [["list", `${plural(cs.no_requirement, "control")} ${cs.no_requirement === 1 ? "has" : "have"} no requirement`, "Map a requirement"], ["clip", `${cs.no_evidence} controls have no evidence`, "Link evidence"], ["clip2", `${cs.not_assessed} controls are not assessed`, "Add to assessment campaign"]],
      widgets: [Z.split(pk("cbreak", "bars"), "Controls by control status", CST.map(([k, l]) => [l, cs[k] || 0, "st-" + k]), "controls"), Z.split(pk("cbreak", "bars"), "Controls by implementation", IMP.concat(im.none ? [["none", "Not recorded"]] : []).map(([k, l]) => [l, im[k] || 0, "im-" + k]), "controls"), famCard],
      listTitle: "Controls", listN: n, shown: 8,
      list: rows([{ t: "Control", w: "110px" }, { t: "Title" }, { t: "Control status", w: "190px" }, { t: "Requirement", w: "120px" }, { t: "Next step", w: "200px" }], C.slice(0, 8).map(([c, nm, st, , , , next, req]) => [code(c), link(nm), status(word(CST, st)), req ? code(req) : muted("None"), next ? esc(next) : muted("None")])) });
  }

  // ——— Requirements ———
  // the working register's requirements (created, allocated and evidenced in the app), with the issues the workbook names; the
  // workbook's own set where the app's register is not loaded
  function liveReqs() {
    const F = PA.v3 && PA.v3.fact, tot = F && F("requirements"); if (!tot || !tot.total || typeof PA.v3.facts.requirement !== "function") return null;
    const W = PA.SCTMD.reqs, seen = new Set(), out = [];
    const add = (q) => { if (!q || seen.has(q.code)) return; seen.add(q.code); const w = W[q.code] || {}; out.push({ id: q.code, t: q.title, ctl: q.controls || q.ctl || [], els: q.components || q.els || [], ev: q.evidence || [], iss: w.iss || [], rk: w.rk || [] }); };
    for (let k = 1; k <= tot.total; k++) add(F("requirement", "REQ-" + String(k).padStart(3, "0")));
    (typeof PA.v3.facts.createdRequirements === "function" ? F("createdRequirements") || [] : []).forEach(add);
    return out.length ? out : null;
  }
  function requirements() {
    const S = PA.SCTMD, R = liveReqs() || Object.entries(S.reqs).map(([id, r]) => Object.assign({ id }, r)), n = R.length;
    const ev = cnt(R, (r) => r.ev && r.ev.length), al = cnt(R, (r) => r.els && r.els.length), iss = cnt(R, (r) => r.iss && r.iss.length), rk = cnt(R, (r) => r.rk && r.rk.length);
    const els = [0, 1, 2, 3].map((k) => [k === 3 ? "3 or more" : plural(k, "element"), cnt(R, (r) => (k === 3 ? (r.els || []).length >= 3 : (r.els || []).length === k)), "n-" + k]);
    const xs = R.slice().sort((a, b) => (b.iss || []).length - (a.iss || []).length).slice(0, 8);
    // By the family of the first control each maps.
    const fc = {}; R.forEach((r) => { const f = ((r.ctl || [])[0] || "").split("-")[0]; if (f) { fc[f] = fc[f] || [f, 0, 0]; fc[f][1]++; if (r.ev && r.ev.length) fc[f][2]++; } });
    const fs = Object.values(fc).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const famCard = card("Requirements with evidence by control family", `<div class="zs-fam">${fs.map(([f, c, e]) => `<div><span>${code(f)}</span><i><b style="width:${pct(e, c)}%"></b></i><span class="zm-n">${e} of ${c}</span></div>`).join("")}</div><span class="ck-muted">The family of the first control each requirement maps; the eight with the most requirements.</span>`);
    return section({ on: "Requirements", crumbs: ["Programs", "WS-X90", "Requirements"], title: "Requirements", action: btn("Create requirement", "primary", "plus", "sm"),
      stats: [[n, "Requirements", "engineering requirements of WS-X90", "list"], [ev, "With evidence", `${pct(ev, n)}% of ${n}`, "clip", n], [n - al, "Not allocated", `of ${n} requirements`, "sys", n], [iss, "Named by an operational issue", `of ${n} requirements`, "flag", n]],
      steps: [["clip", `${n - ev} requirements cite no evidence`, "Link evidence"], ["sys", `${n - al} requirements are allocated to no element`, "Allocate requirements"], ["flag", `${iss} requirements are named by an operational issue`, "Open them"]],
      widgets: [Z.split(pk("cbreak", "bars"), "Requirements by evidence", [["With evidence", ev, "y"], ["No evidence", n - ev, "none"]], "requirements"), Z.split(pk("cbreak", "bars"), "Requirements by elements allocated", els, "requirements"),
        famCard],
      listTitle: "Requirements", listN: n, shown: 8,
      list: rows([{ t: "Requirement", w: "110px" }, { t: "Title" }, { t: "Controls", w: "150px" }, { t: "Elements", w: "90px", n: 1 }, { t: "Evidence", w: "90px", n: 1 }, { t: "Issues", w: "80px", n: 1 }],
        xs.map((r) => [code(r.id), link(r.t), (r.ctl || []).slice(0, 2).map(code).join(" ") || muted("None"), `<span class="zm-n">${(r.els || []).length}</span>`, `<span class="zm-n">${(r.ev || []).length}</span>`, `<span class="zm-n">${(r.iss || []).length}</span>`])) });
  }

  // ——— Evidence ———
  function evidence() {
    // a review recorded in the working app (V3's evd.state, keyed by the same ids) stands over the recorded one
    const K3 = PA.v3k, live = K3 && K3.get ? K3.get("evd.state", {}) || {} : {}, LW = { revise: "needs_revision", pending: "pending", accepted: "accepted" };
    // evidence added in the working register (V3's evd.made) joins as waiting on a reviewer when collected since September
    const E0 = B().ev ? B().ev() : [], has = new Set(E0.map((e) => e.id));
    const made = K3 && K3.get && PA.v3.wsx && PA.v3.wsx() ? (K3.get("evd.made", []) || []).filter((m) => !has.has(m.id) && String(m.collected || m.at || "") >= "2026-09-01").map((m) => ({ id: m.id, title: m.title, kind: m.kind === "Scan" ? "Scan result" : m.kind || "Document", owner: m.owner || m.by || "", collected: m.collected || m.at, state: "pending" })) : [];
    const E = made.concat(E0).map((e) => (live[e.id] && LW[live[e.id].state] ? Object.assign({}, e, { state: LW[live[e.id].state] }) : e)), n = E.length, Q = B().requests || [];
    const kinds = [...new Set(E.map((e) => e.kind))].map((k) => [k, cnt(E, (e) => e.kind === k), "k-" + k.toLowerCase().replace(/\W+/g, "")]).sort((a, b) => b[1] - a[1]);
    const exp = (B().checks || []).find((c) => c.id === "expiring"), all = exp ? +((exp.inputs.find((x) => x[0] === "Expiring") || [, ""])[1].match(/of (\d+)/) || [, 0])[1] : 0;
    const pend = cnt(E, (e) => e.state === "pending"), back = cnt(E, (e) => e.state === "needs_revision"), ok = cnt(E, (e) => e.state === "accepted");
    return section({ on: "Evidence", crumbs: ["Programs", "WS-X90", "Evidence"], title: "Evidence", action: btn("Add evidence", "primary", "plus", "sm"),
      stats: [[n, "Recent evidence versions", all ? `of ${all + made.length} recorded, collected since September` : "collected since September", "clip"], [pend, "Waiting on a reviewer", `of ${n}`, "bell", n], [back, "Sent back", "for a new version", "alert", n], [ok, "Accepted", `${pct(ok, n)}% of ${n}`, "check", n]],
      steps: [["bell", `${pend} evidence versions wait on a reviewer`, "Review evidence"], ["alert", `${back} evidence versions were sent back`, "Open them"], exp ? ["bell", `${exp.inputs.find((x) => x[0] === "Expiring")[1]} expire within 90 days, the first on ${dd(exp.due)}`, "Renew evidence"] : null].filter(Boolean),
      widgets: [Z.split(pk("cbreak", "bars"), "Evidence by review state", split3(EVS, E, (e) => e.state, "e-"), "evidence versions"), Z.split(pk("cbreak", "bars"), "Evidence by kind", kinds, "evidence versions"),
        Z.due(pk("cdue", "cols"), months(E, (e) => e.collected), "Evidence collected by month"), Z.split(pk("cbreak", "bars"), "Recorded evidence requests by review state", split3(EVS, Q, (q) => q[5], "e-"), "recorded, of the campaign's 368 requests")],
      listTitle: "Evidence", listN: n, shown: 8,
      list: rows([{ t: "Evidence" }, { t: "Kind", w: "120px" }, { t: "Owner", w: "170px" }, { t: "Collected", w: "110px" }, { t: "Review", w: "190px" }],
        E.slice(0, 8).map((e) => [link(e.title), esc(e.kind), who(e.owner), esc(dd(e.collected)), status(word(EVS, e.state))])) });
  }

  // ——— Documents ———
  function documents() {
    // a policy written in the working register (V3's doc.made) joins as a draft, or in review once submitted
    const K3 = PA.v3k, mine = K3 && K3.get && PA.v3.wsx && PA.v3.wsx() ? (K3.get("doc.made", []) || []).filter((d) => d.kind === "policy") : [];
    const P = mine.map((d) => ["", d.title, "", "", d.title, d.state === "review" ? "pending" : "draft", "", "", "", d.by || ""]).concat(B().pol || []), X2 = B().polEx || [], n = P.length;
    const PL = POLS.slice(0, 3).concat(cnt(P, (p) => p[5] === "draft") ? [["draft", "Draft"]] : [], POLS.slice(3));
    const st = (p) => p[5] || "", ok = cnt(P, (p) => st(p) === "accepted"), back = cnt(P, (p) => st(p) === "needs_revision"), none = cnt(P, (p) => !st(p));
    const plans = card("Plans", `<div class="zs-plans">${X2.map(([c, nm, , s, ver, , nextRev]) => `<div>${code(c)}<span>${esc(nm)}</span>${EX}<span class="ck-sp"></span>${status(word(POLS, s))}<span class="ck-muted">${esc(ver)} · review ${esc(dd(nextRev))}</span></div>`).join("")}</div>`);
    return section({ on: "Documents", crumbs: ["Programs", "WS-X90", "Documents"], title: "Policies and plans", action: btn("Add document", "primary", "plus", "sm"),
      stats: [[n, "Policies", mine.length ? `one a control family, ${mine.length} written here` : "one a control family", "doc"], [ok, "Approved", `of ${n}`, "check", n], [back, "Sent back", "for a new revision", "alert", n], [none, "No document", `of ${n} policies`, "info", n]],
      steps: [["alert", `${back} policies were sent back for a new revision`, "Open them"], ["doc", `${none} policies have no document recorded`, "Add document"], ["bell", `${cnt(P, (p) => String(p[8] || "").startsWith("2027-03"))} policies are due for review in March 2027`, "View them"]],
      widgets: [Z.split(pk("cbreak", "bars"), "Policies by approval", split3(PL, P, st, "d-"), "policies"), Z.due(pk("cdue", "cols"), months(P, (p) => p[8]), "Policies due for review by month"), plans],
      listTitle: "Policies", listN: n, shown: 8,
      list: rows([{ t: "Control", w: "90px" }, { t: "Policy" }, { t: "Version", w: "120px" }, { t: "Approval", w: "150px" }, { t: "Next review", w: "120px" }, { t: "Owner", w: "170px" }],
        P.slice(0, 8).map((p) => [p[0] ? code(p[0]) : muted("None"), link(p[4] || p[1]), p[6] ? esc(p[6]) : muted("Not recorded"), status(word(PL, st(p))), p[8] ? esc(dd(p[8])) : muted("Not recorded"), p[9] ? avatar(p[9]) : muted("Not recorded")])) });
  }

  // ——— Assessments ———
  function assessments() {
    // The working register's campaigns (a campaign planned there included), monitoring checks left out; else the recorded ones.
    const C0 = (PA.data && PA.data.CAMPAIGNS) || [], AS = PA.v3e && PA.v3e.asm && PA.v3.wsx && PA.v3.wsx() ? PA.v3e.asm.assessments().filter((a) => a.kind !== "check") : null;
    const MO = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }, p2 = (v) => String(v).padStart(2, "0");
    const win = (w) => { const m = /^(\w{3}) (\d+)(?:, (\d{4}))? – (\w{3}) (\d+), (\d{4})$/.exec(w || ""); if (!m) return ["", ""]; const y2 = +m[6], y1 = m[3] ? +m[3] : MO[m[1]] > MO[m[4]] ? y2 - 1 : y2; return [`${y1}-${p2(MO[m[1]])}-${p2(m[2])}`, `${y2}-${p2(MO[m[4]])}-${p2(m[5])}`]; };
    const C = AS ? AS.map((a) => { const r = C0.find((x) => x[0] === a.name), [f, t] = a.from ? [a.from, a.to] : r ? [r[3], r[4]] : win(a.window); return [a.name, String(a.status || "").toLowerCase(), a.kind === "cyber" ? "Cyber test" : "Control assessment", f || "", t || "", a.route || ""]; }) : C0;
    // the recorded determinations, and on WS-X90 those the working assessment records objective by objective (v3.R.obj), each under
    // the results it was published in, else the campaign's draft results
    const O = AS && PA.v2 && PA.v2.get ? PA.v2.get("v3.R.obj", null) || {} : {};
    const live = [].concat(...Object.entries(O).map(([code, st]) => Object.values(st || {}).filter((o) => o && o.det).map((o) => ({ code, det: o.det, res: o.pub && o.pub.cid ? o.pub.cid : "draft", date: o.at || (o.pub && o.pub.at) || "" }))));
    const F = (PA.SCTMD.af || []).concat(live), n = F.length;
    const ots = cnt(F, (f) => f.det === "other_than_satisfied"), ps = cnt(F, (f) => f.det === "partially_satisfied"), na = cnt(F, (f) => f.det === "not_assessed");
    const act = C.filter((c) => c[1] === "active"), end = act.slice().sort((a, b) => a[4].localeCompare(b[4]))[0];
    // the campaigns the next steps name, by their routes (a campaign planned in the app has no recorded name to look up)
    const planned = C.find((c) => c[1] === "planned");
    PA.zsect = Object.assign(PA.zsect || {}, { asmSteps: { campaign: (end && end[5]) || "", plan: (planned && planned[5]) || "" } });
    const left = end ? Math.round((new Date(end[4]) - new Date(TODAY)) / 864e5) : 0;
    // The campaigns on one time line, Aug 2026 to Sep 2027.
    // The time line runs by quarter from Aug 2026 to the quarter after the last campaign ends.
    const last = C.map((c) => c[4]).filter(Boolean).sort().pop() || "2027-09-30", ticks = [];
    for (let d = new Date("2026-08-01"); ; d = new Date(d.getFullYear(), d.getMonth() + 3, 1)) { ticks.push(d); if (d.toISOString().slice(0, 10) > last) break; }
    const t0 = ticks[0], t1 = ticks[ticks.length - 1], x = (d) => (100 * (new Date(d) - t0)) / (t1 - t0), MN = Object.keys(MO);
    const gantt = card("Assessment campaigns over time", `<div class="zs-gantt">${C.filter((c) => c[3] && c[4]).map(([t, s, k, a, b]) => `<div><span>${esc(t.replace(/^WS-X90 /, ""))}</span><i><b class="zs-g-${s === "proposed" ? "planned" : s}" style="left:${x(a).toFixed(1)}%;width:${Math.max(1.5, x(b) - x(a)).toFixed(1)}%"></b><u style="left:${x(TODAY).toFixed(1)}%"></u></i></div>`).join("")}<div class="zs-gax"><span></span><span>${ticks.map((d) => `<em>${MN[d.getMonth()]} ${String(d.getFullYear()).slice(2)}</em>`).join("")}</span></div></div>`);
    return section({ on: "Assessments", crumbs: ["Programs", "WS-X90", "Assessments"], title: "Assessments", action: btn("Create assessment campaign", "primary", "plus", "sm"),
      stats: [[C.length, "Assessment campaigns", `${act.length} active, ${cnt(C, (c) => c[1] === "planned")} planned${cnt(C, (c) => c[1] === "proposed") ? `, ${cnt(C, (c) => c[1] === "proposed")} proposed` : ""}`, "clip2"], [n, "Assessment findings", `across ${new Set(F.map((f) => f.res)).size} assessment results`, "flag"], [ots + ps, "Short of satisfied", `${ots} other than satisfied`, "alert", n], [na, "Not assessed", `of ${n} findings`, "info", n]],
      steps: [["alert", `${ots} assessment findings are other than satisfied`, "Open assessment findings"], end ? ["bell", `${cap(end[0].replace(/^WS-X90 /, ""))} ends ${dd(end[4])}, in ${plural(left, "day")}`, "Open campaign"] : null, C.find((c) => c[1] === "planned") ? ["clip2", `${cap(C.find((c) => c[1] === "planned")[0].replace(/^WS-X90 /, ""))} is planned for ${dd(C.find((c) => c[1] === "planned")[3])}`, "Open plan"] : null].filter(Boolean),
      widgets: [Z.split(pk("cbreak", "bars"), "Assessment findings by determination", split3(DET, F, (f) => f.det, "st-"), "findings"), gantt, Z.due(pk("cdue", "cols"), months(F, (f) => f.date), "Assessment findings by month determined")],
      listTitle: "Assessment campaigns", listN: C.length, shown: C.length,
      list: rows([{ t: "Assessment campaign" }, { t: "Kind", w: "150px" }, { t: "Status", w: "130px" }, { t: "Start", w: "110px" }, { t: "End", w: "110px" }],
        C.map(([t, s, k, a, b]) => [link(t), esc(k), status(cap(s)), a ? esc(dd(a)) : muted("Not recorded"), b ? esc(dd(b)) : muted("Not recorded")])) });
  }

  // ——— Risks ———
  function risks() {
    // a reassessment made in the working register (V3's rassess) stands over the recorded likelihood, impact and severity
    const E3 = PA.v3e, ra = E3 && E3.get ? E3.get("rassess", {}) || {} : {}, SO = E3 && E3.u && E3.u.SEVOF;
    const R = E3 && E3.risksNow && PA.v3.wsx() ? E3.risksNow() : PA.riskLookup.all().RISKS.map((r) => { const o = ra[r.id]; if (!o || !(o.lik || o.imp)) return r; const lik = o.lik || r.lik, imp = o.imp || r.imp; return Object.assign({}, r, { lik, imp, sev: SO ? SO(lik, imp) : r.sev }); }), n = R.length;
    const isLate = E3 && E3.riskLate && E3.risksNow && PA.v3.wsx() ? E3.riskLate : (r) => r.due && Z.iso(r.due) < TODAY;
    const rsev = Z.SEVS.map(([k, l]) => [l, cnt(R, (r) => r.sev === k), k]);
    const ch = cnt(R, (r) => r.sev === "critical" || r.sev === "high"), past = cnt(R, isLate), soon = cnt(R, (r) => r.due && Z.iso(r.due) >= TODAY && Z.iso(r.due) <= "2026-12-17");
    const tc = {}; R.forEach((r) => (r.tech || []).forEach(([id, nm]) => { tc[id] = tc[id] || [id, nm, 0]; tc[id][2]++; }));
    const tops = Object.values(tc).sort((a, b) => b[2] - a[2]).slice(0, 6);
    const techCard = card("ATT&CK techniques the risks name most", `<div class="zs-fam zs-tech">${tops.map(([id, nm, c]) => `<div><span>${code(id)} ${esc(nm)}</span><i><b style="width:${pct(c, tops[0][2])}%"></b></i><span class="zm-n">${c}</span></div>`).join("")}</div>`);
    return section({ on: "Risks", crumbs: ["Programs", "WS-X90", "POA&M & risk"], title: "Risks", action: btn("Create risk", "primary", "plus", "sm"),
      stats: [[n, "Open risks", `${ch} critical or high`, "alert"], [cnt(R, (r) => !r.owner), "No owner", `of ${n} risks`, "user", n], [past, "Past their due date", `of ${n} risks`, "bell", n], [soon, "Due in the next 30 days", "by Dec 17", "cal", n]],
      steps: [["user", `${cnt(R, (r) => !r.owner)} risks have no owner`, "Assign owner"], ["bell", `${past} risks are past their due date`, "Open them"], ["alert", `${cnt(R, (r) => r.sev === "critical")} risks are critical`, "Open them"]],
      widgets: [Z.matrix(pk("cmatrix", "heat"), R), Z.split(pk("cbreak", "bars"), "Risks by severity", rsev, "risks"), Z.due(pk("cdue", "cols"), months(R, (r) => r.due && Z.iso(r.due)), "Risks by due month"), techCard],
      listTitle: "Risks", listN: n, shown: 8,
      list: rows([{ t: "Risk" }, { t: "Severity", w: "120px" }, { t: "Likelihood", w: "110px" }, { t: "Impact", w: "100px" }, { t: "Due", w: "100px" }, { t: "Owner", w: "130px" }],
        R.slice().sort((a, b) => Z.SEVS.findIndex((s) => s[0] === a.sev) - Z.SEVS.findIndex((s) => s[0] === b.sev)).slice(0, 8).map((r) => [link(r.title), status(word(Z.SEVS, r.sev)), esc(word([["low", "Low"], ["moderate", "Moderate"], ["high", "High"]], r.lik)), esc(word([["low", "Low"], ["moderate", "Moderate"], ["high", "High"]], r.imp)), r.due ? esc(dd(r.due)) : muted("No due date"), who(r.owner)])) });
  }

  // ——— POA&M ———
  function poam() {
    const d = Z.D(), P = d.P, n = P.length, prog = cnt(P, (p) => p.status === "in_progress"), done = cnt(P, (p) => p.status === "completed");
    const msCard = card("Milestones reached", `<div class="zs-ms"><div class="zs-msh"><b class="zm-n">${d.msDone} of ${d.msAll}</b><span class="ck-muted">across ${n} POA&M items</span></div><i class="zw-bar"><b style="width:${pct(d.msDone, d.msAll)}%"></b></i>${[["completed", "Completed"], ["in_progress", "In progress"], ["planned", "Planned"]].map(([k, l]) => `<div class="zs-msr"><span>${l}</span><span class="zm-n">${P.reduce((a, p) => a + cnt(p.ms, (m) => m.status === k), 0)}</span></div>`).join("")}</div>`);
    return section({ on: "Risks", crumbs: ["Programs", "WS-X90", "POA&M & risk"], title: "POA&M", action: btn("Create remediation item", "primary", "plus", "sm"),
      stats: [[n, "Remediation items", `${prog} in progress`, "list"], [done, "Completed", `of ${n}`, "check", n], [d.msDone, "Milestones reached", `of ${d.msAll}`, "flag", d.msAll], [cnt(P, (p) => !p.owner), "No owner", `of ${n} items`, "user", n]],
      steps: [["user", `${cnt(P, (p) => !p.owner)} remediation items have no owner`, "Assign owner"], ["flag", `${d.late} operational issues are past their remediate-by date`, "Open them"], ["check", d.plan ? `${d.plan.title}: ${d.plan.ms.filter((m) => m.status === "completed").length} of ${d.plan.ms.length} milestones reached` : "", "Open item"]].filter((s) => s[1]),
      widgets: [Z.split(pk("cbreak", "bars"), "Remediation items by status", d.pst.map(([l, c, k]) => [l, c, "p-" + k]), "remediation items"), msCard, Z.due(pk("cdue", "cols"), months(P, (p) => p.planned), "Remediation items by planned completion")],
      listTitle: "Remediation items", listN: n, shown: 8,
      list: rows([{ t: "Remediation item" }, { t: "Status", w: "140px" }, { t: "Milestones", w: "120px" }, { t: "Planned completion", w: "160px" }, { t: "Owner", w: "130px" }],
        P.slice().sort((a, b) => String(a.planned).localeCompare(String(b.planned))).slice(0, 8).map((p) => [link(p.title), status(word(Z.PST, p.status)), `<span class="zm-n">${cnt(p.ms, (m) => m.status === "completed")} of ${p.ms.length}</span>`, p.planned ? esc(dd(p.planned)) : muted("Not recorded"), who(p.owner)])) });
  }

  // ——— System ———
  // the working register's components inside the boundary (added, removed and edited in the app), as the workbook's
  // [code, name, kind, level, parent]; the workbook's own where the app's register is not loaded
  const KIND3 = { Hardware: "hardware", Subsystem: "subsystem", Software: "software" };
  function liveEls() {
    const F = PA.v3 && PA.v3.facts && PA.v3.facts.components; if (typeof F !== "function") return null;
    const cs = (PA.v3.fact("components") || []).filter((c) => c.boundary === "inside"); if (!cs.length) return null;
    const by = new Map(cs.map((c) => [c.code, c])), lvl = (c) => { let k = 1, p = c.parent; while (p && by.has(p) && k < 3) { k++; p = by.get(p).parent; } return k; };
    return cs.map((c) => [c.code, c.name, KIND3[c.kind] || "other", lvl(c), c.parent || null]);
  }
  function system() {
    const E = liveEls() || PA.SCTMD.els || [], n = E.length, L = B().log || [], M = B().mc || [], I = B().ints || [];
    const name = (c) => (E.find((e) => e[0] === c) || [, c])[1];
    const logCard = card("Recent changes", `<div class="zs-log">${L.slice(0, 5).map((l) => `<div><span class="zs-dot"></span><div><b>${esc(l.t)}</b>${l.ex ? ` ${EX}` : ""}<span class="ck-muted">${esc([l.sub, dd(l.when)].filter(Boolean).join(" · "))}</span></div></div>`).join("")}</div>`);
    const intCard = card("Sources", `<div class="zs-ints">${I.slice(0, 8).map((i) => `<div><b>${esc(i.name)}</b>${i.real ? "" : ` ${EX}`}<span class="ck-muted">${esc(i.use)}</span></div>`).join("")}</div>`);
    const toRev = cnt(M, (m) => m[2] === "To review");
    return section({ on: "System", crumbs: ["Programs", "WS-X90", "System"], title: "System", action: btn("Create system element", "primary", "plus", "sm"),
      stats: [[n, "System elements", "in WS-X90's tree", "sys"], [cnt(E, (e) => e[2] === "hardware"), "Hardware", `of ${n} elements`, "grid", n], [L.length, "Changes recorded", `${cnt(L, (l) => l.ex)} of them examples`, "bell"], [toRev, "Controls to review", "after Mission Computer version 2", "alert"]],
      steps: [["alert", `Mission Computer version 2 leaves ${toRev} controls to review: ${M.filter((m) => m[2] === "To review").map((m) => m[0]).join(" and ")}`, "Review version"], I.find((i) => i.real && /failed/.test(i.use)) ? ["alert", `${I.find((i) => i.real && /failed/.test(i.use)).name}: ${I.find((i) => i.real && /failed/.test(i.use)).use.replace(/^WS-X90: /, "")}`, "Open source"] : null].filter(Boolean),
      widgets: [Z.split(pk("cbreak", "bars"), "System elements by kind", split3(KIND, E, (e) => e[2], "s-"), "elements"), Z.split(pk("cbreak", "bars"), "System elements by level", [1, 2, 3].map((k) => [k === 1 ? "The system" : k === 2 ? "Subsystems' level" : "Inside a subsystem", cnt(E, (e) => e[3] === k), "n-" + k]), "elements"), logCard, intCard],
      listTitle: "System elements", listN: n, shown: 8,
      list: rows([{ t: "Code", w: "120px" }, { t: "System element" }, { t: "Kind", w: "120px" }, { t: "Inside", w: "240px" }],
        E.slice(0, 8).map(([c, nm, k, , par]) => [code(c), link(nm), esc(word(KIND, k)), par ? esc(name(par)) : muted("None")])) });
  }

  // ——— Authorization ———
  function authorization() {
    // the checks as the working model holds them on WS-X90 (taking a version that fixes the SBOM clears its check), else as recorded
    const live = PA.v3 && PA.v3.wsx && PA.v3.wsx() && PA.v3.fact ? PA.v3.fact("checks") : null;
    const G = B().gates || [], RO = B().roles || [], CK = live && live.length ? live : B().checks || [];
    const MET = { check: "Met", clock: "In progress", ring: "Not started" };
    const gcards = card("Lifecycle gates", `<div class="zs-gates">${G.map((g) => { const met = cnt(g.crit, (c) => c[3] === "check"); return `<div><div class="ck-row"><b>${esc(g.t)}</b><span class="ck-muted">${esc(g.long)}</span><span class="ck-sp"></span>${status(g.st === "in_review" ? "In review" : "Not started")}</div><i class="zw-bar"><b style="width:${pct(met, g.crit.length)}%"></b></i><div class="ck-row"><span class="zm-n">${met} of ${g.crit.length}</span><span class="ck-muted">security outcomes met</span>${EX}<span class="ck-sp"></span><span class="ck-muted">Due ${esc(dd(g.due))}</span></div><div class="zs-crit">${g.crit.map((c) => `<span class="zs-c-${c[3]}" title="${esc(c[1])}">${esc(c[0])} · ${MET[c[3]] || "Not recorded"}</span>`).join("")}</div></div>`; }).join("")}</div>`);
    const over = cnt(CK, (c) => c.state === "overdue"), pdr = G.find((g) => g.id === "pdr");
    return section({ on: "Authorization", crumbs: ["Programs", "WS-X90", "Authorization"], title: "Authorization",
      stats: [[G.length, "Lifecycle gates", `${cnt(G, (g) => g.st === "in_review")} in review`, "award"], [pdr ? cnt(pdr.crit, (c) => c[3] === "check") : 0, "PDR outcomes met", pdr ? `of ${pdr.crit.length}, an example` : "", "check", pdr ? pdr.crit.length : 0], [RO.length, "Roles held", "named in RMF's roles", "user"], [over, "Checks overdue", `of ${CK.length} automated checks`, "alert", CK.length]],
      steps: [pdr ? ["award", `PDR is in review, due ${dd(pdr.due)}`, "Open gate"] : null, ["alert", `${over} automated checks are overdue`, "Open checks"], ].filter(Boolean),
      widgets: [gcards, noted(Z.split(pk("cbreak", "bars"), "Automated checks by state", split3(CHK, CK, (c) => c.state, "c-"), "checks"), cnt(CK, (c) => c.ex) ? `${cnt(CK, (c) => c.ex)} of the ${CK.length} checks are examples.` : "")],
      listTitle: "Roles", listN: RO.length, shown: RO.length,
      list: rows([{ t: "Person", w: "200px" }, { t: "Role", w: "200px" }, { t: "Abbreviation", w: "120px" }, { t: "Does" }], RO.map(([p, r, s, does]) => [who(p), esc(r), code(s), esc(does)])) });
  }

  // ——— The Board's rows ———
  const mini = (v) => {
    const s = `<i class="zs-mb zs-mb-s"></i><i class="zs-mb zs-mb-s"></i><i class="zs-mb zs-mb-s"></i><i class="zs-mb zs-mb-s"></i>`, w = `<i class="zs-mb zs-mb-w"></i><i class="zs-mb zs-mb-w"></i>`, l = `<i class="zs-mb zs-mb-l"></i>`;
    if (v === "tabs") return `<div class="zs-mini"><div class="zs-mt"><b>Overview</b><span>List</span></div><div class="zs-m4">${s}</div><div class="zs-m2">${w}</div></div>`;
    if (v === "strip") return `<div class="zs-mini"><div class="zs-m4">${s}</div>${l}</div>`;
    if (v === "list") return `<div class="zs-mini">${l}</div>`;
    return `<div class="zs-mini"><div class="zs-m4">${s}</div><div class="zs-m2">${w}</div>${l}</div>`;
  };
  const miniW = (v) => `<div class="zs-mini"><div class="zs-m${v === "1" ? "1" : v}">${Array.from({ length: v === "1" ? 2 : +v }, () => `<i class="zs-mb zs-mb-w"></i>`).join("")}</div><i class="zs-mb zs-mb-l"></i></div>`;
  const miniN = (v) => v === "side" ? `<div class="zs-mini"><div class="zs-mside"><div class="zs-m2"><i class="zs-mb zs-mb-w"></i><i class="zs-mb zs-mb-w"></i></div><i class="zs-mb zs-mb-n"></i></div></div>` : `<div class="zs-mini">${v === "top" ? `<i class="zs-mb zs-mb-n"></i>` : ""}<div class="zs-m2"><i class="zs-mb zs-mb-w"></i><i class="zs-mb zs-mb-w"></i></div>${v === "end" ? `<i class="zs-mb zs-mb-n"></i>` : ""}</div>`;
  const GR = "Section overviews";
  PA.board.addRows([
    { id: "sover", g: GR, t: "An overview over each list", rec: "dash", scr: "sctl", snip: (k) => mini(k),
      o: [["dash", "Numbers and charts above the list (Vanta)"], ["tabs", "Overview and list as tabs (Drata)"], ["strip", "Numbers only, then the list (Linear)"], ["list", "The list alone (V3)"]] },
    { id: "swide", g: GR, t: "Charts to a row", rec: "2", scr: "sctl", snip: (k) => miniW(k),
      o: [["2", "Two (Vanta)"], ["3", "Three (Drata)"], ["1", "One, full width (new)"]] },
    { id: "snext", g: GR, t: "Where next steps sit", rec: "top", scr: "sctl", snip: (k) => miniN(k),
      o: [["top", "Above the charts (Vanta)"], ["side", "Beside the charts (Drata)"], ["end", "Under the charts (new)"]] },
  ]);

  // ——— Screens ———
  const G = "Section overviews";
  PA.dirba.add("sctl", "Controls overview", controls, G);
  PA.dirba.add("sreq", "Requirements overview", requirements, G);
  PA.dirba.add("sevi", "Evidence overview", evidence, G);
  PA.dirba.add("sdoc", "Policies and plans overview", documents, G);
  PA.dirba.add("sasm", "Assessments overview", assessments, G);
  PA.dirba.add("srsk", "Risks overview", risks, G);
  PA.dirba.add("spoam", "POA&M overview", poam, G);
  PA.dirba.add("ssys", "System overview", system, G);
  PA.dirba.add("sauth", "Authorization overview", authorization, G);
  // The requirements the Requirements overview counts as named by an operational issue, for the step that opens them.
  PA.zsect = Object.assign(PA.zsect || {}, { policiesDueIn: (m) => (B().pol || []).filter((p) => String(p[8] || "").startsWith(m)).map((p) => p[0]) });
  PA.zsect = Object.assign(PA.zsect || {}, { reqsNamedByIssue: () => { const S = PA.SCTMD, R = liveReqs() || Object.entries(S.reqs).map(([id, r]) => Object.assign({ id }, r)); return R.filter((r) => r.iss && r.iss.length).map((r) => r.id); } });
})();

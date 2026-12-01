// About › Before & after › Board: more section overviews, each drawn after one of Vanta's or Drata's own overview screens
// (studied from the research screenshots on Joe's machine; no image of theirs is copied here). The parts they use are new
// Board rows: a progress card (Vanta's Completion, Drata's gauge, Vanta's framework ring, Vanta's progress card), counts
// (Drata's boxes, Vanta's analysis summary), a breakdown (Drata's status list, Vanta's coverage rows) and a to-do list
// (Vanta's, Drata's upcoming tasks). Every number is counted from what WS-X90 records (PA.SSP, PA.SCTMD, PA.bdData,
// PA.riskLookup, PA.data); a recorded example keeps its Example tag. Looks in mod-zzzz-v9-sect2.css. Mockups only.
(function () {
  const PA = window.PA; if (!PA || !PA.board || !PA.board.addRows || !PA.dirba || !PA.dirba._ || !PA.ckkit || !PA.zm) return;
  const K = PA.ckkit, X = PA.dirba._, Z = PA.zm;
  const { esc } = PA.h;
  const { ic, btn, status, avatar, crumbs, card, table, code, muted } = K;
  const { pk, frame, ph, link } = X;
  const EX = `<span class="zf-ex">Example</span>`;
  const TODAY = "2026-11-17";
  const B = () => PA.bdData || {};
  const cnt = (xs, f) => xs.filter(f).length;
  const pct = (a, n) => (n ? Math.round((100 * a) / n) : 0);
  const iso = (s) => Z.iso(s);
  const dd = (s) => (s ? Z.dd(s) + (iso(s).slice(0, 4) !== "2026" ? `, ${iso(s).slice(0, 4)}` : "") : "");
  const days = (a, b) => Math.round((new Date(iso(b)) - new Date(iso(a))) / 864e5);
  const who = (n) => (n ? avatar(n) : muted("No owner"));
  const num = (n) => `<span class="zm-n">${n}</span>`;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // ——— Parts ———
  // Progress toward a total, with parts under it: subs [[label, done, of]].
  function progress(v, title, done, total, unit, subs, legend) {
    const p = pct(done, total);
    let body;
    if (v === "gauge") {
      const r = 40, L = Math.PI * r * 1.5, f = total ? done / total : 0;
      body = `<div class="zt-gauge"><svg viewBox="0 0 100 92" aria-hidden="true"><path class="zt-g-t" d="M21.7 78.3 A40 40 0 1 1 78.3 78.3"/><path class="zt-g-v" d="M21.7 78.3 A40 40 0 1 1 78.3 78.3" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}"/></svg><span><b class="zm-n">${p}%</b>${esc(legend || unit)}</span></div><div class="zt-gsub ck-muted">${done} of ${total} ${esc(unit)}</div>`;
    } else if (v === "ring") {
      const r = 34, C = 2 * Math.PI * r;
      body = `<div class="zt-ring"><div class="zm-donut"><svg viewBox="0 0 88 88" aria-hidden="true"><circle class="zm-arc-t" r="${r}" cx="44" cy="44"/><circle class="zm-arc zt-arc" r="${r}" cx="44" cy="44" stroke-dasharray="${((p / 100) * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 44 44)"/></svg><span><b class="zm-n">${p}%</b>${esc(legend || "done")}</span></div><div class="zm-leg zt-rleg"><span><i class="zm-c zt-c-on"></i>${esc(cap(unit))}<b class="zm-n">${done}</b></span><span><i class="zm-c zt-c-off"></i>Not yet<b class="zm-n">${total - done}</b></span></div></div>`;
    } else if (v === "bar") {
      body = `<div class="zt-pbar"><b class="zm-n zt-big">${p}%</b><i class="zt-track"><b style="width:${p}%"></b></i><div class="ck-row"><span class="ck-muted">${done} ${esc(unit)}</span><span class="ck-sp"></span><span class="ck-muted">${total} total</span></div></div>`;
    } else {
      body = `<div class="zt-comp"><div class="zt-comp-l"><span class="ck-muted">${esc(legend || cap(unit))}</span><b class="zm-n zt-big">${p}%</b><i class="zt-track"><b style="width:${p}%"></b></i><div class="ck-row"><span>${done} ${esc(unit)}</span><span class="ck-sp"></span><span class="ck-muted">${total} total</span></div></div>${subs && subs.length ? `<div class="zt-comp-r">${subs.map(([l, d, t]) => `<div class="zt-sub"><div class="ck-row"><span>${esc(l)}</span><span class="ck-sp"></span><span class="ck-muted">${d}/${t}</span></div><i class="zt-track"><b style="width:${pct(d, t)}%"></b></i><span class="ck-muted zt-sp">${pct(d, t)}%</span></div>`).join("")}</div>` : ""}</div>`;
    }
    return card(title, body, "", "zt-prog zt-prog-" + v);
  }
  // Counts a reader acts on: xs [[label, n, tone]], tone "bad" marks a problem.
  function counts(v, title, xs, meta, action) {
    let body;
    if (v === "summary") body = `${meta ? `<div class="ck-muted zt-meta">${meta}</div>` : ""}<div class="zt-sum">${xs.map(([l, n, t]) => `<div><span>${esc(l)}</span><b class="zm-n${t === "bad" ? " zt-bad" : ""}">${n}</b></div>`).join("")}</div>`;
    else if (v === "tiles") body = `<div class="zm-strow">${xs.map(([l, n]) => Z.stat("plain", n, l)).join("")}</div>`;
    else body = `<div class="zt-boxes">${xs.map(([l, n, t]) => `<div class="zt-box"><span>${esc(l)}</span><b class="zm-n${t === "bad" ? " zt-bad" : ""}">${t === "bad" && n ? `<i class="zt-warn">${ic("alert")}</i>` : ""}${n}</b></div>`).join("")}</div>`;
    return card(title, body, action || "", "zt-counts zt-counts-" + v);
  }
  // A breakdown: groups [[label, done, of, kids]], kids [[label, html]].
  function breakdown(v, title, total, groups, what) {
    let body;
    if (v === "coverage") body = `<div class="zt-cov">${groups.map(([l, d, t, kids], k) => `<div class="zt-cov-g${k === 0 && kids && kids.length ? " open" : ""}"><div class="zt-cov-h">${ic(k === 0 && kids && kids.length ? "chev" : "right")}<b>${esc(l)}</b><span class="ck-sp"></span><span class="ck-muted">${d} of ${t} ${esc(what)}</span><span class="zt-pie" style="--p:${pct(d, t)}"></span><span class="zm-n">${pct(d, t)}%</span></div>${k === 0 && kids ? kids.map(([kl, kh]) => `<div class="zt-cov-k"><span>${esc(kl)}</span><span class="ck-sp"></span>${kh}</div>`).join("") : ""}</div>`).join("")}</div>`;
    else if (v === "bars") return Z.split("bars", title, groups.map(([l, d, , , k]) => [l, d, k || "y"]), what);
    else body = `<div class="zt-stl"><div class="zt-stl-t"><b>${esc(total[0])}</b><b class="zm-n">${total[1]}</b></div>${groups.map(([l, d, t]) => `<div><span>${esc(l)}</span><span class="zm-n">${t == null ? d : `${d} / ${t}`}</span></div>`).join("")}</div>`;
    return card(title, body, "", "zt-brk zt-brk-" + v);
  }
  // A to-do list: xs [[kind, title, due, done]].
  function todo(v, title, xs, action, ex) {
    const dueTxt = (d) => { if (!d) return muted("No due date"); const n = days(TODAY, d); return n < 0 ? `<span class="zt-late">${v === "drata" ? `Past due ${-n} day${n === -1 ? "" : "s"}` : `Due ${esc(dd(d))}`}</span>` : `<span class="ck-muted">Due ${esc(dd(d))}</span>`; };
    let body;
    if (v === "drata") body = `<div class="zt-up">${xs.map(([k, t, d]) => `<div><span class="ck-muted">${esc(k)}</span><b>${esc(t)}</b>${dueTxt(d)}${ic("right")}</div>`).join("")}</div>`;
    else body = `<div class="zt-todo">${xs.map(([k, t, d, done]) => `<div><i class="zt-ck${done ? " on" : ""}"></i><b>${esc(t)}</b><span class="ck-muted">${esc(k)}</span><span class="ck-sp"></span>${days(TODAY, d || TODAY) < 0 ? `<span class="zt-late">${ic("cal")}Due ${esc(dd(d))}</span>` : `<span class="ck-muted">${ic("cal")}${d ? `Due ${esc(dd(d))}` : "No due date"}</span>`}</div>`).join("")}</div>`;
    return card(title, body + (ex ? `<p class="ck-muted zt-cap">${EX} due dates: WS-X90 records none for an evidence request.</p>` : ""), action || "", "zt-todo-c zt-todo-" + v);
  }
  // Drata's posture: one bar, the counts under each part.
  const posture = (title, xs) => card(title, `<div class="zm-leg">${xs.map(([l, , k]) => `<span><i class="zm-c zm-c-${k}"></i>${esc(l)}</span>`).join("")}</div><div class="zt-post">${xs.filter((x) => x[1]).map(([l, n, k]) => `<div style="flex:${n}"><i class="zm-c zm-c-${k}"></i><span class="zm-n">${n}</span></div>`).join("")}</div>`);
  // Vanta's top categories: a stacked bar a row. rows [[label, [[n, key]]]].
  const stacked = (title, sub, rows, legend) => { const max = Math.max(1, ...rows.map(([, p]) => p.reduce((a, [n]) => a + n, 0))); return card(title, `${sub ? `<p class="ck-muted zt-cap">${esc(sub)}</p>` : ""}<div class="zt-stk">${rows.map(([l, parts]) => `<div><span>${l}</span><i>${parts.filter((p) => p[0]).map(([n, k]) => `<b class="zm-c zm-c-${k}" style="width:${((100 * n) / max).toFixed(1)}%" title="${n}"></b>`).join("")}</i><span class="zm-n">${parts.reduce((a, [n]) => a + n, 0)}</span></div>`).join("")}</div><div class="zm-leg">${legend.map(([l, k]) => `<span><i class="zm-c zm-c-${k}"></i>${esc(l)}</span>`).join("")}</div>`); };
  // Facts under a record's title, as Drata's audit and test pages put them.
  const facts = (xs) => `<div class="zt-facts">${xs.map(([l, v]) => `<div><span class="ck-muted">${esc(l)}</span><span>${v}</span></div>`).join("")}</div>`;
  const cap = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const pkp = () => pk("spro", "completion"), pkc = () => pk("scount", "boxes"), pkb = () => pk("sbrk", "status"), pkt = () => pk("stodo", "vanta");

  // ——— Recorded data ———
  const CST = [["satisfied", "Satisfied"], ["partially_satisfied", "Partially satisfied"], ["other_than_satisfied", "Other than satisfied"], ["not_assessed", "Not assessed"], ["no_evidence", "No evidence"], ["no_requirement", "No requirement"]];
  const word = (L, k) => (L.find((x) => x[0] === k) || [, k ? String(k).replace(/_/g, " ") : "Not recorded"])[1];
  const EVS = [["accepted", "Accepted"], ["pending", "Waiting on a reviewer"], ["needs_revision", "Sent back"]];
  const ctl = () => { const cs = PA.SSP.counts.controlStatus, n = Object.values(cs).reduce((a, b) => a + b, 0), assessed = cs.satisfied + cs.partially_satisfied + cs.other_than_satisfied; return { cs, n, req: n - cs.no_requirement, ev: n - cs.no_requirement - cs.no_evidence, assessed }; };

  // ——— Screens ———
  // 1. Controls, as Vanta's Controls page: two cards over the list.
  function vControls() {
    const c = ctl(), C = B().ctrl || [];
    const main = `${crumbs(["Programs", "WS-X90", "Controls"])}${ph("Controls", `${btn("More", "secondary", "", "sm")}${btn("Map a requirement", "primary", "plus", "sm")}`)}
      <div class="zt-two">${Z.split("donut", "Control status", CST.map(([k, l]) => [l, c.cs[k] || 0, "st-" + k]), "controls")}${progress(pkp(), "Completion", c.cs.satisfied, c.n, "controls satisfied", [["Requirement mapped", c.req, c.n], ["Evidence linked", c.ev, c.n], ["Assessed", c.assessed, c.n]], "Controls satisfied")}</div>
      <div class="ck-row zt-filters">${K.search("Find controls")}${["Family", "Control status", "Requirement", "Next step"].map((f) => K.select(f)).join("")}</div>
      ${table([{ t: "Control", w: "110px" }, { t: "Title" }, { t: "Control status", w: "190px" }, { t: "Requirement", w: "120px" }, { t: "Next step", w: "220px" }], C.slice(0, 7).map(([cd, nm, st, , , , next, req]) => [code(cd), link(nm), status(word(CST, st)), req ? code(req) : muted("None"), next ? esc(next) : muted("None")]))}`;
    return frame("Controls", main);
  }
  // 2. Controls by family, as Vanta's Home: a progress card a family, then a breakdown.
  // Each family of WS-X90's whole control baseline (PA.SSP.controls, 560): its controls and how many are satisfied.
  const famsAll = () => { const nm = {}; ((PA.SSP && PA.SSP.families) || []).forEach((x) => { nm[x.f] = x.t; }); (B().fams || []).forEach((f) => { nm[f[0]] = nm[f[0]] || f[1]; }); const by = {}; ((PA.SSP && PA.SSP.controls) || []).forEach((c) => { const r = by[c.f] || (by[c.f] = [c.f, nm[c.f] || c.f, 0, 0, 0]); r[2]++; r[3]++; if (c.cs === "satisfied") r[4]++; }); return Object.values(by); };
  function vFamilies() {
    const F = famsAll().sort((a, b) => b[3] - a[3]), C = B().ctrl || [];
    const cardsH = `<div class="zt-cards3">${F.slice(0, 6).map(([cd, nm, , inb, sat]) => progress("bar", `${cd} ${nm}`, sat, inb, "controls satisfied")).join("")}</div>`;
    const groups = F.map(([cd, nm, , inb, sat]) => [`${cd} ${nm}`, sat, inb, ((ks) => ks.concat(ks.length ? [[`${ks.length} of the family's ${inb} controls are recorded here`, ""]] : []))(C.filter((r) => r[0].split("-")[0] === cd).map(([c2, n2, st]) => [`${c2} ${n2}`, status(word(CST, st))]))]);
    const main = `${crumbs(["Programs", "WS-X90", "Controls"])}${ph("Control families", btn("View all controls", "secondary", "", "sm"))}
      <div class="zt-h2"><b>Control readiness</b><span class="ck-muted">${F.length} families in WS-X90's baseline</span></div>${cardsH}
      ${breakdown(pkb() === "status" ? "coverage" : pkb(), "Breakdown by family", ["Controls in baseline", F.reduce((a, f) => a + f[3], 0)], groups.slice(0, 9), "satisfied")}`;
    return frame("Controls", main);
  }
  // 3. An assessment campaign, as Drata's audit page: facts, a request summary, a to-do list, then the requests.
  function dAudit() {
    const Q = B().requests || [], camp = ((PA.data && PA.data.CAMPAIGNS) || []).find((c) => /Expanded/.test(c[0])) || ["WS-X90 Expanded Control Set Assessment", "active", "Control assessment", "2026-09-14", "2026-11-20"];
    const st = (r) => r[5];
    const open = Q.filter((r) => st(r) !== "accepted").sort((a, b) => String(a[10]).localeCompare(String(b[10])));
    const side = `<div class="zt-fside"><b>Status</b>${EVS.map(([k, l]) => `<span><i class="zl-box"></i>${esc(l)}<span class="zm-n">${cnt(Q, (r) => st(r) === k)}</span></span>`).join("")}<b>Kind</b>${["Document", "Test record", "Dataset"].map((k) => `<span><i class="zl-box"></i>${esc(k)}<span class="zm-n">${cnt(Q, (r) => r[7] === k)}</span></span>`).join("")}</div>`;
    const main = `${crumbs(["Programs", "WS-X90", "Assessments"])}${ph(camp[0], `${btn("Package downloads", "secondary", "", "sm")}${btn("Publish assessment results", "primary", "", "sm")}`)}
      ${facts([["Kind", esc(camp[2])], ["Period", `${esc(dd(camp[3]))} – ${esc(dd(camp[4]))}`], ["Lead assessor", avatar("D. Okafor")], ["Status", status("Active")]])}
      <div class="zt-two">${Z.split("donut", "Evidence requests", EVS.map(([k, l]) => [l, cnt(Q, (r) => st(r) === k), "e-" + k]), "requests")}${todo(pkt(), "To-do list", open.slice(0, 5).map((r) => [r[1], st(r) === "needs_revision" ? "Resubmit evidence" : "Review evidence", r[10]]), "", true)}</div>
      <p class="ck-muted zt-cap">${Q.length} of the campaign's 368 evidence requests are recorded here; their due dates are ${EX}, since WS-X90 records none for a request.</p>
      <div class="zl-wside">${side}<div class="ck-stack">${K.search("Find evidence requests")}${table([{ t: "Control", w: "110px" }, { t: "Evidence request" }, { t: "Status", w: "190px" }, { t: "Kind", w: "120px" }, { t: "Due", w: "90px" }], Q.slice(0, 8).map((r) => [code(r[1]), link(r[3]), status(word(EVS, st(r))), esc(r[7]), `${esc(dd(r[10]))} ${EX}`]))}</div></div>`;
    return frame("Assessments", main);
  }
  // 4. Risks, as Drata's Risk Insights and Vanta's risk report.
  function dRisks() {
    const R = PA.riskLookup.all().RISKS, n = R.length;
    const past = cnt(R, (r) => r.due && iso(r.due) < TODAY), soon = cnt(R, (r) => r.due && iso(r.due) >= TODAY && iso(r.due) <= "2026-12-17"), later = cnt(R, (r) => r.due && iso(r.due) > "2026-12-17"), none = cnt(R, (r) => !r.due);
    const sev = Z.SEVS.map(([k, l]) => [l, cnt(R, (r) => r.sev === k), k]);
    const tc = {}; R.forEach((r) => (r.tech || []).forEach(([id, nm]) => { tc[id] = tc[id] || { id, nm, s: {} }; tc[id].s[r.sev] = (tc[id].s[r.sev] || 0) + 1; }));
    const tops = Object.values(tc).map((t) => [t, Object.values(t.s).reduce((a, b) => a + b, 0)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const named = cnt(R, (r) => r.tech && r.tech.length);
    const main = `${crumbs(["Programs", "WS-X90", "POA&M & risk"])}${ph("Risk insights", btn("Download insights", "secondary", "", "sm"))}
      <div class="zt-wide">${progress(pkp() === "completion" ? "gauge" : pkp(), "Risks that name a threat", named, n, "risks name an ATT&CK technique", null, "name a technique")}${counts(pkc(), "Due dates", [["Past due", past, "bad"], ["Due in 30 days", soon], ["Due later", later], ["No due date", none]])}</div>
      ${posture("Risks by severity", sev)}
      <div class="zm-grid">${Z.matrix(pk("cmatrix", "heat"), R)}${stacked("ATT&CK techniques the risks name most", "Risks naming each technique, by severity.", tops.map(([t]) => [`${code(t.id)} ${esc(t.nm)}`, Z.SEVS.map(([k]) => [t.s[k] || 0, k])]), Z.SEVS.map(([k, l]) => [l, k]))}</div>`;
    return frame("Risks", main);
  }
  // 5. Evidence, as Vanta's Tests page: a progress card with its kinds, what needs attention, then the list.
  function vEvidence() {
    const E = B().ev ? B().ev() : [], n = E.length, ok = cnt(E, (e) => e.state === "accepted");
    const kinds = [...new Set(E.map((e) => e.kind))].map((k) => [k, cnt(E, (e) => e.kind === k && e.state === "accepted"), cnt(E, (e) => e.kind === k)]).sort((a, b) => b[2] - a[2]);
    const exp = (B().checks || []).find((c) => c.id === "expiring");
    const att = card("Evidence that needs attention", `<div class="zt-att">${[["alert", "Sent back", cnt(E, (e) => e.state === "needs_revision"), "zt-bad"], ["bell", "Waiting on a reviewer", cnt(E, (e) => e.state === "pending"), ""], exp ? ["cal", "Expiring within 90 days", exp.inputs.find((x) => x[0] === "Expiring")[1], ""] : null].filter(Boolean).map(([i, l, v, c]) => `<div><span class="${c}">${ic(i)}</span><span>${esc(l)}</span><span class="ck-sp"></span><span class="zm-n">${esc(v)}</span></div>`).join("")}</div>`);
    const main = `${crumbs(["Programs", "WS-X90", "Evidence"])}${ph("Evidence", btn("Add evidence", "primary", "plus", "sm"))}
      ${K.tabs([["Recent versions", n], ["By requirement"]], "Recent versions")}
      <div class="zt-two zt-two-w">${progress(pkp(), "Evidence accepted", ok, n, "versions accepted", kinds, "Accepted")}${att}</div>
      <div class="ck-row zt-filters">${K.search("Find evidence")}${["Kind", "Owner", "Review", "Requirement"].map((f) => K.select(f)).join("")}</div>
      ${table([{ t: "Evidence" }, { t: "Owner", w: "170px" }, { t: "Review", w: "190px" }, { t: "Collected", w: "110px" }], E.slice(0, 6).map((e) => [`<span class="zt-t2">${link(e.title)}<span class="zt-chips"><span class="zt-chip">${esc(e.kind)}</span>${(e.req && e.req[0]) ? `<span class="zt-chip">${esc(e.req[0])}</span>` : ""}</span></span>`, who(e.owner), status(word(EVS, e.state)), esc(dd(e.collected))]))}`;
    return frame("Evidence", main);
  }
  // 6. A check, as Drata's test page: facts, Fix, Track and Manage, details, the latest result and its runs.
  function dCheck() {
    const c = (B().checks || []).find((x) => x.id === "scan");
    if (!c) return frame("Authorization", ph("Check"));
    const late = days(c.due, TODAY), inprog = cnt(c.hist || [], (h) => h[3] === "in_progress");
    const STW = { overdue: "Overdue", soon: "Due soon", ok: "Passing" };
    const next = card("Next steps", `<div class="zt-fix"><div class="zt-fbox"><b>Fix</b><span class="ck-muted">${esc(c.fix[0])}</span>${link("Open the program tailoring")}</div><div class="zt-ftwo"><div class="zt-fbox"><b>Track</b><span>Days overdue</span><b class="zm-n zt-bad zt-big">${late > 0 ? `<i class="zt-warn">${ic("alert")}</i>` : ""}${Math.max(0, late)}</b><span class="ck-muted">since ${esc(dd(c.due))}</span></div><div class="zt-fbox"><b>Manage</b><span>Runs in progress</span><b class="zm-n zt-big">${inprog}</b><span class="ck-row">${link("View runs")}${link("Create task")}</span></div></div></div>`);
    const det = card("Details", `<div class="zt-kv"><span class="ck-muted">Description</span><span>${esc(c.desc)}</span>${c.inputs.map(([k, v]) => `<span class="ck-muted">${esc(k)}</span><span>${v}</span>`).join("")}</div>`, btn("View instructions", "secondary", "", "sm"));
    const runs = card("Runs", table([{ t: "Run" }, { t: "Started", w: "110px" }, { t: "Due", w: "100px" }, { t: "Status", w: "140px" }, { t: "Owner", w: "170px" }], (c.hist || []).map(([t, a, b, s, o]) => [esc(t), esc(dd(a)), esc(dd(b)), status(s === "completed" ? "Completed" : s === "in_progress" ? "In progress" : cap(s)), who(o)])), btn("View history", "secondary", "", "sm"));
    const main = `${crumbs(["Programs", "WS-X90", "Automated checks"])}${ph(c.name, `${link("Go to evidence")}${btn("Run now", "secondary", "", "sm")}`)}
      ${facts([["Latest result", status(STW[c.state] || c.state)], ["Due", esc(dd(c.due))], ["Category", esc(c.cat)], ["Controls", c.ctl.map(code).join(" ")], ["Owner", who(c.owner)]])}
      ${K.tabs([["Overview"], ["Failing items", c.fail], ["Controls", c.ctl.length], ["History", (c.hist || []).length]], "Overview")}
      <div class="zt-two">${next}${det}</div>
      ${card("Latest result", `<div class="ck-row">${status(STW[c.state])}<span class="ck-muted">${esc(c.line)}</span></div>${(c.items || []).map((it) => `<div class="zt-item">${ic("alert")}<span>${esc(it.t)}</span><span class="ck-sp"></span>${it.due ? `<span class="ck-muted">Due ${esc(dd(it.due))}</span>` : ""}</div>`).join("")}`)}
      ${runs}`;
    return frame("Authorization", main);
  }
  // 7. WS-X90 insights, as Drata's Dashboard: readiness, check trends, donuts, a task forecast and upcoming tasks.
  function dInsights() {
    const c = ctl(), CK = B().checks || [], P = B().pol || [], R = PA.riskLookup.all().RISKS, T = B().tasks || [], I = B().ints || [], Q = B().requests || [], G = (B().gates || []).find((g) => g.id === "pdr");
    const ready = card("Readiness overview", `<div class="zt-cards3">${[["Control baseline", c.cs.satisfied, c.n, "controls satisfied", ""], G ? ["PDR security outcomes", cnt(G.crit, (x) => x[3] === "check"), G.crit.length, "outcomes met", EX] : null, ["Evidence requests", cnt(Q, (r) => r[5] === "accepted"), Q.length, "recorded requests accepted", `<span class="ck-muted">${Q.length} of the campaign's 368 requests are recorded</span>`]].filter(Boolean).map(([t, d, of, u, tag]) => `<div class="zt-rd"><b>${esc(t)}</b>${tag}<i class="zt-track"><b style="width:${pct(d, of)}%"></b></i><span class="ck-muted">Readiness</span><div class="ck-row"><span class="zm-n">${pct(d, of)}%</span><span class="ck-muted">${d} of ${of} ${esc(u)}</span></div></div>`).join("")}</div>`);
    const cats = [...new Set(CK.map((x) => x.cat))].map((k) => [k, CK.filter((x) => x.cat === k).reduce((a, x) => a + x.fail, 0), cnt(CK, (x) => x.cat === k)]);
    const trend = card("Automated checks", `<span class="ck-muted">Failing items</span><b class="zm-n zt-bad zt-big">${cats.reduce((a, x) => a + x[1], 0)}</b>${table([{ t: "Category" }, { t: "Checks", n: 1, w: "80px" }, { t: "Failing items", n: 1, w: "120px" }], cats.map(([k, f, n]) => [esc(k), num(n), `<span class="zm-n${f ? " zt-bad" : ""}">${f}</span>`]))}<span class="ck-muted">${cnt(CK, (x) => x.ex)} of the ${CK.length} checks are examples.</span>`);
    const pol = Z.split("donut", "Policies", [["Approved", cnt(P, (p) => p[5] === "accepted"), "d-accepted"], ["In review", cnt(P, (p) => p[5] === "pending"), "d-pending"], ["Sent back", cnt(P, (p) => p[5] === "needs_revision"), "d-needs_revision"], ["No document", cnt(P, (p) => !p[5]), "d-none"]], "policies");
    const rsk = Z.split("donut", "Risk severity", Z.SEVS.map(([k, l]) => [l, cnt(R, (r) => r.sev === k), k]), "risks");
    const open = T.filter((t) => !["completed", "cancelled"].includes(t.s)).sort((a, b) => a.b.localeCompare(b.b));
    const mo = {}; open.forEach((t) => { const m = t.b.slice(0, 7); mo[m] = (mo[m] || 0) + 1; });
    const fc = card("Task forecast", `${Z.due("cols", Object.keys(mo).sort().map((m) => [`${MON[+m.slice(5) - 1]}`, mo[m]]), "").replace(/^<section class="ck-card[^"]*">(<div class="ck-card-h">.*?<\/div>)?/, "").replace(/<\/section>$/, "")}<div class="zt-h3">Upcoming tasks</div><span class="ck-muted">Open, by due date</span>${todo("drata", "", open.slice(0, 3).map((t) => ["Task", t.t, t.b])).replace(/^<section class="ck-card[^"]*">/, "").replace(/<\/section>$/, "")}`, btn("View all tasks", "secondary", "", "sm"));
    const real = I.filter((i) => i.real), failed = cnt(real, (i) => /failed/.test(i.use));
    const small = (t, l, n, of) => card(t, `<span class="ck-muted">${esc(l)}</span><b class="zm-n zt-big${n ? " zt-bad" : ""}">${n}</b><hr class="zt-hr"><span class="ck-muted">Out of ${of} total</span>`);
    const main = `${crumbs(["Programs", "WS-X90"])}${ph("WS-X90 insights")}${K.tabs([["Insights"], ["All programs"]], "Insights")}
      <div class="zt-dash"><div class="zt-dmain">${ready}<div class="zt-dgrid">${trend}<div class="zt-dcol">${pol}${small("Sources", "Failed", failed, real.length)}</div><div class="zt-dcol">${rsk}${small("Roles", "Not held", 0, B().roles ? B().roles.length : 0)}</div></div></div><div class="zt-drail">${fc}</div></div>`;
    return frame("Overview", main);
  }
  // 8. Requirements, as Vanta's contract commitments: an analysis summary, All and Needs attention, then a card each.
  function vRequirements() {
    const R = Object.entries(PA.SCTMD.reqs).map(([id, r]) => Object.assign({ id }, r)), n = R.length;
    const ev = (r) => r.ev && r.ev.length, al = (r) => r.els && r.els.length;
    const cov = cnt(R, (r) => ev(r) && al(r)), gap = cnt(R, (r) => !ev(r) && !al(r)), part = n - cov - gap;
    const need = R.filter((r) => !(ev(r) && al(r)) || (r.iss && r.iss.length)).sort((a, b) => (b.iss || []).length - (a.iss || []).length);
    const one = (r) => `<div class="zt-rq"><div class="ck-row"><b>${esc(r.t)}</b><span class="ck-sp"></span>${K.iconBtn("chev", "Collapse")}${K.iconBtn("dot", "More")}</div><span class="ck-muted">${esc(r.id)} · ${(r.ctl || []).join(", ") || "No control"}</span><div class="ck-row zt-chips">${status(ev(r) && al(r) ? "Covered" : !ev(r) && !al(r) ? "Gap" : "Partly covered")}${(r.iss || []).length ? `<span class="zt-chip zt-chip-bad">${ic("flag")}${(r.iss || []).length} operational issue${(r.iss || []).length === 1 ? "" : "s"}</span>` : ""}</div>${r.st ? `<p>${esc(r.st)}</p>` : `<p class="ck-muted">No statement recorded.</p>`}<div class="zt-rqcov"><b>Program coverage</b><span>${ev(r) ? `${r.ev.length} evidence version${r.ev.length === 1 ? "" : "s"}` : "No evidence"} · ${al(r) ? `allocated to ${r.els.length} element${r.els.length === 1 ? "" : "s"}` : "not allocated"}${(r.rk || []).length ? ` · ${r.rk.length} risk` : ""}</span></div></div>`;
    const main = `${crumbs(["Programs", "WS-X90", "Requirements"])}${ph("Requirements", btn("Create requirement", "primary", "plus", "sm"))}
      ${counts(pkc() === "boxes" ? "summary" : pkc(), "Coverage summary", [["Gap", gap, "bad"], ["Partly covered", part], ["Covered", cov]], `${n} requirements · covered means evidence linked and allocated to an element`)}
      <div class="ck-row"><b class="zt-h2">Requirements</b></div>
      <div class="ck-row">${K.tabs([["All", n], ["Needs attention", need.length]], "Needs attention")}<span class="ck-sp"></span><span class="ck-muted">Sort by</span>${K.select("Operational issues")}</div>
      <div class="ck-row zt-filters">${["Coverage", "Control", "Element", "Issues"].map((f) => K.select(f)).join("")}</div>
      <div class="zt-rqs">${need.slice(0, 3).map(one).join("")}</div>`;
    return frame("Requirements", main);
  }
  // 9. POA&M, as Vanta's access reviews: a severity donut and a to-do list over the list.
  function vPoam() {
    const P = PA.riskLookup.all().POAM, rank = (p) => Math.min(...(p.issues || []).map((i) => Z.SEVS.findIndex((s) => s[0] === i.sev)).concat([9]));
    const worst = (p) => (Z.SEVS[rank(p)] || [""])[0];
    const sev = Z.SEVS.map(([k, l]) => [l, cnt(P, (p) => worst(p) === k), k]).concat([["No issue", cnt(P, (p) => !worst(p)), "none"]]).filter((x) => x[1]);
    const up = P.filter((p) => p.status !== "completed" && p.planned && iso(p.planned) >= TODAY).sort((a, b) => iso(a.planned).localeCompare(iso(b.planned)));
    const main = `${crumbs(["Programs", "WS-X90", "POA&M & risk"])}${ph("POA&M & risk", "")}${K.tabs([["POA&M plans"], ["Remediation items", P.length], ["Risks"]], "Remediation items")}
      <div class="zt-two">${Z.split(pk("cbreak", "bars") === "bars" ? "donut" : pk("cbreak", "bars"), "Remediation items by severity", sev, "items")}${todo(pkt(), "Coming up", up.slice(0, 5).map((p) => ["Planned completion", p.title, iso(p.planned)]))}</div>
      <div class="ck-row zt-filters">${K.search("Find remediation items")}${K.select("Owner")}${K.select("Status")}<span class="ck-sp"></span>${btn("Create remediation item", "primary", "plus", "sm")}</div>
      ${table([{ t: "Remediation item" }, { t: "Owner", w: "140px" }, { t: "Milestones", w: "110px" }, { t: "Planned completion", w: "160px" }, { t: "Status", w: "140px" }], P.slice().sort((a, b) => rank(a) - rank(b)).slice(0, 6).map((p) => [`<span class="zt-t2">${link(p.title)}<span class="ck-muted">${(p.issues || []).length} operational issue${(p.issues || []).length === 1 ? "" : "s"}</span></span>`, who(p.owner), num(`${cnt(p.ms, (m) => m.status === "completed")} of ${p.ms.length}`), p.planned ? esc(dd(p.planned)) : muted("Not recorded"), status(word(Z.PST, p.status))]))}`;
    return frame("Risks", main);
  }

  // ——— The Board's rows ———
  const T = (f) => (k) => { try { return `<div class="zm-th">${f(k)}</div>`; } catch (e) { return ""; } };
  const GR = "Section overviews";
  PA.board.addRows([
    { id: "spro", g: GR, t: "A progress card", rec: "completion", scr: "tctl", snip: T((k) => { const c = ctl(); return progress(k, "Completion", c.cs.satisfied, c.n, "controls satisfied", [["Requirement mapped", c.req, c.n], ["Evidence linked", c.ev, c.n]], "Controls satisfied"); }),
      o: [["completion", "Percent, bar and its parts (Vanta Controls)"], ["gauge", "A gauge (Drata Risk Insights)"], ["ring", "A ring (Vanta framework)"], ["bar", "Percent and a bar (Vanta Home)"]] },
    { id: "scount", g: GR, t: "Counts that need action", rec: "boxes", scr: "trsk", snip: T((k) => { const R = PA.riskLookup.all().RISKS; return counts(k, "Due dates", [["Past due", cnt(R, (r) => r.due && iso(r.due) < TODAY), "bad"], ["Due in 30 days", cnt(R, (r) => r.due && iso(r.due) >= TODAY && iso(r.due) <= "2026-12-17")], ["Due later", cnt(R, (r) => r.due && iso(r.due) > "2026-12-17")]]); }),
      o: [["boxes", "Boxes (Drata Vendor Insights)"], ["summary", "Numbers in one card (Vanta Commitments)"], ["tiles", "Separate tiles (V3)"]] },
    { id: "sbrk", g: GR, t: "A breakdown", rec: "status", scr: "tfam", snip: T((k) => { const F = (B().fams || []).slice(0, 4); return breakdown(k, "Satisfied by family", ["Controls in baseline", F.reduce((a, f) => a + f[3], 0)], F.map(([cd, nm, , inb, sat]) => [`${cd} ${nm}`, sat, inb, []]), "satisfied"); }),
      o: [["status", "A list of counts (Drata Lifecycle status)"], ["coverage", "Rows with a share, opening (Vanta Coverage)"], ["bars", "Bars (Canvas Kit)"]] },
    { id: "stodo", g: GR, t: "A to-do list", rec: "vanta", scr: "taud", snip: T((k) => todo(k, "To-do list", (B().requests || []).filter((r) => r[5] !== "accepted").slice(0, 3).map((r) => [r[1], r[5] === "needs_revision" ? "Resubmit evidence" : "Review evidence", r[10]]), "", true)),
      o: [["vanta", "Checkbox, title, due (Vanta Access reviews)"], ["drata", "Upcoming, past due in red (Drata Dashboard)"]] },
  ]);

  const G = "Section overviews, as Vanta and Drata draw them";
  PA.dirba.add("tctl", "Controls, as Vanta's Controls page", vControls, G);
  PA.dirba.add("tfam", "Control families, as Vanta's Home", vFamilies, G);
  PA.dirba.add("taud", "An assessment, as Drata's audit page", dAudit, G);
  PA.dirba.add("trsk", "Risk insights, as Drata's and Vanta's", dRisks, G);
  PA.dirba.add("tevi", "Evidence, as Vanta's Tests page", vEvidence, G);
  PA.dirba.add("tchk", "A check, as Drata's test page", dCheck, G);
  PA.dirba.add("tins", "WS-X90 insights, as Drata's Dashboard", dInsights, G);
  PA.dirba.add("treq", "Requirements, as Vanta's commitments", vRequirements, G);
  PA.dirba.add("tpoam", "POA&M, as Vanta's access reviews", vPoam, G);
})();

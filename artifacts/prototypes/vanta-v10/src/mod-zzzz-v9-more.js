// About › Before & after › Board: more of Vanta's and Drata's parts, each a Board row with the other ways beside it, and the
// screens that use them. Charts and numbers (a count split by kind, a headline number, work due by month, likelihood and
// impact), lists and boards (how a list is seen, quick filters with counts, group headers, a card on a board, paging), and
// work (a plan's checklist, next steps). Every number is counted from WS-X90's recorded operational issues, risks and POA&M
// items (PA.riskLookup); nothing is made up. Looks in mod-zzzz-v9-more.css. Mockups only: the prototype does not change.
(function () {
  const PA = window.PA; if (!PA || !PA.board || !PA.board.addRows || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const K = PA.ckkit, X = PA.dirba._;
  const { esc } = PA.h;
  const { ic, btn, status, avatar, crumbs, card, table, code, muted } = K;
  const { pk, frame, ph, link } = X;

  // ——— Recorded data, counted ———
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = (s) => (s instanceof Date ? `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}` : String(s)).slice(0, 10);
  const dd = (s) => { const d = new Date(iso(s) + "T12:00:00Z"); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; };
  const SEVS = [["critical", "Critical"], ["high", "High"], ["moderate", "Moderate"], ["low", "Low"]];
  const LVL = [["low", "Low"], ["moderate", "Moderate"], ["high", "High"]];
  const PST = [["open", "Open"], ["in_progress", "In progress"], ["completed", "Completed"]];
  const MST = { in_progress: "In progress", planned: "Planned", completed: "Completed" };
  const all = () => (PA.riskLookup ? PA.riskLookup.all() : { ISS: [], RISKS: [], POAM: [] });
  const by = (xs, key, order) => order.map(([k, l]) => [l, xs.filter((x) => x[key] === k).length, k]);
  const ctlOf = (i) => (i.from && i.from[0] ? i.from[0][0] : "");
  const short = (t) => t.replace(/\s*\([A-Z]{2}-[\d()]+\)\s*$/, "");
  const sevChip = (k) => status((SEVS.find((x) => x[0] === k) || [, k])[1]);
  const D = () => {
    const A = all(), E3 = PA.v3e;
    // the working register's open operational issues (created, re-owned and closed in the app) where it is loaded, each with
    // the register's own past-due rule; the recorded issues elsewhere
    const I = E3 && E3.findings && E3.CHIPF && PA.v3 && PA.v3.wsx() ? E3.findings().filter((f) => f.kind === "issue" && E3.CHIPF.open(f)).map((f) => {
      // the recorded issue's own fields stay (its controls, its days left), the live ones over them; a new issue derives them
      const r = A.ISS.find((x) => x.title === f.title) || {}, due = f.due || r.due || "", T0 = (E3.u && E3.u.TODAY) || "2026-12-01";
      const left = r.left != null && iso(r.due) === iso(due) ? r.left : due ? Math.round((Date.parse(iso(due)) - Date.parse(T0)) / 864e5) : 0;
      return Object.assign({}, r, { title: f.title, sev: f.sev, due, owner: f.owner || "", late: !!E3.CHIPF.late(f), left, from: r.from || (f.control ? [[f.control]] : []) }); }) : A.ISS;
    const months = {}; I.forEach((i) => { const m = iso(i.due).slice(0, 7); if (!/^\d{4}-\d{2}$/.test(m)) return; months[m] = (months[m] || 0) + 1; }); // an undated issue stays out of the months
    const ms = Object.keys(months).sort().map((m) => [`${MON[+m.slice(5) - 1]} ${m.slice(2, 4)}`, months[m], m]);
    // a plan's milestones as the working plan holds them (one reached or added in the app), each keeping its recorded fields
    const live = E3 && E3.msOf && PA.v3 && PA.v3.wsx(), msNow = (p) => (live ? E3.msOf(p).map((m, i) => Object.assign({ seq: i + 1 }, (p.ms || []).find((x) => String(x.seq) === m.key) || {}, { title: m.title, status: m.status })) : p.ms);
    const POAM = A.POAM.map((p) => Object.assign({}, p, { ms: msNow(p) }));
    const req = I.find((x) => x.title === "Unmet requirement REQ-100");
    const plan = req ? POAM.find((p) => p.title === req.poam) : null;
    // the risks as the working register holds them (a reassessment moves its severity, likelihood and impact), else as recorded
    const R = E3 && E3.risksNow && PA.v3 && PA.v3.wsx() ? E3.risksNow() : A.RISKS;
    return { A, I, R, P: POAM, sev: by(I, "sev", SEVS), rsev: by(R, "sev", SEVS), pst: by(A.POAM, "status", PST), late: I.filter((x) => x.late).length,
      noOwner: I.filter((x) => !x.owner).length, ms, plan, msAll: POAM.reduce((n, p) => n + p.ms.length, 0), msDone: POAM.reduce((n, p) => n + p.ms.filter((m) => m.status === "completed").length, 0) };
  };

  // ——— Charts and numbers ———
  // A count split by kind: [[label, n, key]], the key naming its colour.
  function split(v, title, xs, what) {
    const n = xs.reduce((s, x) => s + x[1], 0), pc = (x) => (n ? (100 * x) / n : 0);
    const legend = `<div class="zm-leg">${xs.map(([l, c, k]) => `<span><i class="zm-c zm-c-${k}"></i>${esc(l)}<b class="zm-n">${c}</b></span>`).join("")}</div>`;
    let body;
    if (v === "donut") {
      const r = 34, C = 2 * Math.PI * r; let off = 0;
      const arcs = xs.filter((x) => x[1]).map(([, c, k]) => { const len = (c / n) * C, s = `<circle class="zm-arc zm-s-${k}" r="${r}" cx="44" cy="44" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 44 44)"/>`; off += len; return s; }).join("");
      body = `<div class="zm-donut"><svg viewBox="0 0 88 88" aria-hidden="true"><circle class="zm-arc-t" r="${r}" cx="44" cy="44"/>${arcs}</svg><span><b class="zm-n">${n}</b>total</span></div>${legend}`;
    } else if (v === "bars") body = `<div class="zm-bars">${xs.map(([l, c, k]) => `<div><span>${esc(l)}</span><i><b class="zm-c zm-c-${k}" style="width:${pc(c)}%"></b></i><b class="zm-n">${c}</b></div>`).join("")}</div>`;
    else if (v === "tiles") body = `<div class="zm-tiles">${xs.map(([l, c, k]) => `<div class="zm-tile"><i class="zm-c zm-c-${k}"></i><b class="zm-n">${c}</b><span>${esc(l)}</span></div>`).join("")}</div>`;
    else if (v === "waffle") body = `<div class="zm-waf">${xs.map(([, c, k]) => Array.from({ length: c }, () => `<i class="zm-c zm-c-${k}"></i>`).join("")).join("")}</div>${legend}`;
    else body = `<div class="zm-big"><b class="zm-n">${n}</b><span>${esc(what)}</span></div><div class="zm-stack">${xs.filter((x) => x[1]).map(([l, c, k]) => `<i class="zm-c zm-c-${k}" style="flex:${c}" title="${esc(l)} ${c}"></i>`).join("")}</div>${legend}`;
    return card(title, `<div class="zm-split zm-split-${v}">${body}</div>`);
  }
  // A headline number: value, its label, a line under it, and the share it is of something.
  function stat(v, value, label, sub, icon, of) {
    const r = 11, C = 2 * Math.PI * r, f = of ? value / of : 0;
    if (v === "plain") return `<div class="zm-st zm-st-plain"><b class="zm-n">${value}</b><span>${esc(label)}</span></div>`;
    if (v === "icon") return `<div class="zm-st zm-st-icon"><span class="zm-ico">${ic(icon)}</span><div><b class="zm-n">${value}</b><span>${esc(label)}</span>${sub ? `<span class="ck-muted zm-sub">${esc(sub)}</span>` : ""}</div></div>`;
    if (v === "ring") return `<div class="zm-st zm-st-ring"><div><span>${esc(label)}</span><b class="zm-n">${value}</b><span class="ck-muted">${esc(sub)}</span></div>${of ? `<svg viewBox="0 0 28 28" aria-hidden="true"><circle class="zm-arc-t" r="${r}" cx="14" cy="14"/><circle class="zm-arc zm-s-ring" r="${r}" cx="14" cy="14" stroke-dasharray="${(f * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 14 14)"/></svg>` : ""}</div>`;
    if (v === "accent") return `<div class="zm-st zm-st-accent"><span>${esc(label)}</span><b class="zm-n">${value}</b><span class="ck-muted">${esc(sub)}</span></div>`;
    return `<div class="zm-st zm-st-sub"><span>${esc(label)}</span><b class="zm-n">${value}</b><span class="ck-muted">${esc(sub)}</span></div>`;
  }
  // Work due by month: [[label, n]].
  function due(v, xs, title) {
    const max = Math.max(1, ...xs.map((x) => x[1]));
    let body;
    if (v === "line") {
      const w = 300, h0 = 80, step = xs.length > 1 ? w / (xs.length - 1) : 0, pts = xs.map(([, c], k) => [k * step, h0 - (c / max) * (h0 - 8) - 4]);
      body = `<svg class="zm-line" viewBox="-6 0 ${w + 12} ${h0 + 4}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map((p) => p.map((x) => x.toFixed(1)).join(",")).join(" ")}"/>${pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/>`).join("")}</svg><div class="zm-axis">${xs.map(([l, c]) => `<span>${esc(l)}<b class="zm-n">${c}</b></span>`).join("")}</div>`;
    } else if (v === "cells") body = `<div class="zm-cells">${xs.map(([l, c]) => `<div style="--a:${(0.12 + 0.88 * (c / max)).toFixed(2)}"><b class="zm-n">${c}</b><span>${esc(l)}</span></div>`).join("")}</div>`;
    else if (v === "table") body = table([{ t: "Month" }, { t: "Due", n: 1 }], xs.map(([l, c]) => [esc(l), `<span class="zm-n">${c}</span>`]));
    else body = `<div class="zm-cols">${xs.map(([l, c]) => `<div><b class="zm-n">${c}</b><i style="height:${Math.round((100 * c) / max)}%"></i><span>${esc(l)}</span></div>`).join("")}</div>`;
    return card(title, `<div class="zm-due zm-due-${v}">${body}</div>`);
  }
  // Likelihood by impact, counting risks.
  function matrix(v, R) {
    const cnt = (l, i) => R.filter((r) => r.lik === l && r.imp === i).length, max = Math.max(1, ...LVL.flatMap(([l]) => LVL.map(([i]) => cnt(l, i))));
    const tone = (l, i) => ["low", "moderate", "high"].indexOf(l) + ["low", "moderate", "high"].indexOf(i);
    let body;
    if (v === "table") body = table([{ t: "Likelihood" }, { t: "Impact" }, { t: "Risks", n: 1 }], LVL.flatMap(([l, ll]) => LVL.map(([i, il]) => [ll, il, cnt(l, i)])).filter((r) => r[2]).map(([a, b, c]) => [esc(a), esc(b), `<span class="zm-n">${c}</span>`]));
    else if (v === "bands") body = `<div class="zm-bars">${by(R, "sev", SEVS).map(([l, c, k]) => `<div><span>${esc(l)}</span><i><b class="zm-c zm-c-${k}" style="width:${(100 * c) / Math.max(1, R.length)}%"></b></i><b class="zm-n">${c}</b></div>`).join("")}</div>`;
    else body = `<div class="zm-mx"><span class="zm-mx-y">Likelihood</span><div class="zm-mx-g">${LVL.slice().reverse().map(([l, ll]) => `<span class="zm-mx-l">${esc(ll)}</span>${LVL.map(([i]) => { const c = cnt(l, i); return v === "dots" ? `<div class="zm-mx-c zm-mx-d"><i class="zm-t${tone(l, i)}" style="--s:${c ? (10 + 26 * (c / max)).toFixed(0) : 0}px"></i>${c ? `<b class="zm-n">${c}</b>` : ""}</div>` : `<div class="zm-mx-c zm-t${tone(l, i)}${c ? "" : " zm-0"}"><b class="zm-n">${c || ""}</b></div>`; }).join("")}`).join("")}<span></span>${LVL.map(([, il]) => `<span class="zm-mx-x">${esc(il)}</span>`).join("")}</div><span class="zm-mx-xl">Impact</span></div>`;
    return card("Risks by likelihood and impact", `<div class="zm-matrix zm-matrix-${v}">${body}</div>`);
  }

  // ——— Lists and boards ———
  function pills(v, xs, on) {
    if (v === "seg") return `<span class="ck-seg zl-seg">${xs.map(([l, c]) => `<span class="${l === on ? "on" : ""}">${esc(l)} <span class="zm-n">${c}</span></span>`).join("")}</span>`;
    if (v === "tabs") return `<div class="ck-tabs zl-tabs">${xs.map(([l, c]) => `<span class="ck-tab${l === on ? " on" : ""}">${esc(l)}${K.count(c)}</span>`).join("")}</div>`;
    if (v === "drop") return `<div class="ck-row zl-drop">${K.select(`Severity: ${on}`)}<span class="ck-muted">${xs[0][1]} operational issues</span></div>`;
    if (v === "side") return `<div class="zl-side" role="presentation"><b>Severity</b>${xs.map(([l, c]) => `<span class="${l === on ? "on" : ""}"><i class="zl-box"></i>${esc(l)}<span class="zm-n">${c}</span></span>`).join("")}</div>`;
    return `<div class="zl-pills">${xs.map(([l, c, k]) => `<span class="zl-pill${l === on ? " on" : ""}">${k && k !== "all" ? `<i class="zm-c zm-c-${k}"></i>` : ""}${esc(l)}<span class="zm-n">${c}</span></span>`).join("")}</div>`;
  }
  function ghead(v, label, n, k) {
    if (v === "caps") return `<div class="zl-gh zl-gh-caps">${esc(label)}<span class="zm-n">${n}</span></div>`;
    if (v === "chev") return `<div class="zl-gh zl-gh-chev">${ic("chev")}<b>${esc(label)}</b>${K.count(n)}</div>`;
    if (v === "rule") return `<div class="zl-gh zl-gh-rule"><b>${esc(label)}</b><span class="zm-n">${n}</span><i></i></div>`;
    return `<div class="zl-gh zl-gh-band"><i class="zm-c zm-c-${k}"></i><b>${esc(label)}</b><span class="zm-n">${n}</span></div>`;
  }
  const dueTxt = (i) => (i.late ? `<span class="ck-late">${esc(dd(i.due))} · ${Math.abs(i.left)}d late</span>` : `<span class="ck-muted">${esc(dd(i.due))}</span>`);
  function icard(v, i) {
    const ctl = ctlOf(i);
    if (v === "line") return `<div class="zl-card zl-card-line"><i class="zm-c zm-c-${i.sev}"></i><span class="zl-t">${esc(short(i.title))}</span>${dueTxt(i)}</div>`;
    if (v === "stripe") return `<div class="zl-card zl-card-stripe zl-k-${i.sev}"><span class="zl-t">${esc(short(i.title))}</span><div class="ck-row">${ctl ? code(ctl) : ""}<span class="ck-sp"></span>${dueTxt(i)}</div></div>`;
    if (v === "owner") return `<div class="zl-card zl-card-owner"><span class="zl-t">${esc(short(i.title))}</span><div class="ck-row">${sevChip(i.sev)}${ctl ? code(ctl) : ""}</div><div class="zl-cf">${i.owner ? avatar(i.owner) : muted("No owner")}<span class="ck-sp"></span>${dueTxt(i)}</div></div>`;
    return `<div class="zl-card zl-card-vanta"><div class="ck-row">${sevChip(i.sev)}<span class="ck-sp"></span>${dueTxt(i)}</div><span class="zl-t">${esc(short(i.title))}</span>${ctl ? `<span class="ck-muted">From ${esc(ctl)}</span>` : ""}</div>`;
  }
  function paging(v, shown, n) {
    if (v === "more") return `<div class="zl-pg zl-pg-more">${btn(`Load ${Math.min(25, n - shown)} more`, "secondary", "", "sm")}<span class="ck-muted">${shown} of ${n}</span></div>`;
    if (v === "count") return `<div class="zl-pg"><span class="ck-muted">Showing ${shown} of ${n}</span><span class="ck-sp"></span>${btn("Previous", "secondary", "", "sm")}${btn("Next", "secondary", "", "sm")}</div>`;
    if (v === "pn") return `<div class="zl-pg"><span class="ck-sp"></span><span class="ck-muted">1–${shown} of ${n}</span>${K.iconBtn("left", "Previous page")}${K.iconBtn("right", "Next page")}</div>`;
    return `<div class="zl-pg">${K.pager(1, shown, n)}</div>`;
  }
  // A list of operational issues, seen as the pick says.
  function issueList(v, I, gv, cv, n) {
    const xs = I.slice().sort((a, b) => a.left - b.left);
    const row = (i) => [ctlOf(i) ? code(ctlOf(i)) : muted("None"), link(short(i.title)), sevChip(i.sev), dueTxt(i), i.owner ? avatar(i.owner) : muted("No owner")];
    const cols = [{ t: "Control", w: "110px" }, { t: "Operational issue" }, { t: "Severity", w: "120px" }, { t: "Remediate by", w: "190px" }, { t: "Owner", w: "150px" }];
    const grp = SEVS.map(([k, l]) => [k, l, xs.filter((i) => i.sev === k)]).filter((g) => g[2].length);
    if (v === "board") return `<div class="zl-board">${grp.map(([k, l, g]) => `<div class="zl-col">${ghead(gv, l, g.length, k)}${g.slice(0, 4).map((i) => icard(cv, i)).join("")}${g.length > 4 ? `<span class="ck-muted zl-more">${g.length - 4} more</span>` : ""}</div>`).join("")}</div>`;
    if (v === "grouped") return `<div class="zl-grouped">${grp.map(([k, l, g]) => `${ghead(gv, l, g.length, k)}${table(cols, g.slice(0, 3).map(row))}`).join("")}</div>`;
    if (v === "cards") return `<div class="zl-cards">${xs.slice(0, 9).map((i) => icard(cv, i)).join("")}</div>`;
    if (v === "list") return `<div class="zl-list">${xs.slice(0, n).map((i) => `<div><i class="zm-c zm-c-${i.sev}"></i>${ctlOf(i) ? code(ctlOf(i)) : ""}<span class="zl-t">${esc(short(i.title))}</span>${dueTxt(i)}</div>`).join("")}</div>`;
    return table(cols, xs.slice(0, n).map(row));
  }

  // ——— Work ———
  function checklist(v, p) {
    if (!p) return "";
    const ms = p.ms, done = ms.filter((m) => m.status === "completed").length, pc = ms.length ? (100 * done) / ms.length : 0;
    const mark = (m) => `<span class="zw-mk zw-mk-${m.status}">${m.status === "completed" ? ic("check") : ""}</span>`;
    let body;
    if (v === "steps") body = `<ol class="zw-steps">${ms.map((m) => `<li class="zw-st-${m.status}"><span class="zw-num">${m.seq}</span><div><b>${esc(m.title)}</b><span class="ck-muted">${esc(MST[m.status] || m.status)}</span></div></li>`).join("")}</ol>`;
    else if (v === "table") body = table([{ t: "Milestone" }, { t: "Status", w: "160px" }, { t: "Owner", w: "160px" }], ms.map((m) => [esc(m.title), status(MST[m.status] || m.status), m.owner ? avatar(m.owner) : muted("No owner")]));
    else if (v === "cards") body = `<div class="zw-cards">${ms.map((m) => `<div class="zw-card zw-st-${m.status}"><span class="ck-muted">Milestone ${m.seq}</span><b>${esc(m.title)}</b>${status(MST[m.status] || m.status)}</div>`).join("")}</div>`;
    else body = `<div class="zw-head"><span><b class="zm-n">${done} of ${ms.length}</b> done</span><i class="zw-bar"><b style="width:${pc}%"></b></i></div><div class="zw-list">${ms.map((m) => `<div class="zw-it zw-st-${m.status}">${mark(m)}<span>${esc(m.title)}</span><span class="ck-sp"></span><span class="ck-muted">${esc(MST[m.status] || m.status)}</span>${ic("right")}</div>`).join("")}</div>`;
    return card("Milestones", `<div class="zw-check zw-check-${v}">${body}</div>`);
  }
  function nextSteps(v, d) {
    const xs = [["alert", `${d.late} operational issues are past their remediate-by date`, "Open them"], ["user", `${d.noOwner} operational issues have no owner`, "Assign owner"],
      ["check", d.plan ? `${d.plan.title}: ${d.plan.ms.filter((m) => m.status === "completed").length} of ${d.plan.ms.length} milestones reached` : "", "Open plan"]].filter((x) => x[1]);
    return steps(v, xs);
  }
  // Next steps from [[icon, words, action]].
  function steps(v, xs) {
    let body;
    if (v === "num") body = `<ol class="zw-next zw-next-num">${xs.map(([, t, a], k) => `<li><span class="zw-num">${k + 1}</span><span>${esc(t)}</span><span class="ck-sp"></span>${btn(a, "secondary", "", "sm")}</li>`).join("")}</ol>`;
    else if (v === "cards") body = `<div class="zw-next zw-next-cards">${xs.map(([i, t, a]) => `<div><span class="zm-ico">${ic(i)}</span><span>${esc(t)}</span>${btn(a, "secondary", "", "sm")}</div>`).join("")}</div>`;
    else if (v === "banner") return `<div class="zw-next zw-next-banner">${xs.map(([i, t, a]) => `<div class="zw-ban">${ic(i)}<span>${esc(t)}</span><span class="ck-sp"></span>${link(a)}</div>`).join("")}</div>`;
    else body = `<div class="zw-next zw-next-list">${xs.map(([i, t, a]) => `<div><span class="zm-ico">${ic(i)}</span><span>${esc(t)}</span><span class="ck-sp"></span>${link(a)}${ic("right")}</div>`).join("")}</div>`;
    return card("Next steps", body);
  }

  // ——— The Board's rows ———
  const T = (f) => (k) => { try { return `<div class="zm-th">${f(k, D())}</div>`; } catch (e) { return ""; } };
  const sevPills = (d) => [["All", d.I.length, "all"], ...d.sev.filter((x) => x[1])];
  const G1 = "Charts and numbers", G2 = "Lists and boards", G3 = "Work and checklists";
  PA.board.addRows([
    { id: "cbreak", g: G1, t: "A count split by kind", rec: "bars", scr: "zdash", snip: T((k, d) => split(k, "Operational issues by severity", d.sev, "operational issues")),
      o: [["bars", "Bars (Canvas Kit)"], ["stack", "One stacked bar (Vanta)"], ["donut", "Donut (Drata)"], ["tiles", "Tiles (V3)"], ["waffle", "A square each (new)"]] },
    { id: "cstat", g: G1, t: "A headline number", rec: "sub", scr: "zdash", snip: T((k, d) => `<div class="zm-strow">${stat(k, d.late, "Past remediate by", `of ${d.I.length} operational issues`, "alert", d.I.length)}</div>`),
      o: [["sub", "Label, number, a line (Canvas Kit)"], ["ring", "With a ring (Vanta)"], ["icon", "With an icon (Drata)"], ["plain", "Number and label (V3)"], ["accent", "Accent edge (new)"]] },
    { id: "cdue", g: G1, t: "Work due by month", rec: "cols", scr: "zdash", snip: T((k, d) => due(k, d.ms, "Operational issues by remediate-by month")),
      o: [["cols", "Columns (Vanta)"], ["line", "A line (new)"], ["cells", "Shaded cells (Drata)"], ["table", "A table (v1)"]] },
    { id: "cmatrix", g: G1, t: "Likelihood and impact", rec: "heat", scr: "zdash", snip: T((k, d) => matrix(k, d.R)),
      o: [["heat", "Shaded grid (Canvas Kit)"], ["dots", "Sized dots (Drata)"], ["bands", "Bars by severity (Vanta)"], ["table", "A table (v1)"]] },
    { id: "lview", g: G2, t: "How a list is seen", rec: "table", scr: "zlist", snip: T((k, d) => issueList(k, d.I, pk("lgroup", "band"), pk("lcard", "vanta"), 3)),
      o: [["table", "A table (V3)"], ["board", "A board by severity (Vanta)"], ["grouped", "Grouped by severity (Drata)"], ["cards", "Cards (new)"], ["list", "A compact list (v1)"]] },
    { id: "lpills", g: G2, t: "Quick filters with counts", rec: "pills", scr: "zlist", snip: T((k, d) => pills(k, sevPills(d), "All")),
      o: [["pills", "Pills (Vanta)"], ["seg", "Segmented (Canvas Kit)"], ["tabs", "Tabs (V3)"], ["side", "A side list (Drata)"], ["drop", "One dropdown (v1)"]] },
    { id: "lgroup", g: G2, t: "Group headers", rec: "band", scr: "zlist", snip: T((k, d) => SEVS.slice(1, 3).map(([s, l]) => ghead(k, l, d.sev.find((x) => x[2] === s)[1], s)).join("")),
      o: [["band", "Tinted band (Vanta)"], ["caps", "Small caps (Drata)"], ["chev", "Chevron and count (Canvas Kit)"], ["rule", "Title and a rule (new)"]] },
    { id: "lcard", g: G2, t: "A card on a board", rec: "vanta", scr: "zlist", snip: T((k, d) => icard(k, d.I.find((i) => i.title === "Unmet requirement REQ-100") || d.I[0])),
      o: [["vanta", "Severity, due, title (Vanta)"], ["stripe", "Severity stripe (Drata)"], ["owner", "With its owner (Canvas Kit)"], ["line", "One line (new)"]] },
    { id: "lpage", g: G2, t: "Paging", rec: "num", scr: "zlist", snip: T((k, d) => paging(k, 25, d.I.length)),
      o: [["num", "Page numbers (Canvas Kit)"], ["more", "Load more (Vanta)"], ["count", "Showing, Previous, Next (Drata)"], ["pn", "Range and arrows (V3)"]] },
    { id: "wcheck", g: G3, t: "A plan's checklist", rec: "vanta", scr: "zwork", snip: T((k, d) => checklist(k, d.plan)),
      o: [["vanta", "Progress and checks (Vanta)"], ["steps", "Numbered steps (Drata)"], ["table", "A table (V3)"], ["cards", "A card a milestone (new)"]] },
    { id: "wnext", g: G3, t: "Next steps", rec: "list", scr: "zdash", snip: T((k, d) => nextSteps(k, d)),
      o: [["list", "Rows with an arrow (Vanta)"], ["num", "Numbered, a button each (Canvas Kit)"], ["cards", "Cards (Drata)"], ["banner", "Banners (new)"]] },
  ]);

  // ——— Screens ———
  const G = "Dashboards, lists and work";
  function dash() {
    const d = D(), sv = pk("cstat", "sub"), done = d.pst.find((x) => x[2] === "completed")[1];
    const main = `${crumbs(["Programs", "WS-X90", "Findings"])}${ph("Findings overview")}${nextSteps(pk("wnext", "list"), d)}
      <div class="zm-strow">${stat(sv, d.I.length, "Operational issues", `${d.sev[0][1] + d.sev[1][1]} critical or high`, "flag")}${stat(sv, d.late, "Past remediate by", `of ${d.I.length} operational issues`, "alert", d.I.length)}${stat(sv, d.noOwner, "No owner", `of ${d.I.length} operational issues`, "user", d.I.length)}${stat(sv, done, "POA&M items completed", `of ${d.P.length}`, "check", d.P.length)}</div>
      <div class="zm-grid">${split(pk("cbreak", "bars"), "Operational issues by severity", d.sev, "operational issues")}${split(pk("cbreak", "bars"), "Risks by severity", d.rsev, "risks")}${due(pk("cdue", "cols"), d.ms, "Operational issues by remediate-by month")}${matrix(pk("cmatrix", "heat"), d.R)}</div>`;
    return frame("Findings", main);
  }
  function list() {
    const d = D(), pv = pk("lpills", "pills"), lv = pk("lview", "table");
    const body = `${issueList(lv, d.I, pk("lgroup", "band"), pk("lcard", "vanta"), 8)}${lv === "board" || lv === "grouped" ? "" : paging(pk("lpage", "num"), Math.min(25, d.I.length), d.I.length)}`;
    const main = `${crumbs(["Programs", "WS-X90", "Findings"])}${ph("Operational issues", btn("Create operational issue", "primary", "plus", "sm"))}
      ${pv === "side" ? `<div class="zl-wside">${pills(pv, sevPills(d), "All")}<div class="ck-stack">${K.search("Find operational issues")}${body}</div></div>` : `${pills(pv, sevPills(d), "All")}<div class="ck-row">${K.search("Find operational issues")}<span class="ck-sp"></span>${K.iconBtn("list", "Columns")}</div>${body}`}`;
    return frame("Findings", main);
  }
  function work() {
    const d = D(), p = d.plan;
    if (!p) return frame("Findings", ph("POA&M item"));
    const done = p.ms.filter((m) => m.status === "completed").length;
    const main = `${crumbs(["Programs", "WS-X90", "POA&M & risk"])}${ph(p.title, `${btn("Edit", "secondary", "", "sm")}${btn("Add milestone", "primary", "plus", "sm")}`)}
      <div class="zm-strow">${stat(pk("cstat", "sub"), `${done} of ${p.ms.length}`, "Milestones reached", "this item", "check")}${stat(pk("cstat", "sub"), d.msDone, "Milestones reached", `of ${d.msAll} across ${d.P.length} POA&M items`, "check", d.msAll)}</div>
      <div class="zm-grid zm-grid-w">${checklist(pk("wcheck", "vanta"), p)}${split(pk("cbreak", "bars"), "POA&M items by status", d.pst.map(([l, c, k]) => [l, c, "p-" + k]), "POA&M items")}</div>`;
    return frame("Findings", main);
  }
  PA.dirba.add("zdash", "Findings overview", dash, G);
  PA.dirba.add("zlist", "Operational issues, a list or a board", list, G);
  PA.dirba.add("zwork", "POA&M item checklist", work, G);
  // The parts, for the section overviews in mod-zzzz-v9-sect.js.
  PA.zm = { split, stat, due, matrix, steps, D, SEVS, PST, dd, iso };
})();

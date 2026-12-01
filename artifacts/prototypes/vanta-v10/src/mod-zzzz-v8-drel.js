// About › Before & after › Board: a record's parts as Vanta draws them, with the other ways beside them. How related records
// show in a preview (cards, a related list, a table, a chain, a tab, inline), the key facts, a late date, a record nobody owns,
// the record's actions and a plan's progress. Each follows the Board's picks (data-x-<row> on the frame; looks in
// mod-zzzz-v8-drel.css) and is added to PA.dirba's screens under "Records and related lists". The operational issue, POA&M item
// and risk are WS-X90's recorded REQ-100 chain, read from PA.riskLookup. Mockups only: nothing in the prototype changes.
(function () {
  const PA = window.PA; if (!PA || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const X = PA.dirba._;
  const K = PA.ckkit;
  const { esc } = PA.h;
  const { ic, btn, iconBtn, status, avatar, tabs, crumbs, card, table, pager, code, muted } = K;
  const { pk, frame, ph, bar, link, withPanel, force } = X;

  // ——— The recorded chain ———
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = (s) => (s instanceof Date ? `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}` : String(s)).slice(0, 10);
  const dd = (s) => { if (!s) return ""; const d = new Date(iso(s) + "T12:00:00Z"); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; };
  const dy = (s) => `${dd(s)}, ${iso(s).slice(0, 4)}`;
  const SEV = { critical: "Critical", high: "High", moderate: "Moderate", low: "Low" };
  const MS = { in_progress: "In progress", planned: "Planned", completed: "Completed" };
  const DET = { other_than_satisfied: "Other than satisfied", satisfied: "Satisfied", partially_satisfied: "Partially satisfied" };
  function chain() {
    const L = PA.riskLookup; if (!L) return null;
    const A = L.all();
    const i = A.ISS.find((x) => x.title === "Unmet requirement REQ-100"); if (!i) return null;
    const p = A.POAM.find((x) => x.title === i.poam) || null;
    const r = A.RISKS.find((x) => x.title === "Risk arising from REQ-100") || null;
    return { i, p, r, A };
  }

  // ——— Small parts ———
  const CLOCK = '<svg class="ck-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const sevS = (s) => status(SEV[s] || s);
  const icn = (k) => `<span class="zr-gl zr-gl-${k}" aria-hidden="true"></span>`;
  // A late date, as the pick draws it.
  function late(dateS, left) {
    const v = pk("late", "text"), d = dd(dateS), n = Math.abs(left);
    if (left >= 0) return esc(d);
    if (v === "badge") return `<span class="zr-late-b">${esc(d)} ${status("Overdue")}</span>`;
    if (v === "icon") return `<span class="zr-late-i">${CLOCK}${esc(d)}<span class="ck-muted">${n} days late</span></span>`;
    if (v === "bar") return `<span class="zr-late-bar"><span>${esc(d)} · ${n}d late</span><i><b style="width:100%"></b></i></span>`;
    return `<span class="zr-late-t">${esc(d)} · ${n}d late</span>`;
  }
  // Nobody owns it, as the pick draws it.
  function noOwner(of) {
    const v = pk("noowner", "dashed");
    if (v === "text") return `<span class="zr-no">${muted("No owner")} ${link("Assign")}</span>`;
    if (v === "button") return btn("Assign owner", "secondary", "user", "sm");
    if (v === "warn") return `<span class="zr-warn">${ic("alert")}No owner</span>`;
    return `<span class="zr-dash" title="Assign an owner to ${esc(of)}" aria-label="Assign an owner to ${esc(of)}">${ic("user")}</span>`;
  }
  const ownerOf = (name, of) => (name ? avatar(name) : noOwner(of));
  // A plan's progress, as the pick draws it.
  function progress(done, total, after) {
    const v = pk("planprog", "bar"), pc = total ? Math.round((100 * done) / total) : 0, tail = after ? ` · ${esc(after)}` : "";
    if (v === "ring") return `<span class="zr-prog zr-prog-ring"><span class="zr-ring" style="--v:${pc}"><b>${done}/${total}</b></span><span class="ck-muted">milestones reached${tail}</span></span>`;
    if (v === "steps") return `<span class="zr-prog zr-prog-steps">${Array.from({ length: total }, (_, k) => `<i class="${k < done ? "on" : ""}"></i>`).join("")}<span class="ck-muted">${done} of ${total} milestones${tail}</span></span>`;
    if (v === "text") return `<span class="zr-prog"><span class="ck-muted">${done} of ${total} milestones reached${tail}</span></span>`;
    return `<span class="zr-prog zr-prog-bar"><i><b style="width:${pc}%"></b></i><span class="ck-muted">${done} of ${total} milestones${tail}</span></span>`;
  }
  // A record's actions, as the pick draws them. xs: [label, icon]; the last one is the main action.
  function actions(xs) {
    const v = pk("ractions", "buttons"), main = xs[xs.length - 1], rest = xs.slice(0, -1);
    if (v === "primary") return `<div class="zr-acts">${btn(main[0], "primary", null, "sm")}${iconBtn("more", "More actions")}</div>`;
    if (v === "icons") return `<div class="zr-acts zr-acts-i">${xs.map(([t, i]) => iconBtn(i, t)).join("")}</div>`;
    if (v === "menu") return `<div class="zr-acts">${btn("Actions", "secondary", null, "sm").replace("</button>", `${ic("chev")}</button>`)}</div>`;
    return `<div class="zr-acts">${[...rest, main].map(([t]) => btn(t, "secondary", null, "sm")).join("")}</div>`;
  }
  // Key facts, as the pick draws them. rows: [label, value]
  function facts(rows) {
    const v = pk("facts", "cols");
    if (v === "kv") return `<dl class="zr-kv">${rows.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${x}</dd></div>`).join("")}</dl>`;
    if (v === "strip") return `<div class="zr-strip">${rows.map(([k, x]) => `<span><span class="ck-muted">${esc(k)}</span> ${x}</span>`).join('<i aria-hidden="true">·</i>')}</div>`;
    if (v === "tiles") return `<div class="zr-tiles">${rows.map(([k, x]) => `<div><span class="ck-muted">${esc(k)}</span><b>${x}</b></div>`).join("")}</div>`;
    return `<dl class="zr-cols">${rows.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${x}</dd></div>`).join("")}</dl>`;
  }

  // ——— Related records ———
  // groups: [{ t, kind, items: [{ lead, name, sub, meta, state }] }]
  const nm = (x) => (x.link ? link(x.name) : `<span>${x.name}</span>`);
  function related(groups, opts) {
    const v = pk("related", "cards"), o = opts || {};
    const n = groups.reduce((a, g) => a + g.items.length, 0);
    if (v === "list") return `<section class="zr-rl"><h3>Related <span class="zr-ct">${n}</span></h3>${groups.map((g) => `<div class="zr-rl-g">${esc(g.t)}</div>${g.items.length ? g.items.map((x) => `<div class="zr-rl-r">${x.lead || ""}<span class="zr-rl-n">${nm(x)}${x.sub ? `<span class="zr-rl-s">${x.sub}</span>` : ""}</span><span class="zr-rl-m">${x.meta || ""}</span>${ic("right")}</div>`).join("") : `<div class="zr-rl-r zr-rl-e">${muted(g.empty || "None")}</div>`}`).join("")}</section>`;
    if (v === "table") return `<section class="zr-tb"><h3>Related <span class="zr-ct">${n}</span></h3>${table([{ t: "Kind", w: "120px" }, { t: "Record" }, { t: "State", w: "160px" }], groups.flatMap((g) => g.items.map((x) => [esc(g.kind), `${nm(x)}${x.sub ? `<div class="zr-sub">${x.sub}</div>` : ""}`, x.state || x.meta || ""])))}</section>`;
    if (v === "chain") {
      const node = (k, x, here) => `<div class="zr-node${here ? " here" : ""}"><span class="zr-node-k">${esc(k)}</span><b>${here ? esc(x.name) : nm(x)}</b><span>${x.state || x.meta || ""}</span></div>`;
      const nodes = [];
      groups.forEach((g, gi) => { if (gi === (o.self == null ? 1 : o.self)) nodes.push(node(o.selfKind || "This record", { name: o.selfName || "" , state: o.selfState || "" }, true)); g.items.forEach((x) => nodes.push(node(g.kind, x))); });
      if ((o.self == null ? 1 : o.self) >= groups.length) nodes.push(node(o.selfKind || "This record", { name: o.selfName || "", state: o.selfState || "" }, true));
      return `<section class="zr-chain"><h3>Chain</h3><div class="zr-chain-r">${nodes.join(`<span class="zr-arr" aria-hidden="true">${ic("right")}</span>`)}</div></section>`;
    }
    if (v === "tabs") return `<section class="zr-tabs">${tabs([["Overview"], ["Related", n], ["Activity"]], "Related")}${groups.map((g) => `<div class="zr-tabs-g"><span class="zr-tabs-h">${esc(g.t)} <span class="zr-ct">${g.items.length}</span></span>${g.items.length ? g.items.map((x) => `<div class="zr-tabs-r">${x.lead || ""}<span>${nm(x)}${x.sub ? `<span class="zr-sub">${x.sub}</span>` : ""}</span><span class="ck-sp"></span>${x.meta || ""}</div>`).join("") : muted(g.empty || "None")}</div>`).join("")}</section>`;
    if (v === "inline") return `<dl class="zr-inl">${groups.map((g) => `<div><dt>${esc(g.t)}</dt><dd>${g.items.length ? g.items.map((x) => `<span class="zr-inl-x">${x.lead || ""}${nm(x)}${x.meta ? ` <span class="ck-muted">${x.meta}</span>` : ""}</span>`).join("") : muted(g.empty || "None")}</dd></div>`).join("")}</dl>`;
    // cards (Vanta)
    return `<div class="zr-cards">${groups.map((g) => `<section class="zr-card"><h3>${esc(g.t)} <span class="zr-ct">${g.items.length}</span>${g.act ? `<span class="ck-sp"></span>${g.act}` : ""}</h3>${g.items.length ? g.items.map((x) => `<div class="zr-card-r">${x.lead || ""}<span class="zr-card-n">${nm(x)}${x.sub ? `<span class="zr-sub">${x.sub}</span>` : ""}</span>${x.meta ? `<span class="zr-card-m">${x.meta}</span>` : ""}</div>`).join("") : muted(g.empty || "None")}</section>`).join("")}</div>`;
  }

  // The REQ-100 chain's groups, seen from one of its records.
  const gFindingC = (i) => ({ t: "Assessment findings", kind: "Finding", items: i.from.map(([c, d]) => ({ lead: icn(d === "satisfied" ? "ok" : "bad"), name: `<span class="ck-code">${esc(c)}</span> ${esc(DET[d] || d)}`, state: status(DET[d] || d) })) });
  const gPoam = (p) => ({ t: "POA&M item", kind: "POA&M item", empty: "No POA&M item yet", items: p ? [{ name: p.title, link: true, sub: progress(p.reached, p.ms.length, p.planned ? `planned ${dd(p.planned)}` : ""), state: status(MS[p.status] || p.status) }] : [] });
  const gRisk = (r) => ({ t: "Risk", kind: "Risk", items: r ? [{ lead: sevS(r.sev), name: r.title, link: true, meta: "Acceptance not requested", state: muted("Acceptance not requested") }] : [] });
  const gIssue = (i) => ({ t: "Operational issue", kind: "Issue", items: [{ lead: sevS(i.sev), name: i.title, link: true, meta: late(i.due, i.left), state: late(i.due, i.left) }] });

  // ——— The issue's preview ———
  function issueBody(c) {
    const { i, p, r } = c;
    return `<div class="zr-rec">
      <h2 class="zr-h">${esc(i.title)}</h2>
      ${actions([["Deactivate…", "x"], [p ? "Open POA&M item" : "Create POA&M item", "right"]])}
      ${facts([["Severity", sevS(i.sev)], ["Opened", esc(dy(i.opened))], ["Remediate by", late(i.due, i.left)], ["Owner", ownerOf(i.owner, i.title)]])}
      ${related([gFindingC(i), gPoam(p), gRisk(r)], { self: 1, selfKind: "Issue", selfName: i.title, selfState: late(i.due, i.left) })}
    </div>`;
  }
  const navP = (label) => `<div class="zr-pn"><span>${esc(label)}</span><span class="ck-sp"></span>${iconBtn("up", "Previous")}${iconBtn("down", "Next")}${iconBtn("ext", "Open the full record")}${iconBtn("x", "Close")}</div>`;
  const panel = (label, body) => `<aside class="ck-spanel dir-panel zr-panel" aria-label="${esc(label)}"><div class="ck-spanel-h">${navP(label)}</div><div class="ck-spanel-b">${body}</div></aside>`;

  function issueRows(c, on) {
    const list = c.A.ISS.slice().sort((a, b) => a.left - b.left).slice(0, 9);
    if (!list.includes(c.i)) list.splice(2, 0, c.i);
    return table([{ t: "Operational issue" }, { t: "Severity", w: "130px" }, { t: "Remediate by", w: "170px" }], list.slice(0, 9).map((x) => [link(x.title), sevS(x.sev), late(x.due, x.left)]), { foot: pager(1, 25, c.A.ISS.length) }).replace(/<tr>(?=(?:(?!<\/tr>).)*Unmet requirement REQ-100)/s, on ? '<tr class="zr-on">' : "<tr>");
  }
  function issuePreview() {
    const c = chain(); if (!c) return frame("Findings", ph("Findings"));
    const main = `${ph("Findings")}${tabs([["By issue", c.A.ISS.length], ["Assessment findings"], ["Deactivated"]], "By issue")}${bar("Find operational issues", [["Open", c.A.ISS.length]], "Open", ["Severity"], "")}${issueRows(c, true)}`;
    return withPanel(frame("Findings", main), panel("Operational issue preview", issueBody(c)));
  }

  // ——— Related records, six ways, side by side ———
  const SIX = [["cards", "Cards per kind (Vanta)"], ["list", "One related list (Canvas Kit)"], ["table", "One table (Drata)"], ["chain", "The chain, left to right (new)"], ["tabs", "A Related tab (V3)"], ["inline", "Inline in the facts (v1)"]];
  function relSix() {
    const c = chain(); if (!c) return frame("Findings", ph("Related records"));
    const on = pk("related", "cards");
    const cell = ([k, t]) => `<div class="zr-six-c${k === on ? " on" : ""}"><div class="zr-six-h"><b>${esc(t)}</b>${k === on ? `<span class="zr-six-p">Your pick</span>` : ""}</div>${force("related", k, () => related([gFindingC(c.i), gPoam(c.p), gRisk(c.r)], { self: 1, selfKind: "Issue", selfName: c.i.title, selfState: late(c.i.due, c.i.left) }))}</div>`;
    return frame("Findings", `${crumbs(["Findings", "By issue"])}${ph(c.i.title)}<p class="zr-lede">What this operational issue connects to, drawn six ways. The records are the same in every one.</p><div class="zr-six">${SIX.map(cell).join("")}</div>`);
  }

  // ——— The POA&M item as a record ———
  function poamRecord() {
    const c = chain(); if (!c || !c.p) return frame("Findings", ph("POA&M item"));
    const { i, p, r } = c;
    const ms = table([{ t: "#", w: "48px" }, { t: "Milestone" }, { t: "Status", w: "150px" }, { t: "Planned", w: "120px" }, { t: "Owner", w: "150px" }], p.ms.map((m) => [esc(m.seq), esc(m.title), status(MS[m.status] || m.status), m.planned ? esc(dd(m.planned)) : muted("Not set"), ownerOf(m.owner, m.title)]));
    const main = `${crumbs(["POA&M", p.title])}
      <div class="zr-ph"><h1>${esc(p.title)}</h1>${actions([["Add milestone", "plus"], ["Mark milestone done", "check"]])}</div>
      ${facts([["Status", status(MS[p.status] || p.status)], ["Planned", esc(dd(p.planned))], ["Remediate by", late(p.deadline, i.left)], ["Owner", ownerOf(p.owner, p.title)]])}
      <div class="zr-two">
        <div class="ck-stack">
          ${card("Plan", `<p class="zr-p">${esc(p.plan)}</p>`)}
          ${card("Milestones", `<div class="zr-prog-h">${progress(p.reached, p.ms.length, `planned ${dd(p.planned)}`)}</div>${ms}`)}
        </div>
        <div class="zr-side">${related([gIssue(i), gFindingC(i), gRisk(r)], { self: 2, selfKind: "POA&M item", selfName: p.title, selfState: status(MS[p.status]) })}</div>
      </div>`;
    return frame("Findings", main);
  }

  // ——— The risk as a record ———
  function riskRecord() {
    const c = chain(); if (!c || !c.r) return frame("Risks", ph("Risk"));
    const { i, p, r } = c;
    const lv = (s) => `<span class="zr-lv zr-lv-${esc(s)}"><i></i><i></i><i></i>${esc(SEV[s] || s)}</span>`;
    const main = `${crumbs(["Risks", r.title])}
      <div class="zr-ph"><h1>${esc(r.title)}</h1>${actions([["Request acceptance", "check"], ["Edit risk", "edit"]])}</div>
      ${facts([["Severity", sevS(r.sev)], ["Likelihood", lv(r.lik)], ["Impact", lv(r.imp)], ["Due", esc(dd(r.due))], ["Owner", ownerOf(r.owner, r.title)]])}
      <div class="zr-two">
        <div class="ck-stack">
          ${card("Threat", `<p class="zr-p">${esc(r.threat)}</p>`)}
          ${card("Acceptance", `<div class="zr-acc"><span class="zr-acc-s">Step 1 · ISSO · Priya Raghavan</span><span class="zr-acc-s">Step 2 · ISSM · Joel Barrantes</span><span class="zr-acc-s">Step 3 · Authorizing official · R. Calloway</span></div><p class="ck-muted">Not requested yet. Request acceptance sends it to step 1.</p>`)}
        </div>
        <div class="zr-side">${related([gFindingC(i), gIssue(i), gPoam(p)], { self: 3, selfKind: "Risk", selfName: r.title, selfState: sevS(r.sev) })}</div>
      </div>`;
    return frame("Risks", main);
  }

  // ——— The issue as a full record, related down the side ———
  function issueRecord() {
    const c = chain(); if (!c) return frame("Findings", ph("Operational issue"));
    const { i, p, r } = c;
    const main = `${crumbs(["Findings", "By issue", i.title])}
      <div class="zr-ph"><h1>${esc(i.title)}</h1>${actions([["Deactivate…", "x"], [p ? "Open POA&M item" : "Create POA&M item", "right"]])}</div>
      ${facts([["Severity", sevS(i.sev)], ["Opened", esc(dy(i.opened))], ["Remediate by", late(i.due, i.left)], ["Owner", ownerOf(i.owner, i.title)]])}
      ${tabs([["Overview"], ["Activity"]], "Overview")}
      <div class="zr-two">
        <div class="ck-stack">
          ${card("Remediation window", `<div class="zr-win"><div><span class="ck-muted">Opened</span><b>${esc(dd(i.opened))}</b></div><i class="zr-win-bar"><b></b></i><div><span class="ck-muted">Remediate by</span><b>${late(i.due, i.left)}</b></div></div><p class="ck-muted">High severity: 30 days from the day it opened.</p>`)}
          ${p ? card("POA&M milestones", table([{ t: "Milestone" }, { t: "Status", w: "150px" }], p.ms.map((m) => [esc(m.title), status(MS[m.status] || m.status)]))) : ""}
        </div>
        <div class="zr-side">${related([gFindingC(i), gPoam(p), gRisk(r)], { self: 1, selfKind: "Issue", selfName: i.title, selfState: late(i.due, i.left) })}</div>
      </div>`;
    return frame("Findings", main);
  }


  // ——— Every preview and every dialog the prototype draws, in the Board's frame ———
  // The prototype's own panels (PA.P) and dialogs (PA.M), so every record kind and every fact is the prototype's; the
  // Board's picks restyle their parts (mod-zzzz-v8-drel.css maps the after kit's ak- classes onto the rows).
  const AREA = [["a-docs", "Documents"], ["a-people", "People"], ["a-risk", "Findings and risks"], ["a-tests", "Monitoring"], ["a-work", "My work"], ["cmp", "Compliance"], ["plat", "Platform"], ["pn", "Program"], ["risk", "Risk and POA&M"], ["sys", "Systems"], ["v7a", "Analysis"], ["v7o", "Organization"], ["v7p", "Program setup"], ["v8b", "Boundary"], ["v8d", "Data calls"], ["v8g", "Guidance"], ["v8w", "Workspace"], ["v2", "Hosting"], ["v2k", "Workflows"], ["v2c", "Assets"], ["v2f", "Findings"], ["v2g", "Gates"], ["v3", "Program setup"], ["ak", "Approvals"], ["se", "Evidence"], ["sh", "SSP history"], ["sctm", "SCTM"], ["ba", "Before and after"]];
  const areaOf = (k) => { const a = AREA.filter(([p]) => k === p || k.startsWith(p + "-") || (p.length <= 3 && k.startsWith(p))).sort((x, y) => y[0].length - x[0].length)[0]; return a ? a[1] : "Other"; };
  const SKIP = new Set(["control", "evidence", "issue", "risk", "component", "drk-demo-ctl", "ba-zoom", "v3b-zoom"]);
  let pvList = null, dlList = null, pvAt = 0, dlAt = 0;
  function lists() {
    if (pvList) return;
    pvList = []; dlList = [];
    Object.keys(PA.P || {}).forEach((k) => { if (SKIP.has(k)) return; try { const x = PA.P[k](undefined); if (x && x.body && x.body.length > 200) pvList.push([k, x.label || k]); } catch (e) { /* needs a record */ } });
    Object.keys(PA.M || {}).forEach((k) => { if (SKIP.has(k)) return; try { const x = PA.M[k](undefined); if (x && (x.body || "").length > 100) dlList.push([k, x.title || k]); } catch (e) { /* needs a record */ } });
    const by = (a, b) => areaOf(a[0]).localeCompare(areaOf(b[0])) || a[1].localeCompare(b[1]);
    pvList.sort(by); dlList.sort(by);
    pvAt = Math.max(0, pvList.findIndex((x) => x[0] === "a-risk-issue")); dlAt = Math.max(0, dlList.findIndex((x) => x[0] === "a-risk-owner"));
  }
  const stepper = (kind, list, at) => `<div class="zr-step" data-zr-kind="${kind}">
      <button type="button" class="ck-btn ck-btn-secondary ck-btn-sm" data-zr-go="${kind}:-1" aria-label="Previous">${ic("left")}</button>
      <label class="zr-sel"><span class="ck-muted">${kind === "pv" ? "Preview" : "Dialog"}</span><select data-zr-pick="${kind}" aria-label="${kind === "pv" ? "Preview" : "Dialog"}">${AREA.map(([, a]) => a).filter((a, i, all) => all.indexOf(a) === i).concat(["Other"]).map((a) => { const xs = list.map((x, i) => [x, i]).filter(([x]) => areaOf(x[0]) === a); return xs.length ? `<optgroup label="${esc(a)}">${xs.map(([x, i]) => `<option value="${i}"${i === at ? " selected" : ""}>${esc(x[1])} · ${esc(x[0])}</option>`).join("")}</optgroup>` : ""; }).join("")}</select></label>
      <button type="button" class="ck-btn ck-btn-secondary ck-btn-sm" data-zr-go="${kind}:1" aria-label="Next">${ic("right")}</button>
      <span class="ck-muted num">${at + 1} of ${list.length}</span></div>`;
  const ghost = (n) => `<div class="zr-ghost">${Array.from({ length: n }, (_, k) => `<div class="zr-ghost-r${k === 2 ? " on" : ""}"><i></i><i></i><i></i></div>`).join("")}</div>`;
  function everyPreview() {
    lists(); if (!pvList.length) return frame("Programs", ph("Every preview"));
    pvAt = Math.max(0, Math.min(pvAt, pvList.length - 1));
    const [k, label] = pvList[pvAt];
    let body = ""; try { body = PA.P[k](undefined).body; } catch (e) { body = muted("This preview needs a record to open."); }
    const main = `${ph(areaOf(k))}${stepper("pv", pvList, pvAt)}${ghost(9)}`;
    return withPanel(frame("Programs", main), `<aside class="ck-spanel dir-panel zr-panel zr-panel-ak" aria-label="${esc(label)}"><div class="ck-spanel-h">${navP(label)}</div><div class="ck-spanel-b zr-akb">${body}</div></aside>`);
  }
  function everyDialog() {
    lists(); if (!dlList.length) return frame("Programs", ph("Every dialog"));
    dlAt = Math.max(0, Math.min(dlAt, dlList.length - 1));
    const [k, title] = dlList[dlAt];
    let x = {}; try { x = PA.M[k](undefined) || {}; } catch (e) { x = { body: muted("This dialog needs a record to open.") }; }
    const v = pk("dialog", "ck");
    const box = `<div class="zp-dlg zp-dlg-m zr-dlg-ak" role="dialog" aria-label="${esc(title)}"><div class="zp-dh"><div><h2>${esc(title)}</h2></div><span class="ck-ibtn" title="Close" aria-label="Close">${ic("x")}</span></div><div class="zp-db zr-akb">${x.body || ""}</div>${x.footer ? `<div class="zp-df zr-akf">${x.footer}</div>` : ""}</div>`;
    const html = frame("Programs", `${ph(areaOf(k))}${stepper("dl", dlList, dlAt)}${ghost(9)}`);
    return html.replace(/<\/div>\s*$/, `<div class="zp-scrim zp-scrim-${v}">${box}</div></div>`);
  }
  const step = (kind, d, abs) => { lists(); const list = kind === "pv" ? pvList : dlList; const n = list.length; if (!n) return; const now = kind === "pv" ? pvAt : dlAt; const to = abs != null ? abs : (now + d + n) % n; if (kind === "pv") pvAt = to; else dlAt = to; if (PA.board && PA.board.refresh) PA.board.refresh(); const f = document.querySelector(abs != null ? `[data-zr-pick="${kind}"]` : `[data-zr-go="${kind}:${d}"]`); if (f) f.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-zr-go]"); if (!b) return; e.preventDefault(); const [kind, d] = b.dataset.zrGo.split(":"); step(kind, +d); });
  document.addEventListener("change", (e) => { const s = e.target.closest && e.target.closest("[data-zr-pick]"); if (!s) return; step(s.dataset.zrPick, 0, +s.value); });

  // ——— Register them ———
  const G = "Records and related lists";
  [["zrissue", "Operational issue preview (Vanta)", issuePreview], ["zrsix", "Related records, six ways", relSix], ["zrrec", "Operational issue record", issueRecord],
    ["zrpoam", "POA&M item record", poamRecord], ["zrrisk", "Risk record", riskRecord], ["zrall", "Every preview in the prototype", everyPreview], ["zrdlg", "Every dialog in the prototype", everyDialog]].forEach(([id, t, f]) => PA.dirba.add(id, t, f, G));

  // ——— Thumbnails for the Board's rows ———
  const P = (f) => () => { try { return f(); } catch (e) { return ""; } };
  PA.dirba.addPart("related", P(() => { const c = chain(); return c ? `<div class="bd-zr">${related([gFindingC(c.i), gPoam(c.p), gRisk(c.r)], { self: 1, selfKind: "Issue", selfName: c.i.title, selfState: late(c.i.due, c.i.left) })}</div>` : ""; }));
  PA.dirba.addPart("facts", P(() => { const c = chain(); return c ? `<div class="bd-zr">${facts([["Severity", sevS(c.i.sev)], ["Opened", esc(dy(c.i.opened))], ["Remediate by", late(c.i.due, c.i.left)], ["Owner", ownerOf("", c.i.title)]])}</div>` : ""; }));
  PA.dirba.addPart("late", P(() => { const c = chain(); return c ? `<div class="bd-zr bd-zr-one"><span class="ck-muted">Remediate by</span>${late(c.i.due, c.i.left)}</div>` : ""; }));
  PA.dirba.addPart("noowner", P(() => `<div class="bd-zr bd-zr-one"><span class="ck-muted">Owner</span>${noOwner("Unmet requirement REQ-100")}</div>`));
  PA.dirba.addPart("ractions", P(() => `<div class="bd-zr">${actions([["Deactivate…", "x"], ["Open POA&M item", "right"]])}</div>`));
  PA.dirba.addPart("planprog", P(() => { const c = chain(); return c && c.p ? `<div class="bd-zr">${link(c.p.title)}${progress(c.p.reached, c.p.ms.length, `planned ${dd(c.p.planned)}`)}</div>` : ""; }));
  PA.dirba.addPart("banner", P(() => `<div class="bd-zr"><div class="ak-banner warn">${CLOCK}<span class="x">Remediate by Sep 6 has passed.</span></div></div>`));
  PA.dirba.addPart("chip", P(() => `<div class="bd-zr bd-zr-one"><span class="ak-chip bad">Overdue</span><span class="ak-chip ok">Accepted</span><span class="ak-chip">Planned</span></div>`));
  PA.dirba.addPart("approval", P(() => `<div class="bd-zr">${PA.AK ? PA.AK.approval({ title: "Risk acceptance", sub: "Not requested yet", steps: [{ label: "Step 1 · ISSO", approvers: [{ who: "Priya Raghavan", state: "waiting" }] }, { label: "Step 2 · ISSM", approvers: [{ who: "Joel Barrantes", state: "waiting" }] }, { label: "Step 3 · Authorizing official", approvers: [{ who: "R. Calloway", state: "waiting" }] }] }) : ""}</div>`));
  PA.dirba.addPart("comment", P(() => `<div class="bd-zr">${PA.AK ? PA.AK.comments({ items: [{ who: "Marcus Ryde", role: "Gate reviewer", when: "Nov 17", text: "Is AC-17(4) going to be published before PDR? It is one of the gate's controls." }], composer: false }) : ""}</div>`));
})();

// About › Before & after › Board: patterns taken from Vanta and Drata and rebuilt on WS-X90's recorded data, drawn with
// the Board's picks. Vanta: a home of what needs you and the road to the next decision, frameworks as cards with a
// score, tests grouped by state with the chosen one open beside, a control as its tests and documents. Drata: the audit
// hub's requests with one open in a drawer, people with their roles, readiness as a checklist. Added to PA.dirba's
// screens under "From Vanta and Drata". Mockups only: nothing in the prototype changes.
(function () {
  const PA = window.PA; if (!PA || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const X = PA.dirba._;
  const K = PA.ckkit;
  const { esc } = PA.h;
  const { ic, btn, iconBtn, status, count, avatar, select, search, tabs, crumbs, card, table, code, muted } = K;
  const { pk, who, blank, frame, ph, link, num, standing, ev, AC } = X;
  const ok = (on) => `<span class="vd-ck${on ? " ok" : ""}">${on ? ic("check") : ""}</span>`;
  const ring = (pct, size) => `<span class="vd-ring${size ? " vd-ring-" + size : ""}" style="--v:${pct}"><b>${pct}%</b></span>`;
  const seg = (xs) => `<span class="vd-seg">${xs.map(([k, n]) => `<i class="dir-m-${k}" style="flex:${n}"></i>`).join("")}</span>`;

  // ——— Vanta: home, what needs you and the road to the next decision ———
  function home() {
    const road = [["SRR · System requirements review", "Passed Sep 22", true], ["SFR · System functional review", "Passed Oct 13", true], ["Select security controls", "Completed Oct 27", true], ["PDR · Preliminary design review", "In review · due Nov 24", false, true], ["AO approval of the RMF strategy", "Due Dec 15", false]];
    const needs = [["Operational issues open", 43, "flag"], ["Risks without an owner", 40, "alert"], ["Evidence waiting on review", 88, "clip"], ["Your tasks", 4, "check"]];
    const main = `<div class="vd-hello"><h1>Good evening</h1><span class="ck-muted">WS-X90 Sentinel Mission System · TMRR</span></div>
      <div class="vd-home">
        <div class="ck-stack">
          ${card("Road to PDR", `<div class="vd-road-h">${ring(60, "s")}<div><b>3 of 5 steps done</b><span class="ck-muted">PDR is in review, due Nov 24</span></div></div>
            <ol class="vd-road">${road.map(([t, s, d, now]) => `<li class="${d ? "done" : now ? "now" : ""}">${ok(d)}<div><b>${esc(t)}</b><span class="ck-muted">${esc(s)}</span></div>${now ? btn("Open the PDR package", "primary", null, "sm") : ""}</li>`).join("")}</ol>`)}
          ${card("Controls satisfied", `<div class="vd-score">${ring(41)}<div class="vd-score-l">${[["sat", "Satisfied", 227], ["part", "Partially satisfied", 35], ["ots", "Other than satisfied", 13], ["na", "Not assessed", 86], ["ne", "No evidence", 185], ["nr", "No requirement", 14]].map(([k, t, n]) => `<div><i class="dir-m-${k}"></i><span>${t}</span><b>${n}</b></div>`).join("")}</div></div>`, `<span class="ck-sp"></span>${link("Open control status")}`)}
        </div>
        <div class="ck-stack">
          ${card("Needs attention", `<div class="vd-needs">${needs.map(([t, n, i]) => `<div class="vd-need">${ic(i)}<span>${esc(t)}</span><b>${n}</b>${ic("right")}</div>`).join("")}</div>`)}
          ${card("Recent activity", `<ol class="dir-tl">${ev("check", "D. Okafor", `judged 5 objectives of ${link("AC-17(4)")}`, "Nov 14")}${ev("doc", "Priya Raghavan", `edited ${link("AC-17(4)")}'s implementation`, "Nov 12")}${ev("edit", "Nadia Fournier", `sent ${link("Remote privileged command admission test report")} back for revision`, "Nov 11")}</ol>`)}
        </div>
      </div>`;
    return frame("Overview", main);
  }

  // ——— Vanta and Drata: frameworks as cards with a score ———
  const PRG = [["WS-X90 Sentinel Mission System", 41, "227 of 560", "PDR Nov 24", "Ray Colston"], ["Customer B · X800 Palletized Integration", 39, "143 of 370", "SSP Nov 16", "Hana Lindqvist"], ["Customer A · X800 Rail Integration", 31, "116 of 374", "SAR Dec 1", "Dan Whitfield"], ["Customer C · G25 Battery Control Fielding", 20, "56 of 287", "PDR Nov 19", ""], ["Field operations mobile", 0, "0 of 287", "IOC Nov 19", "Priya Raghavan"], ["Legacy billing gateway", 0, "0 of 149", "SRR Apr 22, 2025", ""]];
  function frameworks() {
    const main = `${ph("Programs", btn("Create program", "primary", "plus", "sm"))}
      <div class="ck-toolbar dir-tb">${search("Find programs")}${select("Business line")}${select("Owner")}<span class="ck-sp"></span><span class="ck-muted">Showing 6 of 9</span></div>
      <div class="vd-cards">${PRG.map(([n, p, of, g, o]) => `<section class="ck-card vd-fw"><div class="vd-fw-h">${ring(p, "m")}<div><b class="ck-link">${esc(n)}</b><span class="ck-muted">${esc(of)} controls satisfied</span></div></div>
        ${K.bar(p)}<dl class="vd-fw-d"><div><dt>Next gate</dt><dd>${esc(g)}</dd></div><div><dt>Owner</dt><dd>${who(o)}</dd></div></dl></section>`).join("")}</div>`;
    return frame("Programs", main, K.WNAV, "workspace");
  }

  // ——— Vanta: tests grouped by state, the chosen one open beside ———
  const CHK = [["ACAS vulnerability scan, mission network", "Overdue", "Monthly", "Nov 15", "4", "Joel Barrantes"], ["STIG compliance scan", "Overdue", "Monthly", "Nov 11", "60", "Joel Barrantes"], ["Known-affected components, from each SBOM", "Overdue", "Each release", "Nov 9", "", "Ingrid Solberg"], ["POA&M review", "Due soon", "Monthly", "Nov 21", "", "Priya Raghavan"], ["Privileged account review", "Due soon", "Quarterly", "Dec 1", "", "Victor Amsel"], ["Audit log review sampling", "On schedule", "Quarterly", "Dec 23", "", "Nadia Fournier"], ["Configuration baseline audit", "On schedule", "Quarterly", "Dec 28", "", "Ingrid Solberg"], ["Evidence renewed before it expires", "On schedule", "Daily", "Feb 1", "", ""]];
  // The STIG counts are the Checks example (mod-after-tests.js): no ACAS or STIG data is loaded, so they carry Example.
  const VEX = '<span class="zf-ex">Example</span>';
  function tests() {
    const groups = ["Overdue", "Due soon", "On schedule"];
    const side = `<nav class="vd-cats" aria-label="Checks by state"><span class="vd-cat on">All checks<b>${CHK.length}</b></span>${groups.map((g) => `<span class="vd-cat"><i class="vd-dot vd-dot-${g.replace(/\s/g, "").toLowerCase()}"></i>${esc(g)}<b>${CHK.filter((c) => c[1] === g).length}</b></span>`).join("")}<hr>${["Monthly", "Quarterly", "Each release", "Daily"].map((c) => `<span class="vd-cat">${esc(c)}<b>${CHK.filter((x) => x[2] === c).length}</b></span>`).join("")}</nav>`;
    const list = groups.map((g) => `<div class="vd-grp"><div class="vd-grp-h"><i class="vd-dot vd-dot-${g.replace(/\s/g, "").toLowerCase()}"></i><b>${esc(g)}</b>${count(CHK.filter((c) => c[1] === g).length)}</div>
      ${CHK.filter((c) => c[1] === g).map(([t, s, c, n, f, o]) => `<div class="vd-test${t === "STIG compliance scan" ? " on" : ""}"><div><b>${esc(t)}</b><span class="ck-muted">${esc(c)} · next run ${esc(n)}</span></div>${f ? `<span class="vd-find">${esc(f)} findings</span>${/^(STIG|ACAS)/.test(t) ? VEX : ""}` : ""}${who(o)}${ic("right")}</div>`).join("")}</div>`).join("");
    const panel = `<aside class="ck-spanel dir-panel zp-panel vd-tp" aria-label="STIG compliance scan"><div class="ck-spanel-h"><b class="ck-spanel-n">Check</b><span class="ck-sp"></span>${iconBtn("ext", "Open STIG compliance scan")}</div>
      <div class="ck-spanel-b"><div class="ck-row ck-spanel-t"><h3>STIG compliance scan</h3><span class="ck-sp"></span>${btn("Record a run", "primary", null, "sm")}</div>
        <div class="vd-state vd-state-late">${ic("alert")}<div><b>Overdue since Nov 11</b><span>Monthly check · 60 open findings (CAT I 2, CAT II 17, CAT III 41) ${VEX}</span></div></div>
        <dl class="dir-dl">${[["State", status("Overdue")], ["Cadence", "Monthly"], ["Next run", "Nov 11"], ["Findings", `60 ${VEX}`], ["Owner", who("Joel Barrantes")]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl><p class="ck-muted">The ACAS and STIG counts are Example: no ACAS or STIG data is loaded.</p></div></aside>`;
    return X.withPanel(frame("Assessments", `${ph("Monitoring checks", btn("Add check", "primary", "plus", "sm"))}<div class="vd-tests">${side}<div class="ck-stack">${search("Find checks")}${list}</div></div>`), panel);
  }

  // ——— Drata: the audit hub, requests with one open in a drawer ———
  const RQ = [["AC-17(3)", "Approved WS-X90 external network baseline showing the single managed access control point", "Accepted", "Document", "", "Nov 12"], ["AC-17(4)", "Remote privileged command admission test report, approved list, attestation and window checks", "Changes asked", "Test record", "", "Nov 18"], ["AC-17(9)", "Remote access disconnect and disable test report, 30-second boundary", "Waiting", "Test record", "Joel Barrantes", "Nov 14"], ["AC-2(7)", "Privileged role table and membership change log export, LRU-013", "Waiting", "Dataset", "Priya Raghavan", "Nov 14"], ["AU-14", "Nonlocal maintenance session transcript sample, LRU-014, three sessions", "Waiting", "Document", "Joel Barrantes", "Nov 14"], ["CA-3", "External exchange agreement register with interim-approval exceptions", "Changes asked", "Document", "", "Nov 18"], ["CM-8(4)", "Component inventory accountability field export, all 20 WS-X90 line replaceable units", "Waiting", "Dataset", "Joel Barrantes", "Nov 14"], ["CM-11(2)", "Installation privilege elevation test, LRU-019 maintenance session to LRU-001", "Accepted", "Test record", "", "Nov 12"]];
  const rqState = (s) => status(s === "Accepted" ? "Accepted" : s === "Changes asked" ? "To revise" : "Pending");
  function audit() {
    const t = table([{ t: "Control", w: "100px" }, { t: "Request" }, { t: "State", w: "140px" }, { t: "Due", w: "80px" }],
      RQ.map(([c, r, s, , , d]) => [code(c), `<span class="${c === "AC-17(4)" ? "vd-sel " : ""}ck-link ck-ell">${esc(r)}</span>`, rqState(s), esc(d)]), { foot: `<span>1–8 of 14</span>` });
    const drawer = `<aside class="ck-spanel dir-panel zp-panel vd-drawer" aria-label="Request for AC-17(4)"><div class="ck-spanel-h"><b class="ck-spanel-n">Request</b><span class="ck-sp"></span>${iconBtn("left", "Previous request")}<span class="ck-muted">2 of 14</span>${iconBtn("right", "Next request")}</div>
      <div class="ck-spanel-b"><span class="ck-muted">${code("AC-17(4)")} Privileged Commands and Access</span><h3>Remote privileged command admission test report, approved list, attestation and window checks</h3>
        <ol class="vd-steps">${[["Requested", true], ["Provided", true], ["Reviewed", true], ["Accepted", false]].map(([t, d]) => `<li class="${d ? "done" : ""}">${ok(d)}<span>${t}</span></li>`).join("")}</ol>
        <div class="vd-state vd-state-cau">${ic("alert")}<div><b>Changes asked</b><span>Judged partially satisfied</span></div></div>
        <dl class="dir-dl">${[["Kind", "Test record"], ["Due", "Nov 18"], ["Campaign", link("Expanded control set assessment")], ["Assigned", who("")]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <div class="vd-file">${ic("doc")}<div><b>Remote privileged command admission test report</b><span class="ck-muted">Collected Nov 10</span></div>${iconBtn("ext", "Open the file")}</div>
      </div><div class="zp-cmp"><span class="ck-input zp-ta"><span class="ck-muted">Reply to the assessor</span></span><div class="ck-row"><span class="ck-sp"></span>${btn("Upload a new version", "secondary", null, "sm")}${btn("Comment", "primary", null, "sm")}</div></div></aside>`;
    const main = `${crumbs(["Assessments", "Expanded control set assessment"])}${ph("Requests")}
      <div class="vd-tiles">${[["All", 14], ["Waiting", 6], ["Changes asked", 4], ["Accepted", 4]].map(([k, n], i) => `<div class="vd-tile${i ? "" : " on"}"><b>${n}</b><span>${k}</span></div>`).join("")}</div>
      <div class="ck-toolbar dir-tb">${search("Find requests")}${select("State")}${select("Kind")}</div>${t}`;
    return X.withPanel(frame("Assessments", main), drawer);
  }

  // ——— Drata: people and the roles they hold ———
  const ROLES = [["AO", "Authorizing official", "R. Calloway", "Categorization, IATT and ATO"], ["AODR", "Authorizing official designated representative", "Lena Marsh", ""], ["PM/SO", "Program manager and system owner", "Ray Colston", "Operational steps"], ["SCA", "Lead assessor", "D. Okafor", "Control selection and the SAR"], ["SCA", "Assessor", "Nadia Fournier", ""], ["ISSM", "Information system security manager", "Joel Barrantes", "RMF steps, first"], ["ISSO", "Information system security officer", "Priya Raghavan", ""], ["ISSE", "Information system security engineer", "Ingrid Solberg", ""], ["User rep", "User representative", "Capt. T. Abara", ""]];
  function team() {
    const t = table([{ t: "Person" }, { t: "Role", w: "110px" }, { t: "Responsibility", w: "330px" }, { t: "Signs", w: "260px" }],
      ROLES.map(([r, long, n, s]) => [avatar(n), `<span class="vd-role">${esc(r)}</span>`, esc(long), s ? esc(s) : blank("Signs nothing")]));
    const main = `${crumbs(["Programs", "WS-X90"])}${ph("WS-X90 Sentinel Mission System", btn("Add person", "primary", "plus", "sm"))}${tabs([["Overview"], ["Team", 15], ["Activity"]], "Team")}
      <div class="vd-people">${ROLES.slice(0, 4).map(([r, , n]) => `<div class="vd-pc"><span class="ck-av vd-av">${esc(n.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</span><b>${esc(n)}</b><span class="vd-role">${esc(r)}</span></div>`).join("")}</div>
      <div class="ck-toolbar dir-tb">${search("Find people")}${select("Role")}</div>${t}`;
    return frame("Overview", main);
  }

  // ——— Vanta: a control as its tests and its documents ———
  function vcontrol() {
    const main = `${crumbs(["Programs", "WS-X90", "Controls", "AC-17(4)"])}
      <div class="vd-ch"><div><span class="ck-muted">${code("AC-17(4)")} · NIST SP 800-53 Rev 5 High</span><h1>Privileged Commands and Access</h1></div><span class="ck-sp"></span>${iconBtn("more", "Actions")}${btn("Open assessment campaign", "primary")}</div>
      <div class="vd-ctl">
        <div class="ck-stack">
          <div class="vd-meter">${ring(0, "s")}<div><b>Not assessed</b><span class="ck-muted">5 of 5 objectives mapped and evidenced · 0 of 5 assessed</span></div><span class="ck-sp"></span>${standing(AC.steps)}</div>
          <div class="vd-two">
            ${card("Requirements", `<div class="vd-list">${[["REQ-470", "Remote privileged maintenance commands pass three admission checks", true, "1 evidence"], ["REQ-078", "AC Verification Requirement 078", false, "No evidence"]].map(([c, t, okk, n]) => `<div class="vd-li">${ok(okk)}<div><b>${esc(c)}</b><span class="ck-muted">${t ? esc(t) : "Details not recorded"}</span></div><span class="${okk ? "ck-muted" : "vd-bad"}">${esc(n)}</span></div>`).join("")}</div>`, count(2))}
            ${card("Evidence", `<div class="vd-list"><div class="vd-li">${ok(false)}<div><b>Remote privileged command admission test report</b><span class="ck-muted">Collected Nov 10 · REQ-470</span></div>${status("To revise")}</div></div>`, count(1))}
          </div>
          ${card("Implemented by", table([{ t: "Component" }, { t: "Status", w: "200px" }, { t: "Evidence", n: true, w: "100px" }], AC.comps.map(([a, s, e]) => [link(a), status(s), num(e)])), count(4))}
        </div>
        <aside class="vd-side">${[["Owner", who("")], ["Status", status("Not assessed")], ["Family", link("AC Access Control")], ["Responsibility", "This system"], ["Next step", link("Open assessment campaign")]].map(([k, v]) => `<div><span class="ck-muted">${k}</span><div>${v}</div></div>`).join("")}</aside>
      </div>`;
    return frame("Controls", main);
  }

  const G = "From Vanta and Drata";
  [["vhome", "Home: what needs you (Vanta)", home], ["vframeworks", "Programs as score cards (Vanta and Drata)", frameworks], ["vtests", "Checks by state (Vanta)", tests], ["vcontrol", "A control as its requirements and evidence (Vanta)", vcontrol],
    ["daudit", "Audit requests with a drawer (Drata)", audit], ["dteam", "People and roles (Drata)", team]].forEach(([id, t, f]) => PA.dirba.add(id, t, f, G));
  void pk; void muted;
})();

// About › Before & after › Direction (route before-after-direction): one consolidated design, chosen for the reader
// instead of more options. Canvas Kit's type, colour and controls; V3's structure (ten places, a record's tabs, a row opens
// its page and the eye previews it, the work done on the record, one toolbar row); flat cards with a border and no shadow on
// the slate page; one value a table cell; no sentence under a title. The control record is the product's own: the control
// status ladder, its Next step, the implementation, then comments and activity in one Section, with Details in the rail.
// Mockups only, drawn with the kit's pieces (PA.ckkit) and WS-X90's recorded data. Nothing in the prototype changes.
(function () {
  const PA = window.PA; if (!PA || !PA.S || !PA.ckkit) return;
  const { S, ROUTE_NAV, h } = PA;
  const { esc, header } = h;
  const K = PA.ckkit;
  const { ic, btn, iconBtn, status, pill, count, avatar, select, search, tabs, crumbs, card, table, pager, code, muted } = K;
  const ROUTE = "before-after-direction";
  const W = 1440;

  // Flat: the same frame, marked so the CSS takes its shadows off.
  const flat = (html) => html.replace('class="ck-app"', 'class="ck-app dir"');
  const frame = (on, main, nav, kind) => flat(K.frame(on, main, nav, kind));
  const withPanel = (html, p) => html.replace(/<\/main>\s*<\/div>/, `</main>${p}</div>`);

  // ——— Small pieces ———
  const ph = (title, actions) => `<div class="ck-ph"><div class="ck-ph-t"><h1>${esc(title)}</h1></div><div class="ck-ph-a">${actions || ""}</div></div>`;
  const views = (xs, on) => `<span class="dir-views">${xs.map(([t, n]) => `<span class="dir-view${t === on ? " on" : ""}">${esc(t)}${n != null ? `<span>${esc(n)}</span>` : ""}</span>`).join("")}</span>`;
  // One toolbar row: search, saved views, filters, then Columns and the one primary.
  const bar = (ph0, vs, on, filters, primary) => `<div class="ck-toolbar dir-tb">${search(ph0)}${views(vs, on)}${filters.map(select).join("")}<span class="ck-sp"></span>${iconBtn("list", "Columns")}${primary ? btn(primary, "primary", "plus", "sm") : ""}</div>`;
  const eye = `<span class="dir-eye" title="Preview" aria-label="Preview">${ic("dot")}</span>`;
  const link = (t) => `<span class="ck-link">${esc(t)}</span>`;
  const num = (v) => `<span class="dir-num">${esc(v)}</span>`;
  const none = muted("None");
  const rail = (title, rows, extra) => `<aside class="dir-rail" aria-label="${esc(title)}"><div class="dir-rail-h"><h3>${esc(title)}</h3>${extra || ""}</div><dl class="dir-dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></aside>`;
  const stat = (label, value, tone) => `<div class="dir-stat${tone ? " dir-" + tone : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
  const marks = (xs) => `<div class="dir-strip" aria-hidden="true">${xs.map(([k, n]) => `<i class="dir-m-${k}" style="flex:${n}"></i>`).join("")}</div>`;
  const key = (xs) => `<div class="dir-key">${xs.map(([k, t, n]) => `<span><i class="dir-m-${k}"></i>${esc(t)}<b>${esc(n)}</b></span>`).join("")}</div>`;
  // The control status ladder, the product's own: each step done, the current one, the rest to come.
  const ladder = (steps) => `<ol class="dir-ladder">${steps.map(([t, v, s]) => `<li class="${s}"><span class="dir-ld-i">${s === "done" ? ic("check") : ""}</span><b>${esc(t)}</b><span>${esc(v)}</span></li>`).join("")}</ol>`;
  const ev = (icon, who, what, when) => `<li class="dir-ev"><span class="dir-ev-i">${ic(icon)}</span><span><b>${esc(who)}</b> ${what}</span><span class="ck-muted">${esc(when)}</span></li>`;
  const cm = (who, role, when, text) => `<li class="dir-cm"><span class="ck-av">${esc(who.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</span><div><div class="dir-cm-h"><b>${esc(who)}</b>${role ? pill(role) : ""}<span class="ck-muted">${esc(when)}</span><span class="ck-sp"></span>${iconBtn("more", "Comment actions")}</div><p>${esc(text)}</p></div></li>`;
  const composer = (ph0) => `<div class="dir-comp"><span class="ck-av ck-av-me">IS</span><span class="ck-input dir-comp-in"><span class="ck-muted">${esc(ph0)}</span></span>${btn("Comment", "secondary", null, "sm")}</div>`;

  // ——— AC-17(4), as recorded ———
  const AC = {
    steps: [["Requirement", "5 of 5 objectives", "done"], ["Evidence", "5 of 5 objectives", "done"], ["Assessed", "0 of 5 published", "now"], ["Satisfied", "", "todo"]],
    comps: [["Maintenance Access Gateway", "Partially implemented", "1"], ["Mission Computer", "Partially implemented", "0"], ["Platform Management Controller", "Partially implemented", "0"], ["Ground data link", "Partially implemented", "0"]],
    details: [["Status", status("Not assessed")], ["Owner", avatar("")], ["Baseline", "NIST SP 800-53 Rev 5 High"], ["Responsibility", "This system"], ["Family", link("AC Access Control")], ["Determined by", muted("Not determined")], ["Next step", link("Open assessment campaign")]],
  };
  const acActivity = () => `<ol class="dir-tl">
      ${cm("Marcus Ryde", "Gate reviewer", "Nov 17", "Is AC-17(4) going to be published before PDR? It is one of the gate's controls.")}
      ${ev("check", "D. Okafor", `judged 5 objectives in ${link("Expanded control set assessment")}`, "Nov 14")}
      ${ev("edit", "Ingrid Solberg", `asked for changes on ${link("Remote privileged command admission test report")}`, "Nov 13")}
      ${ev("doc", "Priya Raghavan", "edited the implementation statement", "Nov 12")}
    </ol>`;

  // ——— 1. Program overview ———
  function overview() {
    const main = `${crumbs(["Programs", "WS-X90"])}
      ${ph("WS-X90 Sentinel Mission System", `${iconBtn("more", "More actions")}${btn("Open the PDR package", "primary")}`)}
      ${tabs([["Overview"], ["Team", 15], ["Activity"]], "Overview")}
      <div class="dir-cols">
        <div class="ck-stack">
          <div class="dir-stats">${stat("Controls satisfied", "41%")}${stat("Open operational issues", "43")}${stat("Open risks", "40")}${stat("My tasks", "4")}</div>
          ${card("560 controls", `${marks([["sat", 227], ["part", 48], ["na", 86], ["ne", 185], ["nr", 14]])}${key([["sat", "Satisfied", 227], ["part", "Partially satisfied", 48], ["na", "Not assessed", 86], ["ne", "No evidence", 185], ["nr", "No requirement", 14]])}`, `<span class="ck-sp"></span>${link("Open control status")}`)}
          ${card("PDR · Preliminary design review", table([{ t: "Criterion" }, { t: "Status", w: "180px" }], [["PDR package", status("Completed")], ["Requirements", status("Not ready")], ["SCTM workbook", status("Completed")], ["Connections", status("Not ready")], ["Boundary", status("To review")]]), `<span class="ck-sp"></span><span class="ck-muted">Due Nov 24</span>`)}
        </div>
        ${rail("Program details", [["Authorization", status("ATO with conditions")], ["Impact", "High"], ["Phase", "TMRR"], ["Increment", "2"], ["Authorizing official", avatar("R. Calloway")], ["ISSM", avatar("Joel Barrantes")], ["Baseline", link("WS-X90 Tailored Security Baseline")]])}
      </div>`;
    return frame("Overview", main);
  }

  // ——— 2. Controls register ———
  const CTL = [["AC-1", "Policy and Procedures", "Partially satisfied", "17", "17"], ["AC-2", "Account Management", "Satisfied", "26", "26"], ["AC-2(1)", "Automated System Account Management", "Satisfied", "1", "1"], ["AC-2(2)", "Automated Temporary and Emergency Account Management", "Satisfied", "1", "1"], ["AC-2(3)", "Disable Accounts", "Satisfied", "4", "4"], ["AC-2(4)", "Automated Audit Actions", "Satisfied", "5", "5"], ["AC-2(5)", "Inactivity Logout", "No evidence", "1", "0"], ["AC-2(7)", "Privileged User Accounts", "Not assessed", "4", "4"], ["AC-2(9)", "Restrictions on Use of Shared and Group Accounts", "Satisfied", "2", "2"], ["AC-17(4)", "Privileged Commands and Access", "Not assessed", "5", "5"]];
  const ctlCols = [{ t: "Control", w: "120px" }, { t: "Name" }, { t: "Status", w: "190px" }, { t: "Objectives mapped", n: true, w: "150px" }, { t: "With evidence", n: true, w: "130px" }];
  const ctlRows = (on) => CTL.map(([c, t, s, m, e]) => [`<span class="dir-name${c === on ? " on" : ""}">${code(c)}${c === on ? eye : ""}</span>`, link(t), status(s), num(m), num(e)]);
  function controls() {
    const main = `${ph("Controls")}
      ${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}
      ${bar("Find controls", [["All", 560], ["No requirement", 14], ["No evidence", 185]], "All", ["Family", "Status", "Owner"], "Add control")}
      ${table(ctlCols, ctlRows(), { foot: pager(1, 25, 560) })}`;
    return frame("Controls", main);
  }

  // ——— 3. Control record ———
  function control() {
    const main = `${crumbs(["Programs", "WS-X90", "Controls", "AC-17(4)"])}
      ${ph("Privileged Commands and Access", `${iconBtn("more", "Actions")}${btn("Open assessment campaign", "primary")}`)}
      ${tabs([["Overview"], ["Objectives", 5], ["Requirements", 2], ["Evidence", 1], ["Findings", 1]], "Overview")}
      <div class="dir-cols">
        <div class="ck-stack">
          ${card("", ladder(AC.steps), "", "dir-card-ladder")}
          ${card("Implementation", `<p class="dir-prose">Remote privileged access exists on two paths, both bounded. The Maintenance Access Gateway admits a privileged command from a Maintenance Laptop only when the command is on the approved list, the laptop presents a current attestation and the session falls inside a scheduled window.</p>
            ${table([{ t: "Component" }, { t: "Status", w: "200px" }, { t: "Evidence", n: true, w: "100px" }], AC.comps.map(([a, s, e]) => [link(a), status(s), num(e)]))}`, `<span class="ck-sp"></span>${iconBtn("edit", "Edit implementation")}`)}
          ${card("Comments and activity", `${composer("Comment on AC-17(4)")}${acActivity()}`, count(4))}
        </div>
        ${rail("Control details", AC.details)}
      </div>`;
    return frame("Controls", main);
  }

  // ——— 4. Preview beside the register ———
  function preview() {
    const main = `${ph("Controls")}
      ${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}
      ${bar("Find controls", [["All", 560], ["No requirement", 14]], "All", ["Status"], "Add control")}
      ${table([{ t: "Control", w: "110px" }, { t: "Name" }, { t: "Status", w: "170px" }], CTL.map(([c, t, s]) => [`<span class="dir-name${c === "AC-17(4)" ? " on" : ""}">${code(c)}${c === "AC-17(4)" ? eye : ""}</span>`, link(t), status(s)]), { foot: pager(1, 25, 560) })}`;
    const panel = `<aside class="ck-spanel dir-panel" aria-label="Control preview">
      <div class="ck-spanel-h"><b class="ck-spanel-n">Control preview</b><span class="ck-sp"></span>${iconBtn("left", "Previous control")}<span class="ck-muted">44 of 560</span>${iconBtn("right", "Next control")}${iconBtn("ext", "Open AC-17(4)")}${iconBtn("more", "Close Control preview")}</div>
      <div class="ck-spanel-b">
        <div class="ck-row ck-spanel-t"><h3>Privileged Commands and Access</h3><span class="ck-sp"></span>${btn("Edit", "primary", null, "sm")}${iconBtn("more", "More actions")}</div>
        <dl class="dir-dl">${[["Control", code("AC-17(4)")], ["Status", status("Not assessed")], ["Owner", avatar("")], ["Next step", link("Open assessment campaign")]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        ${ladder(AC.steps)}
        <div class="dir-sec"><div class="ck-row"><b>Requirements</b>${count(2)}</div>${table([{ t: "Requirement", w: "110px" }, { t: "Evidence", n: true }], [[link("REQ-470"), num("1")], [link("REQ-078"), num("0")]])}</div>
      </div></aside>`;
    return withPanel(frame("Controls", main), panel);
  }

  // ——— 5. Requirements register ———
  const REQ = [["REQ-001", "AC Enforcement Requirement 001", "Navigation & Timing Subsystem", "2", "1", "Supported"], ["REQ-002", "AC Verification Requirement 002", "Protected Network Gateway", "1", "1", "Supported"], ["REQ-003", "AC Configuration Requirement 003", "Platform Management Controller", "1", "1", "Supported"], ["REQ-004", "AC Monitoring Requirement 004", "Navigation & Timing Subsystem", "1", "0", "No evidence"], ["REQ-005", "AC Enforcement Requirement 005", "Mission Computer", "1", "1", "Supported"], ["REQ-006", "AC Verification Requirement 006", "Mission Computer", "1", "1", "Supported"], ["REQ-007", "AC Configuration Requirement 007", "Protected Network Gateway", "1", "1", "Supported"], ["REQ-008", "AC Monitoring Requirement 008", "Platform Management Controller", "2", "0", "No evidence"], ["REQ-009", "AC Enforcement Requirement 009", "Mission Computer", "1", "1", "Supported"]];
  function requirements() {
    const main = `${ph("Requirements")}
      ${tabs([["All", 654], ["Engineering", 640], ["CUSA-SSRD", 14]], "All")}
      ${bar("Find requirements", [["All", 654], ["No evidence", 286]], "All", ["Status", "Component", "Owner"], "Create requirement")}
      ${table([{ t: "Code", w: "110px" }, { t: "Title" }, { t: "Allocated to", w: "250px" }, { t: "Controls", n: true, w: "100px" }, { t: "Evidence", n: true, w: "100px" }, { t: "Status", w: "160px" }], REQ.map(([c, t, a, n, e, s]) => [code(c), link(t), esc(a), num(n), num(e), status(s)]), { foot: pager(1, 25, 654) })}`;
    return frame("Requirements", main);
  }

  // ——— 6. Evidence register ———
  const EVI = [["Authorized internal-connection register and switch enforcement state", "Dataset", "REQ-518", "Nov 15", "Priya Raghavan"], ["Destruction certificates for six retired units", "Document", "REQ-435", "Nov 15", "Victor Amsel"], ["Maintenance session teardown verification test report", "Test record", "REQ-386", "Nov 15", "Joel Barrantes"], ["Pinned toolchain record export", "Dataset", "REQ-186", "Nov 15", "Joel Barrantes"], ["Protected information location map and location-change log", "Document", "REQ-592", "Nov 15", "Priya Raghavan"], ["Time source comparison test report", "Test record", "REQ-248", "Nov 15", "Ingrid Solberg"], ["REQ-127 configuration export, AU-9(3)", "Dataset", "REQ-127", "Nov 14", "Priya Raghavan"], ["REQ-523 configuration export, SC-7(21)", "Dataset", "REQ-523", "Nov 14", "Ingrid Solberg"]];
  function evidence() {
    const main = `${ph("Evidence")}
      ${tabs([["Artifacts", 368], ["Sources"]], "Artifacts")}
      ${bar("Find evidence", [["All", 368], ["Waiting on review", 88]], "All", ["Kind", "Owner"], "Add evidence")}
      ${table([{ t: "Evidence" }, { t: "Kind", w: "140px" }, { t: "Requirement", w: "130px" }, { t: "Last version", w: "130px" }, { t: "Owner", w: "200px" }], EVI.map(([t, k, r, d, o]) => [link(t), esc(k), code(r), esc(d), avatar(o)]), { foot: pager(1, 25, 368) })}`;
    return frame("Evidence", main);
  }

  // ——— 7. Risk register ———
  const RISK = [["Payload arm and release records become unverifiable as signing keys rotate", "Critical", "Mitigate", "Nov 2", true], ["A password on its own reaches WS-X90 at the flightline", "Critical", "Mitigate", "Dec 13"], ["Risk arising from REQ-039", "High", "Mitigate", "Oct 2", true], ["Risk arising from REQ-100", "High", "Mitigate", "Oct 6", true], ["The payload interlock's trust basis is asserted and six units identify themselves", "High", "Mitigate", "Nov 15", true], ["Low-rate exhaustion and unattributable egress at the WS-X90 external boundary", "High", "Mitigate", "Nov 22"], ["The mission link is unmonitored and three firmware domains cannot be verified", "High", "Mitigate", "Nov 30"], ["An unsealed service connector leaves a physical route into the maintenance bay", "High", "Mitigate", "Dec 8"], ["Risk arising from REQ-024", "Moderate", "Mitigate", "Dec 5"]];
  function risks() {
    const main = `${ph("Risks")}
      ${tabs([["Risks", 40], ["POA&M", 31]], "Risks")}
      ${bar("Find risks", [["Open", 40], ["No owner", 40]], "Open", ["Severity", "Response", "Owner"], "Create risk")}
      ${table([{ t: "Risk" }, { t: "Severity", w: "140px" }, { t: "Response", w: "130px" }, { t: "Due", w: "130px" }], RISK.map(([t, s, r, d, late]) => [link(t), status(s), esc(r), late ? `<span class="ck-late">${esc(d)}</span>` : esc(d)]), { foot: pager(1, 25, 40) })}`;
    return frame("Risks", main);
  }

  // ——— 8. Assessment finding, worked on its own page ———
  function finding() {
    const main = `${crumbs(["Programs", "WS-X90", "Findings", "AC-17(4)"])}
      ${ph("Privileged Commands and Access judged partially satisfied", `${iconBtn("more", "Actions")}${btn("Create remediation item", "primary")}`)}
      ${tabs([["Overview"], ["Evidence", 1], ["Risks", 0]], "Overview")}
      <div class="dir-cols">
        <div class="ck-stack">
          ${card("What the assessor found", `<p class="dir-prose">AC-17(04)(a)[03] is not met: a privileged command from the ground data link was admitted outside a scheduled maintenance window during the November 14 test.</p>`)}
          ${card("Objectives", table([{ t: "Objective", w: "200px" }, { t: "Determination" }], [[code("AC-17(04)(a)[01]"), status("Satisfied")], [code("AC-17(04)(a)[02]"), status("Satisfied")], [code("AC-17(04)(a)[03]"), status("Other than satisfied")], [code("AC-17(04)(b)[01]"), status("Satisfied")], [code("AC-17(04)(b)[02]"), status("Satisfied")]]), count(5))}
          ${card("Remediation", `<div class="dir-empty"><b>No remediation item</b>${btn("Create remediation item", "secondary", "plus", "sm")}</div>`)}
          ${card("Risks", `<div class="dir-empty"><b>No risk recorded</b>${btn("Create risk", "secondary", "plus", "sm")}</div>`)}
        </div>
        ${rail("Finding details", [["Determination", status("Partially satisfied")], ["Control", link("AC-17(4)")], ["Results", status("Draft")], ["Campaign", link("Expanded control set assessment")], ["Assessor", avatar("D. Okafor")], ["Judged", "Nov 14"]])}
      </div>`;
    return frame("Findings", main);
  }

  // ——— Monitoring checks: v1 and v2's Vanta-style checks, as a register of their own ———
  const CHK = [["ACAS vulnerability scan, mission network", "Overdue", "Monthly", "Nov 15", "4", "Joel Barrantes"], ["STIG compliance scan", "Overdue", "Monthly", "Nov 11", "75", "Joel Barrantes"], ["Known-affected components, from each SBOM", "Overdue", "Each release", "Nov 9", "", "Ingrid Solberg"], ["POA&M review", "Due soon", "Monthly", "Nov 21", "", "Priya Raghavan"], ["Privileged account review", "Due soon", "Quarterly", "Dec 1", "", "Victor Amsel"], ["Audit log review sampling", "On schedule", "Quarterly", "Dec 23", "", "Nadia Fournier"], ["Configuration baseline audit", "On schedule", "Quarterly", "Dec 28", "", "Ingrid Solberg"], ["Evidence renewed before it expires", "On schedule", "Daily", "Feb 1", "", ""]];
  function checks() {
    const main = `${ph("Assessments")}
      ${tabs([["Campaigns", 4], ["Monitoring checks", 12], ["Findings", 174]], "Monitoring checks")}
      ${bar("Find checks", [["All", 12], ["Overdue", 3]], "All", ["Status", "Cadence", "Owner"], "Add check")}
      ${table([{ t: "Check" }, { t: "Status", w: "160px" }, { t: "Cadence", w: "130px" }, { t: "Next run", w: "120px" }, { t: "Findings", n: true, w: "100px" }, { t: "Owner", w: "200px" }], CHK.map(([t, s, c, n, f, o]) => [link(t), status(s), esc(c), esc(n), f ? num(f) : muted("—"), avatar(o)]), { foot: pager(1, 12, 12) })}`;
    return frame("Assessments", main);
  }

  // ——— 9. Create form ———
  function form() {
    const f = (label, ctl, o) => `<div class="ck-field${o && o.err ? " err" : ""}"><label>${esc(label)}${o && o.req ? '<span class="ck-req">*</span>' : ""}</label>${ctl}${o && o.hint ? `<span class="ck-hint">${o.err ? ic("alert") : ""}${esc(o.hint)}</span>` : ""}</div>`;
    const tin = (v, o) => `<span class="ck-input ck-tin${o && o.err ? " err" : ""}">${v ? esc(v) : `<span class="ck-muted">${esc((o && o.ph) || "")}</span>`}${o && o.icon ? ic(o.icon) : ""}</span>`;
    const modal = `<div class="dir-scrim"><div class="ck-modal dir-modal" role="dialog" aria-label="Create risk">
        <div class="ck-row"><h3>Create risk</h3><span class="ck-sp"></span>${iconBtn("more", "Close")}</div>
        ${f("Title", tin("Maintenance laptops reach the mission computer over the service port"), { req: true })}
        <div class="ck-cols">${f("Likelihood", `<span class="ck-select err">Choose a likelihood${ic("chev")}</span>`, { req: true, err: true, hint: "Choose how likely the threat is." })}${f("Impact", `<span class="ck-select">High${ic("chev")}</span>`, { req: true })}</div>
        <div class="ck-cols">${f("Owner", tin("", { ph: "Search people and organizations", icon: "search" }))}${f("Response due", tin("12/13/2026", { icon: "cal" }))}</div>
        <div class="ck-modal-f">${btn("Cancel", "tertiary")}${btn("Create risk", "primary")}</div>
      </div></div>`;
    return frame("Risks", risksMain() + modal);
  }
  const risksMain = () => `${ph("Risks")}${tabs([["Risks", 40], ["POA&M", 31]], "Risks")}${bar("Find risks", [["Open", 40]], "Open", ["Severity"], "Create risk")}${table([{ t: "Risk" }, { t: "Severity", w: "140px" }, { t: "Due", w: "130px" }], RISK.slice(0, 6).map(([t, s, , d]) => [link(t), status(s), esc(d)]))}`;

  // ——— 10. Phone ———
  function phone() {
    const top = `<div class="ckp-top">${ic("grid")}<span class="ck-logo"><b>PA</b></span><span class="ck-sp"></span>${iconBtn("search", "Search")}<span class="ck-av">IS</span></div>`;
    const dev = (cap, body) => `<figure class="ckp"><div class="ckp-dev">${top}<div class="ckp-b">${body}</div></div><figcaption>${esc(cap)}</figcaption></figure>`;
    const ptabs = (xs, on) => `<div class="ck-tabs ckp-tabs">${xs.map(([t, n]) => `<span class="ck-tab${t === on ? " on" : ""}">${esc(t)}${n != null ? count(n) : ""}</span>`).join("")}</div>`;
    const a = dev("Control record", `<div class="ck-crumbs"><span class="ck-link">Controls</span>${ic("right")}<span>AC-17(4)</span></div>
      <h1 class="ckp-h1">Privileged Commands and Access</h1>
      <div class="ck-row">${btn("Open assessment campaign", "primary", null, "sm")}${iconBtn("more", "Actions")}</div>
      ${ptabs([["Overview"], ["Objectives", 5], ["Requirements", 2], ["Evidence", 1]], "Overview")}
      <div class="dir-disc">${ic("right")}<b>Control details</b><span class="ck-sp"></span>${status("Not assessed")}</div>
      ${card("", ladder(AC.steps), "", "dir-card-ladder")}
      ${card("Comments and activity", `${composer("Comment")}<ol class="dir-tl">${ev("check", "D. Okafor", "judged 5 objectives", "Nov 14")}${ev("doc", "Priya Raghavan", "edited the implementation", "Nov 12")}</ol>`, count(4))}`);
    const b = dev("Controls register", `<div class="ck-row"><h1 class="ckp-h1">Controls</h1><span class="ck-sp"></span>${count(560)}</div>
      <span class="ck-input ck-input-search ckp-full">${ic("search")}<span>Find controls</span></span>
      <div class="ck-row">${views([["All", 560], ["No evidence", 185]], "All")}</div>
      <div class="ckp-list">${CTL.slice(0, 8).map(([c, t, s]) => `<div class="ckp-li dir-pli"><span class="dir-pli-t">${code(c)}<span>${esc(t)}</span></span>${status(s)}</div>`).join("")}</div>`);
    return `<div class="ck-app dir ckp-stage" style="width:${W}px">${a}${b}</div>`;
  }

  // ——— What was chosen, from where ———
  const CHOICES = [
    ["From Canvas Kit", ["Type, colour and the controls: buttons, statuses, inputs, tabs, tables", "The slate page with white surfaces, for contrast", "Side panel preview and modal forms"]],
    ["From V3", ["Ten places in one sidebar", "A record's kinds as tabs across the page", "A row opens its page; the eye opens its preview", "Work done on the record: Create remediation item and Create risk on the finding", "One toolbar row with saved views"]],
    ["From v1 and v2 (Vanta)", ["Monitoring checks as a register of their own", "An overview of one band of numbers and one chart", "At most two coloured cells a row, one colour per status", "Nothing between a record's title and its tabs", "A dash for an empty value"]],
    ["From the app", ["The control status ladder and its Next step", "Details in a rail beside the body", "Comments and activity in one section of the record"]],
    ["Left out", ["Card shadows: cards are flat with a border", "Second lines and notes inside table cells", "Sentences under titles", "The GitHub-style console on a control", "Drata's restyle"]],
  ];
  const SCREENS = [
    ["overview", "Program overview", overview, "overview"],
    ["control", "Control record", control, "control--AC-17(4)"],
    ["preview", "Control preview beside the register", preview, "controls"],
    ["controls", "Controls", controls, "controls"],
    ["requirements", "Requirements", requirements, "requirements"],
    ["evidence", "Evidence", evidence, "evidence"],
    ["risks", "Risks", risks, "risks"],
    ["checks", "Monitoring checks", checks, "assessments"],
    ["finding", "Assessment finding", finding, null],
    ["form", "Create risk", form, "risks"],
    ["phone", "On a phone", phone, null],
  ];

  function draw() {
    const tabsHtml = S["before-after"] ? (() => { const t = document.createElement("template"); t.innerHTML = S["before-after"](); const el = t.content.querySelector(".ba-tabs"); if (el) el.querySelectorAll('[role="tab"]').forEach((x) => { const sel = x.dataset.go === ROUTE; x.setAttribute("aria-selected", String(sel)); x.classList.toggle("on", sel); }); return el ? el.outerHTML : ""; })() : "";
    setTimeout(fit, 0);
    return `<div class="main ba ckba dirba">${header("Before, v1, v2 and V3", `<span class="num">${SCREENS.length} screens</span><span>Mockups only</span>`, "")}${tabsHtml}
      <section class="drba-hero"><h2>One direction</h2>
        <div class="dirba-pick">${CHOICES.map(([t, xs]) => `<div><h4>${esc(t)}</h4><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>
        <nav class="drba-jump" aria-label="Screens">${SCREENS.map(([id, t]) => `<a href="#${ROUTE}" data-dir-jump="dir-${id}">${esc(t)}</a>`).join("")}</nav>
      </section>
      ${SCREENS.map(([id, t, f, r]) => `<section class="ckba-pair" id="dir-${id}"><div class="ba-ph"><div class="ba-ph-t"><h3 tabindex="-1">${esc(t)}</h3></div>${r ? `<div class="btns"><button type="button" class="btn sm" data-ckba-open="${esc(r)}">Open today's screen</button></div>` : ""}</div>
        <div class="ckba-stage"><div class="ckba-fit" data-dir-fit>${f()}</div></div></section>`).join("")}
    </div>`;
  }

  // Scale each 1440px mockup to its column, as the Canvas Kit tab does.
  function fit() {
    document.querySelectorAll("[data-dir-fit]").forEach((el) => {
      const app = el.firstElementChild; if (!app) return;
      const z = Math.min(1, el.clientWidth / W);
      app.style.transformOrigin = "0 0";
      app.style.transform = z < 1 ? `scale(${z})` : "";
      el.style.height = `${Math.ceil(app.offsetHeight * z)}px`;
    });
  }
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  document.addEventListener("click", (e) => {
    const j = e.target.closest("[data-dir-jump]");
    if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.dirJump); if (t) t.scrollIntoView({ block: "start", behavior: "smooth" }); }
  });

  ROUTE_NAV[ROUTE] = "before-after";
  const g = function () { return draw(); }; g.__v2c = true; S[ROUTE] = g;
  // No tab of its own: the Board (mod-zzzz-v8-board.js) shows these screens as its last section.
  PA.dirba = { count: () => SCREENS.length, draw: (id) => { const s = SCREENS.find((x) => x[0] === id); return s ? s[2]() : ""; } };
})();

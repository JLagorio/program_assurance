// Program Assurance v2 · Home, round 2 (Joe, Dec 4: "it doesn't make sense to show control satisfaction if you are building out
// programs"). Home now answers three questions for someone running programs: what is due of me, which gates are coming, and where
// each program is in its life cycle. Controls satisfied moves off Home; it stays on each program's Overview and on Programs.
// Every fact comes from what the prototype records: each program's phase and next gate as Programs prints them, and My work's rows.
(function () {
  const PA = window.PA, V3 = PA && PA.v3;
  if (!V3) return;
  const esc = PA.h && PA.h.esc ? PA.h.esc : (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PHASES = ["MSA", "TMRR", "EMD", "Test", "Ops"];
  // [code, name, phase, next gate, its day (ISO), owner, note]: Programs' Phase cell, as recorded. Today is Nov 17, 2026.
  const PROGS = [
    ["PRG-1090", "WS-X90 Sentinel Mission System", "TMRR", "PDR", "2026-11-24", "Ray Colston", "Increment 2 · 2 of 5 deliverables ready"],
    ["PRG-2201", "Customer C · G25 Battery Control Fielding", "TMRR", "PDR", "2026-11-19", "", ""],
    ["PRG-1007", "Field operations mobile", "Ops", "IOC", "2026-11-19", "Priya Raghavan", "Planned"],
    ["PRG-2101", "Customer A · X800 Rail Integration", "Ops", "SAR", "2026-12-01", "Dan Whitfield", "Host F-16 Block 70"],
    ["PRG-2102", "Customer B · X800 Palletized Integration", "EMD", "SSP", "2026-11-16", "Hana Lindqvist", "Host C-130J"],
    ["PRG-1041", "Atlas payments platform", "Test", "PRR", "2026-09-04", "", ""],
    ["PRG-1028", "Northwind data warehouse", "EMD", "CDR", "2025-12-12", "Marcus Ryde", ""],
    ["PRG-1013", "Corporate identity provider", "TMRR", "RMF strategy", "2025-08-21", "", ""],
    ["PRG-0994", "Legacy billing gateway", "TMRR", "SRR", "2025-04-22", "", ""],
  ];
  const TODAY = new Date("2026-11-17T12:00:00");
  const day = (iso) => new Date(iso + "T12:00:00");
  const days = (iso) => Math.round((day(iso) - TODAY) / 864e5);
  const md = (iso) => day(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(iso.slice(0, 4) !== "2026" ? { year: "numeric" } : {}) });
  const when = (iso) => { const d = days(iso); return d < 0 ? `${-d} day${d === -1 ? "" : "s"} late` : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`; };
  const href = (code) => code === "PRG-1090" ? `href="#overview" data-v2prog="PRG-1090"` : `href="#portfolio" data-v2go="portfolio" data-v2q="${esc(JSON.stringify({ open: { kind: "v7o-prog", id: code } }))}"`;
  const initials = (n) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

  // The life cycle as five steps, the program's own filled up to its phase (the Overview's Lifecycle, small).
  const phaseBar = (ph) => { const at = PHASES.indexOf(ph); return `<span class="hh-ph" role="img" aria-label="Phase ${esc(ph)}, ${at + 1} of 5">${PHASES.map((p, i) => `<i class="${i < at ? "done" : i === at ? "now" : ""}"></i>`).join("")}<b>${esc(ph)}</b></span>`; };

  // Coming up: the next gate of every program within 30 days, soonest first; one just missed leads.
  const upcoming = PROGS.filter((p) => days(p[4]) >= -7 && days(p[4]) <= 30).sort((a, b) => a[4].localeCompare(b[4]));
  const late = PROGS.filter((p) => days(p[4]) < -7);
  const gateRow = (p) => { const d = day(p[4]); const lateNow = days(p[4]) < 0; return `<a class="hh-gate${lateNow ? " late" : ""}" ${href(p[0])}>
      <span class="hh-cal"><small>${d.toLocaleDateString("en-US", { month: "short" })}</small><b>${d.getDate()}</b></span>
      <span class="hh-gt"><b>${esc(p[3])}</b><span>${esc(p[1])}</span></span>
      <span class="hh-when">${esc(when(p[4]))}</span></a>`; };

  const progRow = (p) => `<tr data-hh-go="${esc(p[0])}"><td><a class="hh-pn" ${href(p[0])}>${esc(p[1])}</a>${p[6] ? `<span class="hh-sub">${esc(p[6])}</span>` : ""}</td>
      <td>${phaseBar(p[2])}</td>
      <td><span class="hh-next${days(p[4]) < 0 ? " late" : ""}">${esc(p[3])} · ${esc(md(p[4]))}</span></td>
      <td>${p[5] ? `<span class="hh-who"><i>${esc(initials(p[5]))}</i>${esc(p[5])}</span>` : `<span class="hh-none">No owner</span>`}</td></tr>`;

  // For you: My work's urgent rows and its counts, as My work lists them.
  const FOR_YOU = [
    ["Remediate CVE-2024-6387 on the Mission Computer", "High · 8 days late", "bad"],
    ["Complete the expanded control set assessment", "ATO condition · due Nov 20", "warn"],
    ["Requirements: 14 controls with no requirement", "PDR deliverable · due Nov 24", ""],
  ];
  const COUNTS = [["Needs my approval", 8], ["Conditions to close", 3], ["Waiting on others", 2]];

  const FILTERS = [["all", "All"], ["setup", "Getting started"], ["build", "In development"], ["field", "Fielded"]];
  const groupOf = (p) => (p[6] === "Planned" || p[2] === "MSA" ? "setup" : p[2] === "Ops" ? "field" : "build");
  let filter = "all";
  const progTable = () => { const rows = PROGS.filter((p) => filter === "all" || groupOf(p) === filter); return `<table class="hh-table"><thead><tr><th>Program</th><th>Phase</th><th>Next gate</th><th>Owner</th></tr></thead><tbody>${rows.map(progRow).join("")}</tbody></table>`; };

  // Timeline: every program a lane, its next gate a marker on a 14-weeks-back-to-90-days-ahead axis; one long overdue is a chip.
  const FROM = "2026-11-03", TO = "2027-02-15", SPAN = (day(TO) - day(FROM)) / 864e5;
  const x = (iso) => (((day(iso) - day(FROM)) / 864e5) / SPAN) * 100;
  const MONTHS = ["2026-12-01", "2027-01-01", "2027-02-01"];
  const lanes = [...PROGS].sort((a, b) => a[4].localeCompare(b[4]) * -1).sort((a, b) => { const ia = day(a[4]) >= day(FROM), ib = day(b[4]) >= day(FROM); return ia === ib ? a[4].localeCompare(b[4]) : ia ? -1 : 1; });
  const lane = (p) => { const inW = day(p[4]) >= day(FROM); const lateNow = days(p[4]) < 0; return `<a class="hh-lane" ${href(p[0])}><span class="hh-ln">${esc(p[1])}<small>${esc(p[2])}</small></span><span class="hh-track">${inW
      ? `<span class="hh-mk${lateNow ? " late" : ""}" style="inset-inline-start:${x(p[4]).toFixed(2)}%"><i></i><b>${esc(p[3])} · ${esc(md(p[4]))}</b></span>`
      : `<span class="hh-od">${esc(p[3])} overdue since ${esc(md(p[4]))}</span>`}</span></a>`; };
  const timeline = () => `<section class="hh-card hh-tl" aria-labelledby="hh-tl"><div class="hh-h"><h2 id="hh-tl">Gates across programs</h2><span class="hh-key"><i></i>Next gate<i class="late"></i>Late</span></div>
      <div class="hh-axis"><span class="hh-ln"></span><span class="hh-track">${MONTHS.map((m) => `<span style="inset-inline-start:${x(m).toFixed(2)}%">${day(m).toLocaleDateString("en-US", { month: "short", ...(m.startsWith("2027-01") ? { year: "numeric" } : {}) })}</span>`).join("")}<span class="hh-today" style="inset-inline-start:${x("2026-11-17").toFixed(2)}%">Today</span></span></div>
      <div class="hh-lanes" style="--today:${x("2026-11-17").toFixed(2)}%">${lanes.map(lane).join("")}</div></section>`;

  const soon = PROGS.filter((p) => days(p[4]) >= 0 && days(p[4]) <= 30).length;
  const overdue = PROGS.filter((p) => days(p[4]) < 0).length;
  const noOwner = PROGS.filter((p) => !p[5]).length;
  const STATS = [
    ["Programs", PROGS.length, `${PROGS.filter((p) => groupOf(p) === "build").length} in development`, "portfolio", ""],
    ["Gates in the next 30 days", soon, "next: PDR, Customer C, Nov 19", "portfolio", ""],
    ["Gates overdue", overdue, `${late.length} by more than a week`, "portfolio", "bad"],
    ["Programs with no owner", noOwner, "Assign from Programs", "portfolio", "warn"],
  ];
  const stat = ([l, n, note, r, tone]) => `<a class="hh-stat ${tone}" href="#${r}"><span>${esc(l)}</span><b>${n}</b><small>${esc(note)}</small></a>`;

  const body = () => `<header class="hh-top"><h1>Home</h1><span class="hh-acts"><a class="btn" href="#my-work">View my work</a><a class="btn ink" href="#program-new">Create program</a></span></header>
    <div class="hh-stats" role="group" aria-label="Programs at a glance">${STATS.map(stat).join("")}</div>
    <div class="hh">
    <div class="hh-main">
      ${timeline()}
      <section class="hh-sec" aria-labelledby="hh-pr"><div class="hh-h"><h2 id="hh-pr">Programs</h2><a class="hh-all" href="#portfolio">Open Programs</a></div>
        <div class="hh-f" role="group" aria-label="Show">${FILTERS.map(([k, l]) => `<button type="button" class="qv${k === filter ? " on" : ""}" data-hh-f="${k}" aria-pressed="${k === filter}">${esc(l)} <span class="ct">${k === "all" ? PROGS.length : PROGS.filter((p) => groupOf(p) === k).length}</span></button>`).join("")}</div>
        <div class="hh-tw">${progTable()}</div>
      </section>
    </div>
    <aside class="hh-side">
      <section class="hh-card" aria-labelledby="hh-me"><div class="hh-h"><h2 id="hh-me">For you</h2><a class="hh-all" href="#my-work">My work</a></div>
        ${FOR_YOU.map(([t, s, tone]) => `<a class="hh-task ${tone}" href="#my-work"><i></i><span><b>${esc(t)}</b><small>${esc(s)}</small></span></a>`).join("")}
        <div class="hh-counts">${COUNTS.map(([l, n]) => `<a href="#my-work"><span>${esc(l)}</span><b>${n}</b></a>`).join("")}<a href="#review-queue"><span>Review queue</span><b>32</b></a></div>
      </section>
      <section class="hh-card" aria-labelledby="hh-new"><div class="hh-h"><h2 id="hh-new">What's new</h2></div>
        <a class="hh-note" href="#hosts" data-v2prog="PRG-1090"><b>Mission Computer version 2</b> fixes CVE-2024-6387. 4 programs still run version 1.</a>
      </section>
    </aside>
  </div>`;

  V3.S("home", (orig) => {
    const t = document.createElement("template"); t.innerHTML = String(orig() || "");
    const m = t.content.querySelector(".main");
    if (!m) return t.innerHTML;
    m.innerHTML = body();
    return t.innerHTML;
  });

  document.addEventListener("click", (e) => {
    const f = e.target.closest && e.target.closest("[data-hh-f]");
    if (f) { filter = f.getAttribute("data-hh-f"); const s = f.closest(".hh-sec"); s.querySelectorAll("[data-hh-f]").forEach((b) => { const on = b === f; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); s.querySelector(".hh-tw").innerHTML = progTable(); return; }
    const tr = e.target.closest && e.target.closest("tr[data-hh-go]");
    if (tr && !e.target.closest("a")) { const a = tr.querySelector("a.hh-pn"); if (a) a.click(); }
  });
})();

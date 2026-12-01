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

  // The Board's picks (mod-zzzz-v8-board.js) the screens are drawn with: each is a data-x-<row> attribute on the frame,
  // which the end of mod-zzzz-v8-direction.css reads for the looks, and a branch below for the parts. With none, the recommendation.
  let P = {};
  const pk = (k, d) => P[k] || d;
  const attrs = () => Object.keys(P).map((k) => ` data-x-${esc(k)}="${esc(P[k])}"`).join("");
  // Flat: the same frame, marked so the CSS takes its shadows off.
  const flat = (html) => html.replace('class="ck-app"', `class="ck-app dir"${attrs()}`);
  // An empty value: in words, a dash or nothing at all.
  const blank = (words) => { const e = pk("empty", "dash"); return e === "words" ? muted(words) : e === "dash" ? muted("—") : e === "drata" ? `<span class="dir-notset">Not set</span>` : e === "hint" ? `<span class="dir-hint">${esc(words)}</span>` : ""; };
  const who = (name) => (name ? avatar(name) : pk("empty", "dash") === "words" ? avatar("") : blank("Unassigned"));
  const two = () => pk("cell", "one") === "two";
  const t2 = (a, b) => `<span class="ck-t2"><span class="ck-t2a">${a}</span><span class="ck-t2b">${b}</span></span>`;
  const frame = (on, main, nav, kind) => flat(K.frame(on, main, nav, kind));
  const withPanel = (html, p) => html.replace(/<\/main>\s*<\/div>/, `</main>${p}</div>`);

  // ——— Small pieces ———
  const ph = (title, actions) => `<div class="ck-ph"><div class="ck-ph-t"><h1>${esc(title)}</h1></div><div class="ck-ph-a">${actions || ""}</div></div>`;
  const views = (xs, on) => `<span class="dir-views">${xs.map(([t, n]) => `<span class="dir-view${t === on ? " on" : ""}">${esc(t)}${n != null ? `<span>${esc(n)}</span>` : ""}</span>`).join("")}</span>`;
  // One toolbar row: search, saved views, filters, then Columns and the one primary.
  const bar = (ph0, vs, on, filters, primary) => {
    const t = pk("toolbar", "v3"), add = primary ? btn(primary, "primary", "plus", "sm") : "";
    if (t === "v2") return `<div class="dir-tb2"><span class="ck-muted">${esc([`${vs[0][1]} in all`, ...vs.slice(1).map(([x, n]) => `${n} ${x.toLowerCase()}`)].join(" · "))}</span>
      <div class="ck-row">${vs.slice(1).map(([x, n]) => pill(x, n)).join("")}</div>
      <div class="ck-toolbar dir-tb">${search(ph0)}${filters.map(select).join("")}<span class="ck-sp"></span>${iconBtn("list", "Columns")}${add}</div></div>`;
    if (t === "drata") return `<div class="dir-tb2"><div class="ck-toolbar dir-tb">${search(ph0)}<span class="ck-sp"></span>${iconBtn("list", "Columns")}${add}</div>
      <div class="ck-row dir-fchips">${filters.map((f) => `<span class="dir-fchip">${esc(f)}: <b>Any</b>${ic("chev")}</span>`).join("")}<span class="dir-fchip dir-fchip-add">${ic("plus")}Add filter</span></div></div>`;
    if (t === "ck") return `<div class="ck-toolbar dir-tb"><span class="ck-seg">${vs.map(([x, n]) => `<span class="${x === on ? "on" : ""}">${esc(x)} ${esc(n)}</span>`).join("")}</span><span class="ck-sp"></span>${search(ph0)}${iconBtn("filter", "Filter")}${add}</div>`;
    if (t === "cmd") return `<div class="ck-toolbar dir-tb"><span class="ck-input dir-cmd">${ic("search")}<span class="dir-tok">${esc(vs[0][0])}</span><span class="ck-muted">${esc(ph0)} or filter by ${esc(filters.map((f) => f.toLowerCase()).join(", "))}…</span><kbd>/</kbd></span>${add}</div>`;
    if (t === "min") return `<div class="ck-toolbar dir-tb">${search(ph0)}${btn("Filter", "secondary", "filter", "sm")}<span class="ck-sp"></span>${add}</div>`;
    return `<div class="ck-toolbar dir-tb">${search(ph0)}${views(vs, on)}${filters.map(select).join("")}<span class="ck-sp"></span>${iconBtn("list", "Columns")}${add}</div>`;
  };
  const eye0 = `<span class="dir-eye" title="Preview" aria-label="Preview">${ic("dot")}</span>`;
  const eyeOn = () => { const o = pk("open", "v3"); return o === "v3" ? eye0 : o === "drata" ? `<span class="dir-chev" aria-hidden="true">${ic("right")}</span>` : o === "ck" ? `<span class="dir-chev" aria-hidden="true">${ic("ext")}</span>` : ""; };
  const link = (t) => `<span class="ck-link">${esc(t)}</span>`;
  const num = (v) => `<span class="dir-num">${esc(v)}</span>`;
  const none = muted("None");
  // Details beside the body, or as a row of facts above it.
  const cols = (body, title, rows) => {
    const d = pk("details", "rail");
    if (d === "strip") return `<dl class="dir-facts">${rows.filter(([, v]) => v !== "").map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>${body}`;
    if (d === "drata") return `<div class="dir-disc">${ic("right")}<b>${esc(title)}</b><span class="ck-sp"></span>${rows[0] ? rows[0][1] : ""}</div>${body}`;
    if (d === "tab") return body;
    if (d === "left") return `<div class="dir-cols dir-cols-l">${rail(title, rows)}${body}</div>`;
    return `<div class="dir-cols">${body}${rail(title, rows)}</div>`;
  };
  const rail = (title, rows, extra) => `<aside class="dir-rail" aria-label="${esc(title)}"><div class="dir-rail-h"><h3>${esc(title)}</h3>${extra || ""}</div><dl class="dir-dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></aside>`;
  const stat = (label, value, tone) => `<div class="dir-stat${tone ? " dir-" + tone : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
  const marks = (xs) => `<div class="dir-strip" aria-hidden="true">${xs.map(([k, n]) => `<i class="dir-m-${k}" style="flex:${n}"></i>`).join("")}</div>`;
  const key = (xs) => `<div class="dir-key">${xs.map(([k, t, n]) => `<span><i class="dir-m-${k}"></i>${esc(t)}<b>${esc(n)}</b></span>`).join("")}</div>`;
  // The control status ladder, the product's own: each step done, the current one, the rest to come.
  const ladder = (steps) => `<ol class="dir-ladder">${steps.map(([t, v, s]) => `<li class="${s}"><span class="dir-ld-i">${s === "done" ? ic("check") : ""}</span><b>${esc(t)}</b><span>${esc(v)}</span></li>`).join("")}</ol>`;
  // Where a control stands: the ladder, rings, a readiness box or one bar.
  const standing = (steps) => {
    const p = pk("progress", "ladder");
    if (p === "rings") return `<div class="dir-rings">${[["Objectives mapped", 5], ["With evidence", 5], ["Assessed", 0]].map(([t, n]) => `<div>${K.ring(n, 5)}<span class="ck-muted">${esc(t)}</span></div>`).join("")}</div>`;
    if (p === "console") return `<div class="bd-ready">${ic("alert")}<b>Not ready for a determination</b></div><div class="ck-row"><span class="ck-muted">Objectives assessed 0 of 5</span><span class="ck-muted">Sign-offs 1 of 3</span></div>`;
    if (p === "drata") return `<ul class="dir-check">${steps.map(([t, v, st]) => `<li class="${st}"><span class="dir-ck-i">${st === "done" ? ic("check") : ""}</span><b>${esc(t)}</b><span class="ck-muted">${esc(v || "To come")}</span></li>`).join("")}</ul>`;
    if (p === "ck") return `<ol class="dir-stepper">${steps.map(([t, v, st], i) => `<li class="${st}"><span class="dir-st-n">${st === "done" ? ic("check") : i + 1}</span><b>${esc(t)}</b></li>`).join("")}</ol>`;
    if (p === "big") return `<div class="dir-bignum"><b>0 of 5</b><span>objectives assessed</span><span class="ck-sp"></span>${status("Not assessed")}</div>`;
    if (p === "bar") return `<div class="dir-pbar"><div class="ck-row"><b>Assessed</b><span class="ck-sp"></span><span class="ck-muted">Step 3 of 4</span></div>${K.bar(50)}</div>`;
    return ladder(steps);
  };
  const ev = (icon, who, what, when) => `<li class="dir-ev"><span class="dir-ev-i">${ic(icon)}</span><span><b>${esc(who)}</b> ${what}</span><span class="ck-muted">${esc(when)}</span></li>`;
  const cm = (who, role, when, text) => `<li class="dir-cm"><span class="ck-av">${esc(who.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</span><div><div class="dir-cm-h"><b>${esc(who)}</b>${role ? pill(role) : ""}<span class="ck-muted">${esc(when)}</span><span class="ck-sp"></span>${iconBtn("more", "Comment actions")}</div><p>${esc(text)}</p></div></li>`;
  const composer = (ph0) => `<div class="dir-comp"><span class="ck-av ck-av-me">IS</span><span class="ck-input dir-comp-in"><span class="ck-muted">${esc(ph0)}</span></span>${btn("Comment", "secondary", null, "sm")}</div>`;

  // ——— AC-17(4), as recorded ———
  const AC = {
    steps: [["Requirement", "5 of 5 objectives", "done"], ["Evidence", "5 of 5 objectives", "done"], ["Assessed", "0 of 5 published", "now"], ["Satisfied", "", "todo"]],
    comps: [["Mission Computer", "Partially implemented", "0"], ["Protected Network Gateway", "Partially implemented", "0"], ["Maintenance Access Gateway", "Partially implemented", "1"], ["Maintenance Laptop", "Partially implemented", "0"]],
    details: () => [["Status", status("Not assessed")], ["Owner", who("")], ["Baseline", "NIST SP 800-53 Rev 5 High"], ["Responsibility", "This system"], ["Family", link("AC Access Control")], ["Determined by", blank("Not determined")], ["Next step", link("Open assessment campaign")]],
  };

  // ——— A record's top, between the title and the tabs ———
  const recTop = (statusText, facts, banner) => {
    const t = pk("top", "v3");
    if (t === "ck") return `<div class="ck-banner">${ic("dot")}<div>${esc(banner)}</div></div>`;
    if (t === "console") return `<div class="ck-row">${status(statusText)}<span class="ck-muted">${esc(facts)}</span></div>`;
    if (t === "drata") return `<div class="drk-like-rv"><span><b>Review</b> ${esc(facts)}</span><span class="ck-link">Open review</span></div>`;
    if (t === "v2") return `<div class="ck-row">${status(statusText)}</div>`;
    if (t === "facts") return `<div class="dir-keyfacts">${facts.split(" · ").map((f) => `<span>${esc(f)}</span>`).join("")}</div>`;
    return "";
  };
  // Comments and activity: a section of the record, an Activity tab, or a long conversation.
  const talk = (ph0, events, n) => {
    const c = pk("comments", "section");
    if (c === "tab") return "";
    if (c === "drata") return `<div class="dir-disc">${ic("right")}<b>Comments and activity</b><span class="ck-sp"></span>${count(n == null ? 4 : n)}</div>`;
    if (c === "ck") return card("Activity", `<ol class="dir-tl">${events}</ol>`, `${count(n == null ? 4 : n)}<span class="ck-sp"></span>${btn("Add comment", "secondary", "plus", "sm")}`);
    if (c === "console" && n != null) return card("Conversation", `<ol class="dir-tl dir-tl-c">${events}</ol>${composer(ph0)}`, count(n));
    if (c === "console") return card("Conversation", `<ol class="dir-tl dir-tl-c">
        <li class="dir-cm dir-cm-x"><span class="ck-av">MR</span><div><div class="dir-cm-h"><b>Marcus Ryde</b>${pill("Gate reviewer")}<span class="ck-muted">commented Nov 17</span></div><p>Is AC-17(4) going to be published before PDR? It is one of the gate's controls.</p><span class="bd-react">👍 2</span></div></li>
        <li class="dir-cm dir-cm-x"><span class="ck-av">DO</span><div><div class="dir-cm-h"><b>D. Okafor</b><span class="ck-muted">replied Nov 17</span></div><p>Results go out with the interim set on Nov 21.</p></div></li>
        ${events}</ol>${composer(ph0)}`, count(6));
    return card("Comments and activity", `${composer(ph0)}<ol class="dir-tl">${events}</ol>`, count(n == null ? 4 : n));
  };
  const withTalkTab = (xs, n) => [...xs, ...(pk("comments", "section") === "tab" ? [["Activity", n == null ? 4 : n]] : []), ...(pk("details", "rail") === "tab" ? [["Details"]] : [])];

  // ——— 1. Program overview ———
  function overview() {
    const o = pk("overview", "band");
    const strip = card("560 controls", `${marks([["sat", 227], ["part", 35], ["ots", 13], ["na", 86], ["ne", 185], ["nr", 14]])}${key([["sat", "Satisfied", 227], ["part", "Partially satisfied", 35], ["ots", "Other than satisfied", 13], ["na", "Not assessed", 86], ["ne", "No evidence", 185], ["nr", "No requirement", 14]])}`, `<span class="ck-sp"></span>${link("Open control status")}`);
    const gate = card("PDR · Preliminary design review", `<div class="ck-banner">${ic("dot")}<div>Example: WS-X90 records no gate criteria. These four outcomes and their statuses are invented.</div></div>` + table([{ t: "Criterion" }, { t: "Status", w: "180px" }], [[`${code("AR.4")} Identified stakeholder protection concerns are addressed by the system architecture.`, status("Met")], [`${code("AR.5")} Traceability of the security aspects of system architecture elements to key architecturally relevant stakeholder and system requirements is established.`, status("Met")], [`${code("AR.7")} Security aspects of system elements, their interactions, and their interfaces are defined.`, status("In progress")], [`${code("SR.6")} Traceability of the security aspects of system requirements and constraints to stakeholder requirements is established.`, status("Not started")]]), `<span class="ck-sp"></span><span class="ck-muted">Due Nov 24</span>`);
    let body;
    if (o === "blocks") body = `<div class="dir-blocks">${[["Controls satisfied", "41%"], ["Open operational issues", "43"], ["Open risks", "40"], ["My tasks", "4"], ["Evidence to review", "88"], ["Requirements without evidence", "286"], ["Findings open", "31"], ["POA&M items late", "6"], ["Gates passed", "3 of 7"]].map(([l, v]) => card(l, `<b class="dir-big">${esc(v)}</b>`)).join("")}</div>${gate}`;
    else if (o === "drata") body = `<div class="dir-score">${card("", `<div class="dir-score-b"><span class="dir-score-r" style="--v:41"><b>41%</b></span><div><b class="dir-score-t">Controls satisfied</b><span class="ck-muted">227 of 560</span></div></div>`)}${card("Needs attention", `<ul class="dir-check">${[["185 controls have no evidence", "todo"], ["86 controls are not assessed", "todo"], ["14 controls have no requirement", "todo"], ["227 controls satisfied", "done"]].map(([t, st]) => `<li class="${st}"><span class="dir-ck-i">${st === "done" ? ic("check") : ""}</span><b>${esc(t)}</b><span></span></li>`).join("")}</ul>`)}</div>${gate}`;
    else if (o === "ck") body = `<div class="dir-blocks dir-blocks-4">${[["Controls satisfied", "41%"], ["Open operational issues", "43"], ["Open risks", "40"], ["My tasks", "4"]].map(([l, v]) => card(l, `<b class="dir-big">${esc(v)}</b>`)).join("")}</div><div class="dir-two">${strip}${gate}</div>`;
    else if (o === "story") body = `<div class="dir-story"><b class="dir-huge">41%</b><span>of 560 controls satisfied</span></div>${marks([["sat", 227], ["part", 35], ["ots", 13], ["na", 86], ["ne", 185], ["nr", 14]])}<div class="dir-inline">${[["43", "open issues"], ["40", "open risks"], ["4", "my tasks"]].map(([v, l]) => `<span><b>${v}</b> ${l}</span>`).join("")}</div>${gate}`;
    else if (o === "chart") body = `${card("Controls satisfied", `<div class="ck-row"><b class="dir-big">41%</b><span class="ck-muted">227 of 560</span></div>${marks([["sat", 227], ["part", 35], ["ots", 13], ["na", 86], ["ne", 185], ["nr", 14]])}${key([["sat", "Satisfied", 227], ["part", "Partially satisfied", 35], ["ots", "Other than satisfied", 13], ["na", "Not assessed", 86], ["ne", "No evidence", 185], ["nr", "No requirement", 14]])}`)}${gate}`;
    else body = `<div class="dir-stats">${stat("Controls satisfied", "41%")}${stat("Open operational issues", "43")}${stat("Open risks", "40")}${stat("My tasks", "4")}</div>${strip}${gate}`;
    const main = `${crumbs(["Programs", "WS-X90"])}
      ${ph("WS-X90 Sentinel Mission System", `${iconBtn("more", "More actions")}${btn("Open the PDR package", "primary")}`)}
      ${tabs([["Overview"], ["Team", 15], ["Activity"]], "Overview")}
      ${cols(`<div class="ck-stack">${body}</div>`, "Program details", [["Authorization", status("ATO with conditions")], ["Impact", "High"], ["Phase", "TMRR"], ["Increment", "2"], ["Authorizing official", who("R. Calloway")], ["ISSM", who("Joel Barrantes")], ["Baseline", link("WS-X90 Tailored Security Baseline")]])}`;
    return frame("Overview", main);
  }

  // ——— 2. Controls register ———
  const CTL = [["AC-1", "Policy and Procedures", "Partially satisfied", "17", "17"], ["AC-2", "Account Management", "Satisfied", "26", "26"], ["AC-2(1)", "Automated System Account Management", "Satisfied", "1", "1"], ["AC-2(2)", "Automated Temporary and Emergency Account Management", "Satisfied", "1", "1"], ["AC-2(3)", "Disable Accounts", "Satisfied", "4", "4"], ["AC-2(4)", "Automated Audit Actions", "Satisfied", "5", "5"], ["AC-2(5)", "Inactivity Logout", "No evidence", "1", "0"], ["AC-2(7)", "Privileged User Accounts", "Not assessed", "4", "4"], ["AC-2(9)", "Restrictions on Use of Shared and Group Accounts", "Satisfied", "2", "2"], ["AC-17(4)", "Privileged Commands and Access", "Not assessed", "5", "5"]];
  const nameCell = (c, on) => `<span class="dir-name${c === on ? " on" : ""}">${code(c)}${c === on ? eyeOn() : ""}</span>`;
  function ctlTable(on, wide) {
    if (pk("cell", "one") === "joined") return table([{ t: "Control" }, { t: "Status", w: "190px" }, ...(wide ? [{ t: "Objectives mapped", n: true, w: "150px" }, { t: "With evidence", n: true, w: "130px" }] : [])],
      CTL.map(([c, t, s, m, e]) => [`<span class="dir-name${c === on ? " on" : ""}">${link(`${c} ${t}`)}${c === on ? eyeOn() : ""}</span>`, status(s), ...(wide ? [num(m), num(e)] : [])]), { foot: pager(1, 25, 560) });
    if (two()) return table([{ t: "Control" }, { t: "Status", w: "190px" }, ...(wide ? [{ t: "Objectives mapped", n: true, w: "150px" }, { t: "With evidence", n: true, w: "130px" }] : [])],
      CTL.map(([c, t, s, m, e]) => [`<span class="dir-name${c === on ? " on" : ""}">${t2(esc(t), `${esc(c)} · ${esc(m)} objectives`)}${c === on ? eyeOn() : ""}</span>`, status(s), ...(wide ? [num(m), num(e)] : [])]), { foot: pager(1, 25, 560) });
    return table([{ t: "Control", w: "120px" }, { t: "Name" }, { t: "Status", w: "190px" }, ...(wide ? [{ t: "Objectives mapped", n: true, w: "150px" }, { t: "With evidence", n: true, w: "130px" }] : [])],
      CTL.map(([c, t, s, m, e]) => [nameCell(c, on), link(t), status(s), ...(wide ? [num(m), num(e)] : [])]), { foot: pager(1, 25, 560) });
  }
  function controls() {
    const main = `${ph("Controls")}
      ${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}
      ${bar("Find controls", [["All", 560], ["No requirement", 14], ["No evidence", 185]], "All", ["Family", "Status", "Owner"], "Add control")}
      ${ctlTable("AC-2(7)", true)}`;
    return frame("Controls", main);
  }

  // ——— 3. Control record ———
  function control() {
    const evs = `${ev("check", "D. Okafor", `judged 5 objectives in ${link("Expanded control set assessment")}`, "Nov 14")}
      ${ev("doc", "Priya Raghavan", "edited the implementation statement", "Nov 12")}
      ${ev("edit", "Nadia Fournier", `sent ${link("Remote privileged command admission test report")} back for revision`, "Nov 11")}`;
    const c = pk("comments", "section");
    const main = `${crumbs(["Programs", "WS-X90", "Controls", "AC-17(4)"])}
      ${ph("Privileged Commands and Access", `${iconBtn("more", "Actions")}${btn("Open assessment campaign", "primary")}`)}
      ${recTop("Not assessed", "Unassigned · NIST High · Expanded control set assessment", "Expanded control set assessment holds it.")}
      ${tabs(withTalkTab([["Overview"], ["Objectives", 5], ["Requirements", 2], ["Evidence", 1], ["Findings", 1]]), "Overview")}
      ${cols(`<div class="ck-stack">
          ${card("", standing(AC.steps), "", "dir-card-ladder")}
          ${card("Implementation", `<p class="dir-prose">Remote privileged access exists on two paths, both bounded. The Maintenance Access Gateway admits a privileged command from a Maintenance Laptop only when the command is on the approved list, the laptop presents a current attestation and the session falls inside a scheduled window.</p>
            ${table([{ t: "Component" }, { t: "Status", w: "200px" }, { t: "Evidence", n: true, w: "100px" }], AC.comps.map(([a, s, e]) => [two() ? t2(esc(a), "Contributes to AC-17(4)") : link(a), status(s), num(e)]))}`, `<span class="ck-sp"></span>${iconBtn("edit", "Edit implementation")}`)}
          ${c === "console" ? talk("Comment on AC-17(4)", evs) : c === "tab" ? "" : talk("Comment on AC-17(4)", `${cm("Marcus Ryde", "Gate reviewer", "Nov 17", "Is AC-17(4) going to be published before PDR? It is one of the gate's controls.")}${evs}`)}
        </div>`, "Control details", AC.details())}`;
    return frame("Controls", main);
  }

  // ——— 4. Preview beside the register ———
  function preview() {
    const main = `${ph("Controls")}
      ${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}
      ${bar("Find controls", [["All", 560], ["No requirement", 14]], "All", ["Status"], "Add control")}
      ${ctlTable("AC-17(4)", false)}`;
    const panel = `<aside class="ck-spanel dir-panel" aria-label="Control preview">
      <div class="ck-spanel-h"><b class="ck-spanel-n">Control preview</b><span class="ck-sp"></span>${iconBtn("left", "Previous control")}<span class="ck-muted">44 of 560</span>${iconBtn("right", "Next control")}${iconBtn("ext", "Open AC-17(4)")}${iconBtn("more", "Close Control preview")}</div>
      <div class="ck-spanel-b">
        <div class="ck-row ck-spanel-t"><h3>Privileged Commands and Access</h3><span class="ck-sp"></span>${btn("Edit", "primary", null, "sm")}${iconBtn("more", "More actions")}</div>
        <dl class="dir-dl">${[["Control", code("AC-17(4)")], ["Status", status("Not assessed")], ["Owner", who("")], ["Next step", link("Open assessment campaign")]].filter(([, v]) => v !== "").map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        ${standing(AC.steps)}
        <div class="dir-sec"><div class="ck-row"><b>Requirements</b>${count(2)}</div>${table([{ t: "Requirement", w: "110px" }, { t: "Evidence", n: true }], [[link("REQ-470"), num("1")], [link("REQ-078"), num("0")]])}</div>
      </div></aside>`;
    return withPanel(frame("Controls", main), panel);
  }

  // ——— 5. Requirements register ———
  const REQ = [["REQ-001", "AC Enforcement Requirement 001", "Navigation & Timing Subsystem", "2", "1", "Supported"], ["REQ-002", "AC Verification Requirement 002", "Protected Network Gateway", "1", "1", "Supported"], ["REQ-003", "AC Configuration Requirement 003", "Platform Management Controller", "1", "1", "Supported"], ["REQ-004", "AC Monitoring Requirement 004", "Navigation & Timing Subsystem", "1", "0", "No evidence"], ["REQ-005", "AC Enforcement Requirement 005", "Mission Computer", "1", "1", "Supported"], ["REQ-006", "AC Verification Requirement 006", "Mission Computer", "1", "1", "Supported"], ["REQ-007", "AC Configuration Requirement 007", "Protected Network Gateway", "1", "1", "Supported"], ["REQ-008", "AC Monitoring Requirement 008", "Platform Management Controller", "2", "0", "No evidence"], ["REQ-009", "AC Enforcement Requirement 009", "Mission Computer", "1", "1", "Supported"]];
  function requirements() {
    const t = two()
      ? table([{ t: "Requirement" }, { t: "Controls", n: true, w: "100px" }, { t: "Evidence", n: true, w: "100px" }, { t: "Status", w: "160px" }], REQ.map(([c, t0, a, n, e, s]) => [t2(esc(t0), `${esc(c)} · ${esc(a)}`), num(n), num(e), status(s)]), { foot: pager(1, 25, 654) })
      : table([{ t: "Code", w: "110px" }, { t: "Title" }, { t: "Allocated to", w: "250px" }, { t: "Controls", n: true, w: "100px" }, { t: "Evidence", n: true, w: "100px" }, { t: "Status", w: "160px" }], REQ.map(([c, t0, a, n, e, s]) => [code(c), link(t0), esc(a), num(n), num(e), status(s)]), { foot: pager(1, 25, 654) });
    const main = `${ph("Requirements")}
      ${tabs([["All", 654], ["Engineering", 640], ["CUSA-SSRD", 14]], "All")}
      ${bar("Find requirements", [["All", 654], ["No evidence", 286]], "All", ["Status", "Component", "Owner"], "Create requirement")}
      ${t}`;
    return frame("Requirements", main);
  }

  // ——— 5b. Requirement record: REQ-470 as recorded (one control, no component, no statement, one piece of evidence) ———
  function requirement() {
    const evs = ev("clip", "Remote privileged command admission test report", "was collected", "Nov 10");
    const main = `${crumbs(["Programs", "WS-X90", "Requirements", "REQ-470"])}
      ${ph("Remote privileged maintenance commands pass three admission checks", `${iconBtn("more", "Actions")}${btn("Edit requirement", "primary")}`)}
      ${recTop("To revise", "Unassigned · Engineering requirement · 1 control", "It is allocated to no component: nobody builds it until a component takes it.")}
      ${tabs(withTalkTab([["Overview"], ["Controls", 1], ["Evidence", 1], ["Allocation", 0], ["History", 3]], 1), "Overview")}
      ${cols(`<div class="ck-stack">
          ${card("Statement", `<div class="dir-empty"><b>No statement written</b>${btn("Write statement", "secondary", null, "sm")}</div>`)}
          ${card("Controls", table([{ t: "Control", w: "120px" }, { t: "Name" }, { t: "Status", w: "180px" }], [[code("AC-17(4)"), link("Privileged Commands and Access"), status("Not assessed")]]), count(1))}
          ${card("Evidence", table([{ t: "Artifact" }, { t: "Review", w: "150px" }], [[link("Remote privileged command admission test report, approved list, attestation and window checks"), status("To revise")]]), count(1))}
          ${talk("Comment on REQ-470", evs, 1)}
        </div>`, "Requirement details", [["Status", status("To revise")], ["Owner", who("")], ["Source", "Engineering requirement"], ["Allocated to", blank("No component")], ["Revision", "3 · Nov 10"]])}`;
    return frame("Requirements", main);
  }

  // ——— 6. Evidence register ———
  const EVI = [["Authorized internal-connection register and switch enforcement state", "Dataset", "REQ-518", "Nov 15", "Priya Raghavan"], ["Destruction certificates for six retired units", "Document", "REQ-435", "Nov 15", "Victor Amsel"], ["Maintenance session teardown verification test report", "Test record", "REQ-386", "Nov 15", "Joel Barrantes"], ["Pinned toolchain record export", "Dataset", "REQ-186", "Nov 15", "Joel Barrantes"], ["Protected information location map and location-change log", "Document", "REQ-592", "Nov 15", "Priya Raghavan"], ["Time source comparison test report", "Test record", "REQ-248", "Nov 15", "Ingrid Solberg"], ["REQ-127 configuration export, AU-9(3)", "Dataset", "REQ-127", "Nov 14", "Priya Raghavan"], ["REQ-523 configuration export, SC-7(21)", "Dataset", "REQ-523", "Nov 14", "Ingrid Solberg"]];
  function evidence() {
    const t = two()
      ? table([{ t: "Evidence" }, { t: "Last version", w: "130px" }, { t: "Owner", w: "200px" }], EVI.map(([t0, k, r, d, o]) => [t2(esc(t0), `${esc(k)} · ${esc(r)}`), esc(d), who(o)]), { foot: pager(1, 25, 368) })
      : table([{ t: "Evidence" }, { t: "Kind", w: "140px" }, { t: "Requirement", w: "130px" }, { t: "Last version", w: "130px" }, { t: "Owner", w: "200px" }], EVI.map(([t0, k, r, d, o]) => [link(t0), esc(k), code(r), esc(d), who(o)]), { foot: pager(1, 25, 368) });
    const main = `${ph("Evidence")}
      ${tabs([["Artifacts", 368], ["Sources"]], "Artifacts")}
      ${bar("Find evidence", [["All", 368], ["Waiting on review", 88]], "All", ["Kind", "Owner"], "Add evidence")}
      ${t}`;
    return frame("Evidence", main);
  }

  // ——— 7. Risk register ———
  const RISK = [["Payload arm and release records become unverifiable as signing keys rotate", "Critical", "Mitigate", "Nov 2", true], ["A password on its own reaches WS-X90 at the flightline", "Critical", "Mitigate", "Dec 13"], ["Risk arising from REQ-039", "High", "Mitigate", "Oct 2", true], ["Risk arising from REQ-100", "High", "Mitigate", "Oct 6", true], ["The payload interlock's trust basis is asserted and six units identify themselves", "High", "Mitigate", "Nov 15", true], ["Low-rate exhaustion and unattributable egress at the WS-X90 external boundary", "High", "Mitigate", "Nov 22"], ["The mission link is unmonitored and three firmware domains cannot be verified", "High", "Mitigate", "Nov 30"], ["An unsealed service connector leaves a physical route into the maintenance bay", "High", "Mitigate", "Dec 8"], ["Risk arising from REQ-024", "Moderate", "Mitigate", "Dec 5"]];
  const due = (d, late) => (late ? `<span class="ck-late">${esc(d)}</span>` : esc(d));
  function riskTable(n) {
    const xs = RISK.slice(0, n);
    return two()
      ? table([{ t: "Risk" }, { t: "Severity", w: "140px" }, { t: "Due", w: "130px" }], xs.map(([t, s, r, d, late]) => [t2(esc(t), `${esc(r)} · No owner`), status(s), due(d, late)]), { foot: pager(1, 25, 40) })
      : table([{ t: "Risk" }, { t: "Severity", w: "140px" }, { t: "Response", w: "130px" }, { t: "Due", w: "130px" }], xs.map(([t, s, r, d, late]) => [link(t), status(s), esc(r), due(d, late)]), { foot: pager(1, 25, 40) });
  }
  function risks() {
    const main = `${ph("Risks")}
      ${tabs([["Risks", 40], ["POA&M", 31]], "Risks")}
      ${bar("Find risks", [["Open", 40], ["No owner", 40]], "Open", ["Severity", "Response", "Owner"], "Create risk")}
      ${riskTable(9)}`;
    return frame("Risks", main);
  }

  // ——— 8. Assessment finding, worked on its own page ———
  function finding() {
    const main = `${crumbs(["Programs", "WS-X90", "Findings", "AC-17(4)"])}
      ${ph("Privileged Commands and Access judged partially satisfied", `${iconBtn("more", "Actions")}${btn("Create remediation item", "primary")}`)}
      ${recTop("Partially satisfied", "D. Okafor · Draft results · Nov 14", "Draft results: nothing is decided until they are published.")}
      ${tabs(withTalkTab([["Overview"], ["Evidence", 1], ["Risks", 0]]), "Overview")}
      ${cols(`<div class="ck-stack">
          ${card("What the assessor found", `<p class="dir-prose">AC-17(04)(a)[03] is not met: a privileged command from the ground data link was admitted outside a scheduled maintenance window during the November 14 test.</p>`)}
          ${card("Objectives", table([{ t: "Objective", w: "200px" }, { t: "Determination" }], [[code("AC-17(04)(a)[01]"), status("Satisfied")], [code("AC-17(04)(a)[02]"), status("Satisfied")], [code("AC-17(04)(a)[03]"), status("Other than satisfied")], [code("AC-17(04)(a)[04]"), status("Satisfied")], [code("AC-17(04)(b)"), status("Satisfied")]]), count(5))}
          ${card("Remediation", `<div class="dir-empty"><b>No remediation item</b>${btn("Create remediation item", "secondary", "plus", "sm")}</div>`)}
          ${card("Risks", `<div class="dir-empty"><b>No risk recorded</b>${btn("Create risk", "secondary", "plus", "sm")}</div>`)}
        </div>`, "Finding details", [["Determination", status("Partially satisfied")], ["Control", link("AC-17(4)")], ["Results", status("Draft")], ["Campaign", link("Expanded control set assessment")], ["Assessor", who("D. Okafor")], ["Judged", "Nov 14"]])}`;
    return frame("Findings", main);
  }

  // ——— Monitoring checks: v1 and v2's Vanta-style checks, as a register of their own ———
  const CHK = [["ACAS vulnerability scan, mission network", "Overdue", "Monthly", "Nov 15", "4", "Joel Barrantes"], ["STIG compliance scan", "Overdue", "Monthly", "Nov 11", "75", "Joel Barrantes"], ["Known-affected components, from each SBOM", "Overdue", "Each release", "Nov 9", "", "Ingrid Solberg"], ["POA&M review", "Due soon", "Monthly", "Nov 21", "", "Priya Raghavan"], ["Privileged account review", "Due soon", "Quarterly", "Dec 1", "", "Victor Amsel"], ["Audit log review sampling", "On schedule", "Quarterly", "Dec 23", "", "Nadia Fournier"], ["Configuration baseline audit", "On schedule", "Quarterly", "Dec 28", "", "Ingrid Solberg"], ["Evidence renewed before it expires", "On schedule", "Daily", "Feb 1", "", ""]];
  function checks() {
    const t = two()
      ? table([{ t: "Check" }, { t: "Status", w: "160px" }, { t: "Next run", w: "120px" }, { t: "Findings", n: true, w: "100px" }], CHK.map(([t0, s, c, n, f, o]) => [t2(esc(t0), `${esc(c)}${o ? ` · ${esc(o)}` : ""}`), status(s), esc(n), f ? num(f) : blank("No findings")]), { foot: pager(1, 12, 12) })
      : table([{ t: "Check" }, { t: "Status", w: "160px" }, { t: "Cadence", w: "130px" }, { t: "Next run", w: "120px" }, { t: "Findings", n: true, w: "100px" }, { t: "Owner", w: "200px" }], CHK.map(([t0, s, c, n, f, o]) => [link(t0), status(s), esc(c), esc(n), f ? num(f) : blank("No findings"), who(o)]), { foot: pager(1, 12, 12) });
    const main = `${ph("Assessments")}
      ${tabs([["Campaigns", 4], ["Monitoring checks", 12], ["Findings", 174]], "Monitoring checks")}
      ${bar("Find checks", [["All", 12], ["Overdue", 3]], "All", ["Status", "Cadence", "Owner"], "Add check")}
      ${t}`;
    return frame("Assessments", main);
  }

  // ——— Programs: the workspace's register ———
  // The workspace's nine recorded programs, as the Canvas Kit portfolio draws them.
  const PRG = [["Customer A · X800 Rail Integration", "Ops", 31, "116 of 374", "SAR Dec 1", "Dan Whitfield"], ["Customer B · X800 Palletized Integration", "EMD", 39, "143 of 370", "SSP Nov 16", "Hana Lindqvist"], ["Customer C · G25 Battery Control Fielding", "TMRR", 20, "56 of 287", "PDR Nov 19", ""], ["WS-X90 Sentinel Mission System", "TMRR", 41, "227 of 560", "PDR Nov 24", "Ray Colston"], ["Legacy billing gateway", "TMRR", 0, "0 of 149", "SRR Apr 22, 2025", ""], ["Field operations mobile", "Ops", 0, "0 of 287", "IOC Nov 19", "Priya Raghavan"], ["Corporate identity provider", "TMRR", 0, "0 of 287", "RMF strategy Aug 21, 2025", ""], ["Northwind data warehouse", "EMD", 0, "0 of 287", "CDR Dec 12, 2025", "Marcus Ryde"], ["Atlas payments platform", "Test", 0, "0 of 287", "PRR Sep 4", ""]];
  function programs() {
    const t = two()
      ? table([{ t: "Program" }, { t: "Controls satisfied", n: true, w: "180px" }, { t: "Next gate", w: "200px" }], PRG.map(([n, ph0, s, of, g, o]) => [t2(esc(n), `${esc(ph0)}${o ? ` · ${esc(o)}` : ""}`), t2(num(s + "%"), esc(of)), esc(g)]), { foot: pager(1, 9, 9) })
      : table([{ t: "Program" }, { t: "Phase", w: "110px" }, { t: "Controls satisfied", n: true, w: "180px" }, { t: "Next gate", w: "200px" }, { t: "Owner", w: "180px" }], PRG.map(([n, ph0, s, of, g, o]) => [link(n), esc(ph0), `${num(s + "%")} <span class="ck-muted">${esc(of)}</span>`, esc(g), who(o)]), { foot: pager(1, 9, 9) });
    const main = `${ph("Programs")}
      ${bar("Find programs", [["All", 9], ["Next gate past due", 4]], "All", ["Business line", "Owner"], "Create program")}
      ${t}`;
    return frame("Programs", main, K.WNAV, "workspace");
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
  const risksMain = () => `${ph("Risks")}${tabs([["Risks", 40], ["POA&M", 31]], "Risks")}${bar("Find risks", [["Open", 40]], "Open", ["Severity"], "Create risk")}${riskTable(6)}`;

  // ——— 10. Phone ———
  function phone() {
    const top = `<div class="ckp-top">${ic("grid")}<span class="ck-logo"><b>PA</b></span><span class="ck-sp"></span>${iconBtn("search", "Search")}<span class="ck-av">IS</span></div>`;
    const dev = (cap, body) => `<figure class="ckp"><div class="ckp-dev">${top}<div class="ckp-b">${body}</div></div><figcaption>${esc(cap)}</figcaption></figure>`;
    const ptabs = (xs, on) => `<div class="ck-tabs ckp-tabs">${xs.map(([t, n]) => `<span class="ck-tab${t === on ? " on" : ""}">${esc(t)}${n != null ? count(n) : ""}</span>`).join("")}</div>`;
    const a = dev("Control record", `<div class="ck-crumbs"><span class="ck-link">Controls</span>${ic("right")}<span>AC-17(4)</span></div>
      <h1 class="ckp-h1">Privileged Commands and Access</h1>
      <div class="ck-row">${btn("Open assessment campaign", "primary", null, "sm")}${iconBtn("more", "Actions")}</div>
      ${recTop("Not assessed", "Unassigned · NIST High", "Expanded control set assessment holds it.")}
      ${ptabs(withTalkTab([["Overview"], ["Objectives", 5], ["Requirements", 2], ["Evidence", 1]]), "Overview")}
      <div class="dir-disc">${ic("right")}<b>Control details</b><span class="ck-sp"></span>${status("Not assessed")}</div>
      ${card("", standing(AC.steps), "", "dir-card-ladder")}
      ${talk("Comment", `${ev("check", "D. Okafor", "judged 5 objectives", "Nov 14")}${ev("doc", "Priya Raghavan", "edited the implementation", "Nov 12")}`)}`);
    const b = dev("Controls register", `<div class="ck-row"><h1 class="ckp-h1">Controls</h1><span class="ck-sp"></span>${count(560)}</div>
      <span class="ck-input ck-input-search ckp-full">${ic("search")}<span>Find controls</span></span>
      <div class="ck-row">${views([["All", 560], ["No evidence", 185]], "All")}</div>
      <div class="ckp-list">${CTL.slice(0, 8).map(([c, t, s]) => `<div class="ckp-li dir-pli">${two() ? `<span class="dir-pli-t">${t2(esc(t), esc(c))}</span>` : `<span class="dir-pli-t">${code(c)}<span>${esc(t)}</span></span>`}${status(s)}</div>`).join("")}</div>`);
    const c = dev("Risks", `<div class="ck-row"><h1 class="ckp-h1">Risks</h1><span class="ck-sp"></span>${btn("Create risk", "primary", "plus", "sm")}</div>
      <span class="ck-input ck-input-search ckp-full">${ic("search")}<span>Find risks</span></span>
      <div class="ckp-list">${RISK.slice(0, 7).map(([t, s, , d, late]) => `<div class="ckp-li dir-pli"><span class="dir-pli-t">${two() ? t2(esc(t), `Due ${esc(d)}`) : `<span>${esc(t)}</span>`}</span>${status(s)}</div>`).join("")}</div>`);
    return `<div class="ck-app dir ckp-stage"${attrs()} style="width:${W}px">${a}${b}${c}</div>`;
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
    ["programs", "Programs", programs, "programs"],
    ["requirement", "Requirement record", requirement, null],
    ["finding", "Assessment finding", finding, null],
    ["form", "Create risk", form, "risks"],
    ["phone", "On a phone", phone, null],
  ];

  const EXTRA = {};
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
  // draw(id, picks): one screen drawn with the Board's picks; list(): the screens in order, [id, title].
  PA.dirba = {
    count: () => SCREENS.length,
    list: () => SCREENS.map(([id, t, , , g]) => [id, t, g || "Pages"]),
    // More screens and parts from mod-zzzz-v8-dpanels.js: add(id, title, draw, group), replace(id, draw), and the helpers.
    add: (id, t, f, g) => { SCREENS.push([id, t, f, null, g]); },
    replace: (id, f) => { const s = SCREENS.find((x) => x[0] === id); if (s) s[2] = f; },
    addPart: (name, f) => { EXTRA[name] = f; },
    _: { pk, attrs, blank, who, two, t2, frame, withPanel, ph, views, bar, eyeOn, link, num, cols, rail, standing, ev, cm, composer, recTop, talk, withTalkTab, ctlTable, nameCell, riskTable, AC, CTL, REQ, EVI, RISK, due,
      picks: () => P,
      force: (k, v, f) => { const was = P; P = Object.assign({}, P, { [k]: v }); try { return f(); } finally { P = was; } } },
    draw: (id, picks) => { const s = SCREENS.find((x) => x[0] === id); if (!s) return ""; const was = P; P = picks || {}; try { return s[2](); } finally { P = was; } },
    // part(name, picks): one piece of a screen drawn with the picks, for the Board's thumbnails.
    part: (name, picks) => {
      const was = P; P = picks || {};
      try {
        const f = {
          toolbar: () => bar("Find risks", [["Open", 40], ["No owner", 40]], "Open", ["Severity"], "Create risk"),
          progress: () => standing(AC.steps),
          top: () => `<b class="bd-h">Privileged Commands and Access</b>${recTop("Not assessed", "Unassigned · NIST High", "Expanded control set assessment holds it.")}${tabs(withTalkTab([["Overview"], ["Objectives", 5]]), "Overview")}`,
          comments: () => (pk("comments", "section") === "tab" ? tabs([["Overview"], ["Objectives", 5], ["Activity", 4]], "Activity") : talk("Comment", ev("check", "D. Okafor", "judged 5 objectives", "Nov 14"))),
          details: () => cols(`<div class="ck-stack">${card("Implementation", `<p class="dir-prose">Remote privileged access exists on two paths.</p>`)}</div>`, "Control details", [["Status", status("Not assessed")], ["Owner", who("")], ["Family", link("AC Access Control")]]),
          empty: () => `<dl class="dir-dl bd-dl">${[["Owner", who("")], ["Determined", blank("Not determined")], ["Due", blank("No due date")]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`,
          cell: () => (two() ? table([{ t: "Control" }, { t: "Status", w: "130px" }], CTL.slice(0, 2).map(([c, t, x]) => [t2(esc(t), esc(c)), status(x)]))
            : table([{ t: "Control", w: "74px" }, { t: "Name" }, { t: "Status", w: "130px" }], CTL.slice(0, 2).map(([c, t, x]) => [code(c), link(t), status(x)]))),
          rows: () => table([{ t: "Control", w: "74px" }, { t: "Name" }, { t: "Status", w: "130px" }], CTL.slice(5, 8).map(([c, t, x]) => [code(c), link(t), status(x)])),
          open: () => table([{ t: "Control", w: "96px" }, { t: "Name" }], CTL.slice(8, 10).map(([c, t]) => [nameCell(c, "AC-17(4)"), link(t)])),
          people: () => `<div class="bd-stack">${who("Priya Raghavan")}${who("Joel Barrantes")}</div>`,
        }[name] || EXTRA[name];
        return f ? f() : "";
      } finally { P = was; }
    },
  };
})();

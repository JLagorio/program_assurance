// Before & after › Canvas Kit, round 3: a record as a working console, after a GitHub pull request page.
// The record's readiness sits at the top like a merge box (checks, comments, sign-offs), then its description, then
// one timeline that mixes what happened with what people said, a comment composer, and a rail of metadata on the
// right. Readiness and Comments also open as panels beside the page. Mockups only, drawn with PA.ckkit.
(function () {
  const PA = window.PA; const K = PA && PA.ckkit; if (!K) return;
  const { btn, iconBtn, status, pill, count, avatar, crumbs, code, muted, frame, esc } = K;

  // Icons this round adds; anything else comes from the kit's set.
  const P3 = {
    commit: '<circle cx="12" cy="12" r="3.5"/><path d="M3 12h5.5M15.5 12H21"/>',
    xc: '<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
    okc: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-4.9"/>',
    waitc: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    warnc: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.2h.01"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5a4 4 0 0 0 7 0M9.3 9.8h.01M14.7 9.8h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    panel: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M14 5v14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h2"/>',
    bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    ital: '<path d="M10 5h8M6 19h8M14 5l-4 14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    at: '<circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.3 6.7"/>',
    bullets: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    tasks: '<rect x="3.5" y="4.5" width="5" height="5" rx="1"/><path d="m4.8 15.8 1.5 1.5 2.7-2.9M12 7h8.5M12 16h8.5"/>',
    reply: '<path d="M10 8 5 12l5 4"/><path d="M5 12h9a5 5 0 0 1 5 5v1"/>',
    upload: '<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14"/>',
    map: '<path d="M7 7h4v4H7zM13 13h4v4h-4z"/><path d="M11 9h3a2 2 0 0 1 2 2v2"/>',
    gate: '<path d="M5 20V6l7-3 7 3v14"/><path d="M9 20v-6h6v6"/>',
  };
  const ic = (n, cls) => (P3[n] ? `<svg class="ck-ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${P3[n]}</svg>` : K.ic(n, cls));
  // The kit's buttons draw only the kit's icons; these draw this round's too.
  const btn3 = (l, k, i, z) => K.btn(l, k, null, z).replace("<span>", ic(i) + "<span>");
  const ib = (i, label) => `<span class="ck-ibtn" title="${esc(label)}" aria-label="${esc(label)}">${ic(i)}</span>`;
  const ini = (n) => n.split(/\s+/).map((x) => x[0]).join("").replace(/[^A-Z]/gi, "").slice(0, 2).toUpperCase();
  const av = (n, cls) => `<span class="ck-av${cls ? " " + cls : ""}" title="${esc(n)}">${esc(ini(n))}</span>`;
  const tag = (t, tone) => `<span class="ck3-tag${tone ? " ck3-tag-" + tone : ""}">${esc(t)}</span>`;
  const gear = (label) => `<span class="ck3-gear" title="${esc(label)}" aria-label="${esc(label)}">${ic("gear")}</span>`;

  // ——— The record's header: name, state, who and what it stands on, and the console's tabs ———
  function head(o) {
    return `${crumbs(o.crumbs)}
      <div class="ck3-hd">
        <div class="ck3-hd-t"><h1>${esc(o.h1)} ${o.code ? `<span class="ck3-num">${esc(o.code)}</span>` : ""}</h1>
          <div class="ck3-hd-m">${o.state}${o.meta}</div></div>
        <div class="ck3-hd-a">${btn3(o.readyLabel || "Readiness", "secondary", "waitc", "sm")}${btn(o.primary, "primary", null, "sm").replace("</span></span>", `</span>${ic("chev")}</span>`)}<span class="ck3-vr"></span>${iconBtn("chat", "Comments")}${iconBtn("panel", "Show the rail")}</div>
      </div>
      <div class="ck-tabs ck3-tabs" role="presentation">${o.tabs.map(([t, n, i]) => `<span class="ck-tab${t === o.on ? " on" : ""}">${i ? ic(i) : ""}${esc(t)}${n != null ? count(n) : ""}</span>`).join("")}</div>`;
  }

  // ——— The readiness box, after GitHub's merge box: a verdict, three summaries and the checks under them ———
  const CK = { fail: ["xc", "crit"], warn: ["warnc", "cau"], ok: ["okc", "pos"], wait: ["waitc", "neu"] };
  const check = ([k, t, sub, link]) => `<div class="ck3-ck"><span class="ck3-ck-i ck3-${CK[k][1]}">${ic(CK[k][0])}</span><span class="ck3-ck-t"><b>${esc(t)}</b>${sub ? `<span class="ck-muted">${esc(sub)}</span>` : ""}</span><span class="ck-sp"></span>${link ? `<span class="ck-link">${esc(link)}</span>` : ""}${iconBtn("more", "More actions")}</div>`;
  function ready(o) {
    const cell = ([t, n, segs, open, on]) => `<div class="ck3-cell${on ? " on" : ""}"><div class="ck-row"><b>${esc(t)}</b>${n ? `<span class="ck-muted">${esc(n)}</span>` : ""}<span class="ck-sp"></span>${ic(open ? "chev" : "right")}</div><span class="ck3-seg">${segs.map(([w, tone]) => `<i class="ck3-${tone}" style="flex:${w}"></i>`).join("")}</span></div>`;
    return `<section class="ck3-ready">
      <div class="ck3-ready-h"><span class="ck3-verdict ck3-${o.tone}">${ic(o.icon)}</span><div><b>${esc(o.title)}</b><span class="ck-muted">${esc(o.sub)}</span></div><span class="ck-sp"></span>${o.action}</div>
      <div class="ck3-cells">${o.cells.map(cell).join("")}</div>
      ${o.groups ? `<div class="ck3-cks">${o.groups.map(([label, rows, open]) => `<div class="ck3-ckg"><span class="ck3-ckg-h">${esc(label)} ${ic(open ? "chev" : "right")}</span>${open ? rows.map(check).join("") : ""}</div>`).join("")}</div>` : ""}
    </section>`;
  }

  // ——— The timeline: comments are cards, events are one line on the rail between them ———
  const ev = (icon, html, when, ref) => `<div class="ck3-ev"><span class="ck3-ev-i">${ic(icon)}</span><span class="ck3-ev-t">${html} <span class="ck-muted">· ${esc(when)}</span></span><span class="ck-sp"></span>${ref ? `<span class="ck3-ref ck-mono">${esc(ref)}</span>${ic("copy", "ck3-ev-c")}` : ""}</div>`;
  const reacts = (xs) => `<div class="ck3-rx"><span class="ck3-rx-b">${ic("smile")}</span>${(xs || []).map(([e, n]) => `<span class="ck3-rx-b on">${e} ${n}</span>`).join("")}</div>`;
  function cmt(o) {
    return `<article class="ck3-cm${o.open ? " ck3-cm-open" : ""}">
      <header>${av(o.who)}<b>${esc(o.who)}</b>${o.role ? tag(o.role) : ""}<span class="ck-muted">${esc(o.verb || "commented")} ${esc(o.when)}</span><span class="ck-sp"></span>${o.state ? tag(o.state, o.stateTone) : ""}${iconBtn("more", "More actions")}</header>
      <div class="ck3-cm-b">${o.body}${o.thread || ""}${o.noRx ? "" : reacts(o.rx)}</div>
    </article>`;
  }
  // An inline thread on one part of the record (an objective, an evidence version), as GitHub shows one on a line.
  const thread = (where, label, state, lines, foot) => `<div class="ck3-th"><div class="ck3-th-h">${ic("right")}<span class="ck-mono">${esc(where)}</span><span class="ck-muted">${esc(label)}</span><span class="ck-sp"></span>${tag(state, state === "Resolved" ? "" : "cau")}</div>${lines.map(([w, t]) => `<div class="ck3-th-l">${av(w, "ck3-av-s")}<div><b>${esc(w)}</b> <span>${t}</span></div></div>`).join("")}${foot ? `<div class="ck3-th-f">${foot}</div>` : ""}</div>`;

  function composer(o) {
    const tb = ["bold", "ital", "bullets", "tasks", "link", "at"].map((i) => `<span class="ck3-tb">${ic(i)}</span>`).join("");
    return `<div class="ck3-cmh"><h2>Comments</h2>${count(o.n)}<span class="ck-sp"></span><div class="ck-seg ck-seg-sm" role="presentation"><span class="on">All</span><span>Unresolved ${o.open}</span><span>Mine</span></div>${iconBtn("filter", "Filter comments")}</div>
      <div class="ck3-comp"><div class="ck3-comp-h"><span class="on">Write</span><span>Preview</span><span class="ck-sp"></span>${tb}</div>
        <div class="ck3-comp-i"><span class="ck-muted">${esc(o.ph)}</span></div>
        <div class="ck3-comp-f">${ic("clip")}<span class="ck-muted">Attach evidence or drop a file</span></div></div>
      <div class="ck3-comp-a"><span class="ck-sp"></span>${o.second ? btn(o.second, "secondary", null, "sm") : ""}${btn("Comment", "primary", null, "sm")}</div>`;
  }

  // ——— The rail: what's new since you looked, then metadata in GitHub's order, each with its gear ———
  function rail(o) {
    const sec = ([t, body, g]) => `<section class="ck3-rs"><div class="ck3-rs-h"><b>${esc(t)}</b>${g === false ? "" : gear("Edit " + t.toLowerCase())}</div>${body}</section>`;
    return `<aside class="ck3-rail" aria-label="${esc(o.label)}">
      <section class="ck3-rs"><div class="ck3-rs-h"><b>Since you last looked</b>${iconBtn("filter", "Filter activity")}</div>
        <ul class="ck3-new">${o.since.map(([i, t]) => `<li>${ic(i)}<span>${t}</span></li>`).join("")}</ul><span class="ck3-all">${ic("bullets")}<span>View all activity</span></span></section>
      ${o.secs.map(sec).join("")}
      <section class="ck3-rs"><div class="ck3-rs-h"><b>${esc(o.people.length)} participants</b></div><span class="ck-avs">${o.people.map((p) => av(p)).join("")}</span></section>
      <section class="ck3-rs ck3-acts">${o.acts.map(([i, t, d]) => `<span class="ck3-act${d ? " ck3-danger" : ""}">${ic(i)}${esc(t)}</span>`).join("")}</section>
    </aside>`;
  }
  const who = (n, extra) => `<div class="ck3-who">${av(n, "ck3-av-s")}<b>${esc(n)}</b>${extra ? `<span class="ck-sp"></span>${extra}` : ""}</div>`;

  // A panel at the right of the page, after GitHub's Merge status and Comments panels.
  const panel = (title, icon, body, foot) => `<aside class="ck-spanel ck3-panel" aria-label="${esc(title)}"><div class="ck-spanel-h">${ic(icon)}<b class="ck-spanel-n">${esc(title)}</b>${ic("chev")}<span class="ck-sp"></span>${ib("x", "Close " + title)}</div><div class="ck3-panel-b">${body}</div>${foot ? `<div class="ck3-panel-f">${foot}</div>` : ""}</aside>`;
  const withPanel = (html, p) => html.replace(/<\/main>\s*<\/div>/, `</main>${p}</div>`);

  // ——— AC-17(4): the data, kept to what the control record already shows ———
  const C = {
    crumbs: ["Programs", "WS-X90", "Controls", "AC-17(4)"], h1: "Privileged Commands and Access", code: "AC-17(4)",
    state: `<span class="ck3-state">${ic("dot")}Not assessed</span>`,
    meta: `<span class="ck3-by">${K.avatar("")}<span class="ck-link">Assign</span></span><span class="ck-muted">selected by</span>${pill("NIST SP 800-53 Rev 5 High")}<span class="ck-muted">·</span><span>Shared with the Maintenance Access Gateway</span><span class="ck3-delta"><b class="ck3-pos-t">5</b><span class="ck-muted">objectives</span><span class="ck3-bars"><i class="ck3-pos"></i><i class="ck3-pos"></i><i class="ck3-pos"></i><i class="ck3-pos"></i><i class="ck3-crit"></i></span></span>`,
    primary: "Open assessment campaign",
    tabs: [["Overview", null, "bullets"], ["Implementation", 5, "doc"], ["Requirements", 2, "list"], ["Evidence", 1, "clip"], ["Objectives", 5, "check"], ["Findings", 1, "flag"]],
    on: "Overview",
  };
  const failing = [["fail", "AC-17(04)(a)[03] judged Other than satisfied", "Expanded control set assessment · draft results · D. Okafor", "Open finding"], ["fail", "Remote privileged command admission test report is To revise", "Evidence for REQ-470 · an out-of-window command was admitted", "Open review"]];
  const warn = [["warn", "REQ-078 cites no evidence", "Not blocking: REQ-470 covers all 5 objectives with evidence", "Link evidence"], ["wait", "Results are a draft", "A draft decides nothing until the campaign publishes it", "Open campaign"]];
  const passing = [["ok", "5 of 5 objectives mapped", "REQ-470 maps the whole control on the system", ""], ["ok", "5 of 5 objectives with evidence", "Every system that selects AC-17(4) is covered", ""], ["ok", "5 of 5 objectives judged", "4 Satisfied, 1 Other than satisfied", ""]];
  const readyC = (groups) => ready({
    tone: "crit", icon: "xc", title: "Not ready for a determination", sub: "2 checks failing · the results that judge it are still a draft",
    action: `<span class="ck3-split">${btn("Open assessment campaign", "secondary", null, "sm")}<span class="ck3-split-c">${ic("chev")}</span></span>`,
    cells: [["Checks", "2 failing", [[3, "pos"], [2, "crit"], [2, "neu"]], !!groups, !!groups], ["Comments", "2 unresolved", [[3, "info"], [2, "cau"]]], ["Sign-offs", "1 of 3", [[1, "pos"], [2, "stripe"]]]],
    groups,
  });
  const desc = `<article class="ck3-cm ck3-desc"><header>${av("Priya Raghavan")}<span><b>Implementation statement</b> <span class="ck-muted">by Priya Raghavan · edited Nov 12 · revision 4</span></span><span class="ck-sp"></span>${ib("edit", "Edit implementation statement")}</header>
    <div class="ck3-cm-b"><h3>The system as a whole</h3>
      <p>Remote privileged access exists on two paths, both bounded. On the maintenance path the Maintenance Access Gateway (LRU-014) admits a privileged command from a Maintenance Laptop (LRU-019) only when:</p>
      <ul><li>the command is on the <b>approved remote-privileged list</b>;</li><li>the laptop presents a <b>current device attestation</b>;</li><li>the session falls inside a <b>scheduled maintenance window</b>.</li></ul>
      <h3>Where it is implemented</h3>
      <table class="ck3-mt"><thead><tr><th>Component</th><th>Status</th><th>Evidence</th></tr></thead><tbody>${[["Mission Computer", "Partially implemented", "—"], ["Protected Network Gateway", "Partially implemented", "—"], ["Maintenance Access Gateway", "Partially implemented", "1 · To revise"], ["Maintenance Laptop", "Partially implemented", "—"]].map(([a, s, e]) => `<tr><td><span class="ck-link">${esc(a)}</span></td><td>${status(s)}</td><td>${e === "—" ? muted("None") : esc(e)}</td></tr>`).join("")}</tbody></table>
      ${reacts([["👍", 2]])}</div></article>`;
  const timeline = `<div class="ck3-tl">
    ${ev("map", `<b>Priya Raghavan</b> mapped <span class="ck-link">REQ-470</span> to the whole control on the system`, "Oct 21", "REQ-470")}
    ${ev("upload", `<b>Victor Amsel</b> uploaded version 2 of <span class="ck-link">Remote privileged command admission test report</span>`, "Nov 3", "v2")}
    ${ev("edit", `<b>Nadia Fournier</b> sent the test report back for revision`, "Nov 11", "To revise")}
    ${cmt({ who: "D. Okafor", role: "Assessor", verb: "judged 5 objectives ·", when: "Nov 14", state: "Draft results", stateTone: "cau", body: `<p><b>Expanded control set assessment.</b> Four objectives are satisfied by the admission checks. <b>[03]</b> isn't: an out-of-window privileged command was logged and then admitted, so the maintenance window bounds the record rather than the access.</p>`,
      thread: thread("AC-17(04)(a)[03]", "the execution of privileged commands via remote access is authorized only …", "Unresolved", [["D. Okafor", "Other than satisfied until the gateway refuses a command outside the window."], ["Priya Raghavan", 'Fair. <span class="ck-mention">@Victor Amsel</span> logging it isn\'t enough; the gateway has to refuse it.']], `<span class="ck-link">${ic("reply")} Reply</span><span class="ck-link">Resolve thread</span>`) })}
    ${cmt({ who: "Marcus Ryde", role: "Gate reviewer", when: "Nov 16", body: `<p>For PDR on the 24th: is this a condition on the gate, or does it go to the POA&amp;M with a date? I'd rather not carry a known [03] gap into EMD without a plan.</p>`, rx: [["👀", 1]] })}
    ${cmt({ who: "Victor Amsel", role: "Evidence owner", when: "Nov 17", body: `<p>The report records what the run did: the off-list command and the failed-attestation laptop were refused, and the out-of-window command was logged and admitted.</p>`, rx: [["👍", 3]] })}
    ${ev("dot", `<b>The daily posture snapshot</b> counted AC-17(4) at Not assessed`, "Nov 18")}
    <div class="ck3-more">${ic("commit")}<span><b>14 earlier events</b> <span class="ck-muted">since the control was selected on Oct 27</span></span></div>
  </div>`;
  const railC = rail({
    label: "Control details",
    since: [["upload", "<b>Victor Amsel</b> scheduled the rerun"], ["chat", "<b>Marcus Ryde</b> asked about PDR"]],
    secs: [
      ["Owner", `<span><span class="ck-muted">No one · </span><span class="ck-link">assign yourself</span></span>`],
      ["Assessors", who("D. Okafor", `<span class="ck3-mini">${ic("chat")}</span>`)],
      ["Reviewers", `${who("Nadia Fournier", tag("Changes requested", "cau"))}${who("Marcus Ryde", tag("Gate", ""))}`],
      ["Labels", `<div class="ck3-tags">${tag("AC · Access Control")}${tag("High baseline")}${tag("Shared")}${tag("Remote access")}</div>`],
      ["Gate", `<div class="ck3-ms"><span><span class="ck-link">PDR · Preliminary design review</span></span><span class="ck-bar"><span style="width:50%"></span></span><span class="ck-muted">Due Nov 24 · 2 of 4 criteria met</span><span class="zf-ex">Example</span></div>`],
      ["Linked work", `<div class="ck3-lw"><span>${ic("clip2")}<span class="ck-link">Expanded control set assessment</span></span><span>${ic("flag")}<span class="ck-link">Privileged Commands and Access judged partially satisfied</span></span><span>${ic("check")}<span class="ck-link">Block out-of-window privileged commands at the maintenance gateway</span> <span class="ck-muted">· POA&amp;M item, Completed, 3 of 3 milestones</span></span></div>`],
    ],
    people: ["Priya Raghavan", "D. Okafor", "Nadia Fournier", "Marcus Ryde", "Victor Amsel"],
    acts: [["eye", "Watch this control"], ["map", "Map a requirement"], ["x", "Tailor out of the baseline", true], ["lock", "Lock conversation"]],
  });

  function controlConsole() {
    const main = `${head(C)}<div class="ck3-grid"><div class="ck3-col">${readyC(null)}${desc}${timeline}${composer({ n: 5, open: 2, ph: "Leave a comment. Type @ to mention, # to link a requirement or evidence.", second: "Request changes" })}</div>${railC}</div>`;
    return frame("Controls", main);
  }
  function controlChecks() {
    const groups = [["2 failing checks", failing, true], ["2 to note", warn, true], ["3 passing checks", passing, false]];
    const main = `${head(C)}<div class="ck3-grid"><div class="ck3-col">${readyC(groups)}${desc}</div>${railC}</div>`;
    return frame("Controls", main);
  }
  function controlPanelReady() {
    const body = `<div class="ck3-pv"><span class="ck3-verdict ck3-crit">${ic("xc")}</span><div><b>Some checks are not met</b><span class="ck-muted">2 failing, 2 to note, 3 passing</span></div></div>
      <div class="ck3-ckg"><span class="ck3-ckg-h">2 failing checks ${ic("chev")}</span>${failing.map(check).join("")}</div>
      <div class="ck3-ckg"><span class="ck3-ckg-h">2 to note ${ic("chev")}</span>${warn.map(check).join("")}</div>
      <div class="ck3-ckg"><span class="ck3-ckg-h">3 passing checks ${ic("right")}</span></div>
      <div class="ck3-pv"><span class="ck3-verdict ck3-pos">${ic("okc")}</span><div><b>In the program's baseline</b><span class="ck-muted">High, then Mission Assurance Overlay, then Program tailoring. No layer removes it.</span></div></div>
      <div class="ck3-pv"><span class="ck3-verdict ck3-neu">${ic("waitc")}</span><div><b>Sign-offs: 1 of 3</b><span class="ck-muted">Assessor judged in draft · ISSE asked for changes · Gate reviewer has not signed off</span></div></div>`;
    const foot = `<span class="ck3-split">${btn("Open assessment campaign", "primary", null, "sm")}<span class="ck3-split-c ck3-split-p">${ic("chev")}</span></span><p class="ck-muted">The determination is made when the campaign publishes its results. Still in progress? <span class="ck-link">Ask a reviewer to look first</span></p>`;
    const main = `${head(C)}<div class="ck3-grid ck3-grid-narrow"><div class="ck3-col">${readyC(null)}${desc}</div></div>`;
    return withPanel(frame("Controls", main), panel("Readiness", "check", body, foot));
  }
  function controlPanelComments() {
    const body = `<div class="ck3-pc-t"><div class="ck-seg ck-seg-sm" role="presentation"><span class="on">All 5</span><span>Unresolved 2</span><span>Mine 0</span></div><span class="ck-sp"></span>${iconBtn("filter", "Filter comments")}</div>
      ${cmt({ who: "Victor Amsel", when: "Nov 17", body: `<p>The report records the out-of-window command as logged and admitted.</p>`, rx: [["👍", 3]] })}
      ${cmt({ who: "Marcus Ryde", role: "Gate reviewer", when: "Nov 16", body: `<p>For PDR on the 24th: is this a condition on the gate, or does it go to the POA&amp;M with a date?</p>`, rx: [["👀", 1]] })}
      ${cmt({ who: "D. Okafor", role: "Assessor", when: "Nov 14", noRx: true, body: "", thread: thread("AC-17(04)(a)[03]", "on objective [03]", "Unresolved", [["D. Okafor", "Other than satisfied until the gateway refuses a command outside the window."], ["Priya Raghavan", "Fair. The gateway has to refuse it, not just log it."]]) })}
      ${cmt({ who: "Nadia Fournier", role: "Assessor", when: "Nov 11", noRx: true, body: "", thread: thread("Test report · v2", "on evidence", "Resolved", [["Nadia Fournier", "Sent back for revision: shows the requirement not met on at least one of its components; resubmit once the finding is closed."]]) })}`;
    const foot = `<div class="ck3-pc-c">${av("Ingrid Solberg")}<span class="ck3-pc-i"><span class="ck-muted">Add a comment</span></span></div>`;
    const main = `${head(C)}<div class="ck3-grid ck3-grid-narrow"><div class="ck3-col">${readyC(null)}${desc}</div></div>`;
    return withPanel(frame("Controls", main), panel("Comments", "chat", body, foot));
  }

  // ——— The program as a console: readiness for its next gate ———
  function programConsole() {
    const o = {
      crumbs: ["Programs", "WS-X90"], h1: "WS-X90 Sentinel Mission System", code: "PRG-1090",
      state: `<span class="ck3-state ck3-state-info">${ic("gate")}TMRR</span>`,
      meta: `${K.avatar("R. Calloway")}<span class="ck-muted">is the authorizing official ·</span><span>Impact High</span><span class="ck-muted">·</span><span>Increment 2</span><span class="ck-muted">·</span><span>ATO with conditions until Sep 17, 2029</span>`,
      primary: "Submit PDR package", readyLabel: "Gate readiness",
      tabs: [["Overview", null, "bullets"], ["Controls", 560, "shield"], ["Requirements", 654, "list"], ["Evidence", 368, "clip"], ["Findings", 174, "flag"], ["Risks", 40, "alert"], ["Team", 14, "user"]], on: "Overview",
    };
    const box = ready({
      tone: "cau", icon: "warnc", title: "PDR is not ready to decide", sub: "2 of 4 gate criteria met · due Nov 24, in 7 days",
      action: `<span class="ck3-split">${btn("Open the PDR gate", "secondary", null, "sm")}<span class="ck3-split-c">${ic("chev")}</span></span>`,
      cells: [["Criteria", "2 open", [[2, "pos"], [1, "cau"], [1, "neu"]], true, true], ["Comments", "4 unresolved", [[5, "info"], [4, "cau"]]], ["Sign-offs", "ISSM ✓ · AO —", [[1, "pos"], [1, "stripe"]]]],
      groups: [["2 open criteria", [["warn", "AR.7 Security aspects of system elements, their interactions, and their interfaces are defined", "System Architecture Definition · in progress", "Open criterion"], ["wait", "SR.6 Traceability of the security aspects of system requirements and constraints to stakeholder requirements is established", "System Requirements Definition · not started", "Open criterion"]], true], ["2 met criteria", [], false]],
    });
    const tl = `<div class="ck3-tl">
      ${ev("check", `<b>Ingrid Solberg</b> accepted 12 evidence versions`, "Nov 17")}
      ${cmt({ who: "R. Calloway", role: "Authorizing official", when: "Nov 17", body: `<p>I'll take PDR on the 24th with the flightline risk as a condition if its response has a date and an owner by then. Everything else at 41% is fine for TMRR.</p>`, rx: [["👍", 4]] })}
      ${ev("flag", `<b>D. Okafor</b> recorded 9 draft findings in <span class="ck-link">Expanded control set assessment</span>`, "Nov 14")}
      ${ev("alert", `<b>Priya Raghavan</b> raised <span class="ck-link">A password on its own reaches WS-X90 at the flightline</span> to Critical`, "Nov 14")}
      ${cmt({ who: "Marcus Ryde", role: "Gate reviewer", when: "Nov 13", body: `<p>Two design documents still need my review before PDR: the SSP's boundary section and the ISA for the ground data link.</p>`, thread: thread("SSP · revision 3", "Boundary section", "Unresolved", [["Marcus Ryde", "The ground data link is drawn outside the boundary but its ISA says inside."]]) })}
      <div class="ck3-more">${ic("commit")}<span><b>214 earlier events</b> <span class="ck-muted">since SFR on Oct 13</span></span></div>
    </div>`;
    const r = rail({
      label: "Program details",
      since: [["check", "<b>12 evidence versions</b> accepted"], ["chat", "<b>R. Calloway</b> commented on PDR"], ["flag", "<b>9 draft findings</b> recorded"]],
      secs: [
        ["Roles", `${who("R. Calloway", tag("AO"))}${who("Joel Barrantes", tag("ISSM"))}${who("Priya Raghavan", tag("ISSO"))}${who("D. Okafor", tag("Lead assessor"))}`],
        ["Labels", `<div class="ck3-tags">${tag("Impact High")}${tag("Increment 2")}${tag("Mission system")}${tag("Customer A")}</div>`],
        ["Next gate", `<div class="ck3-ms"><span class="ck-link">PDR · Preliminary design review</span><span class="ck-bar"><span style="width:50%"></span></span><span class="ck-muted">Due Nov 24 · 2 of 4 criteria met</span><span class="zf-ex">Example</span></div>`],
        ["Linked work", `<div class="ck3-lw"><span>${ic("clip2")}<span class="ck-link">Expanded control set assessment</span></span><span>${ic("award")}<span class="ck-link">PDR package · version 2</span></span><span>${ic("doc")}<span class="ck-link">SSP · revision 3</span></span></div>`],
      ],
      people: ["R. Calloway", "Joel Barrantes", "Ingrid Solberg", "D. Okafor", "Priya Raghavan", "Marcus Ryde", "Victor Amsel"],
      acts: [["eye", "Watch this program"], ["copy", "Create a program from this one"], ["lock", "Lock conversation"]],
    });
    const main = `${head(o)}<div class="ck3-grid"><div class="ck3-col"><div class="ck-banner">${ic("dot")}<div>Example: WS-X90 records no gate criteria. The PDR criteria, their statuses and evidence links are invented.</div></div>${box}${tl}${composer({ n: 9, open: 4, ph: "Leave a comment for the program team. Type @ to mention, # to link a record." })}</div>${r}</div>`;
    return frame("Overview", main);
  }

  const GROUP = "Records as a console";
  const shots = [
    { id: "console-control", title: "Control record as a console (AC-17(4))", draw: controlConsole, notes: ["After a GitHub pull request: the control's readiness is a box at the top, like the merge box. Its verdict (Not ready for a determination) sits over three summaries: Checks, Comments and Sign-offs.", "Under it, the implementation statement reads like a PR description, with its components in a table and a reaction row.", "Then one timeline mixes what happened (a mapping, an evidence upload, the daily snapshot) with what people said. The assessor's judgement carries an inline thread on objective [03], as GitHub does on a line of code.", "The composer closes the page: Write and Preview, a formatting row, attach evidence, and Comment beside Request changes.", "The right rail is GitHub's sidebar in our words: since you last looked, Owner, Assessors, Reviewers, Labels, Gate (the milestone, with its progress) and Linked work, each with a gear, then participants and the record's own actions."] },
    { id: "console-checks", title: "Control console with the checks open", draw: controlChecks, notes: ["Opening Checks lists them under the box, as GitHub's failing checks do: 2 failing, 2 to note, 3 passing (collapsed).", "Each check says what fails, where it comes from, and links to where it's fixed (Open finding, Open review, Link evidence).", "To note is our addition: a check that doesn't block (REQ-078 cites no evidence, the results are a draft) but a reader should see."] },
    { id: "console-ready-panel", title: "Control console with the Readiness panel", draw: controlPanelReady, notes: ["Readiness in the header opens a panel at the right, after GitHub's Merge status: the checks by group, whether the control is in the baseline, and the sign-offs.", "Its foot holds the one action that moves the control (Open assessment campaign) and says when the determination is really made.", "The rail folds away while a panel is open, so the page keeps its reading width."] },
    { id: "console-comments-panel", title: "Control console with the Comments panel", draw: controlPanelComments, notes: ["The speech-bubble button opens every comment in a panel: All, Unresolved and Mine, newest first, with inline threads on an objective or an evidence version.", "A short composer stays at the panel's foot, so a reader can answer while reading the statement."] },
    { id: "console-program", title: "Program overview as a console (WS-X90)", draw: programConsole, notes: ["The same shape on the program: the box is readiness for the next gate (PDR), with its open criteria as checks.", "The timeline mixes program events (evidence accepted, findings recorded, a risk raised) with the AO's and the gate reviewer's comments.", "The rail holds the program's roles (AO, ISSM, ISSO, lead assessor), labels, the next gate and its progress, and the linked campaign, package and SSP."] },
  ];
  for (const s of shots) K.SCREENS.push({ ...s, now: false, route: s.id === "console-program" ? "overview" : "control--AC-17(4)" });
  const at = K.GROUPS.findIndex(([n]) => n === "Controls and requirements");
  K.GROUPS.splice(at < 0 ? 0 : at + 1, 0, [GROUP, shots.map((s) => s.id)]);
})();

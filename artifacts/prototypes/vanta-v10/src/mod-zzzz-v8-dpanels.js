// About › Before & after › Board: the interaction panels and the components inside them, drawn open. A preview (beside,
// over, split, a dialog, a row opened in place, a wide sheet), menus, dialogs, filter popovers, toasts, choosing several
// rows, Search and actions, hover cards, editing one value, inputs, checkboxes and an empty result. Each follows the
// Board's picks (data-x-<row> on the frame; the looks are in mod-zzzz-v8-dpanels.css) and is added to PA.dirba's
// screens under "Panels open". WS-X90's recorded data only. Mockups only: nothing in the prototype changes.
(function () {
  const PA = window.PA; if (!PA || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const X = PA.dirba._;
  const K = PA.ckkit;
  const { esc } = PA.h;
  const { ic, btn, iconBtn, status, count, avatar, select, search, tabs, crumbs, card, table, pager, code, muted } = K;
  const { pk, who, two, t2, frame, ph, bar, link, num, cols, standing, ev, cm, recTop, talk, withTalkTab, ctlTable, AC, CTL, RISK, EVI, due, force } = X;

  // A few icons the kit does not draw.
  const ZI = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    cols: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 5v14M16 5v14"/>', drag: '<circle cx="9" cy="7" r="1.2"/><circle cx="15" cy="7" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="17" r="1.2"/><circle cx="15" cy="17" r="1.2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', export: '<path d="M12 4v11M7 9l5-5 5 5M5 20h14"/>', map: '<path d="M4 7h10M4 12h16M4 17h7"/><path d="m16 5 3 2-3 2"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
    key: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14h8"/>', page: '<path d="M7 3h7l4 4v14H7z"/><path d="M10 11h5M10 14h5M10 17h3"/>',
  };
  const zi = (n) => `<svg class="ck-ic zp-ic" viewBox="0 0 24 24" aria-hidden="true">${ZI[n] || ""}</svg>`;
  const icon = (n) => (ZI[n] ? zi(n) : ic(n));
  const cb = (on) => `<span class="ck-cb${on === "part" ? " part" : on ? " on" : ""}">${on === "part" ? "<i></i>" : on ? ic("check") : ""}</span>`;
  // Put a layer over the whole frame (a scrim, a dialog, a palette), or at the start or end of the page's main column.
  const overApp = (html, layer) => html.replace(/<\/div>\s*$/, `${layer}</div>`);
  const inMain = (html, layer, start) => (start ? html.replace(/<main class="ck-main">/, `<main class="ck-main">${layer}`) : html.replace(/<\/main>/, `${layer}</main>`));
  // An anchor: what was clicked, with what it opened under it.
  const anc = (trigger, pop, side) => `<span class="zp-anc">${trigger}<span class="zp-fl zp-fl-${side || "l"}">${pop}</span></span>`;
  // Anchor a popover on a piece of the toolbar if the toolbar draws it, else under the toolbar's start or end.
  const onBar = (barHtml, finds, pop, side) => {
    for (const f of finds) { if (f && barHtml.includes(f)) return barHtml.replace(f, anc(f, pop, side)); }
    return `<div class="zp-anc zp-anc-blk">${barHtml}<span class="zp-fl zp-fl-${side === "r" ? "br" : "bl"}">${pop}</span></div>`;
  };

  // ——— Menus ———
  // items: [label, icon, shortcut, tone] · "-" a rule · "#Heading"
  function menu(items, label) {
    const v = pk("menu", "ck"), icons = v !== "ck", heads = v === "grouped" || v === "drata";
    const rows = items.map((it) => {
      if (it === "-") return heads && v === "grouped" ? "" : `<hr>`;
      if (typeof it === "string" && it[0] === "#") return heads ? `<div class="zp-mh">${esc(it.slice(1))}</div>` : "";
      const [t, i, k, tone] = it;
      return `<div class="zp-mi${tone ? " zp-" + tone : ""}">${icons && i ? icon(i) : ""}<span>${esc(t)}</span>${k && (v === "icons" || v === "dark") ? `<kbd>${esc(k)}</kbd>` : ""}</div>`;
    }).join("");
    return `<div class="zp-menu" role="menu" aria-label="${esc(label || "Actions")}">${rows}</div>`;
  }

  // ——— Popovers ———
  const popover = (title, body, foot, cls) => `<div class="zp-pop${cls ? " " + cls : ""}">${title ? `<div class="zp-pop-h"><b>${esc(title)}</b></div>` : ""}<div class="zp-pop-b">${body}</div>${foot ? `<div class="zp-pop-f">${foot}</div>` : ""}</div>`;
  // A filter's values, as the pick draws them.
  function filterPop(name, vals) {
    const v = pk("popover", "checks");
    if (v === "chips") return popover(name, `<div class="zp-chips">${vals.map(([t, n, on]) => `<span class="zp-chip${on ? " on" : ""}">${on ? ic("check") : ""}${esc(t)}<i>${esc(n)}</i></span>`).join("")}</div>`, `<span class="ck-link">Clear</span>`);
    if (v === "search") return popover("", `${search(`Find ${name.toLowerCase()}`)}<div class="zp-opts">${vals.map(([t, n, on]) => `<div class="zp-opt${on ? " on" : ""}">${cb(on)}<span>${esc(t)}</span><i>${esc(n)}</i></div>`).join("")}</div>`, "");
    if (v === "drata") return popover(`Filter by ${name.toLowerCase()}`, `<div class="zp-opts">${vals.map(([t, n, on]) => `<div class="zp-opt${on ? " on" : ""}"><span class="zp-radio${on ? " on" : ""}"></span><span>${esc(t)}</span><i>${esc(n)}</i></div>`).join("")}</div>`, `${btn("Clear", "secondary", null, "sm")}${btn("Apply", "primary", null, "sm")}`);
    if (v === "builder") return popover("Where", `<div class="zp-build"><span class="ck-select">${esc(name)}${ic("chev")}</span><span class="ck-select">is any of${ic("chev")}</span><span class="ck-input zp-tokens">${vals.filter((x) => x[2]).map(([t]) => `<span class="zp-tok">${esc(t)}${zi("x")}</span>`).join("")}</span></div><span class="ck-link zp-add">${ic("plus")}Add a condition</span>`, `${btn("Apply", "primary", null, "sm")}`);
    return popover("", `<div class="zp-opts">${vals.map(([t, n, on]) => `<div class="zp-opt${on ? " on" : ""}">${cb(on)}<span>${esc(t)}</span><i>${esc(n)}</i></div>`).join("")}</div>`, `<span class="ck-link">Clear</span>`);
  }

  // ——— Dialogs: a layer over the frame ———
  function dialog(title, body, foot, size, sub) {
    const v = pk("dialog", "ck");
    const close = `<span class="ck-ibtn" title="Close" aria-label="Close">${zi("x")}</span>`;
    const head = v === "v1" ? `<div class="zp-dh zp-dh-v1"><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}${close}</div>`
      : `<div class="zp-dh"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div>${close}</div>`;
    const box = `<div class="zp-dlg zp-dlg-${size || "m"}" role="dialog" aria-label="${esc(title)}">${head}<div class="zp-db">${body}</div><div class="zp-df">${foot}</div></div>`;
    return `<div class="zp-scrim zp-scrim-${v}">${box}</div>`;
  }

  // ——— Toasts ———
  function toast(html, title, sub, action) {
    const v = pk("toast", "ck");
    const t = `<div class="zp-toast zp-toast-${v}" role="status">${zi("ok")}<div><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${action ? `<span class="ck-link">${esc(action)}</span>` : ""}${v === "inline" ? "" : `<span class="ck-ibtn" title="Dismiss" aria-label="Dismiss">${zi("x")}</span>`}</div>`;
    if (v === "inline") return inMain(html, t, true);
    if (v === "ck") return inMain(html, t);
    return overApp(html, t);
  }

  // ——— The preview, opened as the pick says ———
  const prevFacts = () => `<dl class="dir-dl">${[["Control", code("AC-17(4)")], ["Status", status("Not assessed")], ["Owner", who("")], ["Next step", link("Open assessment campaign")]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  const prevBody = () => `<div class="ck-row ck-spanel-t"><h3>Privileged Commands and Access</h3><span class="ck-sp"></span>${btn("Edit", "primary", null, "sm")}${iconBtn("more", "More actions")}</div>
    ${prevFacts()}${standing(AC.steps)}
    <div class="dir-sec"><div class="ck-row"><b>Requirements</b>${count(2)}</div>${table([{ t: "Requirement", w: "110px" }, { t: "Evidence", n: true }], [[link("REQ-470"), num("1")], [link("REQ-078"), num("0")]])}</div>`;
  const prevNav = (closeX) => `<b class="ck-spanel-n">Control preview</b><span class="ck-sp"></span>${iconBtn("left", "Previous control")}<span class="ck-muted">44 of 560</span>${iconBtn("right", "Next control")}${iconBtn("ext", "Open AC-17(4)")}<span class="ck-ibtn" title="Close Control preview" aria-label="Close Control preview">${zi(closeX ? "x" : "x")}</span>`;
  function previewScreen() {
    const v = pk("panel", "side");
    const head = (narrow) => `${ph("Controls")}${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}${bar("Find controls", narrow ? [["All", 560]] : [["All", 560], ["No requirement", 14]], "All", narrow ? [] : ["Status"], "Add control")}`;
    if (v === "inline") {
      const t = ctlTable("AC-17(4)", false).replace(/(<tr><td>(?:(?!<\/tr>).)*AC-17\(4\)(?:(?!<\/tr>).)*<\/tr>)/s, (m) => `${m.replace("<tr>", '<tr class="zp-open-row">')}<tr class="zp-exp"><td colspan="3"><div class="zp-exp-b">${prevFacts()}${standing(AC.steps)}<div class="ck-row">${btn("Open AC-17(4)", "secondary", null, "sm")}${btn("Edit", "primary", null, "sm")}</div></div></td></tr>`);
      return frame("Controls", `${head()}${t}`);
    }
    const panel = (cls) => `<aside class="ck-spanel dir-panel zp-panel ${cls}" aria-label="Control preview"><div class="ck-spanel-h">${prevNav()}</div><div class="ck-spanel-b">${prevBody()}</div></aside>`;
    if (v === "side") return X.withPanel(frame("Controls", `${head(true)}${ctlTable("AC-17(4)", false)}`), panel("zp-p-side"));
    if (v === "split") return X.withPanel(frame("Controls", `${head(true)}${force("cell", "two", () => ctlTable("AC-17(4)", false))}`), panel("zp-p-split"));
    const base = frame("Controls", `${head()}${ctlTable("AC-17(4)", true)}`);
    if (v === "over") return overApp(base, `<div class="zp-scrim zp-scrim-side">${panel("zp-p-over")}</div>`);
    if (v === "wide") return overApp(base, `<div class="zp-scrim zp-scrim-side">${panel("zp-p-wide")}</div>`);
    // modal
    return overApp(base, `<div class="zp-scrim"><div class="zp-dlg zp-dlg-l zp-prev-m" role="dialog" aria-label="Control preview"><div class="ck-spanel-h">${prevNav()}</div><div class="ck-spanel-b">${prevBody()}</div></div></div>`);
  }

  // ——— Risks, with a column for choosing ———
  const RK = RISK.slice(0, 8);
  function riskRows(chosen, opts) {
    const o = opts || {};
    const head = chosen ? `<span class="zp-cbh">${cb(chosen.size === RK.length ? true : chosen.size ? "part" : false)}</span>` : "";
    const cols0 = [...(chosen ? [{ t: "", w: "44px" }] : []), { t: "Risk" }, { t: "Severity", w: "140px" }, ...(two() ? [] : [{ t: "Response", w: "120px" }]), { t: "Due", w: "110px" }, { t: "Owner", w: "170px" }, { t: "", w: "52px" }];
    const rows = RK.map(([t, s, r, d, late], i) => [...(chosen ? [cb(chosen.has(i))] : []), two() ? t2(esc(t), `${esc(r)}`) : link(t), status(s), ...(two() ? [] : [esc(r)]), due(d, late), who(""),
      o.menuAt === i ? anc(`<span class="ck-ibtn zp-on" title="Actions for ${esc(t)}" aria-label="Actions for ${esc(t)}">${ic("more")}</span>`, o.menu, "r") : iconBtn("more", `Actions for ${t}`)]);
    let h = table(cols0, rows, { foot: pager(1, 25, 40) });
    if (chosen) h = h.replace("<th style=\"width:44px\"></th>", `<th style="width:44px">${head}</th>`);
    return h;
  }
  const riskHead = () => `${ph("Risks")}${tabs([["Risks", 40], ["POA&M", 31]], "Risks")}`;
  const riskBar = () => bar("Find risks", [["Open", 40], ["No owner", 40]], "Open", ["Severity", "Response", "Owner"], "Create risk");

  function rowMenu() {
    const m = menu(["#Risk", ["Open risk", "arrow", "↵"], ["Edit risk", "edit", "E"], ["Assign owner", "user", "A"], ["Create remediation item", "plus"], "-", "#Share", ["Copy link", "link", "⌘C"], ["Export", "export"], "-", ["Delete risk", "trash", "⌫", "danger"]], "Actions for A password on its own reaches WS-X90 at the flightline");
    return frame("Risks", `${riskHead()}${riskBar()}${riskRows(null, { menuAt: 1, menu: m })}`);
  }
  function filterOpen() {
    const vals = [["Critical", "", true], ["High", "", true], ["Moderate", "", false], ["Low", "", false]];
    const pop = filterPop("Severity", vals);
    const b = onBar(riskBar(), [select("Severity"), `<span class="dir-fchip">Severity: <b>Any</b>${ic("chev")}</span>`, iconBtn("filter", "Filter"), btn("Filter", "secondary", "filter", "sm")], pop);
    return frame("Risks", `${riskHead()}${b}${riskRows()}`);
  }
  function columnsOpen() {
    const cs = [["Control", true, true], ["Name", true], ["Status", true], ["Objectives mapped", true], ["With evidence", true], ["Control family", false], ["Owner", false], ["Determined by", false], ["Requirements", false]];
    const pop = popover("Columns", `<div class="zp-opts zp-colopts">${cs.map(([t, on, lock]) => `<div class="zp-opt${on ? " on" : ""}">${zi("drag")}${cb(on)}<span>${esc(t)}</span>${lock ? `<i>Always shown</i>` : ""}</div>`).join("")}</div>`, `<span class="ck-link">Reset to default</span>`, "zp-pop-cols");
    const b = onBar(bar("Find controls", [["All", 560], ["No requirement", 14], ["No evidence", 185]], "All", ["Family", "Status", "Owner"], "Add control"), [iconBtn("list", "Columns")], pop, "r");
    return frame("Controls", `${ph("Controls")}${tabs([["List", 560], ["Control status"], ["Baseline"]], "List")}${b}${ctlTable("AC-2(7)", true)}`);
  }

  // ——— Choosing several rows ———
  const CH = new Set([1, 5, 6]);
  function chooseBar() {
    const v = pk("bulk", "bar");
    const acts = `${btn("Assign owner", "secondary", "user", "sm")}${btn("Export", "secondary", null, "sm")}`;
    if (v === "float") return { top: riskBar(), after: `<div class="zp-float"><b>3 chosen</b><span class="zp-float-s"></span>${btn("Assign owner", "secondary", "user", "sm")}${btn("Export", "secondary", null, "sm")}<span class="ck-link">Select all 40 risks</span><span class="ck-ibtn" title="Clear" aria-label="Clear">${zi("x")}</span></div>` };
    if (v === "drata") return { top: `${riskBar()}<div class="zp-banner"><b>3 risks chosen.</b><span class="ck-link">Select all 40 risks</span><span class="ck-sp"></span>${acts}<span class="ck-link">Clear</span></div>`, after: "" };
    if (v === "ck") return { top: `<div class="ck-toolbar dir-tb">${search("Find risks")}<span class="ck-sp"></span><span class="ck-muted">3 of 40 chosen</span>${anc(btn("Actions", "secondary", null, "sm").replace("</span></span>", `</span>${ic("chev")}</span>`), menu([["Assign owner", "user"], ["Export", "export"], "-", ["Clear choice", "x"]], "Actions for 3 risks"), "r")}${btn("Create risk", "primary", "plus", "sm")}</div>`, after: "" };
    return { top: `<div class="ck-toolbar dir-tb zp-selbar"><b>3 chosen</b><span class="ck-link">Select all 40 risks</span><span class="zp-vr"></span>${acts}<span class="ck-sp"></span>${btn("Clear", "tertiary", null, "sm")}</div>`, after: "" };
  }
  function bulk() {
    const c = chooseBar();
    return frame("Risks", `${riskHead()}${c.top}${riskRows(CH)}${c.after}`);
  }
  function assign() {
    const c = chooseBar();
    const base = frame("Risks", `${riskHead()}${c.top}${riskRows(CH)}${c.after}`);
    const body = `<div class="zp-field"><label>Owner<span class="ck-req">*</span></label><span class="ck-input zp-in-on">${avatar("Priya Raghavan")}<span class="ck-sp"></span>${zi("x")}</span><span class="ck-hint">A person or an organization. It replaces any owner the 3 risks have now.</span></div>`;
    return overApp(base, dialog("Assign owner", body, `${btn("Cancel", "tertiary")}${btn("Assign owner", "primary")}`, "m", "3 risks chosen"));
  }

  // ——— Search and actions (⌘K) ———
  function palette() {
    const v = pk("palette", "ck");
    const res = [["#Controls"], ["AC-17(4)", "Privileged Commands and Access", status("Not assessed"), "shield", true], ["AC-17(3)", "Managed Access Control Points", "", "shield"], ["AC-17(9)", "Disconnect or Disable Access", "", "shield"],
      ["#Requirements"], ["REQ-470", "Remote privileged maintenance commands pass three admission checks", status("To revise"), "list"],
      ["#Evidence"], ["", "Remote privileged command admission test report", "", "clip"],
      ["#Actions"], ["", "Map a requirement to AC-17(4)", "", "map", false, "M"], ["", "Open assessment campaign", "", "arrow", false, "↵"]];
    const list = `<div class="zp-res">${res.map(([c, t, s, i, on, k]) => (t == null ? `<div class="zp-mh">${esc(c.slice(1))}</div>` : `<div class="zp-ri${on ? " on" : ""}">${icon(i)}${c ? `<span class="zp-rc">${esc(c)}</span>` : ""}<span class="zp-rt">${esc(t)}</span>${s || ""}${k ? `<kbd>${esc(k)}</kbd>` : ""}</div>`)).join("")}</div>`;
    const input = `<div class="zp-pin">${ic("search")}<span>ac-17</span><i class="zp-caret"></i><span class="ck-sp"></span><kbd>Esc</kbd></div>`;
    const foot = `<div class="zp-pfoot"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span><span><kbd>⌘</kbd><kbd>↵</kbd> in a new tab</span></div>`;
    const page = PA.dirba.draw("overview", X.picks());
    let layer;
    if (v === "split") layer = `<div class="zp-scrim zp-scrim-top"><div class="zp-pal zp-pal-split">${input}<div class="zp-pal-2">${list}<div class="zp-pal-pv"><span class="ck-muted">Control · NIST SP 800-53 Rev 5</span><h3>AC-17(4) Privileged Commands and Access</h3>${status("Not assessed")}${standing(AC.steps)}<dl class="dir-dl">${[["Owner", who("")], ["Next step", link("Open assessment campaign")], ["Requirements", "REQ-470, REQ-078"]].map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join("")}</dl></div></div>${foot}</div></div>`;
    else if (v === "drop") layer = `<div class="zp-pal zp-pal-drop">${list}${foot}</div>`;
    else if (v === "full") layer = `<div class="zp-pal zp-pal-full">${input}${list}${foot}</div>`;
    else layer = `<div class="zp-scrim zp-scrim-top"><div class="zp-pal">${input}${list}${foot}</div></div>`;
    const gs0 = `<span class="ck-gsearch">${ic("search")}<span>Search controls, evidence, findings</span><kbd>⌘K</kbd></span>`;
    const withQ = v === "drop" ? page.replace(gs0, `<span class="ck-gsearch zp-gs-on">${ic("search")}<span class="zp-q">ac-17</span><kbd>Esc</kbd></span>`) : page;
    return overApp(withQ, layer);
  }

  // ——— A hover card on a linked control ———
  function hoverCard() {
    const v = pk("hover", "card");
    const c = v === "tip" ? `<div class="zp-tip">AC-17(4) Privileged Commands and Access · Not assessed</div>`
      : v === "rich" ? `<div class="zp-hc zp-hc-rich"><div class="ck-row">${code("AC-17(4)")}<span class="ck-sp"></span>${status("Not assessed")}</div><b>Privileged Commands and Access</b>${standing(AC.steps)}<div class="ck-row zp-hc-f">${link("Open")}${link("Open beside")}<span class="ck-sp"></span><span class="ck-muted">Space to pin</span></div></div>`
      : v === "side" ? "" : `<div class="zp-hc"><div class="ck-row">${code("AC-17(4)")}<span class="ck-sp"></span>${status("Not assessed")}</div><b>Privileged Commands and Access</b><dl class="dir-dl">${[["Objectives mapped", "5 of 5"], ["With evidence", "5 of 5"], ["Assessed", "0 of 5"], ["Next step", link("Open assessment campaign")]].map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join("")}</dl></div>`;
    const trig = `<span class="ck-code zp-hov">AC-17(4)</span>`;
    const ctlCell = c ? anc(trig, c, "l") : trig;
    const evs = ev("clip", "Remote privileged command admission test report", "was collected", "Nov 10");
    const main = `${crumbs(["Programs", "WS-X90", "Requirements", "REQ-470"])}
      ${ph("Remote privileged maintenance commands pass three admission checks", `${iconBtn("more", "Actions")}${btn("Edit requirement", "primary")}`)}
      ${recTop("To revise", "Unassigned · Engineering requirement · 1 control", "It is allocated to no component: nobody builds it until a component takes it.")}
      ${tabs(withTalkTab([["Overview"], ["Controls", 1], ["Evidence", 1], ["Allocation", 0], ["History", 3]], 1), "Overview")}
      ${cols(`<div class="ck-stack">
          ${card("Controls", table([{ t: "Control", w: "120px" }, { t: "Name" }, { t: "Status", w: "180px" }], [[ctlCell, link("Privileged Commands and Access"), status("Not assessed")]]), count(1))}
          ${card("Evidence", table([{ t: "Artifact" }, { t: "Review", w: "150px" }], [[link("Remote privileged command admission test report, approved list, attestation and window checks"), status("To revise")]]), count(1))}
          ${talk("Comment on REQ-470", evs, 1)}
        </div>`, "Requirement details", [["Status", status("To revise")], ["Owner", who("")], ["Source", "Engineering requirement"], ["Revision", "3 · Nov 10"]])}`;
    const html = frame("Requirements", main);
    if (v !== "side") return html;
    return X.withPanel(html, `<aside class="ck-spanel dir-panel zp-panel zp-p-peek" aria-label="AC-17(4) peek"><div class="ck-spanel-h"><b class="ck-spanel-n">Peek</b><span class="ck-sp"></span>${link("Open")}<span class="ck-ibtn" title="Close" aria-label="Close">${zi("x")}</span></div><div class="ck-spanel-b"><div class="ck-row">${code("AC-17(4)")}<span class="ck-sp"></span>${status("Not assessed")}</div><h3>Privileged Commands and Access</h3>${standing(AC.steps)}</div></aside>`);
  }

  // ——— Editing one value in the details ———
  const PEOPLE = ["Priya Raghavan", "Joel Barrantes", "Ingrid Solberg", "D. Okafor", "Nadia Fournier"];
  function ownerEditor() {
    const v = pk("edit", "popover");
    const list = `<div class="zp-opts">${PEOPLE.map((n, i) => `<div class="zp-opt${i === 0 ? " zp-hi" : ""}">${avatar(n)}</div>`).join("")}<div class="zp-opt">${muted("No owner")}</div></div>`;
    if (v === "inline") return `<span class="zp-inl"><span class="ck-input zp-in-on">Pri<i class="zp-caret"></i></span><span class="ck-ibtn zp-ok" title="Save" aria-label="Save">${ic("check")}</span><span class="ck-ibtn" title="Cancel" aria-label="Cancel">${zi("x")}</span></span>`;
    if (v === "menu") return anc(`<span class="ck-select zp-on">Choose an owner${ic("chev")}</span>`, `<div class="zp-menu">${list}</div>`, "r");
    if (v === "dialog") return `<span class="ck-link">${who("")}</span>`;
    return anc(`<span class="zp-ed-t">${who("")}${zi("edit")}</span>`, popover("Owner", `<span class="ck-input zp-in-on">${ic("search")}<span>Pri</span><i class="zp-caret"></i></span>${list}`, `${btn("Cancel", "tertiary", null, "sm")}${btn("Save", "primary", null, "sm")}`), "r");
  }
  function editValue() {
    const v = pk("edit", "popover");
    const html = force("details", pk("details", "rail") === "tab" || pk("details", "rail") === "drata" ? "rail" : pk("details", "rail"), () => {
      const evs = `${ev("check", "D. Okafor", `judged 5 objectives in ${link("Expanded control set assessment")}`, "Nov 14")}${ev("doc", "Priya Raghavan", "edited the implementation statement", "Nov 12")}`;
      const rows = AC.details().map(([k, x]) => (k === "Owner" ? [k, `<span class="zp-editing">${ownerEditor()}</span>`] : [k, x]));
      const main = `${crumbs(["Programs", "WS-X90", "Controls", "AC-17(4)"])}
        ${ph("Privileged Commands and Access", `${iconBtn("more", "Actions")}${btn("Open assessment campaign", "primary")}`)}
        ${recTop("Not assessed", "Unassigned · NIST High · Expanded control set assessment", "Expanded control set assessment holds it.")}
        ${tabs(withTalkTab([["Overview"], ["Objectives", 5], ["Requirements", 2], ["Evidence", 1], ["Findings", 1]]), "Overview")}
        ${cols(`<div class="ck-stack">${card("", standing(AC.steps), "", "dir-card-ladder")}${card("Implementation", `<p class="dir-prose">Remote privileged access exists on two paths, both bounded. The Maintenance Access Gateway admits a privileged command from a Maintenance Laptop only when the command is on the approved list, the laptop presents a current attestation and the session falls inside a scheduled window.</p>`)}${talk("Comment on AC-17(4)", evs, 2)}</div>`, "Control details", rows)}`;
      return frame("Controls", main);
    });
    if (v !== "dialog") return html;
    return overApp(html, dialog("Edit owner", `<div class="zp-field"><label>Owner</label><span class="ck-input zp-in-on">${ic("search")}<span>Pri</span><i class="zp-caret"></i></span></div><div class="zp-opts">${PEOPLE.map((n, i) => `<div class="zp-opt${i === 0 ? " zp-hi" : ""}">${avatar(n)}</div>`).join("")}</div>`, `${btn("Cancel", "tertiary")}${btn("Save owner", "primary")}`, "s", "AC-17(4) Privileged Commands and Access"));
  }

  // ——— A toast after an action ———
  function toastScreen() {
    return toast(frame("Risks", `${riskHead()}${riskBar()}${riskRows()}`), "Link copied", "A password on its own reaches WS-X90 at the flightline", "Undo");
  }

  // ——— Map a requirement, over the control ———
  function mapReq() {
    const base = PA.dirba.draw("control", X.picks());
    const REQS = [["REQ-470", "Remote privileged maintenance commands pass three admission checks", "Maps AC-17(4)"], ["REQ-078", "AC Verification Requirement 078", "Maps AC-17(4)"], ...X.REQ.slice(0, 7).map(([c, t, a]) => [c, t, "", a])];
    const chosen = new Set(["REQ-001", "REQ-005"]);
    const rows = REQS.map(([c, t, note, a]) => [note ? cb(false).replace("ck-cb", "ck-cb zp-off") : cb(chosen.has(c)), code(c), t ? esc(t) : muted("Details not recorded"), note ? `<span class="zp-note">${esc(note)}</span>` : esc(a || "")]);
    const body = `<div class="ck-row zp-mapfacts"><span>Objectives mapped <b>5 of 5</b></span><span>Requirements that map it <b>2</b></span></div>
      <div class="ck-toolbar dir-tb">${search("Find requirements")}${select("Allocation")}</div>
      ${table([{ t: "", w: "44px" }, { t: "Requirement", w: "110px" }, { t: "Title" }, { t: "Allocated to", w: "230px" }], rows, { foot: pager(1, 25, 654) })}
      <div class="zp-two"><div class="zp-field"><label>Relationship</label><span class="ck-select">Maps to${ic("chev")}</span></div><div class="zp-field"><label>Objectives</label><span class="zp-rg"><span class="zp-radio on"></span>Whole control <span class="zp-radio"></span>Chosen objectives</span></div></div>`;
    return overApp(base, dialog("Map a requirement to AC-17(4)", body, `<span class="ck-muted zp-dfl">2 of 654 chosen</span>${btn("Cancel", "tertiary")}${btn("Map 2 requirements", "primary")}`, "l"));
  }

  // ——— The evidence version review ———
  function review() {
    const base = PA.dirba.draw("requirement", X.picks());
    const doc = `<div class="zp-doc"><div class="zp-doc-bar">${zi("page")}<span>Test report</span><span class="ck-sp"></span><span class="ck-muted">Page 1</span>${iconBtn("left", "Previous page")}${iconBtn("right", "Next page")}</div><div class="zp-page">${Array.from({ length: 11 }, (_, i) => `<i style="width:${[92, 70, 84, 96, 60, 88, 78, 94, 66, 90, 50][i]}%"></i>`).join("")}</div></div>`;
    const side = `<dl class="dir-dl">${[["Requirement", link("REQ-470")], ["Collected", "Nov 10"], ["Review", status("To revise")], ["Asked by", avatar("Ingrid Solberg")], ["Asked", "Nov 13"]].map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join("")}</dl>
      <div class="zp-field"><label>Decision</label><span class="zp-rg zp-rg-v"><span><span class="zp-radio"></span>Accept</span><span><span class="zp-radio on"></span>Ask for changes</span></span></div>
      <div class="zp-field"><label>Note to the owner</label><span class="ck-input zp-ta"><span class="ck-muted">Say what the version needs</span></span></div>`;
    return overApp(base, dialog("Remote privileged command admission test report", `<div class="zp-rev">${doc}<div class="zp-rev-s">${side}</div></div>`, `${btn("Cancel", "tertiary")}${btn("Record review", "primary")}`, "xl", "Evidence version review"));
  }

  // ——— Comments in a slide-out panel ———
  function comments() {
    const base = PA.dirba.draw("control", Object.assign({}, X.picks(), { comments: "tab", details: "strip" }));
    const p = `<aside class="ck-spanel dir-panel zp-panel zp-p-cm" aria-label="Comments on AC-17(4)"><div class="ck-spanel-h"><b class="ck-spanel-n">Comments</b>${count(1)}<span class="ck-sp"></span><span class="ck-ibtn" title="Close" aria-label="Close">${zi("x")}</span></div>
      <div class="ck-spanel-b"><ol class="dir-tl">${cm("Marcus Ryde", "Gate reviewer", "Nov 17", "Is AC-17(4) going to be published before PDR? It is one of the gate's controls.")}${ev("check", "D. Okafor", `judged 5 objectives in ${link("Expanded control set assessment")}`, "Nov 14")}${ev("doc", "Priya Raghavan", "edited the implementation statement", "Nov 12")}</ol></div>
      <div class="zp-cmp"><span class="ck-input zp-ta"><span class="ck-muted">Reply to Marcus Ryde</span></span><div class="ck-row"><span class="ck-muted">@ to mention · ⌘↵ to send</span><span class="ck-sp"></span>${btn("Comment", "primary", null, "sm")}</div></div></aside>`;
    return X.withPanel(base, p);
  }

  // ——— Confirm a removal ———
  function confirmUnlink() {
    const base = PA.dirba.draw("requirement", X.picks());
    return overApp(base, dialog("Unlink evidence?", `<p class="zp-p">Remote privileged command admission test report stops supporting REQ-470. The evidence itself stays, and you can link it again.</p>`, `${btn("Keep it", "tertiary")}${btn("Unlink evidence", "primary").replace("ck-btn-primary", "ck-btn-primary zp-danger")}`, "s"));
  }

  // ——— Notifications ———
  function notify() {
    const page = PA.dirba.draw("overview", X.picks());
    const items = [["Marcus Ryde", "commented on", "AC-17(4)", "Nov 17", true], ["D. Okafor", "judged 5 objectives of", "AC-17(4)", "Nov 14", true], ["Priya Raghavan", "edited the implementation of", "AC-17(4)", "Nov 12"], ["Nadia Fournier", "sent back for revision", "Remote privileged command admission test report", "Nov 11"]];
    const pop = `<div class="zp-pop zp-notes"><div class="zp-pop-h"><b>Notifications</b><span class="ck-sp"></span><span class="ck-link">Mark all read</span></div>${tabs([["For you", 2], ["All"]], "For you")}<div class="zp-nl">${items.map(([w, v, o, d, un]) => `<div class="zp-n${un ? " un" : ""}">${avatar(w).replace(/<\/span>[^<]*<\/span>$/, "</span></span>")}<div><span><b>${esc(w)}</b> ${esc(v)} ${link(o)}</span><span class="ck-muted">${esc(d)}</span></div>${un ? `<i class="zp-un"></i>` : ""}</div>`).join("")}</div></div>`;
    return overApp(page, `<div class="zp-notes-at">${pop}</div>`);
  }

  // ——— A filter that finds nothing ———
  function emptyResult() {
    const v = pk("emptyres", "ck");
    const filt = `<div class="ck-toolbar dir-tb">${search("Find evidence")}<span class="zp-fon">Kind: Image ${zi("x")}</span><span class="ck-sp"></span>${btn("Add evidence", "primary", "plus", "sm")}</div>`;
    const cl = btn("Clear filters", "secondary", null, "sm");
    const e = v === "plain" ? `<div class="zp-e zp-e-plain">No evidence matches these filters. ${link("Clear filters")}</div>`
      : v === "drata" ? `<div class="zp-e zp-e-drata"><b>No results</b><span>Try changing the filters.</span>${cl}</div>`
      : v === "rows" ? table([{ t: "Evidence" }, { t: "Kind", w: "140px" }, { t: "Last version", w: "130px" }, { t: "Owner", w: "200px" }], []).replace("<tbody></tbody>", `<tbody><tr><td colspan="4"><div class="zp-e zp-e-rows">${ic("search")}<b>No evidence matches Kind: Image</b>${cl}</div></td></tr></tbody>`)
      : `<div class="zp-e"><span class="zp-ill">${ic("search")}</span><b>No evidence matches these filters</b><span class="ck-muted">Try another kind, or clear the filter.</span>${cl}</div>`;
    return frame("Evidence", `${ph("Evidence")}${tabs([["Artifacts", 0], ["Sources"]], "Artifacts")}${filt}${e}`);
  }

  // ——— Inputs and checkboxes, in one form ———
  function formFields() {
    const base = PA.dirba.draw("risks", X.picks());
    const body = `<div class="zp-field"><label>Title<span class="ck-req">*</span></label><span class="ck-input zp-in-on">Maintenance laptops reach the mission computer over the service port<i class="zp-caret"></i></span></div>
      <div class="zp-two"><div class="zp-field zp-err"><label>Likelihood<span class="ck-req">*</span></label><span class="ck-select">Choose a likelihood${ic("chev")}</span><span class="ck-hint">${ic("alert")}Choose how likely the threat is.</span></div><div class="zp-field"><label>Impact<span class="ck-req">*</span></label><span class="ck-select">High${ic("chev")}</span></div></div>
      <div class="zp-two"><div class="zp-field"><label>Owner</label><span class="ck-input">${ic("search")}<span class="ck-muted">Search people and organizations</span></span></div><div class="zp-field"><label>Response due</label><span class="ck-input"><span>Dec 13, 2026</span><span class="ck-sp"></span>${zi("cal")}</span></div></div>
      <div class="zp-field"><label>Threat</label><span class="ck-input zp-ta"><span class="ck-muted">What could happen, and to what</span></span><span class="ck-hint">0 of 2,000 characters</span></div>
      <div class="zp-checks"><span>${cb(true)}Also create a remediation item</span><span>${cb(false)}Notify the program's ISSM</span></div>`;
    return overApp(base, dialog("Create risk", body, `${btn("Cancel", "tertiary")}${btn("Create risk", "primary")}`, "l"));
  }

  // ——— Register them ———
  PA.dirba.replace("preview", previewScreen);
  const G = "Panels open";
  [["rowmenu", "A row's actions", rowMenu], ["filter", "A filter open", filterOpen], ["columns", "Columns", columnsOpen], ["bulk", "Choosing several risks", bulk], ["assign", "Assign owner", assign],
    ["palette", "Search and actions (⌘K)", palette], ["hover", "Hover card on a control", hoverCard], ["edit", "Editing the owner", editValue], ["toast", "After an action", toastScreen],
    ["map", "Map a requirement", mapReq], ["review", "Evidence version review", review], ["comments", "Comments panel", comments], ["confirm", "Confirm a removal", confirmUnlink],
    ["notify", "Notifications", notify], ["empty", "A filter that finds nothing", emptyResult], ["fields", "A form's fields", formFields]].forEach(([id, t, f]) => PA.dirba.add(id, t, f, G));

  // ——— Thumbnails for the Board's rows ———
  const P = (f) => () => f();
  PA.dirba.addPart("panel", P(() => {
    const v = pk("panel", "side"), r = (cls) => `<div class="bd-pn bd-pn-${cls}"><div class="bd-pn-l"><i></i><i></i><i class="on"></i><i></i></div><div class="bd-pn-p"><b></b><i></i><i></i></div></div>`;
    return r(v);
  }));
  PA.dirba.addPart("menu", P(() => menu([["Open risk", "arrow", "↵"], ["Assign owner", "user", "A"], "-", ["Delete risk", "trash", "⌫", "danger"]])));
  PA.dirba.addPart("dialog", P(() => `<div class="bd-dlgw">${dialog("Assign owner", `<div class="zp-field"><label>Owner</label><span class="ck-input">${avatar("Priya Raghavan")}</span></div>`, `${btn("Cancel", "tertiary", null, "sm")}${btn("Assign owner", "primary", null, "sm")}`, "t")}</div>`));
  PA.dirba.addPart("popover", P(() => filterPop("Severity", [["Critical", "", true], ["High", "", true], ["Moderate", "", false]])));
  PA.dirba.addPart("toast", P(() => { const v = pk("toast", "ck"); return `<div class="bd-tw bd-tw-${v}"><i class="bd-tw-page"></i>${`<div class="zp-toast zp-toast-${v}">${zi("ok")}<div><b>Link copied</b></div>${v === "inline" ? "" : `<span class="ck-ibtn">${zi("x")}</span>`}</div>`}</div>`; }));
  PA.dirba.addPart("bulk", P(() => { const c = chooseBar(); return `<div class="bd-bulk">${c.top}${c.after}</div>`; }));
  PA.dirba.addPart("palette", P(() => { const v = pk("palette", "ck"); return `<div class="bd-pal bd-pal-${v}"><div class="zp-pin">${ic("search")}<span>ac-17</span></div><div class="zp-ri on">${ic("shield")}<span class="zp-rc">AC-17(4)</span><span class="zp-rt">Privileged Commands…</span></div><div class="zp-ri">${ic("list")}<span class="zp-rc">REQ-470</span></div>${v === "split" ? `<i class="bd-pal-pv"></i>` : ""}</div>`; }));
  PA.dirba.addPart("hover", P(() => { const v = pk("hover", "card"); return v === "tip" ? `<div class="bd-hv"><span class="ck-code">AC-17(4)</span><div class="zp-tip">AC-17(4) · Not assessed</div></div>` : v === "side" ? `<div class="bd-hv bd-hv-side"><span class="ck-code">AC-17(4)</span><i></i></div>` : `<div class="bd-hv"><span class="ck-code">AC-17(4)</span><div class="zp-hc${v === "rich" ? " zp-hc-rich" : ""}"><div class="ck-row">${status("Not assessed")}</div><b>Privileged Commands and Access</b>${v === "rich" ? `<div class="dir-strip"><i class="dir-m-sat" style="flex:2"></i><i class="dir-m-na" style="flex:1"></i><i class="dir-m-nr" style="flex:1"></i></div>` : `<span class="ck-muted">5 of 5 mapped · 0 assessed</span>`}</div></div>`; }));
  PA.dirba.addPart("edit", P(() => `<dl class="dir-dl bd-dl"><div><dt>Owner</dt><dd class="zp-editing">${pk("edit", "popover") === "dialog" ? `<span class="bd-mini-dlg">Edit owner…</span>` : ownerEditor()}</dd></div></dl>`));
  PA.dirba.addPart("emptyres", P(() => { const v = pk("emptyres", "ck"); return v === "plain" ? `<div class="zp-e zp-e-plain">No evidence matches. ${link("Clear filters")}</div>` : v === "drata" ? `<div class="zp-e zp-e-drata"><b>No results</b>${btn("Clear filters", "secondary", null, "sm")}</div>` : v === "rows" ? `<div class="ck-table-w"><div class="zp-e zp-e-rows">${ic("search")}<b>No evidence matches</b></div></div>` : `<div class="zp-e"><span class="zp-ill">${ic("search")}</span><b>No evidence matches</b>${btn("Clear filters", "secondary", null, "sm")}</div>`; }));
  PA.dirba.addPart("inputs", P(() => `<div class="bd-stack"><div class="zp-field"><label>Title</label><span class="ck-input zp-in-on">Maintenance laptops<i class="zp-caret"></i></span></div><span class="ck-select">High${ic("chev")}</span></div>`));
  PA.dirba.addPart("checks", P(() => `<div class="zp-checks">${`<span>${cb(true)}Satisfied</span><span>${cb("part")}Some</span><span>${cb(false)}Not assessed</span>`}<span><span class="zp-radio on"></span>Whole control</span></div>`));
})();

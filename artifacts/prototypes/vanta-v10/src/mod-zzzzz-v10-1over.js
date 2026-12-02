// v10: Joe's picks, baked in, and the section overviews over each place's list.
// PA.v10.picks is the Board's choice as saved on 1 Dec 2026 (87 picks; a row he left keeps its recommendation). The Board in this
// copy starts from them. Each of WS-X90's places (System, Controls, Requirements, Evidence, Documents, Assessments, Findings,
// Risks and its POA&M, Authorization) opens with its overview above the list: numbers, then the charts with the next steps
// beside them (sover "dash", snext "side", swide "2"), drawn from the overview screens of the Board (mod-zzzz-v9-sect.js,
// mod-zzzz-v9-more.js) and counted from WS-X90's recorded data. Another program keeps its list alone.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.dirba) return;
  const PICKS = {
    accent: "blue", approval: "card", avatar: "both", banner: "tint", bulk: "bar", card: "flat", cbreak: "stack", cdue: "cols", cell: "one",
    chip: "pill", cmatrix: "dots", codes: "drata", comment: "thread", comments: "console", corners: "ck", counts: "none", cstat: "ring",
    dborder: "ck", dcrumb: "ck", ddiv: "ck", density: "dense", details: "rail", dhead: "semi", dialog: "ck", dicon: "ck", dicsz: "ck",
    dink: "ck", dlabel: "caps", dline: "tight", dmuted: "light", dnum: "ck", dsat: "ck", dsel: "ck", dshadow: "ck", dsize: "xs",
    dspace: "tight", dtemp: "ck", dtrack: "titles", edit: "popover", empty: "dash", emptyres: "ck", facts: "cols", heading: "drata",
    hover: "card", inputs: "ck", late: "icon", lcard: "vanta", lgroup: "band", link: "blue", lpage: "num", lpills: "pills", lview: "grouped",
    menu: "ck", nav: "light", noowner: "dashed", open: "v3", overview: "band", palette: "ck", panel: "side", planprog: "bar",
    popover: "checks", progress: "ladder", ractions: "menu", related: "cards", rrenew: "days", sbrk: "status", scount: "summary",
    snext: "side", sover: "dash", status: "ck", stodo: "vanta", surface: "drata", tabs: "thin", toast: "ck", toolbar: "v3", top: "v3",
    topbar: "search", type: "drata", wcheck: "vanta", width: "full", wnext: "num", xdiff: "split", xedit: "drop", xkeys: "menu",
    xnote: "panel", xtime: "gantt", xviews: "drop",
  };
  const esc = PA.h.esc;
  const all = () => Object.assign({}, PA.board && PA.board.picks ? PA.board.picks() : {}, PICKS);
  const attrs = (P) => Object.keys(P).map((k) => ` data-x-${esc(k)}="${esc(P[k])}"`).join("");

  // One overview: the Board screen drawn with the picks, its title and its list taken away.
  function overview(id) {
    const P = all(), html = PA.dirba.draw(id, P);
    if (!html) return "";
    const t = document.createElement("template"); t.innerHTML = html;
    const main = t.content.querySelector(".zs") || t.content.querySelector("main");
    if (!main) return "";
    main.querySelectorAll(".ck-crumbs, .ck-ph, .zs-list").forEach((e) => e.remove());
    // Findings' screen opens with its next steps across the top; put them on the side, as every other place has them.
    const first = main.firstElementChild, grid = main.querySelector(":scope > .zm-grid");
    if (first && grid && first.querySelector(".zw-next")) {
      const side = document.createElement("div"); side.className = "zs-side";
      const left = document.createElement("div"); left.className = "zs-main"; grid.before(side); left.append(grid); side.append(left, first);
    }
    wire(main, id);
    return `<section class="ck-app dir v10-ov"${attrs(P)} aria-label="Overview">${main.innerHTML}</section>`;
  }
  // Each next step does what it says in the working app: it opens its list on exactly the records it counts (the same kit
  // views the program Overview's counts set), or the record it names. A step this copy has no target for stays plain text.
  const sv = (r, key, view) => ({ r, set: [key, view] });
  // the campaign a step names opens its own record
  const CAMP = [[/expanded control set/i, "exp"], [/continuous monitoring/i, "conmon"], [/initial authorization/i, "init"], [/cooperative vulnerability/i, "cy-cvi"],
    [/adversarial cybersecurity/i, "cy-acd"], [/\bCVPA\b/, "cy-cvpa"], [/adversarial assessment/i, "cy-aa"]];
  const campaign = (t) => { const c = CAMP.find(([re]) => re.test(t)); return c ? { r: "assessment--" + c[1] } : { r: "assessments" }; };
  // the plan a step names opens on its finding's record, at its Plan section (the issue that holds it, not a register)
  const planStep = () => {
    const E3 = PA.v3e, K = PA.v3k, f = E3 && E3.findings ? E3.findings().find((x) => x.kind === "issue" && x.title === "Unmet requirement REQ-100") : null;
    const r = f && K && K.recRoute ? K.recRoute("k3e-finding", f.via || f.id) : "";
    return r ? { r, q: { focus: "#finding-plan" } } : sv("findings", "fnd.view", { chip: "poam" });
  };
  // the step's campaign by the route the Assessments overview drew it from, else by its name
  const byRoute = (k, t) => { const S = PA.zsect && PA.zsect.asmSteps, r = S && S[k]; return r ? { r } : campaign(t); };
  const STEPS = {
    ssys: { "Review version": () => { const m = PA.v3 && PA.v3.fact ? PA.v3.fact("mc2") : null;
      // version 2 still to take: the components behind it (where Take version is); once taken, the controls it leaves on the Mission Computer
      return m && m.taken ? { r: "component--CN-109101--controls" } : sv("system", "sys.view", { rail: "", kind: "", att: "behind", q: "" }); }, "Open source": () => ({ r: "evidence-sources" }) },
    sctl: { "Map a requirement": () => sv("controls", "ctl.view", { chip: "noreq" }), "Link evidence": () => sv("controls", "ctl.view", { chip: "noev" }),
      "Add to assessment campaign": () => sv("controls", "ctl.view", { chip: "notassessed" }) },
    sreq: { "Link evidence": () => sv("requirements", "req.view", { rail: "eng", chip: "noev", q: "" }), "Allocate requirements": () => sv("requirements", "req.view", { rail: "eng", chip: "noalloc", q: "" }),
      "Open them": () => sv("requirements", "req.view", { rail: "eng", chip: "", q: "", codes: PA.zsect && PA.zsect.reqsNamedByIssue ? PA.zsect.reqsNamedByIssue() : null, note: "Requirements an operational issue names" }) },
    sevi: { "Review evidence": () => sv("evidence", "evd.view", { rail: "", chip: "pending" }), "Open them": () => sv("evidence", "evd.view", { rail: "", chip: "revise" }),
      "Renew evidence": () => ({ r: "assessment--chk-expiring" }) },
    sdoc: { "Open them": () => sv("documents", "doc.view", { rail: "policy", chip: "changes", q: "" }), "Add document": () => sv("documents", "doc.view", { rail: "policy", chip: "none", q: "" }),
      "View them": () => sv("documents", "doc.view", { rail: "policy", chip: "", q: "", codes: PA.zsect && PA.zsect.policiesDueIn ? PA.zsect.policiesDueIn("2027-03") : null, note: "Policies due for review in March 2027" }) },
    sasm: { "Open assessment findings": () => sv("findings-assessment", "fnd.view", { chip: "open", q: "", sev: "", comp: "", ctl: "", page: 0 }),
      "Open campaign": (t) => byRoute("campaign", t), "Open plan": (t) => byRoute("plan", t) },
    zdash: { "Open them": () => sv("findings-issues", "fnd.view", { chip: "late" }), "Assign owner": () => sv("findings-issues", "fnd.view", { chip: "noowner" }), "Open plan": () => planStep() },
    srsk: { "Assign owner": () => sv("risks", "rsk.view", { chip: "noowner" }),
      "Open them": (t) => (/critical/.test(t) ? sv("risks", "rsk.view", { chip: "open", sev: "critical" }) : sv("risks", "rsk.view", { chip: "late" })) },
    sauth: { "Open gate": (t) => ({ r: /\bCDR\b/.test(t) ? "rec--a-work-gate--cdr" : "rec--a-work-gate--pdr" }), "Open checks": () => ({ r: "checks" }) },
  };
  function wire(main, id) {
    const map = STEPS[id] || {};
    main.querySelectorAll(".zw-next > *").forEach((li) => {
      const b = li.querySelector(".ck-btn, .ck-link, a"); if (!b) return;
      const label = b.textContent.trim(), f = map[label]; if (!f) return;
      const arg = f(li.textContent.replace(/\s+/g, " ").trim()); if (!arg) return;
      const n = document.createElement("button"); n.type = "button"; n.className = b.className; n.innerHTML = b.innerHTML;
      b.replaceWith(n);
      const a = PA.v3k.a("ov.go", Object.assign({ q: null }, arg)); const t = document.createElement("template"); t.innerHTML = `<i${a}></i>`;
      [...t.content.firstChild.attributes].forEach((x) => n.setAttribute(x.name, x.value));
    });
  }
  // Put it above the list: in place of the cards the page had there, before the toolbar (after the tabs where there is none).
  function place(html, ov) {
    if (!ov) return html;
    const t = document.createElement("template"); t.innerHTML = html;
    const root = t.content.querySelector(".main") || t.content.firstElementChild;
    if (!root) return html;
    // A caps trail over the title, as the program's Overview has: Programs › WS-X90
    const head = root.querySelector(".k3-head");
    if (head && !head.querySelector(".k3-crumbs")) {
      const t = head.querySelector(".k3-title"), nav = document.createElement("nav");
      nav.className = "k3-crumbs"; nav.setAttribute("aria-label", "Breadcrumb");
      nav.innerHTML = '<a href="#portfolio">Programs</a><span class="sep" aria-hidden="true">›</span><a href="#overview">WS-X90</a>';
      const at = t ? (t.closest(".k3-head-r") || t.parentElement) : null;
      if (at && at.parentElement === head) head.insertBefore(nav, at); else head.prepend(nav);
    }
    const tb = root.querySelector(".k3-tb");
    const box = document.createElement("div"); box.innerHTML = ov; const node = box.firstElementChild;
    if (tb) {
      const prev = tb.previousElementSibling;
      if (prev && prev.classList.contains("k3-cards")) prev.remove();
      tb.parentNode.insertBefore(node, tb);
    } else {
      const after = root.querySelector(".k3-tabs") || root.querySelector(".k3-head");
      if (!after) return html;
      after.parentNode.insertBefore(node, after.nextSibling);
    }
    return t.innerHTML;
  }
  const PLACES = [["system", "ssys"], ["controls", "sctl"], ["requirements", "sreq"], ["evidence", "sevi"], ["documents", "sdoc"],
    ["assessments", "sasm"], ["findings", "zdash"], ["risks", "srsk"], ["authorization", "sauth"]];
  PLACES.forEach(([route, id]) => {
    PA.v3.S(route, (orig, r) => { const html = orig(r); if (!PA.v3.wsx()) return html; try { return place(html, overview(id)); } catch (e) { return html; } });
  });

  PA.v10 = { picks: () => Object.assign({}, PICKS), overview };
})();

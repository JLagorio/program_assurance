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
    return `<section class="ck-app dir v10-ov"${attrs(P)} aria-label="Overview">${main.innerHTML}</section>`;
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

// About › Before & after › Board (route before-after-board): the design broken into parts and built back up. Atoms (page,
// type, accent, corners, buttons, statuses, cards, tabs, links, people, counts, empty values, cells, row height), then
// parts (navigation, top bar, the toolbar, how a row opens, a record's top and details, a control's progress, comments,
// an overview). Each row is one choice with its versions side by side, each drawn with every other pick, so options mix
// and match; the live screen beside the rows is drawn from the picks (PA.dirba, mod-zzzz-v8-direction.js, and the looks
// in the end of mod-zzzz-v8-direction.css) and tries an option while it is pointed at. "1 or 2" puts the current pick against each other
// option in turn, as an eye test does. A pick is saved in the artifact's db collection "feedback" as pick~<row>
// ({ kind: "pick", row, pick, at }), or in this browser's localStorage when the db cannot be reached. Mockups only.
(function () {
  const PA = window.PA; if (!PA || !PA.S || !PA.ckkit) return;
  const { S, ROUTE_NAV, h } = PA;
  const { esc, header } = h;
  const K = PA.ckkit;
  const ROUTE = "before-after-board";
  const LS = "pa-board-picks";

  // ——— The rows: each a choice, its options with where they come from, and the screen that shows it best ———
  const kbtn = K.btn, kst = K.status;
  const part = (name) => (k, p) => (PA.dirba && PA.dirba.part ? PA.dirba.part(name, p) : "");
  const same = (html) => () => html;
  const SNIP = {
    surface: same(`<div class="bd-page">${K.card("Open risks", `<b class="bd-big">40</b>`)}${K.card("Open issues", `<b class="bd-big">43</b>`)}</div>`),
    type: same(`<div class="bd-type"><b>Privileged Commands and Access</b><span>Remote privileged access exists on two paths, both bounded.</span></div>`),
    accent: same(`<div class="bd-stack"><div class="bd-row">${kbtn("Create risk", "primary")}<span class="ck-link">AC-17(4)</span></div>${K.tabs([["Overview"], ["Objectives", 5]], "Overview")}</div>`),
    corners: same(`<div class="bd-stack">${K.card("Controls satisfied", `<b class="bd-big">41%</b>`)}${K.search("Find controls")}</div>`),
    button: same(`<div class="bd-row">${kbtn("Create risk", "primary")}${kbtn("Cancel", "secondary")}</div>`),
    status: same(`<div class="bd-row">${kst("Satisfied")}${kst("Partially satisfied")}${kst("Not assessed")}${kst("Other than satisfied")}</div>`),
    card: same(`<div class="bd-page">${K.card("Controls satisfied", `<b class="bd-big">41%</b>`)}${K.card("Open risks", `<b class="bd-big">40</b>`)}</div>`),
    tabs: same(K.tabs([["Overview"], ["Objectives", 5], ["Evidence", 1]], "Overview")),
    link: same(`<div class="bd-stack">${K.crumbs(["Programs", "WS-X90", "AC-17(4)"])}<span>Mapped by <span class="ck-link">REQ-470</span> and <span class="ck-link">REQ-078</span></span></div>`),
    avatar: part("people"),
    heading: same(`<div class="ck-stack bd-hd">${K.crumbs(["Programs", "WS-X90", "AC-17(4)"])}<div class="ck-ph"><div class="ck-ph-t"><h1>Privileged Commands and Access</h1></div></div></div>`),
    codes: same(`<div class="bd-row">${K.code("AC-2")}${K.code("AC-17(4)")}${K.code("REQ-470")}</div>`),
    width: (k) => `<div class="bd-width bd-width-${k}"><i></i><i></i><i></i></div>`,
    counts: same(K.tabs([["Overview"], ["Objectives", 5], ["Requirements", 2]], "Overview")),
    empty: part("empty"),
    cell: part("cell"),
    density: part("rows"),
    nav: same(`<nav class="ck-side bd-navs">${[["Overview", "home"], ["Controls", "shield", 560], ["Evidence", "clip"], ["Risks", "alert"]].map(([t, i, n]) => `<span class="ck-nav${t === "Controls" ? " on" : ""}">${K.ic(i)}${t}${n != null ? K.count(n) : ""}</span>`).join("")}</nav>`),
    topbar: same(`<header class="ck-top bd-topbar"><span class="ck-logo"><b>PA</b><span>Program Assurance</span></span><span class="ck-gsearch">${K.ic("search")}<span>Search</span><kbd>⌘K</kbd></span><span class="ck-sp"></span><span class="ck-av">IS</span></header>`),
    toolbar: part("toolbar"),
    open: part("open"),
    top: part("top"),
    details: part("details"),
    progress: part("progress"),
    comments: part("comments"),
    overview: (k) => (k === "drata" ? `<div class="dir-score-b bd-score"><span class="dir-score-r" style="--v:41"><b>41%</b></span><div class="bd-stack"><i class="bd-blk"></i><i class="bd-blk"></i><i class="bd-blk"></i></div></div>`
      : k === "ck" ? `<div class="bd-grid3 bd-grid4">${Array.from({ length: 4 }, () => `<i class="bd-blk"></i>`).join("")}</div><div class="bd-grid3 bd-grid2"><i class="bd-blk bd-blk-t"></i><i class="bd-blk bd-blk-t"></i></div>`
      : k === "story" ? `<div class="dir-story"><b class="dir-huge bd-huge">41%</b><span>of 560 satisfied</span></div><div class="dir-strip"><i class="dir-m-sat" style="flex:227"></i><i class="dir-m-part" style="flex:48"></i><i class="dir-m-na" style="flex:86"></i><i class="dir-m-ne" style="flex:185"></i></div>`
      : k === "blocks" ? `<div class="bd-grid3">${Array.from({ length: 9 }, () => `<i class="bd-blk"></i>`).join("")}</div>`
      : k === "chart" ? `<div class="ck-card bd-mini"><b class="bd-big">41%</b><div class="dir-strip"><i class="dir-m-sat" style="flex:227"></i><i class="dir-m-part" style="flex:48"></i><i class="dir-m-na" style="flex:86"></i><i class="dir-m-ne" style="flex:185"></i></div></div><div class="bd-grid3">${Array.from({ length: 3 }, () => `<i class="bd-blk"></i>`).join("")}</div>`
      : `<div class="dir-stats bd-stats">${[["41%", "Satisfied"], ["43", "Issues"], ["40", "Risks"]].map(([v, l]) => `<div class="dir-stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div><div class="dir-strip"><i class="dir-m-sat" style="flex:227"></i><i class="dir-m-part" style="flex:48"></i><i class="dir-m-na" style="flex:86"></i><i class="dir-m-ne" style="flex:185"></i></div>`),
  };
  const ROWS = [
    // Atoms
    { id: "surface", g: "Atoms", t: "Page", rec: "ck", scr: "overview", o: [["ck", "Slate (Canvas Kit)"], ["today", "White (V3)"], ["warm", "Warm (v1)"], ["gray", "Cool gray (v2)"], ["drata", "Paper (Drata)"], ["mist", "Mist blue (new)"], ["lavender", "Lavender (new)"]] },
    { id: "type", g: "Atoms", t: "Typeface", rec: "ck", scr: "control", o: [["ck", "Roboto (Canvas Kit)"], ["today", "Geist (V3)"], ["inter", "Inter (v2)"], ["system", "System (v1)"], ["drata", "DM Sans (Drata)"], ["plex", "IBM Plex Sans (new)"], ["manrope", "Manrope (new)"], ["serif", "Serif titles (new)"]] },
    { id: "accent", g: "Atoms", t: "Accent colour", rec: "blue", scr: "controls", o: [["blue", "Blue (Canvas Kit)"], ["violet", "Violet (v1)"], ["indigo", "Indigo (v2)"], ["ink", "Ink (V3)"], ["drata", "Forest (Drata)"], ["teal", "Teal (new)"], ["magenta", "Magenta (new)"], ["orange", "Orange (new)"]] },
    { id: "corners", g: "Atoms", t: "Corners", rec: "ck", scr: "overview", o: [["ck", "Canvas Kit"], ["square", "Square (v1)"], ["round", "Round (v2)"], ["today", "Soft (V3)"], ["drata", "Tight (Drata)"], ["pill", "Extra round (new)"]] },
    { id: "button", g: "Atoms", t: "Buttons", rec: "ck", scr: "form", o: [["ck", "Pill (Canvas Kit)"], ["v1", "Caps (v1)"], ["rect", "Rounded (v2)"], ["today", "Ink (V3)"], ["drata", "Quiet (Drata)"], ["soft", "Soft (new)"], ["lift", "Raised (new)"]] },
    { id: "status", g: "Atoms", t: "Status badges", rec: "ck", scr: "controls", o: [["ck", "Chip with icon (Canvas Kit)"], ["dot", "Dot (v1)"], ["outline", "Outline (v2)"], ["today", "Pill (V3)"], ["drata", "Mono chip (Drata)"], ["text", "Coloured text (new)"], ["bar", "Side bar (new)"], ["solid", "Solid (new)"]] },
    { id: "card", g: "Atoms", t: "Cards", rec: "flat", scr: "overview", o: [["flat", "Flat with a border"], ["shadow", "Shadow (Canvas Kit)"], ["lines", "No cards, lines (v1)"], ["plain", "No border (v2)"], ["today", "Soft border (V3)"], ["drata", "Header band (Drata)"], ["tint", "Tinted (new)"], ["accent", "Accent top (new)"]] },
    { id: "tabs", g: "Atoms", t: "Tabs", rec: "ck", scr: "control", o: [["ck", "Underline (Canvas Kit)"], ["pills", "Pills (v1)"], ["segment", "Segmented (v2)"], ["thin", "Thin underline (V3)"], ["drata", "Folder (Drata)"], ["caps", "Small caps (new)"]] },
    { id: "heading", g: "Atoms", t: "Page titles", rec: "ck", scr: "control", o: [["ck", "Large (Canvas Kit)"], ["v2", "Small (v2)"], ["today", "Medium (V3)"], ["drata", "Caps trail (Drata)"], ["display", "Display (new)"]] },
    { id: "link", g: "Atoms", t: "Links", rec: "blue", scr: "requirements", o: [["blue", "Blue (Canvas Kit)"], ["v1", "Bold accent (v1)"], ["under", "Underlined (v2)"], ["ink", "Dark (V3)"], ["drata", "Dotted (Drata)"]] },
    { id: "codes", g: "Atoms", t: "Codes like AC-2", rec: "plain", scr: "controls", o: [["plain", "Plain (Canvas Kit)"], ["muted", "Muted (v1)"], ["chip", "Chip (v2)"], ["bold", "Bold (V3)"], ["drata", "Boxed mono (Drata)"], ["mono", "Mono (new)"]] },
    { id: "avatar", g: "Atoms", t: "People", rec: "both", scr: "evidence", o: [["both", "Initials and name (Canvas Kit)"], ["initials", "Initials only (v2)"], ["name", "Name only (V3)"], ["ring", "Outlined (Drata)"], ["square", "Square (new)"]] },
    { id: "counts", g: "Atoms", t: "Counts", rec: "ck", scr: "control", o: [["ck", "Badge (Canvas Kit)"], ["none", "None (v1)"], ["plain", "Plain number (V3)"], ["drata", "Brackets (Drata)"], ["accent", "Accent badge (new)"]] },
    { id: "empty", g: "Atoms", t: "An empty value", rec: "dash", scr: "control", o: [["words", "In words (the app)"], ["blank", "Blank (v1)"], ["dash", "A dash (v2)"], ["drata", "Not set chip (Drata)"], ["hint", "Italic words (new)"]] },
    { id: "cell", g: "Atoms", t: "A table cell", rec: "one", scr: "controls", o: [["one", "Code, then name (Canvas Kit)"], ["two", "Two lines (V3)"], ["joined", "Code and name as one link (Drata)"]] },
    { id: "density", g: "Atoms", t: "Table rows", rec: "compact", scr: "controls", o: [["roomy", "Roomy (Canvas Kit)"], ["dense", "Dense (v1)"], ["comfy", "Comfortable (V3)"], ["drata", "Caps headers (Drata)"], ["compact", "Compact (new)"], ["zebra", "Striped (new)"]] },
    // Parts
    { id: "nav", g: "Parts", t: "Navigation", rec: "light", scr: "controls", o: [["light", "Light (Canvas Kit)"], ["dark", "Dark (v1)"], ["white", "White with a bar (V3)"], ["drata", "Navy (Drata)"], ["rail", "Icons only (new)"], ["tint", "Accent tint (new)"]] },
    { id: "topbar", g: "Parts", t: "Top bar", rec: "search", scr: "controls", o: [["search", "Search bar (Canvas Kit)"], ["none", "None (v2)"], ["slim", "Slim (V3)"], ["dark", "Dark (Drata)"], ["center", "Centered search (new)"]] },
    { id: "width", g: "Parts", t: "Page width", rec: "full", scr: "risks", o: [["full", "Full (Canvas Kit)"], ["wide", "Wide, left (V3)"], ["center", "Centered (new)"]] },
    { id: "toolbar", g: "Parts", t: "Above a table", rec: "v3", scr: "risks", o: [["v3", "One row (V3)"], ["min", "Search and Filter (v1)"], ["v2", "Summary and pills (v2)"], ["drata", "Filter chips (Drata)"], ["ck", "Segmented views (Canvas Kit)"], ["cmd", "One command bar (new)"]] },
    { id: "open", g: "Parts", t: "Clicking a row", rec: "v3", scr: "preview", o: [["v3", "Page; the eye previews (V3)"], ["v2", "Opens a preview (v2)"], ["drata", "Drawer with a chevron (Drata)"], ["ck", "New tab icon (Canvas Kit)"]] },
    { id: "top", g: "Parts", t: "A record's top", rec: "v3", scr: "control", o: [["v3", "Title, then tabs (V3)"], ["v2", "Status under the title (v2)"], ["ck", "Banner (Canvas Kit)"], ["drata", "Review line (Drata)"], ["console", "Status line (GitHub)"], ["facts", "Fact chips (new)"]] },
    { id: "details", g: "Parts", t: "A record's details", rec: "rail", scr: "control", o: [["rail", "A rail beside (the app)"], ["tab", "A Details tab (v1)"], ["strip", "Facts above (v2)"], ["drata", "Folded away (Drata)"], ["left", "Rail on the left (new)"]] },
    { id: "progress", g: "Parts", t: "Where a control stands", rec: "ladder", scr: "control", o: [["ladder", "Status ladder (the app)"], ["bar", "One bar (v1)"], ["rings", "Rings (v2)"], ["drata", "Checklist (Drata)"], ["ck", "Stepper (Canvas Kit)"], ["console", "Readiness box (GitHub)"], ["big", "One big number (new)"]] },
    { id: "comments", g: "Parts", t: "Comments and activity", rec: "section", scr: "control", o: [["section", "A section (the app)"], ["tab", "An Activity tab (v2)"], ["drata", "Folded away (Drata)"], ["ck", "A feed with Add comment (Canvas Kit)"], ["console", "A conversation (GitHub)"]] },
    { id: "overview", g: "Parts", t: "A program's overview", rec: "band", scr: "overview", o: [["band", "A band and a chart (v2)"], ["chart", "Chart first (v1)"], ["blocks", "Many blocks (V3)"], ["drata", "Score ring and checklist (Drata)"], ["ck", "Tiles and two cards (Canvas Kit)"], ["story", "One big number (new)"]] },
    // Panels and the components inside them (mod-zzzz-v8-dpanels.js)
    { id: "panel", g: "Panels and components", t: "How a preview opens", rec: "side", scr: "preview", o: [["side", "Beside, pushing the table (Canvas Kit)"], ["over", "Drawer over the page (Drata)"], ["split", "Half and half (v2)"], ["modal", "A dialog (v1)"], ["inline", "The row opens in place (new)"], ["wide", "Wide sheet (new)"]] },
    { id: "menu", g: "Panels and components", t: "Menus", rec: "icons", scr: "rowmenu", o: [["ck", "Plain (Canvas Kit)"], ["icons", "Icons and shortcuts (V3)"], ["grouped", "Grouped with headings (new)"], ["drata", "Compact, caps headings (Drata)"], ["dark", "Dark (v1)"]] },
    { id: "dialog", g: "Panels and components", t: "Dialogs", rec: "ck", scr: "assign", o: [["ck", "Centered (Canvas Kit)"], ["sheet", "Sheet from the right (V3)"], ["drata", "Header and footer bands (Drata)"], ["v1", "Big title (v1)"], ["full", "Takes the page (new)"]] },
    { id: "popover", g: "Panels and components", t: "A filter's values", rec: "checks", scr: "filter", o: [["checks", "Checkbox list (Canvas Kit)"], ["search", "Search, then the list (V3)"], ["chips", "Toggle chips (v2)"], ["drata", "Radios with Apply (Drata)"], ["builder", "Condition builder (new)"]] },
    { id: "toast", g: "Panels and components", t: "After an action", rec: "ck", scr: "toast", o: [["ck", "Toast, bottom left (Canvas Kit)"], ["top", "Toast, top right (v2)"], ["drata", "Bar under the top (Drata)"], ["inline", "Banner in the page (V3)"], ["dark", "Dark snackbar (new)"]] },
    { id: "bulk", g: "Panels and components", t: "Choosing several rows", rec: "bar", scr: "bulk", o: [["bar", "Bar in the toolbar's place (V3)"], ["float", "Floating bar (new)"], ["drata", "Banner above the table (Drata)"], ["ck", "Count and an Actions menu (Canvas Kit)"]] },
    { id: "palette", g: "Panels and components", t: "Search and actions (⌘K)", rec: "ck", scr: "palette", o: [["ck", "Centered list (Canvas Kit)"], ["split", "List and a preview (new)"], ["drop", "Drops from the search bar (Drata)"], ["full", "Full screen (v1)"]] },
    { id: "hover", g: "Panels and components", t: "Pointing at a linked record", rec: "card", scr: "hover", o: [["card", "Hover card (Canvas Kit)"], ["tip", "One-line tooltip (v1)"], ["rich", "Card with its progress (new)"], ["side", "Peek panel (Drata)"]] },
    { id: "edit", g: "Panels and components", t: "Editing one value", rec: "popover", scr: "edit", o: [["popover", "Popover with a search (V3)"], ["inline", "Field in place (v2)"], ["menu", "A dropdown (Drata)"], ["dialog", "A dialog (v1)"]] },
    { id: "emptyres", g: "Panels and components", t: "A filter that finds nothing", rec: "ck", scr: "empty", o: [["ck", "Illustration and Clear filters (Canvas Kit)"], ["plain", "One line (v1)"], ["drata", "Dashed box (Drata)"], ["rows", "Inside the table (V3)"]] },
    { id: "inputs", g: "Panels and components", t: "Text fields", rec: "ck", scr: "fields", o: [["ck", "Outlined (Canvas Kit)"], ["filled", "Filled (v2)"], ["underline", "Underlined (v1)"], ["drata", "Square (Drata)"], ["pill", "Pill (new)"]] },
    { id: "checks", g: "Panels and components", t: "Checkboxes and radios", rec: "ck", scr: "bulk", o: [["ck", "Rounded square (Canvas Kit)"], ["round", "Round (new)"], ["drata", "Black (Drata)"], ["v1", "Outlined accent (v1)"]] },
    { id: "related", g: "Records and related lists", t: "How related records show", rec: "cards", scr: "zrissue", o: [["cards", "Cards, one per kind (Vanta)"], ["list", "One related list (Canvas Kit)"], ["table", "One table (Drata)"], ["chain", "The chain, left to right (new)"], ["tabs", "A Related tab (V3)"], ["inline", "Inline beside the facts (v1)"]] },
    { id: "facts", g: "Records and related lists", t: "A record's key facts", rec: "cols", scr: "zrissue", o: [["cols", "Columns, label over value (Vanta)"], ["kv", "Label and value rows (Canvas Kit)"], ["strip", "One line with dots (Drata)"], ["tiles", "Boxed tiles (new)"]] },
    { id: "late", g: "Records and related lists", t: "A date that has passed", rec: "text", scr: "zrissue", o: [["text", "Red date and days late (Vanta)"], ["badge", "Date and an Overdue badge (Canvas Kit)"], ["icon", "Clock icon, days late beside (Drata)"], ["bar", "Date over a full red bar (new)"]] },
    { id: "noowner", g: "Records and related lists", t: "Nobody owns it", rec: "dashed", scr: "zrissue", o: [["dashed", "Dashed avatar to click (Vanta)"], ["text", "No owner and Assign (Canvas Kit)"], ["button", "An Assign owner button (Drata)"], ["warn", "A warning chip (new)"]] },
    { id: "ractions", g: "Records and related lists", t: "A record's actions", rec: "buttons", scr: "zrissue", o: [["buttons", "Secondary buttons in a row (Vanta)"], ["primary", "One primary and a menu (Canvas Kit)"], ["menu", "One Actions menu (Drata)"], ["icons", "Icon buttons (new)"]] },
    { id: "planprog", g: "Records and related lists", t: "A plan's progress", rec: "bar", scr: "zrpoam", o: [["bar", "Thin bar and a count (Vanta)"], ["ring", "Ring with the fraction (V3)"], ["steps", "A dot a milestone (Drata)"], ["text", "Words only (v1)"]] },
    { id: "banner", g: "Records and related lists", t: "A notice at the top", rec: "tint", scr: "zrall", o: [["tint", "Tinted, no border (Vanta)"], ["edge", "Coloured left edge (Canvas Kit)"], ["outline", "Outlined (Drata)"], ["plain", "Icon and words only (v1)"]] },
    { id: "chip", g: "Records and related lists", t: "Chips and tags", rec: "pill", scr: "zrall", o: [["pill", "Pill with a tint (Vanta)"], ["square", "Square tag (Drata)"], ["dot", "Dot and words (Canvas Kit)"], ["text", "Words only (v1)"]] },
    { id: "approval", g: "Records and related lists", t: "An approval chain", rec: "card", scr: "zrall", o: [["card", "Steps in a card (Vanta)"], ["line", "Steps across a line (new)"], ["list", "Compact list (Drata)"]] },
    { id: "comment", g: "Records and related lists", t: "Comments", rec: "thread", scr: "zrall", o: [["thread", "Thread with avatars (Vanta)"], ["flat", "Divided rows (Canvas Kit)"], ["bubbles", "Bubbles (new)"]] },
  ];
  ROWS.forEach((r) => { r.snip = SNIP[r.id] || part(r.id); });

  // ——— Picks: the db's feedback collection, else this browser ———
  // A pick is pending until its own write lands: a snapshot never replaces it, and the db's copy is written again once
  // the collection answers (a pick made while it was resolving, or after a failed write, is not lost).
  const PEND = "pa-board-pending";
  // v10: starts from Joe's picks as saved on 1 Dec 2026 (mod-zzzzz-v10-1over.js keeps the same list).
  const picks = {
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
    }; const pending = {};
  let col = null, mode = "loading", replayed = false;
  try { Object.assign(picks, JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) { /* none kept */ }
  try { Object.assign(pending, JSON.parse(localStorage.getItem(PEND) || "{}")); } catch (e) { /* none kept */ }
  Object.keys(pending).forEach((r) => { picks[r] = pending[r].pick; });
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(picks)); localStorage.setItem(PEND, JSON.stringify(pending)); } catch (e) { /* not kept */ } };
  async function write(row) {
    const p = pending[row]; if (!p || !col) return;
    try {
      await col.doc(`pick~${row}`).set({ kind: "pick", row, pick: p.pick, at: p.at });
      if (pending[row] && pending[row].at === p.at) { delete pending[row]; saveLocal(); }
    } catch (e) { mode = "local"; redraw(row); }
  }
  async function init() {
    const c = window.claude;
    if (!c || typeof c.use !== "function") { mode = "local"; return; }
    try {
      const db = await c.use("db"); if (!db) { mode = "local"; return; }
      col = db.collection("feedback");
      col.onSnapshot((snap) => {
        // A saved pick newer than the one waiting here wins: the waiting one is dropped, never written over it.
        snap.docs.forEach((d) => {
          const v = d.data(); if (!v || v.kind !== "pick" || !v.row) return;
          const p = pending[v.row];
          if (p && v.at && p.at && v.at > p.at) delete pending[v.row];
          if (!pending[v.row]) picks[v.row] = v.pick;
        });
        mode = "db"; saveLocal(); redraw();
        // A cached snapshot may not hold a newer shared pick yet: replay only once the server has answered.
        if (snap.metadata && snap.metadata.fromCache) return;
        if (!replayed) { replayed = true; Object.keys(pending).forEach(write); }
      }, () => { col = null; mode = "local"; redraw(); });
    } catch (e) { mode = "local"; }
  }
  async function choose(row, pick) {
    picks[row] = pick; pending[row] = { pick, at: new Date().toISOString() }; saveLocal(); redraw(row);
    await write(row);
  }
  const chosen = (r) => (r.o.some(([k]) => k === picks[r.id]) ? picks[r.id] : r.rec);
  // Every row's choice, with one row tried another way.
  const mix = (over) => { const o = {}; ROWS.forEach((r) => { o[r.id] = chosen(r); }); return Object.assign(o, over || {}); };
  const attrsFor = (p) => Object.keys(p).map((k) => ` data-x-${esc(k)}="${esc(p[k])}"`).join("");
  const thumb = (r, k, cls) => { const p = mix({ [r.id]: k }); return `<div class="ck-app dir bd-v${cls ? " " + cls : ""}"${attrsFor(p)}>${r.snip ? r.snip(k, p) : ""}</div>`; };
  const screens = () => (PA.dirba && PA.dirba.list ? PA.dirba.list() : []);
  const screenOf = (id, p) => (PA.dirba ? PA.dirba.draw(id, p) : "");
  let live = "control", trying = null, eye = null;

  // ——— The board ———
  // A row: its title, its options as one compact list, and the drawn previews of every option behind a disclosure.
  const openRows = new Set(), shutGroups = new Set();
  function row(r) {
    const on = chosen(r), nameOf = (k) => (r.o.find((x) => x[0] === k) || [, k])[1];
    return `<section class="bd-r" id="bd-${r.id}"><div class="bd-r-h"><h4>${esc(r.t)}</h4><span class="bd-r-on">${esc(nameOf(on))}</span></div>
      <div class="bd-optl" role="radiogroup" aria-label="${esc(r.t)}">${r.o.map(([k, name]) => `<button type="button" class="bd-opt bd-optc${k === on ? " on" : ""}" role="radio" aria-checked="${k === on}" data-bd="${r.id}:${k}"><span class="bd-dot" aria-hidden="true"></span><span class="bd-optc-n">${esc(name)}</span>${k === r.rec ? `<span class="bd-rec" title="Recommended">Rec</span>` : ""}</button>`).join("")}</div>
      <div class="bd-r-f"><details class="bd-pv" data-bd-pv="${r.id}"${openRows.has(r.id) ? " open" : ""}><summary>Show the ${r.o.length} drawn</summary>
        <div class="bd-opts">${r.o.map(([k, name]) => `<div class="bd-opt bd-optt${k === on ? " on" : ""}" data-bd="${r.id}:${k}"><span class="bd-opt-h"><span class="bd-dot" aria-hidden="true"></span><span>${esc(name)}</span></span><span class="bd-opt-b">${thumb(r, k)}</span></div>`).join("")}</div></details>
        <button type="button" class="bd-link" data-bd-eye-start="${r.id}">1 or 2</button></div></section>`;
  }
  const kept = () => ROWS.filter((r) => chosen(r) === r.rec).length;
  const store = () => (mode === "db" ? "Saved to the artifact" : mode === "local" ? "Saved on this device" : "");
  const liveHtml = () => {
    const p = trying ? mix({ [trying[0]]: trying[1] }) : mix();
    const list = screens(), gs = [...new Set(list.map((x) => x[2]))], at = Math.max(0, list.findIndex((x) => x[0] === live));
    return `<div class="bd-lh"><button type="button" class="btn sm" data-bd-scr-step="-1" aria-label="Previous screen">‹</button>
        <label class="bd-lsel"><span>Screen</span><select data-bd-scr-pick aria-label="Screen">${gs.map((g) => `<optgroup label="${esc(g)}">${list.filter((x) => x[2] === g).map(([id, t]) => `<option value="${esc(id)}"${id === live ? " selected" : ""}>${esc(t)}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <button type="button" class="btn sm" data-bd-scr-step="1" aria-label="Next screen">›</button><span class="bd-lh-n num">${at + 1} of ${list.length}</span>
        <details class="bd-lall"><summary>All screens</summary><div class="bd-chips" role="group" aria-label="Screen">${gs.map((g) => `<span class="bd-chg">${esc(g)}</span>${list.filter((x) => x[2] === g).map(([id, t]) => `<button type="button" class="bd-chip2${id === live ? " on" : ""}" aria-pressed="${id === live}" data-bd-scr="${id}">${esc(t)}</button>`).join("")}`).join("")}</div></details></div>
      <div class="ckba-fit bd-live-fit" data-bd-fit>${screenOf(live, p)}</div>`;
  };
  function boardHtml(tabsHtml) {
    const groups = [...new Set(ROWS.map((r) => r.g))];
    return `<div class="main ba bd">${header("Before, v1, v2 and V3", `<span class="num">${ROWS.length} choices</span><span class="num" id="bd-kept">${kept()} recommended</span><span id="bd-store">${store()}</span>`, "")}${tabsHtml}
      <div class="bd-top"><h2 class="bd-h2">Board</h2><button type="button" class="btn ink" data-bd-eye-start="${ROWS[0].id}">1 or 2</button></div>
      <div class="bd-wrap">
        <div class="bd-list" aria-label="Controls">${groups.map((g) => `<details class="bd-gd" data-bd-g="${esc(g)}"${shutGroups.has(g) ? "" : " open"}><summary class="bd-g">${esc(g)}<span class="num">${ROWS.filter((r) => r.g === g).length}</span></summary>${ROWS.filter((r) => r.g === g).map(row).join("")}</details>`).join("")}</div>
        <aside class="bd-live" aria-label="Live screen" id="bd-live">${liveHtml()}</aside>
      </div>
      <h3 class="bd-g">Every screen</h3>
      <div class="bd-all" id="bd-all">${allHtml()}</div>
    </div>`;
  }
  const allHtml = () => { const p = mix(); const gs = [...new Set(screens().map((x) => x[2]))]; return gs.map((g) => `<h4 class="bd-sg">${esc(g)}</h4>${screens().filter((x) => x[2] === g).map(([id, t]) => `<section class="bd-s"><h4>${esc(t)}</h4><div class="ckba-fit" data-bd-fit>${screenOf(id, p)}</div></section>`).join("")}`).join(""); };

  // ——— 1 or 2: the current pick against each other option in turn, one row at a time ———
  function eyeStart(id) {
    const i = Math.max(0, ROWS.findIndex((r) => r.id === id));
    eyeRow(i);
  }
  function eyeRow(i) {
    const r = ROWS[i]; if (!r) { eye = null; rerender(); return; }
    const champ = chosen(r);
    eye = { i, champ, queue: r.o.map(([k]) => k).filter((k) => k !== champ), seen: 1 };
    rerender();
  }
  function eyePick(side) {
    if (!eye) return;
    const r = ROWS[eye.i];
    if (side === 2) eye.champ = eye.queue[0];
    eye.queue.shift(); eye.seen++;
    if (!eye.queue.length) {
      if (eye.champ !== chosen(r) || picks[r.id] == null) choose(r.id, eye.champ, true);
      eyeRow(eye.i + 1);
    } else rerender();
  }
  function eyeHtml(tabsHtml) {
    const r = ROWS[eye.i], a = eye.champ, b = eye.queue[0];
    const name = (k) => (r.o.find((x) => x[0] === k) || [, k])[1];
    // A drawn screen inside the button: its own buttons and selects become inert spans, so the button stays whole.
    const inert = (html) => html.replace(/<(\/?)(button|select|option|optgroup)\b/g, "<$1span");
    const side = (n, k) => `<button type="button" class="bd-side" data-bd-eye="${n}" aria-label="${n}: ${esc(name(k))}">
        <span class="bd-side-h"><span class="bd-num">${n}</span><span class="bd-side-n">${esc(name(k))}</span></span>
        <span class="bd-side-s">${thumb(r, k, "bd-v-big")}</span>
        <span class="ckba-fit bd-side-f" data-bd-fit>${inert(screenOf(r.scr, mix({ [r.id]: k })))}</span></button>`;
    return `<div class="main ba bd bd-eyes">${header("Before, v1, v2 and V3", `<span class="num">${eye.i + 1} of ${ROWS.length}</span><span id="bd-store">${store()}</span>`, "")}${tabsHtml}
      <div class="bd-eh"><h2 class="bd-h2" tabindex="-1" id="bd-eye-t">${esc(r.t)}</h2><span class="bd-eh-n">${eye.seen} of ${r.o.length}</span><span class="bd-sp"></span>
        <button type="button" class="btn sm" data-bd-eye="back"${eye.i ? "" : " disabled"}>Back</button><button type="button" class="btn sm" data-bd-eye="skip">Skip</button><button type="button" class="btn sm ink" data-bd-eye="exit">Done</button></div>
      <div class="bd-pair">${side(1, a)}${side(2, b)}</div>
    </div>`;
  }

  // ——— Drawing ———
  const tabsHtml = () => (S["before-after"] ? (() => { const t = document.createElement("template"); t.innerHTML = S["before-after"](); const el = t.content.querySelector(".ba-tabs"); if (el) el.querySelectorAll('[role="tab"]').forEach((x) => { const sel = x.dataset.go === ROUTE; x.setAttribute("aria-selected", String(sel)); x.classList.toggle("on", sel); }); return el ? el.outerHTML : ""; })() : "");
  function draw() { setTimeout(fit, 0); return eye ? eyeHtml(tabsHtml()) : boardHtml(tabsHtml()); }
  // Replace the page in place: the route stays, the scroll and focus are put back by the caller.
  function rerender() {
    const m = document.querySelector(".main.bd"); if (!m) return;
    const t = document.createElement("template"); t.innerHTML = draw().trim(); m.replaceWith(t.content.firstElementChild);
    fit();
    if (eye) { const h = document.getElementById("bd-eye-t"); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); const sc = document.querySelector(".main.bd"); if (sc && sc.parentElement) sc.parentElement.scrollTop = 0; }
  }
  function redraw(id) {
    if (eye) { const s0 = document.getElementById("bd-store"); if (s0) s0.textContent = store(); return; }
    ROWS.forEach((r) => { const el = document.getElementById("bd-" + r.id); if (el) { const t = document.createElement("template"); t.innerHTML = row(r).trim(); el.replaceWith(t.content.firstElementChild); } });
    refreshLive(); const all = document.getElementById("bd-all"); if (all) all.innerHTML = allHtml();
    const k = document.getElementById("bd-kept"); if (k) k.textContent = `${kept()} recommended`;
    const s = document.getElementById("bd-store"); if (s) s.textContent = store();
    fit();
    if (id) { const lv = document.getElementById("bd-live"); if (lv) { lv.classList.remove("bd-flash"); void lv.offsetWidth; lv.classList.add("bd-flash"); } }
  }
  function refreshLive() { const lv = document.getElementById("bd-live"); if (lv) { lv.innerHTML = liveHtml(); fit(); } }
  function fit() {
    document.querySelectorAll("[data-bd-fit]").forEach((el) => {
      const app = el.firstElementChild; if (!app) return;
      const z = Math.min(1, el.clientWidth / 1440);
      app.style.transformOrigin = "0 0"; app.style.transform = z < 1 ? `scale(${z})` : "";
      el.style.height = `${Math.ceil(app.offsetHeight * z)}px`;
    });
  }
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  const goScreen = (id, focusSel) => { live = id; refreshLive(); const n = document.querySelector(focusSel); if (n) n.focus({ preventScroll: true }); };
  document.addEventListener("change", (e) => { const s = e.target.closest && e.target.closest("[data-bd-scr-pick]"); if (s) goScreen(s.value, "[data-bd-scr-pick]"); });
  document.addEventListener("toggle", (e) => {
    const d = e.target; if (!d || !d.dataset) return;
    if (d.dataset.bdPv) { if (d.open) openRows.add(d.dataset.bdPv); else openRows.delete(d.dataset.bdPv); fit(); }
    if (d.dataset.bdG) { if (d.open) shutGroups.delete(d.dataset.bdG); else shutGroups.add(d.dataset.bdG); }
  }, true);
  document.addEventListener("click", (e) => {
    const sp = e.target.closest("[data-bd-scr-step]");
    if (sp) { e.preventDefault(); const list = screens(); const i = list.findIndex((x) => x[0] === live); const n = list.length; goScreen(list[((i < 0 ? 0 : i) + +sp.dataset.bdScrStep + n) % n][0], `[data-bd-scr-step="${sp.dataset.bdScrStep}"]`); return; }
    const s = e.target.closest("[data-bd-scr]");
    if (s) { e.preventDefault(); live = s.dataset.bdScr; refreshLive(); const n = document.querySelector(`[data-bd-scr="${live}"]`); if (n) n.focus({ preventScroll: true }); return; }
    const st = e.target.closest("[data-bd-eye-start]");
    if (st) { e.preventDefault(); eyeStart(st.dataset.bdEyeStart); return; }
    const ey = e.target.closest("[data-bd-eye]");
    if (ey && eye) {
      e.preventDefault(); const v = ey.dataset.bdEye;
      if (v === "1" || v === "2") eyePick(+v);
      else if (v === "back") eyeRow(eye.i - 1);
      else if (v === "skip") eyeRow(eye.i + 1);
      else if (v === "exit") { eye = null; rerender(); }
      return;
    }
    const b = e.target.closest("[data-bd]"); if (!b) return;
    e.preventDefault(); const [r, k] = b.dataset.bd.split(":"); trying = null;
    const row0 = ROWS.find((x) => x.id === r); if (row0) live = row0.scr;
    choose(r, k);
    const n = document.querySelector(`[data-bd="${r}:${k}"]`); if (n) n.focus({ preventScroll: true });
  });
  // Pointing at an option tries it on the live screen; leaving puts the pick back.
  let tryT = 0;
  const tryOn = (el) => {
    const v = el ? el.dataset.bd.split(":") : null;
    if (JSON.stringify(v) === JSON.stringify(trying)) { clearTimeout(tryT); tryT = 0; return; }
    clearTimeout(tryT);
    tryT = setTimeout(() => { tryT = 0; trying = v; if (v) { const r = ROWS.find((x) => x.id === v[0]); if (r) live = r.scr; } refreshLive(); }, v ? 120 : 200);
  };
  document.addEventListener("pointerover", (e) => { if (eye || e.pointerType === "touch") return; const b = e.target.closest && e.target.closest(".bd-opt"); if (b) tryOn(b); else if (trying || tryT) tryOn(null); });
  document.addEventListener("pointerleave", () => { if (trying) tryOn(null); });
  document.addEventListener("keydown", (e) => {
    if (eye && !location.hash.includes(ROUTE)) { eye = null; return; }
    if (!eye || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "1" || e.key === "2") { e.preventDefault(); eyePick(+e.key); }
    else if (e.key === "Escape") { e.preventDefault(); eye = null; rerender(); }
  });

  ROUTE_NAV[ROUTE] = "before-after";
  const g = function () { return draw(); }; g.__v2c = true; S[ROUTE] = g;
  if (PA.BA2 && Array.isArray(PA.BA2.groups) && !PA.BA2.groups.some((x) => x.key === "board")) PA.BA2.groups.unshift({ key: "board", short: "Board", label: "Board", intro: "" });
  PA.board = { addRows: (rs, first) => { const add = rs.filter((r) => !ROWS.some((x) => x.id === r.id)); add.forEach((r) => { r.snip = r.snip || SNIP[r.id] || part(r.id); }); if (first) ROWS.unshift(...add); else ROWS.push(...add); }, count: () => ROWS.length, picks: () => mix(), refresh: () => { refreshLive(); const all = document.getElementById("bd-all"); if (all) { all.innerHTML = allHtml(); fit(); } } };
  // The typefaces some options draw in: loaded once, by the Board only.
  if (!document.getElementById("bd-fonts")) { const l = document.createElement("link"); l.id = "bd-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;700&family=Inter:wght@400;500;700&family=Manrope:wght@400;500;700&family=Source+Serif+4:wght@600&display=swap"; document.head.appendChild(l); }
  init();
})();

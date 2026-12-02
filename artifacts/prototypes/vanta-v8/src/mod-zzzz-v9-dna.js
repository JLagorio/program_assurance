// About › Before & after › Board: "Visual DNA", the design's fine-grained settings, each a row of the Board like any other
// pick: text size, spacing, line height, heading weight, letter spacing, text and secondary text contrast, borders, table
// lines, shadows, the greys' temperature, status colour, icon stroke and size, table headers and labels, numbers, the
// selected item, breadcrumbs, light or dark, accent strength, chart colours, the focus ring and empty-state pictures. Each is a data-x-<row> attribute on the frame that mod-zzzz-v9-dna.css reads by
// overriding the kit's tokens, so every screen follows. A "Style sampler" screen shows them all at once. Mockups only,
// drawn from WS-X90's recorded issues; nothing in the prototype changes.
(function () {
  const PA = window.PA; if (!PA || !PA.board || !PA.board.addRows || !PA.dirba || !PA.dirba._ || !PA.ckkit) return;
  const K = PA.ckkit, X = PA.dirba._;
  const { esc } = PA.h;
  const { ic, btn, status, avatar, tabs, crumbs, card, table, code, muted } = K;
  const { frame, ph, link } = X;
  const SEV = { critical: "Critical", high: "High", moderate: "Moderate", low: "Low" };
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const iso = (s) => (s instanceof Date ? `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, "0")}-${String(s.getDate()).padStart(2, "0")}` : String(s)).slice(0, 10);
  const dd = (s) => { const d = new Date(iso(s) + "T12:00:00Z"); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; };
  const issues = () => (PA.riskLookup ? PA.riskLookup.all().ISS : []);
  const ctlOf = (i) => (i.from && i.from[0] ? i.from[0][0] : "");
  const short = (t) => t.replace(/\s*\([A-Z]{2}-[\d()]+\)\s*$/, "");

  // A small sample every DNA option is drawn on: a trail, a title, a line, a table and two buttons.
  function sample() {
    const xs = issues().filter((i) => ctlOf(i)).slice(0, 3);
    return `<div class="zn-sam">${crumbs(["Programs", "WS-X90", "Findings"])}<h3 class="zn-h">Privileged Commands and Access</h3>
      <span class="ck-muted">Remote privileged access exists on two paths, both bounded.</span>
      ${table([{ t: "Control" }, { t: "Severity" }], xs.map((i) => [code(ctlOf(i)), status(SEV[i.sev])]))}
      <div class="ck-row">${btn("Create risk", "primary", "plus", "sm")}<span class="zn-focus">${btn("Cancel", "secondary", "", "sm")}</span>${link("Open record")}</div></div>`;
  }
  const snip = () => sample();

  const G = "Visual DNA";
  const R = (id, t, scr, o) => ({ id, g: G, t, rec: o[0][0], scr, o, snip });
  PA.board.addRows([
    R("dsize", "Text size", "zstyle", [["ck", "14 (Canvas Kit)"], ["xs", "12, compact (Drata)"], ["s", "13 (Vanta)"], ["l", "15 (new)"], ["xl", "16 (new)"]]),
    R("dspace", "Spacing", "zstyle", [["ck", "4px steps (Canvas Kit)"], ["tight", "Tight (Drata)"], ["snug", "Snug (Vanta)"], ["airy", "Airy (new)"], ["roomy", "Roomy (new)"]]),
    R("dline", "Line height", "zstyle", [["ck", "Canvas Kit"], ["tight", "Tight (Drata)"], ["open", "Open (new)"]]),
    R("dhead", "Heading weight", "zstyle", [["ck", "Bold (Canvas Kit)"], ["semi", "Semibold (Vanta)"], ["medium", "Medium (V3)"], ["heavy", "Extra bold (new)"]]),
    R("dtrack", "Letter spacing", "zstyle", [["ck", "Normal (Canvas Kit)"], ["titles", "Tight titles (Vanta)"], ["all", "Tight everywhere (Drata)"], ["open", "Open (new)"]]),
    R("dink", "Text contrast", "zstyle", [["ck", "Canvas Kit"], ["soft", "Soft (Vanta)"], ["high", "Near black (Drata)"]]),
    R("dmuted", "Secondary text", "zstyle", [["ck", "Canvas Kit"], ["light", "Lighter (Vanta)"], ["dark", "Darker (Drata)"]]),
    R("dborder", "Borders", "zstyle", [["ck", "Canvas Kit"], ["faint", "Faint (Vanta)"], ["strong", "Strong (Drata)"], ["none", "None, contrast only (new)"]]),
    R("ddiv", "Table lines", "zstyle", [["ck", "Between rows (Canvas Kit)"], ["none", "None (Vanta)"], ["grid", "Grid (Drata)"], ["dashed", "Dashed (new)"]]),
    R("dshadow", "Shadows on menus and panels", "rowmenu", [["ck", "Canvas Kit"], ["none", "None (V3)"], ["soft", "Soft (Vanta)"], ["deep", "Deep (Drata)"]]),
    R("dtemp", "The greys", "zstyle", [["ck", "Cool slate (Canvas Kit)"], ["neutral", "Neutral (Vanta)"], ["warm", "Warm (v1)"], ["blue", "Blue grey (Drata)"]]),
    R("dsat", "Status colour", "zstyle", [["ck", "Canvas Kit"], ["muted", "Muted (Vanta)"], ["vivid", "Vivid (Drata)"], ["mono", "Grey, words only (new)"]]),
    R("dicon", "Icon stroke", "zstyle", [["ck", "Canvas Kit"], ["thin", "Thin (Vanta)"], ["bold", "Bold (Drata)"], ["nonav", "No icons in the navigation (v1)"]]),
    R("dicsz", "Icon size", "zstyle", [["ck", "20 (Canvas Kit)"], ["s", "16 (Vanta)"], ["l", "22 (new)"]]),
    R("dlabel", "Table headers", "zstyle", [["ck", "Band, medium (Canvas Kit)"], ["caps", "Small caps (Drata)"], ["muted", "Quiet grey (Vanta)"], ["plain", "No band, bold (V3)"]]),
    R("dnum", "Numbers", "zstyle", [["ck", "Proportional (Canvas Kit)"], ["tab", "Tabular (Vanta)"], ["mono", "Monospaced (Drata)"]]),
    R("dsel", "The selected item", "zstyle", [["ck", "Tint (Canvas Kit)"], ["bar", "Accent bar (Drata)"], ["bold", "Bold only (Vanta)"], ["ink", "Dark fill (v1)"]]),
    R("dcrumb", "Breadcrumbs", "zstyle", [["ck", "Chevrons (Canvas Kit)"], ["slash", "Slashes (Vanta)"], ["back", "Back link only (Drata)"]]),
  ], true);
  PA.board.addRows([
    R("dtheme", "Light or dark", "zstyle", [["light", "Light (Canvas Kit)"], ["dark", "Dark (Linear)"]]),
    R("daccent", "Accent strength", "zstyle", [["ck", "Blue (Canvas Kit)"], ["quiet", "Ink, colour only for links (Linear)"], ["bold", "Saturated indigo (Drata)"]]),
    R("dchart", "Chart colours", "zdash", [["ck", "Canvas Kit"], ["vanta", "Soft (Vanta)"], ["drata", "Bright (Drata)"], ["mono", "One hue, by shade (new)"], ["safe", "Colour-blind safe (Okabe-Ito)"]]),
    R("dfocus", "Focus ring", "zstyle", [["ck", "2px ring, offset (Canvas Kit)"], ["thick", "3px, darker (GitHub)"], ["inset", "Inside the control (Linear)"], ["glow", "A soft glow (Drata)"]]),
    R("dillus", "Empty-state pictures", "zstates", [["line", "Outline (Canvas Kit)"], ["tint", "Tinted disc (Vanta)"], ["none", "No picture (Linear)"]]),
  ]);

  // ——— Style sampler: one page that shows every setting at once ———
  function sampler() {
    const xs = issues().slice().sort((a, b) => a.left - b.left).slice(0, 7);
    const stat = (v, l) => `<div class="dir-stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;
    const main = `${crumbs(["Programs", "WS-X90", "Findings"])}${ph("Operational issues", `${btn("Export", "secondary", "", "sm")}${btn("Create operational issue", "primary", "plus", "sm")}`)}
      ${tabs([["Operational issues", issues().length], ["Observations"], ["Assessment findings"]], "Operational issues")}
      <div class="dir-stats zn-stats">${stat("41%", "Controls satisfied")}${stat(String(issues().length), "Operational issues")}${stat(String(issues().filter((i) => i.late).length), "Past remediate by")}</div>
      <div class="zn-two">${table([{ t: "Control", w: "110px" }, { t: "Operational issue" }, { t: "Severity", w: "130px" }, { t: "Remediate by", w: "150px" }, { t: "Owner", w: "170px" }],
        xs.map((i) => [ctlOf(i) ? code(ctlOf(i)) : muted("None"), link(short(i.title)), status(SEV[i.sev]), i.late ? `<span class="ck-late">${esc(dd(i.due))}</span>` : esc(dd(i.due)), i.owner ? avatar(i.owner) : muted("No owner")]))}
      ${card("Focus and accent", `<div class="ck-row"><span class="zn-focus">${btn("Focused button", "secondary", "", "sm")}</span>${btn("Primary", "primary", "", "sm")}${link("A link")}</div>`)}
      ${card("Unmet requirement REQ-100", `<dl class="zn-kv"><div><dt>Severity</dt><dd>${status("High")}</dd></div><div><dt>Opened</dt><dd>Aug 7, 2026</dd></div><div><dt>Remediate by</dt><dd><span class="ck-late">Sep 6</span></dd></div><div><dt>Finding</dt><dd>${code("CM-4")} ${status("Other than satisfied")}</dd></div><div><dt>Owner</dt><dd>${muted("No owner")}</dd></div></dl>`)}</div>`;
    return frame("Findings", main);
  }
  PA.dirba.add("zstyle", "Style sampler", sampler, "Visual DNA");
})();

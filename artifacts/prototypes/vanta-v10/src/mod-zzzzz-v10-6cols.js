// v10: a register's column headings sort and carry a column menu, from a click on the heading's menu button or a right click
// anywhere on the heading: Sort ascending, Sort descending, Clear sort, Filter (opens the toolbar's own filter for that column,
// where it has one), Hide column and Show all columns. Sorting orders the rows shown, inside each group; the choice is kept for
// the register and comes back when it draws again.
(function () {
  const PA = window.PA; if (!PA) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ic = (d) => `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const UP = ic('<path d="M8 13V3M4 7l4-4 4 4"/>'), DOWN = ic('<path d="M8 3v10M4 9l4 4 4-4"/>'), X = ic('<path d="M4 4l8 8M12 4l-8 8"/>'),
    FLT = ic('<path d="M2.5 3.5h11L9.5 8.5v4l-3 1.5v-5.5z"/>'), HIDE = ic('<path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z"/><path d="M3 13L13 3"/>'),
    SHOW = ic('<path d="M2 8s2.5-4.5 6-4.5S14 8 14 8s-2.5 4.5-6 4.5S2 8 2 8z"/><circle cx="8" cy="8" r="1.8"/>'),
    DOTS = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="3.5" r="1.3"/><circle cx="8" cy="8" r="1.3"/><circle cx="8" cy="12.5" r="1.3"/></svg>';
  const ST = new Map(); // register key → { name, dir, hidN: Set of headings }; kept by heading, so a column that comes and goes
  // (Evidence's Renew by, drawn once a renewal date is set) never moves a sort or a hidden column onto its neighbour
  // A paged register sorts every record it holds, not the page: while one of this page's registers is sorted, its page slicer
  // (PA.v10pg, which the registers call in place of slice) hands over all its rows and notes the page's range; the rows are
  // sorted here and only that range is shown, so page 1 ascending starts at the first record of the whole result.
  const here = () => location.hash.replace(/[?].*$/, "") + "|";
  const sortedHere = () => [...ST].some(([k, s]) => k.startsWith(here()) && s.name);
  let RANGE = null;
  PA.v10pg = (rows, a, b) => { if (!sortedHere()) { RANGE = null; return rows.slice(a, b); } RANGE = { a, b, n: rows.length }; return rows; };
  const paged = (t) => { const f = t.closest(".k3-frame, .frame"); return !!(f && f.querySelector(".pager")); };
  const keyOf = (t) => location.hash.replace(/[?].*$/, "") + "|" + (t.getAttribute("aria-label") || [...t.tHead.rows[0].cells].map((c) => c.textContent).join("/"));
  const label = (th) => (th.querySelector(".v10-thl") || th).textContent.trim();
  const heads = (t) => [...t.tHead.rows[0].cells].map(label);
  // the state with today's indexes: col and hidden are where its headings stand in this drawing
  const stOf = (t) => {
    const k = keyOf(t); if (!ST.has(k)) ST.set(k, { name: "", dir: 1, hidN: new Set() }); const s = ST.get(k), hs = heads(t);
    s.col = s.name ? hs.indexOf(s.name) : -1; s.hidden = new Set([...s.hidN].map((n) => hs.indexOf(n)).filter((i) => i >= 0)); return s;
  };
  const sortBy = (t, s, i, dir) => { s.name = i < 0 ? "" : heads(t)[i]; s.col = i; if (dir) s.dir = dir; };
  // a cell that carries a sort key (an ISO day, data-sk) sorts by it; a cell that pairs a value with a mark (a plan's day beside its milestone ring) sorts by the value alone
  const val = (tr, i) => { const c = tr.cells[i]; if (!c) return ""; const sk = c.querySelector("[data-sk]"); if (sk) return sk.getAttribute("data-sk"); const k = c.querySelector(".k3e-plan > .num"); return (k || c).textContent.replace(/\s+/g, " ").trim(); };
  // a day as the prototype prints it ("Dec 13" or "Dec 13, 2026"). A day printed with no year is in 2026, the year the renderers leave
  // unsaid (today is Dec 1, 2026), except in a column of days ahead (a due day, a plan's, a renewal), where Jan to Jun is 2027.
  // severities and statuses sort worst first, as the product vocabulary orders them
  const RANK = { critical: 0, high: 1, moderate: 2, medium: 2, low: 3, "other than satisfied": 0, "partially satisfied": 1, "not assessed": 2, "no evidence": 3, "no requirement": 4, satisfied: 5 };
  const MON = "JanFebMarAprMayJunJulAugSepOctNovDec";
  const day = (v, ahead) => { const m = /^([A-Z][a-z]{2}) (\d{1,2})(?:, (\d{4}))?$/.exec(v); if (!m) return null; const mo = MON.indexOf(m[1]) / 3; if (mo < 0 || mo % 1) return null; const y = m[3] ? +m[3] : ahead && mo < 6 ? 2027 : 2026; return Date.UTC(y, mo, +m[2]); };
  const empty = (v) => !v || v === "—" || v === "Unassigned" || v === "None" || v === "No date";
  function order(t) {
    const s = stOf(t), b = t.tBodies[0]; if (!b) return;
    const sig = s.col + ":" + s.dir; if (b.getAttribute("data-v10s") === sig) return;
    if (!b.hasAttribute("data-v10o")) { [...b.rows].forEach((r, n) => r.setAttribute("data-v10n", n)); b.setAttribute("data-v10o", ""); }
    const rows = [...b.rows], segs = [[]]; rows.forEach((r) => (r.classList.contains("k3-grow") ? segs.push([r], []) : segs[segs.length - 1].push(r)));
    const ahead = s.col >= 0 && /due|plan|next|renew|expir|end|deadline|window|until|target/i.test(heads(t)[s.col] || "");
    const cmp = (a, c) => {
      if (s.col < 0) return +a.getAttribute("data-v10n") - +c.getAttribute("data-v10n");
      const x = val(a, s.col), y = val(c, s.col);
      if (empty(x) !== empty(y)) return empty(x) ? (s.dir > 0 ? 1 : -1) : (s.dir > 0 ? -1 : 1); // empty last ascending, first descending
      const rx = RANK[x.toLowerCase()], ry = RANK[y.toLowerCase()]; if (rx != null && ry != null) return s.dir * (rx - ry);
      const dx = day(x, ahead), dy = day(y, ahead); if (dx != null && dy != null) return s.dir * (dx - dy);
      return s.dir * x.localeCompare(y, undefined, { numeric: true, sensitivity: "base" });
    };
    const out = []; segs.forEach((g) => { if (g.length === 1 && g[0].classList.contains("k3-grow")) out.push(g[0]); else out.push(...g.sort(cmp)); });
    out.forEach((r) => b.appendChild(r)); b.setAttribute("data-v10s", sig);
    // a sorted paged register shows only its page of the sorted rows (a group heading stays while a row under it shows)
    // (also when this register is not the one sorted: another register on the page asked for the whole set, so the page is cut here)
    const rg = paged(t) && RANGE && b.rows.length >= RANGE.n && RANGE.n > RANGE.b - RANGE.a ? RANGE : null; let n = 0, head = null, any = false;
    const seal = () => { if (head) head.hidden = !any; };
    out.forEach((r) => { if (r.classList.contains("k3-grow")) { seal(); head = r; any = false; return; } const off = !!rg && (n < rg.a || n >= rg.b); n++; r.hidden = off; if (!off) any = true; });
    seal();
    // a tree (the System register's components, indented by depth) reads as a flat list while sorted, its tree again when cleared
    t.classList.toggle("v10-flat", s.col >= 0);
  }
  function hide(t) {
    const s = stOf(t); [...t.rows].forEach((r) => { if (r.cells.length === 1 && r.cells[0].colSpan > 1) return; [...r.cells].forEach((c, i) => { const h = s.hidden.has(i); if (c.hidden !== h) c.hidden = h; }); });
  }
  function paint(t) {
    const s = stOf(t);
    [...t.tHead.rows[0].cells].forEach((th, i) => {
      const on = s.col === i; th.setAttribute("aria-sort", on ? (s.dir > 0 ? "ascending" : "descending") : "none");
      const a = th.querySelector(".v10-tha"), w = on ? (s.dir > 0 ? "up" : "down") : ""; if (a && a.getAttribute("data-s") !== w) { a.setAttribute("data-s", w); a.innerHTML = w === "up" ? UP : w === "down" ? DOWN : ""; }
    });
  }
  const apply = (t) => { order(t); hide(t); paint(t); };
  // a sort chosen or cleared on a paged register draws it again: it then slices (or not) the whole set
  const applyNow = (t, i, sel) => {
    if (!(paged(t) && PA.v3k && PA.v3k.redraw)) return apply(t);
    const k = keyOf(t), name = i >= 0 ? heads(t)[i] : ""; RANGE = null; PA.v3k.redraw(); dress(document);
    // focus stays on the heading the reader used, in the table drawn again
    const nt = [...document.querySelectorAll("#main table.k3-table")].find((x) => x.tHead && keyOf(x) === k);
    const th = nt && [...nt.tHead.rows[0].cells].find((c) => label(c) === name), b = th && th.querySelector(sel || ".v10-ths");
    if (b) b.focus();
  };
  let open = null;
  const close = (focus) => { if (!open) return; const o = open; open = null; o.list.remove(); if (o.btn) o.btn.setAttribute("aria-expanded", "false"); if (focus && o.btn) o.btn.focus(); };
  function filterFor(t, name) {
    const area = t.closest(".k3-stack, .k3-aside-b, .main") || document; const n = name.toLowerCase();
    return [...area.querySelectorAll(".k3-tb select")].find((sl) => { const l = (sl.getAttribute("aria-label") || "").toLowerCase(); return l === n || l.startsWith(n) || n.startsWith(l); });
  }
  function menu(t, th, i, at) {
    close(); const s = stOf(t), name = label(th), f = filterFor(t, name), hid = s.hidden.size;
    const it = (act, icon, text, dis) => `<button type="button" role="menuitem" class="v10-ddi" data-act="${act}"${dis ? " disabled" : ""}><span class="v10-ddt">${icon}</span><span>${esc(text)}</span></button>`;
    const list = document.createElement("div"); list.className = "v10-ddl v10-colm"; list.setAttribute("role", "menu"); list.setAttribute("aria-label", `Column options for ${name}`);
    list.innerHTML = `<div class="v10-ddg">${esc(name)}</div>${it("asc", UP, "Sort ascending")}${it("desc", DOWN, "Sort descending")}${s.col === i ? it("clear", X, "Clear sort") : ""}${f ? it("filter", FLT, `Filter by ${name.toLowerCase()}`) : ""}<div class="v10-ddsep" role="separator"></div>${i > 0 ? it("hide", HIDE, "Hide column") : ""}${hid ? it("show", SHOW, `Show all columns (${hid} hidden)`) : ""}`;
    document.body.appendChild(list); const btn = th.querySelector(".v10-thm"); if (btn) btn.setAttribute("aria-expanded", "true"); open = { list, btn };
    const lw = list.offsetWidth, lh = list.offsetHeight;
    list.style.left = Math.max(8, Math.min(at.x, innerWidth - lw - 8)) + "px"; list.style.top = Math.max(8, Math.min(at.y, innerHeight - lh - 8)) + "px";
    list.querySelector("button").focus();
    list.addEventListener("click", (e) => {
      const b = e.target.closest(".v10-ddi"); if (!b) return; const a = b.getAttribute("data-act");
      close(a !== "filter" && a !== "hide");
      if (a === "asc" || a === "desc") sortBy(t, s, i, a === "asc" ? 1 : -1); else if (a === "clear") sortBy(t, s, -1);
      else if (a === "hide") { s.hidN.add(heads(t)[i]); if (s.col === i) sortBy(t, s, -1); } else if (a === "show") s.hidN.clear();
      else if (a === "filter" && f) { const dd = f.nextElementSibling; if (dd && dd.classList.contains("v10-dd")) dd.click(); else f.focus(); return; }
      if (a === "asc" || a === "desc" || a === "clear") applyNow(t, i, ".v10-thm"); else if (a === "hide") applyNow(t, -1); else apply(t); if (a === "hide") { const v = [...t.tHead.rows[0].cells].find((c) => !c.hidden && c.querySelector(".v10-thm")); if (v) v.querySelector(".v10-thm").focus(); }
    });
    list.addEventListener("keydown", (e) => {
      const bs = [...list.querySelectorAll("button:not([disabled])")], n = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (bs[n + 1] || bs[0]).focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); (bs[n - 1] || bs[bs.length - 1]).focus(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === "Tab") close();
    });
  }
  function dress(root) {
    root.querySelectorAll("#main .k3-frame:not(.k3-pk) > .tablebox > table.k3-table").forEach((t) => {
      if (!t.tHead || !t.tBodies[0] || t.tBodies[0].rows.length < 2) return;
      [...t.tHead.rows[0].cells].forEach((th, i) => {
        if (th.hasAttribute("data-v10c") || !th.textContent.trim()) return; th.setAttribute("data-v10c", "");
        const name = th.textContent.trim(); th.classList.add("v10-th");
        th.innerHTML = `<span class="v10-thw"><button type="button" class="v10-ths" title="Sort by ${esc(name.toLowerCase())}"><span class="v10-thl">${th.innerHTML}</span><span class="v10-tha" aria-hidden="true"></span></button><button type="button" class="v10-thm" aria-haspopup="menu" aria-expanded="false" aria-label="Column options for ${esc(name)}" title="Column options">${DOTS}</button></span>`;
        th.querySelector(".v10-ths").addEventListener("click", (e) => { e.stopPropagation(); const s = stOf(t); if (s.col !== i) sortBy(t, s, i, 1); else if (s.dir > 0) s.dir = -1; else sortBy(t, s, -1); applyNow(t, i); });
        th.querySelector(".v10-thm").addEventListener("click", (e) => { e.stopPropagation(); if (open && open.btn === e.currentTarget) return close(); const r = e.currentTarget.getBoundingClientRect(); menu(t, th, i, { x: r.left, y: r.bottom + 6 }); });
        th.addEventListener("contextmenu", (e) => { e.preventDefault(); menu(t, th, i, { x: e.clientX, y: e.clientY }); });
      });
      apply(t);
    });
  }
  addEventListener("scroll", (e) => { if (open && !open.list.contains(e.target)) close(); }, true);
  addEventListener("resize", () => close()); addEventListener("hashchange", () => close());
  document.addEventListener("click", (e) => { if (open && !open.list.contains(e.target)) close(); }, true);
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; dress(document); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", () => dress(document)); dress(document);
})();

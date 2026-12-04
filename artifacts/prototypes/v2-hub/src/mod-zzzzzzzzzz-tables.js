// Program Assurance v2 · table and toolbar polish from Joe's comments (Dec 4):
// - every table cell keeps to one line and truncates; the whole text shows on hover;
// - the "⌄" typed after a filter's name becomes a drawn chevron, centred with the label;
// - a toolbar's ▥ and ⚙ become real icon buttons: Columns shows or hides the table's columns, Settings sets the row density.
(function () {
  if (!document.documentElement) return;
  const CHEV = '<svg class="hb-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5"/></svg>';
  const COLS = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="3" width="11" height="10" rx="2"/><path d="M6.5 3v10M10 3v10"/></svg>';
  const GEAR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h6M12 5h1M3 11h1M7 11h6"/><circle cx="10.5" cy="5" r="1.5"/><circle cx="5.5" cy="11" r="1.5"/></svg>';
  const route = () => (location.hash || "#").slice(1).split("?")[0] || "home";
  const hidden = {}; // route → Set of hidden column labels
  const dense = {};  // route → true when compact

  // The toolbar's frame and table: the nearest .frame after the toolbar, else the first table in Main.
  const tableFor = (el) => { const scope = el.closest(".main, #main") || document; const tools = el.closest(".tools"); let n = tools; while (n && (n = n.nextElementSibling)) { const t = n.matches("table") ? n : n.querySelector && n.querySelector("table"); if (t) return t; } return scope.querySelector("table"); };
  const labels = (t) => [...(t.tHead ? t.tHead.rows[0].cells : [])].map((c, i) => ({ i, l: c.textContent.replace(/\s+/g, " ").trim() }));

  function applyCols(t) {
    if (!t || !t.tHead) return;
    const h = hidden[route()] || new Set();
    for (const { i, l } of labels(t)) { const off = l && h.has(l); for (const r of t.rows) if (r.cells[i]) r.cells[i].style.display = off ? "none" : ""; }
    t.classList.toggle("hb-dense", !!dense[route()]);
  }

  function fix(root) {
    for (const el of root.querySelectorAll(".flt, summary.flt, .k3-flt summary")) {
      if (el.querySelector(".hb-chev")) continue;
      const tn = [...el.childNodes].reverse().find((n) => n.nodeType === 3 && /⌄\s*$/.test(n.nodeValue));
      if (tn) { tn.nodeValue = tn.nodeValue.replace(/\s*⌄\s*$/, ""); el.insertAdjacentHTML("beforeend", CHEV); el.classList.add("hb-hasch"); }
    }
    for (const ib of root.querySelectorAll(".tools .end .ib, .tools .ib")) {
      if (ib.dataset.hbIb) continue;
      const cols = /▥|Columns/.test(ib.textContent + (ib.title || ""));
      ib.dataset.hbIb = cols ? "cols" : "set";
      ib.innerHTML = cols ? COLS : GEAR;
      ib.setAttribute("role", "button"); ib.setAttribute("tabindex", "0"); ib.setAttribute("aria-haspopup", "dialog");
      ib.setAttribute("aria-label", cols ? "Columns" : "Table settings"); ib.title = cols ? "Columns" : "Table settings";
    }
    for (const t of root.querySelectorAll("#main table, .main table")) applyCols(t);
  }

  // One popover at a time, under its button.
  let pop = null, popFor = null;
  const closePop = (focus) => { if (pop) { pop.remove(); pop = null; if (focus && popFor) popFor.focus(); popFor = null; } };
  function openPop(ib) {
    closePop(); const t = tableFor(ib); if (!t) return;
    const r = route(), h = hidden[r] || (hidden[r] = new Set());
    pop = document.createElement("div"); pop.className = "hb-pop"; pop.setAttribute("role", "dialog");
    if (ib.dataset.hbIb === "cols") {
      pop.setAttribute("aria-label", "Columns");
      const ls = labels(t).filter((x) => x.l);
      pop.innerHTML = `<b>Columns</b>${ls.map(({ l }, k) => `<label><input type="checkbox" data-hb-col="${l.replace(/"/g, "&quot;")}" ${h.has(l) ? "" : "checked"} ${k === 0 ? "disabled" : ""}><span>${l}</span></label>`).join("")}<button type="button" class="hb-pop-l" data-hb-reset>Show all</button>`;
    } else {
      pop.setAttribute("aria-label", "Table settings");
      pop.innerHTML = `<b>Row density</b><label><input type="radio" name="hb-dn" value="0" ${dense[r] ? "" : "checked"}><span>Comfortable</span></label><label><input type="radio" name="hb-dn" value="1" ${dense[r] ? "checked" : ""}><span>Compact</span></label>`;
    }
    document.body.appendChild(pop); popFor = ib;
    const b = ib.getBoundingClientRect(); const w = pop.offsetWidth;
    pop.style.top = `${b.bottom + window.scrollY + 6}px`; pop.style.left = `${Math.max(8, Math.min(b.right - w, window.innerWidth - w - 8)) + window.scrollX}px`;
    const first = pop.querySelector("input:not([disabled])"); if (first) first.focus();
    pop.addEventListener("change", (e) => {
      const c = e.target.getAttribute("data-hb-col");
      if (c) { e.target.checked ? h.delete(c) : h.add(c); applyCols(t); }
      if (e.target.name === "hb-dn") { dense[r] = e.target.value === "1"; applyCols(t); }
    });
    pop.addEventListener("click", (e) => { if (e.target.closest("[data-hb-reset]")) { h.clear(); applyCols(t); pop.querySelectorAll("[data-hb-col]").forEach((i) => (i.checked = true)); } });
  }
  document.addEventListener("click", (e) => {
    const ib = e.target.closest && e.target.closest("[data-hb-ib]");
    if (ib) { e.preventDefault(); e.stopPropagation(); if (popFor === ib) closePop(); else openPop(ib); return; }
    if (pop && !pop.contains(e.target)) closePop();
  }, true);
  document.addEventListener("keydown", (e) => {
    const ib = e.target.closest && e.target.closest("[data-hb-ib]");
    if (ib && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPop(ib); }
    if (e.key === "Escape" && pop) closePop(true);
  });
  // The whole text of a cut cell shows on hover.
  document.addEventListener("mouseover", (e) => { const td = e.target.closest && e.target.closest("#main td, .main td, #panel td"); if (!td || td.title) return; if (td.scrollWidth > td.clientWidth + 1) td.title = td.textContent.replace(/\s+/g, " ").trim(); });

  const mo = new MutationObserver(() => { mo.disconnect(); try { fix(document); } finally { observe(); } });
  const observe = () => mo.observe(document.body, { childList: true, subtree: true });
  const start = () => { fix(document); observe(); };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  window.addEventListener("hashchange", () => closePop());
})();

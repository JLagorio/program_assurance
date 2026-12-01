// v10: a preview's related records as a grid of tiles: a tinted glyph for what the record is (a component, a control, a
// finding…) in the tone of its status, its name, and its facts one to a line under it.
(function () {
  const PA = window.PA; if (!PA) return;
  const ic = (d) => `<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const G = [
    [/software|firmware|item/i, ic('<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>')],
    [/connection|interface|flow/i, ic('<path d="M6.5 9.5l3-3M5 7.5L3.8 8.7a2.3 2.3 0 0 0 3.3 3.3L8.3 10.8M11 8.5l1.2-1.2a2.3 2.3 0 0 0-3.3-3.3L7.7 5.2"/>')],
    [/control/i, ic('<path d="M8 1.8l5 2v4c0 3-2.2 5.3-5 6.4-2.8-1.1-5-3.4-5-6.4v-4z"/>')],
    [/requirement/i, ic('<path d="M5.5 4h7M5.5 8h7M5.5 12h7M3 4h.01M3 8h.01M3 12h.01"/>')],
    [/evidence|artifact|document/i, ic('<path d="M9 1.8H4.5a1 1 0 0 0-1 1v10.4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V5.3z"/><path d="M9 1.8v3.5h3.5"/>')],
    [/finding|issue|vulnerab|cve/i, ic('<circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h.01"/>')],
    [/risk/i, ic('<path d="M8 2.2l6 10.6H2z"/><path d="M8 6.5v3M8 11.2h.01"/>')],
    [/implementation|component|system|element|asset/i, ic('<rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/><path d="M6 1.5v2M10 1.5v2M6 12.5v2M10 12.5v2M1.5 6h2M1.5 10h2M12.5 6h2M12.5 10h2"/>')],
  ];
  const DOT = ic('<circle cx="8" cy="8" r="2.5"/>');
  const tone = (r) => { const p = r.querySelector(".pill"); if (!p) return "none"; const m = /\bp-(bad|warn|ok|info)\b/.exec(p.className); return m ? m[1] : "none"; };
  function tiles(root) {
    root.querySelectorAll("#panel .v10-cs-p > .k3-pk table:not([data-v10tile])").forEach((t) => {
      const b = t.tBodies[0]; if (!b) return;
      const sec = t.closest(".v10-cs-p"), h = sec && sec.querySelector(".k3-sec-h h2");
      const name = (h ? h.textContent : "") + " " + (t.getAttribute("aria-label") || "");
      const g = (G.find(([re]) => re.test(name)) || [0, DOT])[1];
      t.setAttribute("data-v10tile", ""); t.classList.add("v10-tiles");
      [...b.rows].forEach((r) => {
        if (r.cells.length === 1 && r.cells[0].colSpan > 1) return;
        const cell = document.createElement("td"); cell.className = "v10-tg"; cell.setAttribute("aria-hidden", "true"); cell.innerHTML = g;
        r.setAttribute("data-v10tone", tone(r)); r.classList.add("v10-tile"); r.prepend(cell);
      });
    });
  }
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; tiles(document); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", () => tiles(document)); tiles(document);
})();

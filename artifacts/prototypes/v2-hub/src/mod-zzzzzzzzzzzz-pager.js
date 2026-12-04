// Program Assurance v2 · long tables page and keep their header in view (Joe, Dec 4: "dont like massively scrolling tables").
// Any table in Main with more than one page of rows, and no pager of its own, shows 25 rows a page under a footer with the
// range, Rows per page and previous/next. Rows another control hid (a filter) are not counted; a sort or a filter starts
// again from the first page. Header stickiness is CSS (pager.css).
(function () {
  const PAGE_SIZES = [25, 50, 100];
  const state = new Map(); // key -> {page, size, n}
  const main = () => document.getElementById("main");
  const keyOf = (t) => location.hash.split("?")[0] + "|" + (t.getAttribute("aria-label") || "") + "|" + [...document.querySelectorAll("#main table")].indexOf(t);
  const shown = (r) => !r.hidden && r.style.display !== "none" && !r.classList.contains("hb-vwx");
  const chev = (d) => `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  let busy = false;
  function apply() {
    const m = main(); if (!m) return;
    busy = true;
    m.querySelectorAll("table").forEach((t) => {
      const tb = t.tBodies[0]; if (!tb) return;
      const frame = t.closest(".frame, .k3-frame") || t.parentElement;
      if (t.classList.contains("hb-grouped")) { [...tb.rows].forEach((r) => r.classList.remove("hb-pgx")); const f0 = frame.querySelector(":scope > .hb-pg"); if (f0) f0.remove(); t.classList.remove("hb-paged"); return; } // grouped lists fold instead of paging
      const own = frame.querySelector(":scope .pager:not(.hb-pg)") || (frame.parentElement && frame.parentElement.querySelector(":scope > .pager:not(.hb-pg)"));
      if (own && own.querySelector("button")) return; // the table pages itself already
      if (own) own.classList.add("hb-pg-hide"); // a count-only footer: ours says the count and pages
      const rows = [...tb.rows].filter((r) => !r.classList.contains("hb-pgx") ? shown(r) : true).filter((r) => !r.classList.contains("k3-detail"));
      const k = keyOf(t), st = state.get(k) || { page: 0, size: 25, n: -1, sig: "" };
      const sig = rows.length + ":" + (rows[0] ? rows[0].textContent.slice(0, 40) : "");
      let foot = frame.querySelector(":scope > .hb-pg");
      if (rows.length <= PAGE_SIZES[0]) { if (own) own.classList.remove("hb-pg-hide"); rows.forEach((r) => r.classList.remove("hb-pgx")); if (foot) foot.remove(); t.classList.remove("hb-paged"); return; }
      if (st.sig !== sig) { st.page = 0; st.sig = sig; }
      const pages = Math.ceil(rows.length / st.size); st.page = Math.min(st.page, pages - 1);
      const a = st.page * st.size, b = Math.min(rows.length, a + st.size);
      rows.forEach((r, i) => r.classList.toggle("hb-pgx", i < a || i >= b));
      state.set(k, st); t.classList.add("hb-paged");
      const html = `<span class="num">${(a + 1).toLocaleString()}–${b.toLocaleString()} of ${rows.length.toLocaleString()}</span><span class="hb-pg-r"><label>Rows per page <select data-hb-pgsize aria-label="Rows per page">${PAGE_SIZES.map((s) => `<option${s === st.size ? " selected" : ""}>${s}</option>`).join("")}</select></label><button type="button" class="hb-pgb" data-hb-pgdir="-1" aria-label="Previous page"${st.page ? "" : " disabled"}>${chev("M10 3.5 5.5 8 10 12.5")}</button><button type="button" class="hb-pgb" data-hb-pgdir="1" aria-label="Next page"${st.page < pages - 1 ? "" : " disabled"}>${chev("M6 3.5 10.5 8 6 12.5")}</button></span>`;
      if (!foot) { foot = document.createElement("div"); foot.className = "pager hb-pg"; frame.appendChild(foot); }
      if (foot.innerHTML !== html) foot.innerHTML = html;
      foot.dataset.k = k;
    });
    busy = false;
  }
  let raf = 0;
  const later = () => { if (!busy && !raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
  const mo = new MutationObserver((ms) => { if (busy) return; if (ms.every((x) => x.target.closest && x.target.closest(".hb-pg"))) return; later(); });
  const start = () => { const m = main(); if (!m) return setTimeout(start, 200); mo.observe(m, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style"] }); apply(); };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-hb-pgdir]"); if (!b || b.disabled) return;
    const k = b.closest(".hb-pg").dataset.k, st = state.get(k); if (!st) return;
    st.page += +b.dataset.hbPgdir; apply();
    const t = b.closest(".frame, .k3-frame"); const m = main();
    if (t && m && t.getBoundingClientRect().top < 60) m.scrollBy({ top: t.getBoundingClientRect().top - 80 });
    const again = document.querySelector(`.hb-pg[data-k="${CSS.escape(k)}"] [data-hb-pgdir="${b.dataset.hbPgdir}"]`); if (again && !again.disabled) again.focus();
  });
  document.addEventListener("change", (e) => {
    const s = e.target.closest("[data-hb-pgsize]"); if (!s) return;
    const st = state.get(s.closest(".hb-pg").dataset.k); if (!st) return;
    st.size = +s.value; st.page = 0; apply();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.addEventListener("hashchange", () => setTimeout(apply, 50));
})();

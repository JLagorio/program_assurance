// v1 migration, step 1 (Dec 4 2026): v1's STIG checklists page becomes the Evidence page's third tab, beside Evidence and Sources.
// The page is v1's own (Checklists, Open rules, Benchmarks, Imports, with its alert and actions), drawn under the Evidence header
// and tab strip; its four views are a segmented switch under the tabs. Loads after the SaaS layer.
(function () {
  const PA = window.PA, V3 = PA && PA.v3, K = PA && PA.v3k;
  if (!V3 || !K) return;
  // The menu marks Evidence on every STIG route (stigs is no longer a folded page, so the shell's map no longer names it).
  const navOf = V3.navOf;
  if (navOf) V3.navOf = (route, key) => (/^stigs(-|$)/.test(route) ? "evidence" : navOf(route, key));
  V3.S(/^stigs(-open|-benchmarks|-imports)?$/, (orig) => {
    const html = orig();
    if (!PA.v3d || PA.v3d.depth() || !V3.wsx()) return html;
    const t = document.createElement("template"); t.innerHTML = String(html || "");
    const root = t.content.querySelector(".main") || t.content;
    const ih = root.querySelector(":scope > .ak-ih");
    const btns = ih ? ih.querySelector(".btns") : null;
    const actions = btns ? btns.innerHTML : "";
    if (ih) ih.remove();
    const sub = root.querySelector(":scope > .ak-tabs");
    if (sub) { sub.classList.add("v1s-views"); sub.setAttribute("role", "navigation"); sub.setAttribute("aria-label", "STIG checklists"); }
    // One value a cell (the SaaS layer keeps a cell's first value only): the STIG with its release, and the open rules by
    // category, become one plain value each, so nothing v1 showed is dropped.
    for (const tb of root.querySelectorAll("table")) {
      const heads = [...tb.querySelectorAll("thead th")].map((th) => th.textContent.trim());
      const flat = heads.map((x, i) => (/^STIG$|CAT/.test(x) ? i : -1)).filter((i) => i >= 0);
      if (!flat.length) continue;
      flat.forEach((i) => { const th = tb.querySelectorAll("thead th")[i]; if (heads[i] === "Open by CAT") th.textContent = "Open CAT I · II · III"; });
      for (const tr of tb.querySelectorAll("tbody tr")) flat.forEach((i) => { const td = tr.children[i]; if (td) td.textContent = td.textContent.replace(/\s+/g, " ").replace(/\s*·\s*/g, " · ").replace(/↑\s*/, "↑ ").trim(); });
    }
    // A due date keeps its words and tone without its icon, and a cell that only says what is missing ("No POA&M item") says it as
    // its value, so the one-value rule does not empty either.
    for (const d of root.querySelectorAll("td .ak-due svg")) d.remove();
    for (const td of root.querySelectorAll("tbody td")) { const el = td.children; if (el.length === 1 && el[0].classList.contains("v8g-mu") && !td.querySelector("a, button")) td.textContent = td.textContent.trim(); }
    PA.v3d.fresh();
    return K.page({ cls: "k3d v1s", head: K.head({ title: "Evidence", actions }), tabs: PA.v3d.evTabs("stig"), body: root.innerHTML });
  });
})();

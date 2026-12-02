// v10, third polish: a register's saved views as tabs over its toolbar (each tab presses the view's own menu item, the menu itself
// kept as a round + at the end), and a record's sections as cards whose heading folds them, remembered per record and section.
(function () {
  const PA = window.PA; if (!PA) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const VIEW = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M2 6.5h12M6.5 6.5v7"/></svg>';
  const CHEV = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  const shut = new Set();
  function tabs(root) {
    root.querySelectorAll(".k3-tools").forEach((tb) => {
      const menu = tb.querySelector(":scope > .k3-vmenu"); if (!menu) return;
      const list = menu.querySelector(".k3-vlist"); if (!list) return;
      const items = []; let grp = 0;
      for (const el of list.children) { if (el.classList.contains("k3-vg")) { grp++; continue; } if (el.classList.contains("k3-vsep")) break; if (grp === 1 && el.classList.contains("k3-vi")) items.push(el); }
      if (items.length < 2) return;
      const on = list.querySelector(".k3-vi.on"); const shown = items.slice(0, 4); if (on && !shown.includes(on)) shown.push(on);
      const prev = tb.previousElementSibling; if (prev && prev.classList.contains("v10-vt")) prev.remove();
      const row = document.createElement("div"); row.className = "v10-vt"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Saved views");
      const edited = !!menu.querySelector(".k3-vedit");
      // the tabs scroll in their own strip; the views menu sits outside it, so its list opens under the + and is never clipped
      row.innerHTML = '<div class="v10-vt-s">' + shown.map((b, i) => { const n = (b.querySelector(".k3-vi-n") || b).textContent; const sel = b.classList.contains("on"); return `<button type="button" class="v10-vt-i${sel ? " on" : ""}" aria-pressed="${sel}" data-i="${i}">${VIEW}<span>${esc(n)}</span></button>`; }).join("") + (edited ? '<span class="v10-vt-e">Edited</span>' : "") + "</div>";
      row.addEventListener("click", (e) => { const t = e.target.closest(".v10-vt-i"); if (!t) return; const b = shown[+t.getAttribute("data-i")]; if (b && !b.classList.contains("on")) b.click(); });
      const sum = menu.querySelector("summary"); if (sum) sum.title = "All saved views";
      row.appendChild(menu); tb.before(row);
    });
  }
  function folds(root) {
    root.querySelectorAll(".k3-rec .k3-aside-b > .k3-sec:not(.v10-cs), #panel .k3-pn > .k3-sec:not(.v10-cs)").forEach((sec) => {
      const h = sec.querySelector(":scope > .k3-sec-h"); const h2 = h && h.querySelector("h2"); if (!h2) return;
      const inPanel = !!sec.closest("#panel"); if (!inPanel && !sec.id) return; if (inPanel && !sec.querySelector(":scope > .k3-pk")) return;
      sec.classList.add("v10-cs"); if (inPanel) sec.classList.add("v10-cs-p");
      // a preview's "View all" is the section's action, in its header
      const all = inPanel && sec.querySelector(":scope > .k3-pk-all"); if (all) { all.classList.add("v10-cs-a"); h.appendChild(all); }
      const key = (inPanel ? "panel|" + h2.textContent.replace(/\d+$/, "") : location.hash + "|" + sec.id), btn = document.createElement("button");
      btn.type = "button"; btn.className = "v10-cs-t"; btn.setAttribute("aria-expanded", String(!shut.has(key)));
      btn.innerHTML = `<span class="v10-cs-c">${CHEV}</span>`; while (h2.firstChild) btn.appendChild(h2.firstChild); h2.appendChild(btn);
      if (shut.has(key)) sec.classList.add("v10-shut");
      btn.addEventListener("click", () => { const s = !sec.classList.contains("v10-shut"); sec.classList.toggle("v10-shut", s); btn.setAttribute("aria-expanded", String(!s)); s ? shut.add(key) : shut.delete(key); });
    });
  }
  // A preview's record actions are one Actions menu at the end of its record header.
  const CARET = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  function actions(root) {
    root.querySelectorAll("#panel .k3-pn > .k3-pn-a:not([data-v10])").forEach((a) => {
      a.setAttribute("data-v10", ""); const h = a.parentElement.querySelector(":scope > .k3-pn-h"); if (!h) return;
      const items = [];
      for (const el of [...a.children]) {
        if (el.matches("details.k3-menu")) { el.querySelectorAll(".k3-menu-l > *").forEach((i) => items.push(i)); continue; }
        if (el.matches("a, button")) { el.className = "k3-menu-i"; el.setAttribute("role", "menuitem"); items.push(el); }
      }
      if (!items.length) return;
      const m = document.createElement("details"); m.className = "k3-menu v10-pa";
      m.innerHTML = `<summary class="btn sm" aria-label="Actions">Actions${CARET}</summary><div class="k3-menu-l" role="menu"></div>`;
      const l = m.querySelector(".k3-menu-l"); items.forEach((i) => l.appendChild(i));
      l.addEventListener("click", (e) => { if (e.target.closest(".k3-menu-i")) m.open = false; });
      h.appendChild(m); a.hidden = true;
    });
  }
  // Scrolled past, the preview's record header collapses into the panel's top bar: its title takes the bar's label place,
  // beside the open and close buttons, and the Actions menu moves up with it; scrolled back, both return.
  function sync(b) {
    const panel = b.closest("#panel"), bar = panel && panel.querySelector(":scope > .bar-top"), h = b.querySelector(".k3-pn > .k3-pn-h"); if (!bar || !h) return;
    const on = bar.classList.contains("v10-bt-on"), past = b.scrollTop > h.offsetHeight - 8;
    if (past === on) return;
    bar.classList.toggle("v10-bt-on", past);
    let t = bar.querySelector(".v10-bt-t"); if (!t) { t = document.createElement("span"); t.className = "v10-bt-t"; t.setAttribute("aria-hidden", "true"); bar.firstElementChild.after(t); }
    const h4 = h.querySelector("h4"); t.textContent = h4 ? h4.textContent : "";
    const m = panel.querySelector(".v10-pa");
    if (m) { m.open = false; if (past) bar.querySelector(".sp").after(m); else h.appendChild(m); }
  }
  document.addEventListener("scroll", (e) => { const b = e.target; if (b instanceof Element && b.matches("#panel .pbody")) sync(b); }, true);
  // a new record drawn in the panel brings its own header and menu: drop the last one's from the bar, then read where the reader is
  function resync() {
    const panel = document.getElementById("panel"), bar = panel && panel.querySelector(":scope > .bar-top"), b = panel && panel.querySelector(":scope > .pbody"); if (!bar || !b) return;
    const stale = bar.querySelector(".v10-pa"); if (stale && panel.querySelector(".pbody .k3-pn-h .v10-pa")) { stale.remove(); bar.classList.remove("v10-bt-on"); }
    if (!b.querySelector(".k3-pn > .k3-pn-h")) { bar.classList.remove("v10-bt-on"); if (stale && stale.isConnected) stale.remove(); return; }
    sync(b);
  }
  // a preview card labels each fact by its column's heading
  function labels(root) {
    root.querySelectorAll("#panel .v10-cs-p > .k3-pk table").forEach((t) => {
      const hs = t.tHead ? [...t.tHead.rows[0].cells].map((c) => c.textContent.trim()) : []; if (!hs.length) return;
      [...(t.tBodies[0] || { rows: [] }).rows].forEach((r) => [...r.cells].forEach((c, i) => { if (hs[i] && !c.hasAttribute("data-v10l") && c.colSpan === 1) { c.setAttribute("data-v10l", hs[i]); if (i > 0 && ((!c.textContent.trim() && !c.querySelector("svg, img")) || /^[—–-]$/.test(c.textContent.trim()))) c.setAttribute("data-v10e", ""); } }));
    });
  }
  const run = () => { tabs(document); folds(document); actions(document); labels(document); resync(); };
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", run); run();
})();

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
      row.innerHTML = shown.map((b, i) => { const n = (b.querySelector(".k3-vi-n") || b).textContent; const sel = b.classList.contains("on"); return `<button type="button" class="v10-vt-i${sel ? " on" : ""}" aria-pressed="${sel}" data-i="${i}">${VIEW}<span>${esc(n)}</span></button>`; }).join("") + (edited ? '<span class="v10-vt-e">Edited</span>' : "");
      row.addEventListener("click", (e) => { const t = e.target.closest(".v10-vt-i"); if (!t) return; const b = shown[+t.getAttribute("data-i")]; if (b && !b.classList.contains("on")) b.click(); });
      const sum = menu.querySelector("summary"); if (sum) sum.title = "All saved views";
      row.appendChild(menu); tb.before(row);
    });
  }
  function folds(root) {
    root.querySelectorAll(".k3-rec .k3-aside-b > .k3-sec:not(.v10-cs)").forEach((sec) => {
      const h = sec.querySelector(":scope > .k3-sec-h"); const h2 = h && h.querySelector("h2"); if (!h2 || !sec.id) return;
      sec.classList.add("v10-cs");
      const key = location.hash + "|" + sec.id, btn = document.createElement("button");
      btn.type = "button"; btn.className = "v10-cs-t"; btn.setAttribute("aria-expanded", String(!shut.has(key)));
      btn.innerHTML = `<span class="v10-cs-c">${CHEV}</span>`; while (h2.firstChild) btn.appendChild(h2.firstChild); h2.appendChild(btn);
      if (shut.has(key)) sec.classList.add("v10-shut");
      btn.addEventListener("click", () => { const s = !sec.classList.contains("v10-shut"); sec.classList.toggle("v10-shut", s); btn.setAttribute("aria-expanded", String(!s)); s ? shut.add(key) : shut.delete(key); });
    });
  }
  const run = () => { tabs(document); folds(document); };
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", run); run();
})();

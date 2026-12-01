// v10: the toolbar's filters as round dropdowns of the app's own, not the browser's select. Each select in a toolbar keeps its
// place (hidden) and its handler: a pick sets its value and fires the input event the kit listens for.
(function () {
  const PA = window.PA; if (!PA) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CARET = '<svg class="v10-dd-c" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  const TICK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
  let open = null;
  const close = (focus) => { if (!open) return; const o = open; open = null; o.list.remove(); o.btn.setAttribute("aria-expanded", "false"); if (focus) o.btn.focus(); };
  function show(btn, sel) {
    close(); const list = document.createElement("div"); list.className = "v10-ddl"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", sel.getAttribute("aria-label") || "");
    const item = (o) => `<button type="button" role="option" class="v10-ddi${o.selected ? " on" : ""}" aria-selected="${o.selected}" data-v="${esc(o.value)}"${o.disabled ? " disabled" : ""}><span class="v10-ddt">${o.selected ? TICK : ""}</span><span>${esc(o.textContent.replace(/^[^:]+: /, o.selected && o.value ? "" : "$&"))}</span></button>`;
    list.innerHTML = [...sel.children].map((c) => c.tagName === "OPTGROUP" ? `<div class="v10-ddg">${esc(c.label)}</div>${[...c.children].map(item).join("")}` : item(c)).join("");
    document.body.appendChild(list); btn.setAttribute("aria-expanded", "true"); open = { btn, sel, list };
    const r = btn.getBoundingClientRect(), lw = list.offsetWidth, lh = list.offsetHeight;
    list.style.left = Math.max(8, Math.min(r.left, innerWidth - lw - 8)) + "px";
    list.style.top = (r.bottom + 6 + lh > innerHeight - 8 && r.top - 6 - lh > 8 ? r.top - 6 - lh : r.bottom + 6) + "px";
    (list.querySelector(".on") || list.querySelector("button")).focus();
    list.addEventListener("click", (e) => { const b = e.target.closest(".v10-ddi"); if (!b) return; sel.value = b.getAttribute("data-v"); close(true); sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); });
    list.addEventListener("keydown", (e) => {
      const bs = [...list.querySelectorAll("button:not([disabled])")], i = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (bs[i + 1] || bs[0]).focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); (bs[i - 1] || bs[bs.length - 1]).focus(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); } else if (e.key === "Tab") close();
    });
  }
  function dress(root) {
    root.querySelectorAll(".k3-tb select:not([data-v10-dd])").forEach((sel) => {
      sel.setAttribute("data-v10-dd", ""); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
      const o = sel.selectedOptions[0], btn = document.createElement("button");
      btn.type = "button"; btn.className = "v10-dd"; btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", sel.getAttribute("aria-label") || "");
      btn.innerHTML = `<span class="v10-ddv">${esc(o ? o.textContent : "")}</span>${CARET}`;
      btn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); open && open.btn === btn ? close() : show(btn, sel); });
      btn.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); show(btn, sel); } });
      sel.after(btn);
    });
  }
  addEventListener("scroll", (e) => { if (open && !open.list.contains(e.target)) close(); }, true);
  addEventListener("resize", () => close());
  addEventListener("hashchange", () => close());
  document.addEventListener("click", (e) => { if (open && !open.list.contains(e.target) && e.target !== open.btn) close(); }, true);
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; dress(document); }); }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("DOMContentLoaded", () => dress(document)); dress(document);
})();

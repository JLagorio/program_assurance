// Program Assurance v2 · the Controls list, from Joe's comments (Dec 4):
// - Completion: the Controls satisfied block filters the list to the satisfied controls, as the three measures filter to theirs;
// - Baseline: a layer opens a dialog of what it tailored in and out, with Show in the list (the old click) as its primary;
// - Display: a round button beside More that groups the rows by control family and sets the row height.
(function () {
  const PA = window.PA; if (!PA) return;
  const K = () => PA.v3k, C = () => PA.v3c;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const FAM = { AC: "Access Control", AT: "Awareness and Training", AU: "Audit and Accountability", CA: "Assessment, Authorization, and Monitoring", CM: "Configuration Management", CP: "Contingency Planning", IA: "Identification and Authentication", IR: "Incident Response", MA: "Maintenance", MP: "Media Protection", PE: "Physical and Environmental Protection", PL: "Planning", PM: "Program Management", PS: "Personnel Security", PT: "PII Processing and Transparency", RA: "Risk Assessment", SA: "System and Services Acquisition", SC: "System and Communications Protection", SI: "System and Information Integrity", SR: "Supply Chain Risk Management" };
  const pref = (k, d) => { try { const v = localStorage.getItem("hb.ctl." + k); return v == null ? d : v; } catch (e) { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem("hb.ctl." + k, v); } catch (e) {} };
  const onList = () => document.querySelector('#main .k3-tools[data-k3-list="controls"]');
  const GRPI = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2.5 3.5h11M5 6.5h8.5M5 9.5h8.5M2.5 12.5h11"/></svg>';
  const CHEV = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5"/></svg>';
  const DISP = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 4.5h10M3 8h10M3 11.5h10"/><circle cx="6" cy="4.5" r="1.4" fill="#fff"/><circle cx="10.5" cy="8" r="1.4" fill="#fff"/><circle cx="7" cy="11.5" r="1.4" fill="#fff"/></svg>';

  const openSet = () => new Set(pref("open", "").split(",").filter(Boolean));
  const setOpen = (set) => setPref("open", [...set].join(","));
  // Ground support's page filters natively (sys.pick): the whole satisfied block is the click target and the standing filter is tinted.
  function markPicked() {
    const go = document.querySelector("#main .k3-comp .k3-comp-go[data-k3='sys.pick']"); if (!go) return;
    const f = (PA.v3k && PA.v3k.get("sys.f", "")) || "", m = go.closest(".k3-comp-m");
    m.classList.add("hb-click"); m.setAttribute("aria-pressed", String(f === "satisfied"));
    document.querySelectorAll("#main .k3-comp .k3-mini[data-k3='sys.pick']").forEach((b) => { let k = ""; try { k = JSON.parse(b.getAttribute("data-k3a")); } catch (e) {} b.setAttribute("aria-pressed", String(f === k)); });
  }
  let busy = false;
  function decorate() {
    markPicked();
    const tools = onList(); if (!tools || !document.querySelector('#main table[aria-label="Controls"], #main table[aria-label="Ground support controls"]')) return;
    busy = true;
    const v = (C() && C().view && C().view()) || {};
    // Completion: the main block is a button that filters to Satisfied, pressed while that filter stands.
    const comp = document.querySelector("#main .k3-comp .k3-comp-m");
    if (comp && !comp.querySelector(".k3-comp-go")) {
      const on = v.status === "satisfied";
      comp.setAttribute("role", "button"); comp.tabIndex = 0; comp.classList.add("hb-click");
      comp.setAttribute("data-k3", "k3c.f.status"); comp.setAttribute("data-k3a", JSON.stringify(on ? "" : "satisfied"));
      comp.setAttribute("aria-pressed", String(on)); comp.title = on ? "Show every control" : "Show the satisfied controls";
      const MINI = { req: "has_req", ev: "has_ev", assessed: "assessed" };
      document.querySelectorAll("#main .k3-comp .k3-mini").forEach((b) => { let k = ""; try { k = JSON.parse(b.getAttribute("data-k3a")); } catch (e) {} b.setAttribute("aria-pressed", String(v.status === MINI[k])); });
    }
    // Display button
    const g0 = pref("group", "none"), GL = { none: "None", family: "Control family", status: "Status" };
    const right = tools.querySelector(".k3-tools-r"), host = right || tools.querySelector(".sx-tbl") || tools, lab = `<span class="hb-gb-l">Group by:</span> <b>${GL[g0] || "None"}</b>`;
    let gb = tools.querySelector("[data-hb-disp]");
    if (!gb) { host.insertAdjacentHTML(right ? "afterbegin" : "beforeend", `<button type="button" class="hb-gb" data-hb-disp aria-haspopup="dialog" aria-expanded="false">${GRPI}<span class="hb-gb-t"></span>${CHEV}</button>`); gb = tools.querySelector("[data-hb-disp]"); }
    gb.classList.toggle("on", g0 !== "none"); const gt = gb.querySelector(".hb-gb-t"); if (gt.innerHTML !== lab) gt.innerHTML = lab;
    // Group by family and row height on the table
    const t = document.querySelector('#main table[aria-label="Controls"], #main table[aria-label="Ground support controls"]');
    if (t && t.tBodies[0]) {
      t.classList.toggle("hb-dense", pref("dense", "0") === "1");
      const tb = t.tBodies[0];
      tb.querySelectorAll("tr.hb-grp").forEach((r) => r.remove());
      const gmode = pref("group", "none"), grouped = gmode === "family" || gmode === "status";
      t.classList.toggle("hb-grouped", grouped);
      const rows = [...tb.rows].filter((r) => r.getAttribute("data-id"));
      rows.forEach((r) => r.classList.remove("hb-gcol"));
      if (grouped) {
        const n = t.tHead ? t.tHead.rows[0].cells.length : 7, open = openSet();
        const stOf = (r) => (r.cells[1] ? r.cells[1].textContent.trim() : "") || "No status";
        const famOf = gmode === "status" ? stOf : (r) => (r.getAttribute("data-id") || "").split("@")[0].split("-")[0];
        if (gmode === "status") { const ORD = ["Not implemented", "No requirement", "No evidence", "Not assessed", "To reassess", "Other than satisfied", "Partially satisfied", "Satisfied"], rk = (r) => { const i = ORD.indexOf(stOf(r)); return i < 0 ? 50 : i; };
          rows.map((r, i) => [r, i]).sort((a, b) => rk(a[0]) - rk(b[0]) || a[1] - b[1]).forEach(([r], i) => { rows[i] = r; tb.appendChild(r); }); }
        const stat = {}; rows.forEach((r) => { const f = famOf(r), s = (stat[f] = stat[f] || { n: 0, sat: 0 }); s.n++; if ((r.cells[1] && r.cells[1].textContent.trim()) === "Satisfied") s.sat++; });
        let last = null;
        rows.forEach((r) => { const f = famOf(r), on = open.has(f); r.classList.toggle("hb-gcol", !on); if (f === last) return; last = f;
          const s = stat[f], pct = Math.round((s.sat / s.n) * 100);
          r.insertAdjacentHTML("beforebegin", `<tr class="hb-grp"><td colspan="${n}"><button type="button" class="hb-grp-b" data-hb-fam="${esc(f)}" aria-expanded="${on}"><svg class="hb-grp-c" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>${gmode === "status" ? `<span class="hb-grp-n">${esc(f)}</span>` : `<b>${esc(f)}</b><span class="hb-grp-n">${esc(FAM[f] || "")}</span>`}<em class="num">${s.n} ${s.n === 1 ? "control" : "controls"}</em><span class="hb-grp-s"${gmode === "status" ? " hidden" : ""}><span class="hb-grp-bar"><i style="width:${pct}%"></i></span><span class="num">${s.sat} satisfied</span></span></button></td></tr>`); });
      }
    }
    busy = false;
  }

  // Display popover
  function popover(btn) {
    closePop();
    const g = pref("group", "none"), d = pref("dense", "0");
    const opt = (name, val, cur, label) => `<label class="hb-dp-o"><input type="radio" name="${name}" value="${val}"${cur === val ? " checked" : ""}> ${label}</label>`;
    const el = document.createElement("div");
    el.className = "hb-dp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Display options");
    el.innerHTML = `<div class="hb-dp-h">Group by</div>${opt("hbg", "none", g, "No grouping")}${opt("hbg", "family", g, "Control family")}${opt("hbg", "status", g, "Status")}${g !== "none" ? `<div class="hb-dp-a"><button type="button" data-hb-gall="1">Expand all</button><button type="button" data-hb-gall="0">Collapse all</button></div>` : ""}<div class="hb-dp-h">Row height</div>${opt("hbd", "0", d, "Comfortable")}${opt("hbd", "1", d, "Compact")}`;
    document.body.appendChild(el);
    const r = btn.getBoundingClientRect();
    el.style.top = r.bottom + 8 + "px"; el.style.left = Math.max(8, Math.min(r.left, innerWidth - el.offsetWidth - 8)) + "px";
    btn.setAttribute("aria-expanded", "true");
    el.addEventListener("change", (e) => { const i = e.target; if (i.name === "hbg") { setPref("group", i.value); setPref("open", ""); const b = document.querySelector("[data-hb-disp]"); try { K().redraw(); } catch (x) {} setTimeout(() => { const nb = document.querySelector("[data-hb-disp]"); if (nb) popover(nb); }, 30); return; } if (i.name === "hbd") setPref("dense", i.value); decorate(); });
    (el.querySelector("input:checked") || el.querySelector("input")).focus();
  }
  function closePop() { document.querySelectorAll(".hb-dp").forEach((p) => p.remove()); document.querySelectorAll("[data-hb-disp]").forEach((b) => b.setAttribute("aria-expanded", "false")); }

  // Layer dialog
  let pass = false;
  function layerDialog(btn) {
    let key = ""; try { key = JSON.parse(btn.getAttribute("data-k3a")); } catch (e) { return false; }
    const m = C() && C().model && C().model(); if (!m) return false;
    const row = m.rows.find((r) => r.key === key); if (!row) return false;
    let titles = new Map(); try { titles = C().ref().titles || titles; } catch (e) {}
    const title = (c) => { const t = titles.get(c); if (t) return t; const p = /^(.*)\(\d+\)$/.exec(c); return p ? titles.get(p[1]) || "" : ""; };
    const list = (codes) => codes.length ? `<ul class="hb-ly-l">${codes.map((c) => `<li><b>${esc(c)}</b><span>${esc(title(c))}</span></li>`).join("")}</ul>` : `<p class="k3-muted">None.</p>`;
    const base = key === "high", i = m.rows.indexOf(row), before = i > 0 ? m.rows[i - 1].count : 0;
    const sum = !row.on ? `${esc(row.name)} is not applied, so it changes nothing.` : base ? `${esc(row.name)} is the reference baseline: it selects ${row.added.length.toLocaleString()} controls.` : `${esc(row.name)} took the baseline from ${before.toLocaleString()} to ${row.count.toLocaleString()} controls.`;
    const tabs = base ? `<h5 class="hb-ly-h">Selected <span class="num">${row.added.length}</span></h5>${list(row.added)}`
      : `<h5 class="hb-ly-h">Tailored in <span class="num">${row.added.length}</span></h5>${list(row.added)}<h5 class="hb-ly-h">Tailored out <span class="num">${row.removed.length}</span></h5>${list(row.removed)}`;
    K().dialog({ title: row.name, wide: true, cancel: "Close", submit: row.added.length ? "Show in the list" : false,
      body: `<p class="hb-ly-s">${sum}</p><label class="k3-search wide"><span class="k3-sr">Find a control</span><input type="search" placeholder="Find a control" data-hb-lyq autocomplete="off"></label><div class="hb-ly">${tabs}</div>`,
      onOk: () => { pass = true; const b = document.querySelector(`#main .k3c-ly[data-k3='k3c.layer'][data-k3a='${JSON.stringify(key)}']`); if (b) b.click(); pass = false; } });
    return true;
  }

  window.addEventListener("click", (e) => {
    const ly = e.target.closest && e.target.closest("#main .k3c-ly[data-k3='k3c.layer']");
    if (ly && !pass && layerDialog(ly)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const gb = e.target.closest && e.target.closest("[data-hb-fam]");
    if (gb) { e.preventDefault(); const o = openSet(), f = gb.getAttribute("data-hb-fam"); if (o.has(f)) o.delete(f); else o.add(f); setOpen(o); decorate(); const again = document.querySelector(`[data-hb-fam="${f}"]`); if (again) again.focus(); return; }
    const ga = e.target.closest && e.target.closest("[data-hb-gall]");
    if (ga) { e.preventDefault(); const all = ga.dataset.hbGall === "1" ? [...document.querySelectorAll("[data-hb-fam]")].map((b) => b.getAttribute("data-hb-fam")) : []; setOpen(new Set(all)); decorate(); return; }
    const d = e.target.closest && e.target.closest("[data-hb-disp]");
    if (d) { e.preventDefault(); if (d.getAttribute("aria-expanded") === "true") closePop(); else popover(d); return; }
    if (!(e.target.closest && e.target.closest(".hb-dp"))) closePop();
    const blk = e.target.closest && e.target.closest("#main .k3-comp-m.hb-click");
    if (blk && !e.target.closest(".k3-comp-go")) { const go = blk.querySelector(".k3-comp-go"); if (go) { e.preventDefault(); e.stopImmediatePropagation(); go.click(); return; } }
    const f = e.target.closest && e.target.closest("#main .k3-comp .k3-comp-m, #main .k3-comp .k3-mini");
    if (f) setTimeout(() => { const m = document.getElementById("main"), t = m && m.querySelector('.k3-tools[data-k3-list="controls"]'); if (t) m.scrollTo({ top: Math.max(0, t.offsetTop - 16), behavior: "smooth" }); }, 60);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { const open = document.querySelector("[data-hb-disp][aria-expanded='true']"); closePop(); if (open) open.focus(); }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("#main .k3-comp-m.hb-click")) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener("input", (e) => {
    if (!e.target.matches || !e.target.matches("[data-hb-lyq]")) return;
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll("#modal .hb-ly-l li").forEach((li) => { li.hidden = !!q && !li.textContent.toLowerCase().includes(q); });
  });
  // decorate() changes Main itself, so the observer is off while it runs and what it recorded is dropped.
  let mo = null, raf = 0;
  const watch = () => { const m = document.getElementById("main"); if (m && mo) mo.observe(m, { childList: true, subtree: true }); };
  const decorate0 = decorate;
  decorate = function () { if (mo) mo.disconnect(); try { decorate0(); } finally { if (mo) { mo.takeRecords(); watch(); } } };
  mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; decorate(); }); });
  const start = () => { const m = document.getElementById("main"); if (!m) return setTimeout(start, 200); decorate(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

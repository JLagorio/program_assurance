// Program Assurance v2 · a hub look (Dec 4 2026, after Joe's Zoom Hub screenshots). Marks the page for mod-zzzzzzzzz-hub.css,
// adds a round New button beside the mark, and opens Home with a centred ask box and a row of tools above the page as it was.
(function () {
  const PA = window.PA, V3 = PA && PA.v3;
  if (!PA) return;
  document.documentElement.classList.add("hub");
  const esc = PA.h && PA.h.esc ? PA.h.esc : (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I = {
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>',
    up: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4"/></svg>',
    filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3h11L9.5 8v4.5l-3 1V8z"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/></svg>',
    doc: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5h6M5 8h6M5 11h4"/></svg>',
    prog: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5l5 2v4c0 2.8-2 4.6-5 5.5-3-.9-5-2.7-5-5.5v-4z"/></svg>',
    clip: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4.5 5.5 9a1.6 1.6 0 0 0 2.3 2.3L12.5 6.6a3 3 0 0 0-4.3-4.3L3.6 7"/></svg>',
    check: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>',
    warn: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 2.5 13h11zM8 7v3"/></svg>',
    flag: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14V2.5M4 3h7.5l-1.5 3 1.5 3H4"/></svg>',
    seal: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="7" r="4"/><path d="M6 10.5 5 14l3-1.5 3 1.5-1-3.5"/></svg>',
  };
  // The tools Home offers, each a place a reader starts work. Colours are flat fields, one a tool.
  const TOOLS = [
    ["Program", "program-new", "#0b5cff", I.prog], ["Requirements", "requirements", "#7a4dff", I.doc], ["Evidence", "evidence", "#0f9d6b", I.clip],
    ["Assessments", "assessments", "#e0532f", I.check], ["Findings", "findings", "#d6336c", I.flag], ["Risks", "risks", "#f28c00", I.warn], ["Authorization", "authorization", "#1c7ed6", I.seal],
  ];
  const tool = ([l, r, c, ic]) => `<a class="hb-tool" href="#${esc(r)}"><i><b style="background:${c}">${ic}</b></i>${esc(l)}</a>`;
  const hero = () => `<section class="hb-hero" aria-label="Start">
      <h1>What do you want to work on?</h1>
      <form class="hb-ask" data-hb-ask>
        <label class="k3-sr" for="hb-q">Search or ask</label>
        <textarea id="hb-q" rows="2" placeholder="Find a control, a requirement, a finding or a program…"></textarea>
        <div class="hb-ask-row">
          <button type="button" class="hb-chipb" data-go="portfolio">${I.filter}All programs</button>
          <button type="button" class="hb-chipb" data-go="frameworks">${I.grid}Library</button>
          <span class="sp"></span>
          <button type="submit" class="hb-go" aria-label="Search">${I.up}</button>
        </div>
      </form>
      <nav class="hb-tools" aria-label="Tools">${TOOLS.map(tool).join("")}</nav>
    </section><div class="hb-home-sep"></div>`;

  if (V3) V3.S("home", (orig) => {
    const html = String(orig() || "");
    const t = document.createElement("template"); t.innerHTML = html;
    const m = t.content.querySelector(".main");
    if (!m) return hero() + html;
    m.classList.add("hb-home");
    const ph = m.querySelector(":scope > .ph"); if (ph) ph.remove(); // the ask box and New stand in for the title row
    m.insertAdjacentHTML("afterbegin", hero());
    return t.innerHTML;
  });

  // The ask box opens the app's search with what was typed.
  function openSearch(q) {
    const sb = document.querySelector("#proto .top .search"); if (!sb) return;
    sb.click();
    setTimeout(() => { const inp = document.querySelector('[role="dialog"] input[type="search"], [role="dialog"] input[type="text"], .v8w-k input, dialog input'); if (inp) { inp.focus(); inp.value = q; inp.dispatchEvent(new Event("input", { bubbles: true })); } }, 60);
  }
  document.addEventListener("submit", (e) => { const f = e.target.closest && e.target.closest("[data-hb-ask]"); if (!f) return; e.preventDefault(); openSearch(f.querySelector("textarea").value.trim()); });
  document.addEventListener("keydown", (e) => { if (e.key !== "Enter" || e.shiftKey) return; const ta = e.target.closest && e.target.closest("[data-hb-ask] textarea"); if (!ta) return; e.preventDefault(); openSearch(ta.value.trim()); });
  document.addEventListener("input", (e) => { const ta = e.target.closest && e.target.closest("[data-hb-ask] textarea"); if (ta) ta.closest("[data-hb-ask]").classList.toggle("has", !!ta.value.trim()); });

  // A round New button beside the mark, as a hub has: it opens a short menu of what can be created or started.
  const NEW = [["Create program", "program-new"], ["Create requirement", "requirements"], ["Add evidence", "evidence"], ["Plan an assessment", "assessments"], ["Create risk", "risks"]];
  function addNew() {
    const brand = document.querySelector("#proto .top .sx-brand"); if (!brand || document.querySelector(".hb-new")) return;
    brand.insertAdjacentHTML("afterend", `<span class="hb-neww" style="position:relative"><button type="button" class="hb-new" aria-label="New" aria-haspopup="menu" aria-expanded="false">${I.plus}</button><div class="hb-nm" role="menu" hidden>${NEW.map(([l, r]) => `<a role="menuitem" href="#${r}">${esc(l)}</a>`).join("")}</div></span>`);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".hb-new"), m = document.querySelector(".hb-nm");
    if (b && m) { const open = m.hidden; m.hidden = !open; b.setAttribute("aria-expanded", String(open)); if (open) { const a = m.querySelector("a"); if (a) a.focus(); } return; }
    if (m && !m.hidden && !(e.target.closest && e.target.closest(".hb-nm"))) { m.hidden = true; const nb = document.querySelector(".hb-new"); if (nb) nb.setAttribute("aria-expanded", "false"); }
    if (m && e.target.closest && e.target.closest(".hb-nm a")) { m.hidden = true; }
  });
  document.addEventListener("keydown", (e) => { const m = document.querySelector(".hb-nm"); if (e.key === "Escape" && m && !m.hidden) { m.hidden = true; const nb = document.querySelector(".hb-new"); if (nb) { nb.setAttribute("aria-expanded", "false"); nb.focus(); } } });
  const tick = () => addNew();
  if (V3 && V3.ready) V3.ready(tick); setTimeout(tick, 0); setTimeout(tick, 400); window.addEventListener("hashchange", () => setTimeout(tick, 0));
})();

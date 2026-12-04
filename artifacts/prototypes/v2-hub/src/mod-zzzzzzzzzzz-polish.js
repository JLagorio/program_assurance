// Program Assurance v2 · a program's key facts as labelled fields under its title (Joe, Dec 4). The facts are the program's own,
// as its Details rail records them; the code and the authorization move out of the title row into the fields.
(function () {
  const PA = window.PA, V3 = PA && PA.v3;
  if (!V3) return;
  const esc = PA.h.esc;
  // The program's systems as a related card at the top of the rail, above Details (Joe, Dec 4: two rows felt odd as a full table).
  // Each system keeps its table row's opener; the facts are the row's own cells.
  const systemsCard = (root) => {
    const table = root.querySelector('section.k3-sec table[aria-label="Systems"]'), rail = root.querySelector(".k3-aside-s");
    if (!table || !rail) return;
    const sec = table.closest("section"), add = sec.querySelector(".k3-sec-a .btn");
    const items = [...table.querySelectorAll("tbody tr")].map((tr) => {
      const c = [...tr.children].map((td) => td.innerHTML), txt = [...tr.children].map((td) => td.textContent.trim());
      const pct = parseInt(txt[3], 10) || 0;
      return `<button type="button" class="hb-sys" data-k3="${esc(tr.getAttribute("data-k3") || "")}" data-k3a="${esc(tr.getAttribute("data-k3a") || "")}">
        <span class="hb-sys-t"><b>${esc(txt[0])}</b></span>
        <span class="hb-sys-m">${esc(txt[1])} impact · ${esc(txt[2])} controls</span>
        <span class="hb-sys-b"><span class="hb-sys-bar"><i style="width:${pct}%"></i></span><span class="num">${pct}% satisfied</span></span>
        <span class="hb-sys-a">${c[4]}<span class="hb-sys-m">until ${esc(txt[5])}</span></span></button>`;
    }).join("");
    rail.insertAdjacentHTML("afterbegin", `<section class="k3-card hb-syscard"><div class="k3-sec-h"><h2 class="k3-card-t">Systems<span class="k3-ct num">${table.querySelectorAll("tbody tr").length}</span></h2>${add ? add.outerHTML : ""}</div><div class="hb-sys-l">${items}</div></section>`);
    sec.remove();
  };
  // The same header card on Overview, Team and Activity, so it holds still as the tab changes (Joe, Dec 4)
  const withFacts = (orig) => {
    const html = String(orig() || "");
    if (!V3.wsx || !V3.wsx()) return html;
    const t = document.createElement("template"); t.innerHTML = html;
    addFacts(t.content);
    systemsCard(t.content);
    // The Team tab is the team's one home; the rail does not repeat it (Joe, Dec 4)
    t.content.querySelectorAll(".k3-aside-s > section").forEach((sec) => { const h = sec.querySelector("h2, h3, .k3-card-t"); if (h && h.textContent.replace(/\d+$/, "").trim() === "Team") sec.remove(); });
    return t.innerHTML;
  };
  function addFacts(root) {
    const head = root.querySelector(".k3-head"); if (!head || head.querySelector(".hb-facts")) return;
    const code = head.querySelector(".k3-head-t .k3-code"), chip = head.querySelector(".k3-head-t .k3o-chip");
    const ato = chip ? chip.outerHTML : "";
    if (code) code.remove(); if (chip) chip.remove();
    const F = [
      ["Program", esc("PRG-1090")],
      ["Phase", "TMRR · Increment 2"],
      ["Impact", "High"],
      ["Authorization", ato || "ATO with conditions"],
      ["Authorized until", "Sep 17, 2029"],
      ["Next gate", `<a href="#lifecycle">PDR · Nov 24</a>`],
      ["Authorizing official", "R. Calloway"],
    ];
    head.insertAdjacentHTML("beforeend", `<dl class="hb-facts">${F.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${v}</dd></div>`).join("")}</dl>`);
  }
  V3.S("overview", withFacts);
  // Team and Activity are re-wrapped by the overview module whenever their screen changes, so their header is finished on the page.
  const SAME = /^overview-(team|activity)/;
  let fmo = null;
  const finish = () => { const m = document.getElementById("main"); if (!m || !SAME.test((location.hash || "").slice(1)) || !V3.wsx || !V3.wsx()) return; if (fmo) fmo.disconnect(); try { addFacts(m); } finally { if (fmo) { fmo.takeRecords(); fmo.observe(m, { childList: true, subtree: true }); } } };
  const fstart = () => { const m = document.getElementById("main"); if (!m) return setTimeout(fstart, 200); fmo = new MutationObserver(finish); fmo.observe(m, { childList: true, subtree: true }); finish(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fstart); else fstart();
})();

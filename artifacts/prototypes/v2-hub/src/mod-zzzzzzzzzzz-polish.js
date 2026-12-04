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
  V3.S("overview", (orig) => {
    const html = String(orig() || "");
    if (!V3.wsx || !V3.wsx()) return html;
    const t = document.createElement("template"); t.innerHTML = html;
    const head = t.content.querySelector(".k3-head"); if (!head || head.querySelector(".hb-facts")) return t.innerHTML;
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
    systemsCard(t.content);
    return t.innerHTML;
  });
})();

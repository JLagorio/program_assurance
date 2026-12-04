// Program Assurance v2 · a program's key facts as labelled fields under its title (Joe, Dec 4). The facts are the program's own,
// as its Details rail records them; the code and the authorization move out of the title row into the fields.
(function () {
  const PA = window.PA, V3 = PA && PA.v3;
  if (!V3) return;
  const esc = PA.h.esc;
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
    return t.innerHTML;
  });
})();

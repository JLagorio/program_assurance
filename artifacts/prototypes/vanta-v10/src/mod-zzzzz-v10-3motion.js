// v10, second polish (1 Dec): one underline under each strip of tabs that slides from the tab you left to the tab you chose,
// even where choosing a tab draws the page again; and an icon beside each place in the navigation. Look: mod-zzzzz-v10-3motion.css.
(function () {
  const PA = window.PA; if (!PA) return;
  const last = {};
  const keyOf = (tl) => tl.getAttribute("aria-label") || [...tl.querySelectorAll(".k3-tab, .ak-tab")].map((t) => t.textContent.trim().replace(/\d+$/, "")).join("|");
  function ink(tl) {
    const on = tl.querySelector(".k3-tab.on, .ak-tab.on, .ak-tab[aria-selected='true']"); if (!on) return;
    let i = tl.querySelector(":scope > .v10-ink"), fresh = false;
    if (!i) { i = document.createElement("i"); i.className = "v10-ink"; i.setAttribute("aria-hidden", "true"); tl.classList.add("v10-tl"); tl.append(i); fresh = true; }
    const x = on.offsetLeft, w = on.offsetWidth, k = keyOf(tl), was = last[k];
    if (fresh) {
      i.classList.add("v10-still");
      i.style.setProperty("--x", (was ? was.x : x) + "px"); i.style.setProperty("--w", (was ? was.w : w) + "px");
      void i.offsetWidth; i.classList.remove("v10-still");
    }
    i.style.setProperty("--x", x + "px"); i.style.setProperty("--w", w + "px");
    last[k] = { x, w };
  }
  const ICON = {
    home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
    "my-work": "M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
    "review-queue": "M3 17l2 2 4-4 M3 7l2 2 4-4 M13 6h8 M13 12h8 M13 18h8",
    "after-getting-started": "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z M4 22v-7",
    portfolio: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    products: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12",
    frameworks: "M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z",
    "ai-drafts-runs": "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z",
    study: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01",
    deadlines: "M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6",
    overview: "M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z",
    system: "M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M19 9h3 M19 15h3 M2 9h3 M2 15h3",
    controls: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    requirements: "M8 6h13 M8 12h13 M8 18h13 M3.5 6h.01 M3.5 12h.01 M3.5 18h.01",
    evidence: "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
    documents: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
    assessments: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M9 2h6v4H9z M9 14l2 2 4-4",
    findings: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 8v4 M12 16h.01",
    risks: "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01",
    authorization: "M9 12l2 2 4-4 M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z",
    sub: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  };
  const svg = (d) => `<svg class="v10-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  function icons(nav) {
    nav.querySelectorAll(".item:not(.v10-has)").forEach((a) => {
      if (a.querySelector(".ak-donut")) { a.classList.add("v10-has"); return; }
      const r = (a.getAttribute("href") || "").slice(1), d = ICON[r] || (a.classList.contains("v3n-sub") ? ICON.sub : null);
      a.classList.add("v10-has"); if (d) a.insertAdjacentHTML("afterbegin", svg(d));
    });
  }
  let queued = false;
  function sweep() {
    queued = false;
    document.querySelectorAll(".k3-tabs, .ak-tabs").forEach(ink);
    const nav = document.getElementById("nav"); if (nav) icons(nav);
  }
  const kick = () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } };
  new MutationObserver(kick).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-selected"] });
  addEventListener("resize", kick);
  kick();
})();

// v10: the app as Joe picked it on the Board. This copy always draws V3 (the arrangement the Board's picks were made on) in
// the light theme; v2 and the V3 switch are gone from the top bar. The look is mod-zzzzz-v10-0look.css.
(function () {
  const PA = window.PA; if (!PA) return;
  try { sessionStorage.setItem("pa-v3", "1"); } catch (e) { /* private mode: set() below still turns it on */ }
  if (PA.v3 && PA.v3.set && !PA.v3.on()) { try { PA.v3.set(true, { redraw: false }); } catch (e) { /* drawn on start */ } }
  document.documentElement.setAttribute("data-theme", "light");
  document.documentElement.setAttribute("data-v10", "");
})();

// Review all can open a screen as v2 drew it (PA.v3.set(false) in mod-zzzz-v6-review.js). That is for the one page it opens:
// once the reader moves to another page, v10 draws V3 again, since the top bar here has no switch back.
(function () {
  const PA = window.PA; if (!PA || !PA.v3 || !PA.v3.set) return;
  const set = PA.v3.set; let v2at = null;
  const page = () => (location.hash || "").slice(1);
  // The v2 page is the one the hash moves to next, or this one where it is refreshed in place.
  PA.v3.set = function (on) { v2at = on ? null : ""; if (!on) setTimeout(() => { if (v2at === "") v2at = page(); }, 300); return set.apply(this, arguments); };
  addEventListener("hashchange", () => {
    if (PA.v3.on() || v2at === null) return;
    if (v2at === "") { v2at = page(); return; }
    if (v2at === page()) return;
    v2at = null; set.call(PA.v3, true);
  });
})();

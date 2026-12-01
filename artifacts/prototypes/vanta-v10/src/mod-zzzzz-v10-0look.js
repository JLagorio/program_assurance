// v10: the app as Joe picked it on the Board. This copy always draws V3 (the arrangement the Board's picks were made on) in
// the light theme; v2 and the V3 switch are gone from the top bar. The look is mod-zzzzz-v10-0look.css.
(function () {
  const PA = window.PA; if (!PA) return;
  try { sessionStorage.setItem("pa-v3", "1"); } catch (e) { /* private mode: set() below still turns it on */ }
  if (PA.v3 && PA.v3.set && !PA.v3.on()) { try { PA.v3.set(true, { redraw: false }); } catch (e) { /* drawn on start */ } }
  document.documentElement.setAttribute("data-theme", "light");
  document.documentElement.setAttribute("data-v10", "");
})();

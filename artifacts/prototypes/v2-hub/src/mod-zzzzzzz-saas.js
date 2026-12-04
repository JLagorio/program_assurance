// Program Assurance · v3 SaaS edition: the finishing layer over V3 (mod-zzzzzzz-saas.css holds the look).
// V3 is the only version here: no version bar, no v2 switch, no compare drawer, no About study pages.
// This module adds the app chrome and the behaviour a production app has, without changing any screen's data:
//   · top bar: product mark, help menu, account menu
//   · filter selects in every list toolbar become dropdowns (search, counts, check, clear), driving the same <select>
//   · route progress bar and page fade, current-row marking while a preview is open
//   · tooltips for every titled control, toasts with a close button
//   · keyboard: / search the list, ? shortcuts, g then a letter to jump, Esc closes what is open
(function () {
  const PA = window.PA; if (!PA || !PA.v3) return;
  const doc = document, root = doc.documentElement;
  root.classList.add("saas"); root.setAttribute("data-theme", "light");
  try { sessionStorage.setItem("pa-v3", "1"); sessionStorage.removeItem("pa-ver"); } catch (e) { /* private mode */ }
  if (!PA.v3.on()) PA.v3.set(true, { redraw: false });
  doc.title = "Program Assurance";

  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const svg = (d, w = 16, sw = 1.6) => `<svg width="${w}" height="${w}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    help: "M8 14.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13zM6.2 6.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M8 11.6h.01",
    chev: "M4 6l4 4 4-4", check: "M3.5 8.5l3 3 6-7", x: "M4.5 4.5l7 7M11.5 4.5l-7 7", plus: "M8 3.5v9M3.5 8h9",
    kbd: "M2 4.5h12v7H2zM4.5 7h.01M7 7h.01M9.5 7h.01M12 7h.01M5 9.3h6", search: "M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM14 14l-3.5-3.5",
    rocket: "M8 2.5a5.5 5.5 0 1 0 5.5 5.5M8 2.5V8h5.5", bell: "M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14h3",
    gear: "M8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM6.9 1.8h2.2l.3 1.7 1.3.6 1.4-1 1.6 1.6-1 1.4.6 1.3 1.7.3v2.2l-1.7.3-.6 1.3 1 1.4-1.6 1.6-1.4-1-1.3.6-.3 1.7H6.9l-.3-1.7-1.3-.6-1.4 1-1.6-1.6 1-1.4-.6-1.3-1.7-.3V6.9l1.7-.3.6-1.3-1-1.4 1.6-1.6 1.4 1 1.3-.6z",
    lock: "M4 7.5h8v6H4zM5.7 7.5V5.6a2.3 2.3 0 0 1 4.6 0v1.9", out: "M6 2.5H3v11h3M10.5 5l3 3-3 3M13.5 8H6.5", list: "M2.5 9.5h3l1 2h3l1-2h3M3 4h10l1 5.5V13H2V9.5z",
    log: "M3 3h10M3 6.5h10M3 10h6M3 13.5h8",
  };
  const LOGO = `<svg class="lm" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="sxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a7fe8"/><stop offset="1" stop-color="#0050a8"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#sxg)"/><path d="M16 6.5l8 3v6.2c0 4.7-3.3 8.4-8 9.8-4.7-1.4-8-5.1-8-9.8V9.5z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M12.4 16.2l2.6 2.6 4.8-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25.5" cy="6.5" r="4" fill="#f28c00" stroke="#fff" stroke-width="1.6"/></svg>`;
  const ME = { ini: "IS", name: "Ingrid Solberg", role: "ISSE · WS-X90" };

  // ——— Popover helper ———
  let openPop = null;
  function closePop(focusBack) {
    if (!openPop) return;
    const { el, btn, onClose } = openPop; openPop = null;
    el.remove(); if (btn) btn.setAttribute("aria-expanded", "false");
    if (onClose) onClose();
    if (focusBack && btn && btn.isConnected) btn.focus();
  }
  function place(el, btn, align) {
    const r = btn.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    let left = align === "end" ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, innerWidth - w - 8));
    let top = r.bottom + 6; if (top + h > innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    el.style.left = left + "px"; el.style.top = top + "px";
  }
  function pop(btn, html, opts = {}) {
    const same = openPop && openPop.btn === btn; closePop(); if (same) return null;
    const el = doc.createElement("div"); el.className = "sx-pop " + (opts.cls || ""); el.innerHTML = html;
    if (opts.role) el.setAttribute("role", opts.role);
    if (opts.label) el.setAttribute("aria-label", opts.label);
    doc.body.appendChild(el); place(el, btn, opts.align);
    btn.setAttribute("aria-expanded", "true");
    openPop = { el, btn, onClose: opts.onClose, align: opts.align };
    return el;
  }
  doc.addEventListener("pointerdown", (e) => {
    if (openPop && !openPop.el.contains(e.target) && !openPop.btn.contains(e.target)) closePop();
    // the kit's <details> menus close when the reader clicks elsewhere
    doc.querySelectorAll("details.k3-menu[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  }, true);
  addEventListener("resize", () => closePop());
  doc.addEventListener("scroll", (e) => { if (openPop && !openPop.el.contains(e.target)) { const b = openPop.btn; if (b.isConnected) place(openPop.el, b, openPop.align); else closePop(); } }, true);

  // ——— Top bar ———
  function menuItems(items) {
    return items.map((it) => it === "-" ? '<div class="sx-msep" role="separator"></div>'
      : it.group ? `<div class="sx-mgroup">${esc(it.group)}</div>`
      : `<${it.href ? `a href="${esc(it.href)}"` : 'button type="button"'} class="sx-mi" role="menuitem"${it.act ? ` data-sx-act="${it.act}"` : ""}>${svg(I[it.icon] || I.list)}<span>${esc(it.label)}</span>${it.right ? `<span class="sx-mi-r">${esc(it.right)}</span>` : ""}</${it.href ? "a" : "button"}>`).join("");
  }
  function menuKeys(el) {
    const items = () => [...el.querySelectorAll(".sx-mi")];
    el.addEventListener("keydown", (e) => {
      const L = items(), i = L.indexOf(doc.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (L[i + 1] || L[0]).focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); (L[i - 1] || L[L.length - 1]).focus(); }
    });
    el.addEventListener("click", (e) => { const m = e.target.closest(".sx-mi"); if (!m) return; const a = m.dataset.sxAct; closePop(); if (a) ACTS[a](); });
    const f = items()[0]; if (f) f.focus();
  }
  const ACTS = {
    keys: () => showKeys(),
    search: () => { const s = doc.querySelector("#proto .top .search"); if (s) s.click(); },
    signout: () => PA.v2 && PA.v2.toast("Signed out of the demo workspace. Your session continues."),
  };
  function topbar() {
    const top = doc.querySelector("#proto .top"); if (!top || top.dataset.sx) return;
    top.dataset.sx = "1";
    const tile = top.querySelector(".tile");
    const brand = doc.createElement("a"); brand.className = "sx-brand"; brand.href = "#home"; brand.setAttribute("aria-label", "Program Assurance home");
    brand.innerHTML = `${LOGO}<b>Program Assurance</b>`;
    if (tile) tile.after(brand); else top.prepend(brand);
    const help = doc.createElement("button"); help.type = "button"; help.className = "sx-iconbtn"; help.setAttribute("aria-label", "Help"); help.setAttribute("aria-haspopup", "menu"); help.setAttribute("aria-expanded", "false"); help.title = "Help";
    help.innerHTML = svg(I.help, 19, 1.5);
    const me = doc.createElement("button"); me.type = "button"; me.className = "sx-me"; me.setAttribute("aria-haspopup", "menu"); me.setAttribute("aria-expanded", "false"); me.setAttribute("aria-label", `Account: ${ME.name}`);
    me.innerHTML = `<span class="sx-av">${ME.ini}</span><span class="sx-meta">${esc(ME.name)}<small>${esc(ME.role)}</small></span>${svg(I.chev, 14, 1.8).replace("<svg", '<svg class="sx-caret"')}`;
    const av = top.querySelector(".avatar");
    if (av) { av.before(help); av.before(me); } else { top.append(help); top.append(me); }
    help.addEventListener("click", () => {
      const el = pop(help, menuItems([
        { label: "Search everything", icon: "search", act: "search", right: "⌘K" },
        { label: "Keyboard shortcuts", icon: "kbd", act: "keys", right: "?" },
        { label: "Getting started", icon: "rocket", href: "#getting-started" },
        "-", { label: "Event log", icon: "log", href: "#event-log" },
      ]), { role: "menu", label: "Help", align: "end" });
      if (el) menuKeys(el);
    });
    me.addEventListener("click", () => {
      const el = pop(me, `<div class="sx-ph"><span class="sx-av">${ME.ini}</span><div><b>${esc(ME.name)}</b><small>${esc(ME.role)}</small></div></div>` + menuItems([
        { label: "My work", icon: "list", href: "#my-work" },
        { label: "Notifications", icon: "bell", href: "#notifications" },
        { label: "Roles & permissions", icon: "lock", href: "#permissions" },
        { label: "Workspace settings", icon: "gear", href: "#deadlines" },
        "-", { label: "Sign out", icon: "out", act: "signout" },
      ]), { role: "menu", label: "Account", align: "end", cls: "sx-acct" });
      if (el) menuKeys(el);
    });
  }
  function sideNav() {
    const sw = doc.querySelector("#nav .pn-sw");
    if (sw && !sw.dataset.sxIni) {
      const b = sw.querySelector("b"), t = b ? b.textContent.trim() : "";
      sw.dataset.sxIni = (t.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "P").toUpperCase();
    }
  }

  // ——— Filter dropdowns over the kit's <select>s ———
  const COUNT = /\s+\((\d[\d,]*)\)\s*$/;
  function optParts(o) { const t = o.textContent.trim(), m = t.match(COUNT); return m ? [t.replace(COUNT, ""), m[1]] : [t, ""]; }
  function enhance(sel) {
    if (sel.classList.contains("sx-hid") || sel.multiple) return;
    const lab = sel.closest("label"), sr = lab && lab.querySelector(".k3-sr");
    const key = sel.getAttribute("aria-label") || (sr && sr.textContent.trim()) || "Filter";
    const o0 = sel.options[0], ph = o0 && optParts(o0)[0].toLowerCase() === key.toLowerCase();
    const b = doc.createElement("button"); b.type = "button"; b.className = "sx-dd";
    b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
    sel.classList.add("sx-hid"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    sel.after(b);
    const draw = () => {
      const i = sel.selectedIndex, o = sel.options[i], on = ph ? i > 0 : false;
      const v = o ? optParts(o)[0] : "";
      b.classList.toggle("on", on); b.classList.toggle("sx-solo", !ph);
      b.setAttribute("aria-label", on || !ph ? `${key}: ${v}` : key);
      b.innerHTML = on
        ? `<span class="sx-k">${esc(key)}</span><span class="sx-sep" aria-hidden="true"></span><span class="sx-v">${esc(v)}</span><span class="sx-x" data-sx-clear role="button" aria-label="Clear ${esc(key)}" title="Clear">${svg(I.x, 12, 2)}</span>`
        : ph ? `${svg(I.plus, 14, 1.8).replace("<svg", '<svg class="sx-plus"')}<span class="sx-v">${esc(key)}</span>`
        : `<span class="sx-v">${esc(v)}</span>${svg(I.chev, 14, 1.8)}`;
    };
    draw();
    const choose = (i) => {
      closePop(true);
      if (i === sel.selectedIndex) return;
      sel.selectedIndex = i; draw();
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    };
    b.addEventListener("click", (e) => {
      if (e.target.closest("[data-sx-clear]")) { e.stopPropagation(); choose(0); return; }
      const opts = [...sel.options].map((o, i) => ({ i, o, p: optParts(o) })).filter((x) => !(ph && x.i === 0) && !x.o.disabled);
      const searchable = opts.length > 8;
      const el = pop(b, `${searchable ? `<div class="sx-lb-s"><input type="text" class="sx-raw" placeholder="Search ${esc(key.toLowerCase())}" aria-label="Search ${esc(key)}" autocomplete="off"></div>` : ""}<div class="sx-lb-h">${esc(key)}</div><ul role="listbox" aria-label="${esc(key)}">${ph && sel.selectedIndex > 0 ? `<li role="option" class="sx-opt sx-reset" data-i="0" aria-selected="false">${svg(I.x, 16, 1.6).replace("<svg", '<svg class="sx-ck" style="visibility:visible;color:var(--ink-3)"')}Any ${esc(key.toLowerCase())}</li>` : ""}${opts.map((x) => `<li role="option" class="sx-opt" data-i="${x.i}" aria-selected="${x.i === sel.selectedIndex}">${svg(I.check, 16, 2).replace("<svg", '<svg class="sx-ck"')}<span>${esc(x.p[0])}</span>${x.p[1] ? `<span class="sx-oc">${esc(x.p[1])}</span>` : ""}</li>`).join("")}</ul><div class="sx-none" hidden>No matches</div>`, { cls: "sx-lb", label: key });
      if (!el) return;
      const ul = el.querySelector("ul"), inp = el.querySelector("input"), none = el.querySelector(".sx-none");
      const vis = () => [...ul.querySelectorAll(".sx-opt:not([hidden])")];
      let act = -1;
      const mark = (n) => { const L = vis(); L.forEach((x) => x.classList.remove("act")); act = Math.max(0, Math.min(n, L.length - 1)); if (L[act]) { L[act].classList.add("act"); L[act].scrollIntoView({ block: "nearest" }); } };
      const cur = vis().findIndex((x) => x.getAttribute("aria-selected") === "true"); mark(cur < 0 ? 0 : cur);
      ul.addEventListener("pointermove", (e) => { const li = e.target.closest(".sx-opt"); if (li) mark(vis().indexOf(li)); });
      ul.addEventListener("click", (e) => { const li = e.target.closest(".sx-opt"); if (li) choose(+li.dataset.i); });
      if (inp) inp.addEventListener("input", () => { const q = inp.value.trim().toLowerCase(); let n = 0; ul.querySelectorAll(".sx-opt").forEach((li) => { const hit = !q || li.textContent.toLowerCase().includes(q); li.hidden = !hit; if (hit) n++; }); none.hidden = n > 0; mark(0); });
      const keys = (e) => {
        const L = vis();
        if (e.key === "ArrowDown") { e.preventDefault(); mark(act + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); mark(act - 1); }
        else if (e.key === "Home" && !inp) { e.preventDefault(); mark(0); }
        else if (e.key === "End" && !inp) { e.preventDefault(); mark(L.length - 1); }
        else if (e.key === "Enter" || (e.key === " " && !inp)) { e.preventDefault(); if (L[act]) choose(+L[act].dataset.i); }
        else if (e.key === "Tab") closePop();
      };
      el.addEventListener("keydown", keys);
      el.tabIndex = -1;
      (inp || el).focus();
    });
    b.addEventListener("keydown", (e) => { if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !openPop) { e.preventDefault(); b.click(); } });
  }

  // ——— Tooltips ———
  const tip = doc.createElement("div"); tip.id = "sx-tip"; tip.setAttribute("role", "tooltip");
  let tipT = null, tipFor = null;
  function showTip(el) {
    const t = el.getAttribute("data-sx-tip"); if (!t) return;
    if (!tip.isConnected) doc.body.appendChild(tip);
    tip.textContent = t; tip.classList.remove("on");
    const r = el.getBoundingClientRect(); tip.style.left = "0px"; tip.style.top = "0px";
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let top = r.top - h - 8; if (top < 8) top = r.bottom + 8;
    tip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + "px"; tip.style.top = top + "px";
    requestAnimationFrame(() => tip.classList.add("on"));
  }
  function hideTip() { clearTimeout(tipT); tipFor = null; tip.classList.remove("on"); }
  function tipTarget(t) {
    const el = t && t.closest ? t.closest("[title], [data-sx-tip]") : null;
    if (!el || el.closest("#sx-tip, .sx-pop") || el.matches("html, body, iframe, #proto, svg title")) return null;
    if (el.hasAttribute("title")) { const v = el.getAttribute("title"); if (!v) return null; el.setAttribute("data-sx-tip", v); el.removeAttribute("title"); if (!el.getAttribute("aria-label") && !el.textContent.trim()) el.setAttribute("aria-label", v); }
    return el;
  }
  doc.addEventListener("pointerover", (e) => { const el = tipTarget(e.target); if (el === tipFor) return; hideTip(); if (!el) return; tipFor = el; tipT = setTimeout(() => showTip(el), 450); });
  doc.addEventListener("focusin", (e) => { const el = tipTarget(e.target); hideTip(); if (el && e.target.matches(":focus-visible")) { tipFor = el; tipT = setTimeout(() => showTip(el), 300); } });
  doc.addEventListener("pointerdown", hideTip, true);
  doc.addEventListener("focusout", hideTip);
  addEventListener("hashchange", hideTip);

  // ——— Toast: a close button ———
  function toastX(el) {
    if (el.hidden || el.querySelector(".sx-tx")) return;
    const x = doc.createElement("button"); x.type = "button"; x.className = "sx-tx"; x.setAttribute("aria-label", "Dismiss"); x.innerHTML = svg(I.x, 14, 1.8);
    x.addEventListener("click", () => { el.hidden = true; });
    el.appendChild(x);
  }

  // ——— Route progress, page entrance, the row a preview shows ———
  const bar = doc.createElement("div"); bar.id = "sx-prog";
  let lastBase = null;
  const base = () => (location.hash || "#home").slice(1).split(/[?&]/)[0];
  addEventListener("hashchange", () => {
    if (!bar.isConnected) doc.body.appendChild(bar);
    const b = base(); if (b === lastBase) return; lastBase = b;
    bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run");
    closePop();
    requestAnimationFrame(() => { const m = doc.querySelector("#main > .main"); if (m) { m.classList.remove("sx-in"); void m.offsetWidth; m.classList.add("sx-in"); } });
  });
  let curRow = null;
  doc.addEventListener("click", (e) => {
    const tr = e.target.closest && e.target.closest("#main tbody tr[data-panel], #main tbody tr .k3-eye");
    if (!tr) return;
    const row = tr.closest("tr");
    setTimeout(() => { const p = doc.getElementById("panel"); if (p && !p.hidden) { if (curRow) curRow.classList.remove("sx-cur"); curRow = row; row.classList.add("sx-cur"); } }, 0);
  });

  // ——— Keyboard ———
  const typing = (t) => t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
  let gPending = 0;
  const G = { h: "home", w: "my-work", r: "review-queue", o: "overview", c: "controls", q: "requirements", e: "evidence", d: "documents", a: "assessments", f: "findings", k: "risks", z: "authorization", s: "system" };
  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openPop) { e.preventDefault(); e.stopPropagation(); closePop(true); return; }
    if (e.key === "Escape") { const d = doc.querySelector("details.k3-menu[open]"); if (d) { d.open = false; const s = d.querySelector("summary"); if (s) s.focus(); e.stopPropagation(); return; } }
    if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || !doc.getElementById("modal").hidden) return;
    if (gPending && Date.now() - gPending < 1200 && G[e.key]) { e.preventDefault(); gPending = 0; location.hash = G[e.key]; return; }
    gPending = 0;
    if (e.key === "/") { const s = doc.querySelector("#main .k3-search input, #main input[type=search]"); if (s) { e.preventDefault(); s.focus(); s.select(); } }
    else if (e.key === "?") { e.preventDefault(); showKeys(); }
    else if (e.key === "g") gPending = Date.now();
  }, true);
  function showKeys() {
    const K = PA.v3k; if (!K || !K.dialog) return;
    const row = (l, ...k) => `<span>${esc(l)}</span><span>${k.map((x) => `<kbd>${esc(x)}</kbd>`).join("")}</span>`;
    K.dialog({ title: "Keyboard shortcuts", body: `<div class="sx-keys">${[
      row("Search everything", "⌘", "K"), row("Search this list", "/"), row("Close", "Esc"),
      row("Home", "g", "h"), row("My work", "g", "w"), row("Review queue", "g", "r"), row("Overview", "g", "o"), row("Controls", "g", "c"),
      row("Requirements", "g", "q"), row("Evidence", "g", "e"), row("Findings", "g", "f"), row("Risks", "g", "k"), row("Authorization", "g", "z"),
    ].join("")}</div>`, submit: "Done", onOk: () => {} });
  }

  // ——— Watch the page: enhance what each draw adds ———
  // a toolbar keeps its actions (More, Add) on the first line: the search, views and filters wrap beside them
  function toolbars() {
    doc.querySelectorAll(".k3-tb:not([data-sx])").forEach((tb) => {
      const r = [...tb.children].find((c) => c.classList.contains("k3-tools-r"));
      tb.dataset.sx = "1"; if (!r) return;
      const w = doc.createElement("div"); w.className = "sx-tbl";
      [...tb.children].forEach((c) => { if (c !== r) w.appendChild(c); });
      tb.insertBefore(w, r);
    });
  }
  // The earlier kit drew its list search as a picture of a field: it becomes a field that filters the list under it.
  const QUERY = {};
  function tableFor(el) {
    let n = el;
    for (let up = 0; up < 4 && n; up++, n = n.parentElement) {
      let sib = n.nextElementSibling;
      while (sib) { const t = sib.matches("table") ? sib : sib.querySelector("table"); if (t) return t; sib = sib.nextElementSibling; }
    }
    return null;
  }
  function applyQuery(inp) {
    const t = tableFor(inp.closest(".tools") || inp); if (!t) return;
    const q = inp.value.trim().toLowerCase(), body = t.tBodies[0]; if (!body) return;
    let n = 0;
    [...body.rows].forEach((r) => { if (r.classList.contains("sx-nomatch")) return; const hit = !q || r.textContent.toLowerCase().includes(q); r.hidden = !hit; if (hit) n++; });
    let e = body.querySelector("tr.sx-nomatch");
    if (q && !n) {
      if (!e) { e = doc.createElement("tr"); e.className = "sx-nomatch"; body.appendChild(e); }
      const cols = (t.tHead && t.tHead.rows[0] ? t.tHead.rows[0].cells.length : 1) || 1;
      e.innerHTML = `<td colspan="${cols}"><div class="sx-nm"><b>No matches for “${esc(inp.value.trim())}”</b><button type="button" class="btn sm" data-sx-qclear>Clear search</button></div></td>`;
      e.hidden = false;
    } else if (e) e.remove();
  }
  function fakeSearch() {
    doc.querySelectorAll("#main .tools > span.in, #main .tools span.in:not(.sx-done), #panel .tools > span.in").forEach((sp) => {
      if (sp.classList.contains("sx-done")) return;
      sp.classList.add("sx-done");
      const ph = sp.textContent.trim() || "Search";
      const inp = doc.createElement("input"); inp.type = "search"; inp.placeholder = ph; inp.setAttribute("aria-label", ph); inp.className = "sx-q"; inp.autocomplete = "off";
      const key = base() + "|" + ph; inp.value = QUERY[key] || "";
      sp.textContent = ""; sp.appendChild(inp);
      inp.addEventListener("input", () => { QUERY[key] = inp.value; applyQuery(inp); });
      if (inp.value) applyQuery(inp);
    });
  }
  doc.addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest("[data-sx-qclear]"); if (!c) return;
    const tb = c.closest("table"); const tools = [...doc.querySelectorAll("#main .sx-q, #panel .sx-q")].find((i) => tableFor(i.closest(".tools") || i) === tb);
    if (tools) { tools.value = ""; tools.dispatchEvent(new Event("input")); tools.focus(); }
  });
  // Column sorting on every list that shows all its rows (a paged list keeps the order its pages are cut in)
  const SORT = {};
  const RANK = { critical: 5, "cat i": 5, high: 4, moderate: 3, medium: 3, "cat ii": 3, low: 2, "cat iii": 2, informational: 1 };
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function sortVal(td) {
    const t = (td ? td.textContent : "").replace(/\s+/g, " ").trim();
    const rk = RANK[t.toLowerCase()]; if (rk != null) return { n: rk, r: 1 };
    if (!t || t === "—" || /^(none|not set|unassigned|no )/i.test(t)) return { e: 1, v: "" };
    let m = t.match(/^(-?[\d,]*\.?\d+)\s*(?:%|\/\s*(\d[\d,]*))?/);
    if (m && /^[-\d,.\s%/]+$/.test(t.split(" ")[0])) { const a = parseFloat(m[1].replace(/,/g, "")); return { n: m[2] ? a / (parseFloat(m[2].replace(/,/g, "")) || 1) + a * 1e-9 : a }; }
    m = t.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2})(?:, (\d{4}))?/i);
    if (m) return { n: new Date(+(m[3] || 2026), MON[m[1].toLowerCase().slice(0, 3)], +m[2]).getTime() };
    return { v: t.toLowerCase() };
  }
  function paged(frame) { const pg = frame && frame.querySelector(".pager"); return !!(pg && pg.querySelector("button:not([aria-disabled='true'])")); }
  function applySort(table, st) {
    const body = table.tBodies[0]; if (!body) return;
    const rows = [...body.rows].filter((r) => !r.classList.contains("sx-nomatch"));
    rows.forEach((r, i) => { if (r.dataset.sxI == null) r.dataset.sxI = i; });
    const ths = table.tHead.rows[0].cells;
    [...ths].forEach((th, i) => { if (!th.classList.contains("sx-sortable")) return; th.setAttribute("aria-sort", st && st.col === i ? (st.dir > 0 ? "ascending" : "descending") : "none"); });
    const key = (r) => (st ? sortVal(r.cells[st.col]) : null);
    rows.sort((a, b) => {
      if (!st) return a.dataset.sxI - b.dataset.sxI;
      const x = key(a), y = key(b);
      if (x.e || y.e) return (x.e || 0) - (y.e || 0) || a.dataset.sxI - b.dataset.sxI;
      const c = x.n != null && y.n != null ? x.n - y.n : String(x.v != null ? x.v : x.n).localeCompare(String(y.v != null ? y.v : y.n), undefined, { numeric: true });
      return c * st.dir || a.dataset.sxI - b.dataset.sxI;
    });
    rows.forEach((r) => body.appendChild(r));
  }
  function sortables() {
    doc.querySelectorAll("#main table").forEach((table, ti) => {
      if (table.dataset.sxS) return; table.dataset.sxS = "1";
      const head = table.tHead && table.tHead.rows[0], body = table.tBodies[0];
      if (!head || !body || body.rows.length < 2 || table.closest(".k3-pk, .dlg, [role=grid]") || body.querySelector("[rowspan], tr.k3-grow, tr.grp, tr.k3-group")) return;
      if (paged(table.closest(".frame"))) return;
      const key = base() + "|" + ti;
      [...head.cells].forEach((th, i) => {
        if (!th.textContent.trim() || th.colSpan > 1) return;
        th.classList.add("sx-sortable"); th.tabIndex = 0; th.setAttribute("aria-sort", "none");
        const ic = doc.createElement("span"); ic.className = "sx-sort-i"; ic.setAttribute("aria-hidden", "true"); th.appendChild(ic);
        const go = () => { const cur = SORT[key]; const first = [...body.rows].slice(0, 6).some((r) => sortVal(r.cells[i]).r) ? -1 : 1; const st = !cur || cur.col !== i ? { col: i, dir: first } : cur.dir === first ? { col: i, dir: -first } : null; SORT[key] = st; applySort(table, st); };
        th.addEventListener("click", go);
        th.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      if (SORT[key]) applySort(table, SORT[key]);
    });
  }

  // ——— One value per cell: anything after a cell's first value is hidden and kept as its tooltip ———
  const KEEP = ".pill,.k3-pill,[class*='pill'],[class*='badge'],.k3-st,.st,button,a,[class*='btn'],[class*='link'],.sx-sort-i,.sx-tip,.v8b-req,.k3-ring,svg,input,select,textarea,.ak-chg-v,.k3-nm-t,.k3o-crt,.k3o-why,.v8g-tr,.v7o-tr,.v7a-cut,.v7o-inl,.a-work-sys,.nm,.k3-nm-c";
  const AV = (el, txt) => /(^|[-_])av(\b|[-_])|avatar|initials/.test(el.className || "") || (/^[A-Z]{1,3}$/.test(txt) && el.children.length === 0 && el.parentElement && el.parentElement.tagName !== "TD");
  function oneValue() {
    doc.querySelectorAll("#proto td:not([data-sx1]), #modal td:not([data-sx1]), #panel td:not([data-sx1])").forEach((td) => {
      td.dataset.sx1 = "";
      if (td.colSpan > 2) return;
      const parts = []; const w = doc.createTreeWalker(td, NodeFilter.SHOW_TEXT); let t;
      while ((t = w.nextNode())) { const x = t.textContent.trim(); if (!x) continue; const el = t.parentElement; if (el === td && !parts.length) { parts.push(td); continue; } if (el === td || parts.includes(el)) continue; if (el.closest(".k3-sr,.v2-sr,.sr-only,.k3-sr-only")) continue; parts.push(el); }
      if (parts.length < 2) return;
      let i = 0; while (i < parts.length - 1 && AV(parts[i], parts[i].textContent.trim())) i++;
      const first = parts[i], cls0 = first === td ? "\u0000" : first.className;
      const hid = [];
      parts.slice(i + 1).forEach((el) => {
        const k = el.closest(KEEP); if (k && td.contains(k) && !k.contains(first) && !el.closest(".k3-nm-d")) return;
        if (el.className && el.className === cls0 && /code|tag/.test(cls0)) return; // a list of like values (T1078 T1110)
        if (first !== td && (first.contains(el) || el.contains(first))) return;
        el.classList.add("sx-x"); hid.push(el.textContent.trim());
      });
      if (!first.closest(".k3-ring")) td.querySelectorAll(".k3-ring").forEach((r) => { if (!r.contains(first)) { r.classList.add("sx-x"); hid.push(r.textContent.trim()); } });
      if (hid.length) { const tip = first === td ? td : first.closest("[data-sx-tip]") || first; if (!tip.dataset.sxTip) tip.dataset.sxTip = td.innerText.replace(/\s+/g, " ").trim() + " · " + hid.join(" · "); }
    });
  }
  function sweep(scope) {
    oneValue(); toolbars(); fakeSearch(); sortables();
    (scope || doc).querySelectorAll(".k3-flt select:not(.sx-hid)").forEach(enhance);
    topbar(); sideNav();
    const t = doc.getElementById("v2-toast"); if (t) toastX(t);
  }
  const mo = new MutationObserver((list) => {
    let need = false;
    for (const m of list) { if (m.type === "childList" && m.addedNodes.length) { need = true; break; } if (m.type === "attributes" && m.target.id === "v2-toast") { need = true; break; } }
    if (need) sweep();
  });
  function boot() {
    sweep(); lastBase = base();
    mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    const p = doc.getElementById("panel");
    if (p) new MutationObserver(() => { if (p.hidden && curRow) { curRow.classList.remove("sx-cur"); curRow = null; } }).observe(p, { attributes: true, attributeFilter: ["hidden"] });
    const s = doc.getElementById("sx-boot"); if (s) { s.classList.add("out"); setTimeout(() => s.remove(), 400); }
    const m = doc.querySelector("#main > .main"); if (m) m.classList.add("sx-in");
  }
  if (PA.v3.ready) PA.v3.ready(boot); else setTimeout(boot, 0);
})();

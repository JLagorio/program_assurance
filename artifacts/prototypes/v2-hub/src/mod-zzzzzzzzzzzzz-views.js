// Program Assurance v2 · saved views on the lists the kit's toolbar does not draw (Joe, Dec 4: "a pattern I want everywhere").
// Review queue, Programs, Home's programs, Products, Library, Team and AI agent runs get the same "View: …" menu:
// the page's own quick views, three seeded saved views counted from the rows, Save view… and Delete.
(function () {
  const PA = window.PA; if (!PA) return;
  const ROUTES = /^(|home|review-queue|portfolio|products|products-delta|frameworks[a-z-]*|overview-team|ai-drafts-runs)$/;
  const NOUN = { "review-queue": "reviews", home: "programs", "": "programs", "overview-team#0": "roles", "overview-team#1": "people", frameworks: "baselines", "products-delta": "variants" };
  const ME = "Ingrid Solberg";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TICK = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
  const ICON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"/></svg>';
  const route = () => location.hash.replace(/^#/, "");
  const ST = {}; // key → { cur, seeds, snap, user }
  const load = (key) => { try { return JSON.parse(localStorage.getItem("hb.vw." + key) || "[]"); } catch (e) { return []; } };
  const store = (key, v) => { try { localStorage.setItem("hb.vw." + key, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  // what the reader sees in the cell: a hidden second value is not something to filter by; a person's initials are not part of the name
  const cellText = (td) => (td.offsetParent ? td.innerText : td.textContent).replace(/\s+/g, " ").trim().replace(/^[A-Z]{2,3}\s?(?=[A-Z][a-z.])/, "");
  const heads = (t) => [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim().replace(/(?<=[a-z])\d+$/, ""));
  const dataRows = (t, n) => [...(t.tBodies[0] || t).rows].filter((r) => !r.closest("thead") && r.cells.length >= n && !r.classList.contains("hb-grp"));
  const pillName = (b) => { const c = b.cloneNode(true); c.querySelectorAll(".ct").forEach((x) => x.remove()); return c.textContent.replace(/\s+\d+$/, "").replace(/\s+/g, " ").trim(); };
  const pillCount = (b) => { const c = b.querySelector(".ct"); const m = (c ? c.textContent : b.textContent).match(/(\d+)\s*$/); return m ? m[1] : ""; };

  function parts(table) {
    const frame = table.closest(".frame, .hh-tw"); if (!frame) return null;
    let pills = null, tools = null, sech = null;
    for (let e = frame.previousElementSibling; e; e = e.previousElementSibling) {
      if (!pills && e.matches(".views, .hh-f")) pills = e;
      if (!tools && e.matches(".tools")) tools = e;
      if (!sech && e.matches(".k3-sec-h")) sech = e;
    }
    const q = frame.parentElement.querySelector("input.sx-q");
    return { frame, pills, tools, sech, q };
  }
  const pillsOf = (p) => (p.pills ? [...p.pills.querySelectorAll("button[aria-pressed]")].filter((b) => !b.closest(".hb-vw")) : []);

  function seed(table, key) {
    const hs = heads(table), rows = dataRows(table, hs.length), snap = rows.map((r) => [...r.cells].map(cellText));
    const cols = [];
    for (let i = 1; i < hs.length; i++) {
      if (!hs[i] || /actions?$/i.test(hs[i])) continue;
      const c = {}; let n = 0;
      snap.forEach((r) => { const v = r[i]; if (!v || v === "—" || v.length > 40 || /%|\d{2}|^\d+$/.test(v)) return; c[v] = (c[v] || 0) + 1; n++; });
      const vals = Object.keys(c).sort((a, b) => c[b] - c[a]);
      if (vals.length < 2 || vals.length > 9 || n < Math.max(3, snap.length * 0.3) || c[vals[0]] < 2) continue;
      cols.push({ h: hs[i], vals, c });
    }
    const seeds = [], add = (col, val, shared) => { if (col && val && seeds.length < 3) seeds.push({ id: "s" + (seeds.length + 1), name: `${col.h}: ${val}`, col: col.h, val, shared, by: shared ? "Priya Raghavan" : ME }); };
    if (cols[0]) add(cols[0], cols[0].vals[0], false);
    if (cols[1]) add(cols[1], cols[1].vals[0], true);
    if (cols[0]) add(cols[0], cols[0].vals[1], false);
    if (cols[2]) add(cols[2], cols[2].vals[0], true);
    return { cur: "", seeds, snap, hs, user: load(key) };
  }
  const savedOf = (s) => s.seeds.concat(s.user);
  const countOf = (s, v) => { if (!v.col || v.pill || v.q) return ""; const i = s.hs.indexOf(v.col); return i < 0 ? "" : s.snap.filter((r) => r[i] === v.val).length; };

  function applyRows(table, s) {
    const v = savedOf(s).find((x) => x.id === s.cur), hs = heads(table), i = v && v.col ? hs.indexOf(v.col) : -1;
    const rows = [...(table.tBodies[0] || table).rows]; let group = null, any = false;
    rows.forEach((r) => {
      if (r.cells.length < hs.length) { if (group) group.classList.toggle("hb-vwx", i >= 0 && !any); group = r; any = false; r.classList.remove("hb-vwx"); return; }
      const hide = i >= 0 && cellText(r.cells[i]) !== v.val; r.classList.toggle("hb-vwx", hide); if (!hide) any = true;
    });
    if (group) group.classList.toggle("hb-vwx", i >= 0 && !any);
    // the list's own count line says what the view shows
    const frame = table.closest(".frame"), num = frame && frame.querySelector(":scope > .pager:not(.hb-pg) .num");
    if (num) { if (num.dataset.hbWas == null) num.dataset.hbWas = num.textContent; const left = rows.filter((r) => r.cells.length >= hs.length && !r.classList.contains("hb-vwx")).length; const txt = i >= 0 ? `${left} of ${s.snap.length} shown by this view` : num.dataset.hbWas; if (num.textContent !== txt) num.textContent = txt; }
  }

  function menu(key, s, p, noun) {
    const pills = pillsOf(p), saved = savedOf(s), sv = saved.find((x) => x.id === s.cur);
    const pressed = pills.find((b) => b.getAttribute("aria-pressed") === "true");
    const name = sv ? sv.name : pressed && pills.indexOf(pressed) > 0 ? pillName(pressed) : "All " + noun;
    const item = (on, attr, label, ct, sub) => `<button type="button" role="menuitemradio" aria-checked="${on}" class="k3-menu-i k3-vi${on ? " on" : ""}" ${attr}><span class="k3-vi-c">${on ? TICK : ""}</span><span class="k3-vi-n">${esc(label)}</span>${sub ? `<span class="k3-vi-s">${esc(sub)}</span>` : ""}<span class="k3-vi-ct num">${ct}</span></button>`;
    const built = pills.length ? pills.map((b, n) => item(!sv && b === pressed, `data-hb-vwp="${n}"`, n === 0 ? "All " + noun : pillName(b), pillCount(b))).join("") : item(!sv, 'data-hb-vwp="0"', "All " + noun, "");
    const user = sv && s.user.includes(sv);
    return `<details class="k3-menu k3-vmenu hb-vw" data-hb-vw="${esc(key)}"><summary class="k3-vbtn" aria-label="View: ${esc(name)}" title="Saved views">${ICON}<span class="k3-vname">${esc(name)}</span><span class="k3-caret" aria-hidden="true">⌄</span></summary><div class="k3-menu-l k3-vlist" role="menu" aria-label="Views"><div class="k3-vg">Views</div>${built}${saved.length ? `<div class="k3-vg">Saved views</div>${saved.map((x) => item(sv === x, `data-hb-vws="${esc(x.id)}"`, x.name, countOf(s, x), x.shared ? "Shared" : "Private")).join("")}` : ""}<div class="k3-vsep" role="separator"></div><button type="button" role="menuitem" class="k3-menu-i k3-vcmd" data-hb-vwsave>Save view…</button>${user ? `<button type="button" role="menuitem" class="k3-menu-i k3-vcmd" data-hb-vwdel>Delete “${esc(sv.name)}”</button>` : ""}</div></details>`;
  }

  const targets = () => { const m = document.getElementById("main"); if (!m || !ROUTES.test(route()) || m.querySelector(".k3-vmenu:not(.hb-vw)")) return []; return [...m.querySelectorAll("table")].filter((t) => t.querySelector("thead th") && t.closest(".frame, .hh-tw")); };
  const keyOf = (n, all) => route() + (all > 1 ? "#" + n : "");
  const nounOf = (key, table) => NOUN[key] || (table.getAttribute("aria-label") || "rows").toLowerCase();

  let decorate = function () {
    const ts = targets();
    ts.forEach((table, n) => {
      const key = keyOf(n, ts.length), p = parts(table); if (!p) return;
      const s = ST[key] || (ST[key] = seed(table, key));
      const sv = savedOf(s).find((x) => x.id === s.cur);
      // a quick view the reader pressed themselves ends a saved view that asked for another one
      if (sv && p.pills) { const on = pillsOf(p).find((b) => b.getAttribute("aria-pressed") === "true"); if (on && pillName(on) !== (sv.pill || pillName(pillsOf(p)[0]))) s.cur = ""; }
      applyRows(table, s);
      const html = menu(key, s, p, nounOf(key, table)), host = p.pills && p.pills.matches(".hh-f") ? p.pills : p.tools || p.sech;
      let old = (host || p.frame.parentElement).querySelector(`.hb-vw[data-hb-vw="${key}"]`);
      if (old && old.open) return;
      if (old && old.dataset.sig === html) return;
      const d = document.createElement("div"); d.innerHTML = html; const el = d.firstChild; el.dataset.sig = html;
      if (old) old.replaceWith(el);
      else if (host === p.sech && host) host.appendChild(el);
      else if (host) host.insertBefore(el, host.firstChild);
      else { const bar = document.createElement("div"); bar.className = "hb-vwbar"; bar.appendChild(el); p.frame.parentElement.insertBefore(bar, p.frame); }
    });
  };

  const ctx = (el) => { const d = el.closest(".hb-vw"); if (!d) return null; const key = d.getAttribute("data-hb-vw"), ts = targets(), n = key.includes("#") ? +key.split("#")[1] : 0, table = ts[n]; if (!table || !ST[key]) return null; return { d, key, s: ST[key], table, p: parts(table) }; };
  const setQ = (p, q) => { if (!p.q || p.q.value === q) return; p.q.value = q; p.q.dispatchEvent(new Event("input", { bubbles: true })); };
  const press = (p, label) => { const ps = pillsOf(p); if (!ps.length) return; const b = (label && ps.find((x) => pillName(x) === label)) || ps[0]; if (b.getAttribute("aria-pressed") !== "true") b.click(); };
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-hb-vwp], [data-hb-vws], [data-hb-vwsave], [data-hb-vwdel]"); if (!t) return;
    const c = ctx(t); if (!c) return; c.d.open = false;
    if (t.hasAttribute("data-hb-vwp")) { c.s.cur = ""; setQ(c.p, ""); const ps = pillsOf(c.p), b = ps[+t.getAttribute("data-hb-vwp")]; if (b && b.getAttribute("aria-pressed") !== "true") b.click(); decorate(); return; }
    if (t.hasAttribute("data-hb-vws")) { const v = savedOf(c.s).find((x) => x.id === t.getAttribute("data-hb-vws")); if (!v) return; c.s.cur = v.id; press(c.p, v.pill); setQ(c.p, v.q || ""); decorate(); return; }
    if (t.hasAttribute("data-hb-vwdel")) { const v = c.s.user.find((x) => x.id === c.s.cur); if (!v) return; c.s.user = c.s.user.filter((x) => x !== v); store(c.key, c.s.user); c.s.cur = ""; decorate(); if (PA.v3k) PA.v3k.toast(`View “${v.name}” deleted`); return; }
    if (t.hasAttribute("data-hb-vwsave") && PA.v3k) {
      const base = savedOf(c.s).find((x) => x.id === c.s.cur), on = pillsOf(c.p).find((b) => b.getAttribute("aria-pressed") === "true"), first = pillsOf(c.p)[0];
      const pill = on && on !== first ? pillName(on) : "", q = c.p.q ? c.p.q.value.trim() : "";
      const asks = [pill, base && base.col ? `${base.col}: ${base.val}` : "", q ? `search “${q}”` : ""].filter(Boolean).join(", ") || "All " + nounOf(c.key, c.table);
      PA.v3k.form({ title: "Save view", submit: "Save view", intro: `This view will ask: <b>${esc(asks)}</b>.`, fields: [{ key: "name", label: "Name", required: true, value: `${asks.replace(/^search /, "")} (mine)` }, { key: "share", label: "Visibility", type: "select", required: true, options: [["0", "Private"], ["1", "Shared with the workspace"]], value: "0" }],
        onSubmit: (v) => { const nv = { id: "u" + Date.now().toString(36), name: v.name, pill, q, col: base ? base.col : "", val: base ? base.val : "", by: ME, shared: v.share === "1" }; c.s.user.push(nv); store(c.key, c.s.user); c.s.cur = nv.id; decorate(); PA.v3k.toast(`View “${v.name}” saved`); return null; } });
    }
  });
  document.addEventListener("click", (e) => { document.querySelectorAll("details.hb-vw[open]").forEach((d) => { if (!d.contains(e.target)) d.open = false; }); });

  // decorate() changes Main itself, so the observer is off while it runs and what it recorded is dropped.
  let mo = null, raf = 0;
  const watch = () => { const m = document.getElementById("main"); if (m && mo) mo.observe(m, { childList: true, subtree: true }); };
  const decorate0 = decorate;
  decorate = function () { if (mo) mo.disconnect(); try { decorate0(); } finally { if (mo) { mo.takeRecords(); watch(); } } };
  mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; decorate(); }); });
  const start = () => { const m = document.getElementById("main"); if (!m) return setTimeout(start, 200); decorate(); };
  window.addEventListener("hashchange", () => { Object.keys(ST).forEach((k) => { ST[k].cur = ""; }); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

// Program Assurance v2 · My work as one home space (Joe, Dec 4: "a my work home space to track all things; I don't like the separate
// lists"). One list of everything, ordered by when it is due, the old groups kept as a Type column and as filters; counts across
// the top that filter the list; and a right rail with the week ahead and the comments that mention the reader.
// Rows are My work's own (PA.mywork.data(), with lane W's approvals), so opening, approving and routing work as before.
(function () {
  const PA = window.PA, V3 = PA && PA.v3;
  if (!V3 || !PA.mywork) return;
  const esc = PA.h.esc, AK = PA.AK;
  const ME = "Ingrid Solberg";
  const TODAY = new Date("2026-11-17T12:00:00");
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const parseDay = (s) => { const m = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?/.exec(s || ""); if (!m) return null; return new Date(+(m[3] || (MON[m[1]] < 6 ? 2027 : 2026)), MON[m[1]], +m[2], 12); };
  const days = (d) => Math.round((d - TODAY) / 864e5);
  const md = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(d.getFullYear() !== 2026 ? { year: "numeric" } : {}) });

  // The old group becomes the row's type; the due day is read from the row's own words or its group's title.
  const TYPE = (g, x) => (x.appr === "ai" ? "AI agent run" : x.appr === "access" ? "Access request" : g.title === "Waiting on others" ? "Waiting on others"
    : /^Conditions/.test(g.title) ? "ATO condition" : /^Due for (\w+)/.test(g.title) ? `${/^Due for (\w+)/.exec(g.title)[1]} deliverable` : g.title === "Urgent" ? "Urgent" : "Task");
  function rows() {
    const out = [];
    for (const g of PA.mywork.data()) for (const x of g.rows) {
      if (/^Give an owner to 0\b/.test(x.t)) continue;
      const m = String(x.m || "").replace(/<[^>]*>/g, "");
      let due = null;
      const dm = /due ([A-Z][a-z]{2} \d{1,2}(?:, \d{4})?)/.exec(m) || /ends ([A-Z][a-z]{2} \d{1,2})/.exec(m);
      if (dm) due = parseDay(dm[1]); else if (/·\s*([A-Z][a-z]{2} \d{1,2})$/.test(g.title)) due = parseDay(g.title);
      const type = TYPE(g, x);
      const kind = type === "Waiting on others" ? "waiting" : x.appr ? "approval" : "task";
      const prog = /Customer A/.test(x.t) ? "Customer A · X800" : "WS-X90";
      out.push({ g, x, m, due, type, kind, prog, mine: x.me === true || kind === "approval" });
    }
    const rank = (r) => (r.kind === "waiting" ? 5 : r.due && days(r.due) < 0 ? 0 : r.type === "Urgent" ? 1 : r.due && days(r.due) <= 7 ? 2 : r.kind === "approval" ? 3 : r.due ? 4 : 4.5);
    return out.sort((a, b) => rank(a) - rank(b) || (a.due && b.due ? a.due - b.due : a.due ? -1 : b.due ? 1 : 0));
  }

  const VIEWS = [["all", "All"], ["mine", "Assigned to me"], ["approval", "Needs my approval"], ["waiting", "Waiting on others"], ["late", "Overdue"], ["week", "Due this week"]];
  let view = "all";
  // Saved views (Joe, Dec 4: the saved-view selector on every list). A saved view is a filter with an optional program or type.
  let SAVED = null, cur = "";
  const saved = (all) => { if (SAVED) return SAVED; const top = (k) => { const c = {}; all.forEach((r) => { if (r[k]) c[r[k]] = (c[r[k]] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || ""; }; const prog = top("prog");
    SAVED = [{ id: "s1", name: `${prog}: due this week`, v: "week", prog, by: "Ingrid Solberg", shared: false }, { id: "s2", name: "Urgent and overdue", v: "late", by: "Ingrid Solberg", shared: false }, { id: "s3", name: "Approvals asked of me", v: "approval", by: "Priya Raghavan", shared: true }].filter((x) => x.v !== "week" || prog);
    return SAVED; };
  const curView = (all) => saved(all).find((x) => x.id === cur) || null;
  const inSaved = (r, sv) => inView(r, sv.v) && (!sv.prog || r.prog === sv.prog);
  const inView = (r, v) => v === "all" ? r.kind !== "waiting" || true : v === "mine" ? r.mine && r.kind === "task" : v === "approval" ? r.kind === "approval" : v === "waiting" ? r.kind === "waiting"
    : v === "late" ? !!r.due && days(r.due) < 0 && r.kind !== "waiting" : v === "week" ? !!r.due && days(r.due) >= 0 && days(r.due) <= 7 : true;

  const ICON = { task: "M4 4h8M4 8h8M4 12h5", approval: "M3.5 8.5l3 3 6-7", waiting: "M8 4v4l2.5 1.5" };
  const icon = (r) => `<span class="mw-ic ${r.kind}${r.type === "Urgent" ? " urgent" : ""}" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${r.kind === "waiting" ? '<circle cx="8" cy="8" r="5.5"/>' : ""}<path d="${ICON[r.kind]}"/></svg></span>`;
  const dueCell = (r) => { if (!r.due) return r.kind === "approval" ? `<span class="mw-dim">${esc((/(Today [\d:]+|Asked [A-Z][a-z]{2} \d+|[A-Z][a-z]{2} \d+)/.exec(r.m) || [""])[0])}</span>` : `<span class="mw-dim">No date</span>`;
    const d = days(r.due); const tone = r.kind !== "waiting" && d < 0 ? "late" : d <= 3 ? "soon" : "";
    return `<span class="mw-due ${tone}">${esc(md(r.due))}${d < 0 ? `<small>${-d}d late</small>` : d === 0 ? "<small>Today</small>" : d <= 7 ? `<small>in ${d}d</small>` : ""}</span>`; };
  const owner = (r) => { const o = (r.x.o || []).filter(Boolean)[0]; return o ? `<span class="mw-who" title="${esc(o)}">${AK.avatar(o, 24)}<span>${esc(o === ME ? "You" : o)}</span></span>` : `<span class="mw-dim">No owner</span>`; };
  const open = (r) => (r.x.panel ? `data-panel="${esc(r.x.panel[0])}" data-id="${esc(r.x.panel[1])}"` : `data-mw-href="#${esc(r.x.r)}"${r.x.q ? ` data-v2go="${esc(r.x.r)}" data-v2q="${esc(JSON.stringify(r.x.q))}"` : ""}${r.x.prog ? ` data-v2prog="${esc(r.x.prog)}"` : ""}`);
  const nameLink = (r) => r.x.panel ? `<button type="button" class="mw-t" data-panel="${esc(r.x.panel[0])}" data-id="${esc(r.x.panel[1])}">${esc(r.x.t)}</button>`
    : `<a class="mw-t" href="#${esc(r.x.r)}"${r.x.q ? ` data-v2go="${esc(r.x.r)}" data-v2q="${esc(JSON.stringify(r.x.q))}"` : ""}${r.x.prog ? ` data-v2prog="${esc(r.x.prog)}"` : ""}>${esc(r.x.t)}</a>`;
  const row = (r) => `<tr class="mw-r" tabindex="0"><td><span class="mw-item">${icon(r)}<span class="mw-tw">${nameLink(r)}</span></span></td><td><span class="mw-type ${r.kind}${r.type === "Urgent" ? " urgent" : ""}">${esc(r.type)}</span></td><td>${esc(r.prog)}</td><td>${dueCell(r)}</td><td>${owner(r)}</td></tr>`;

  const list = (all) => { const sv = curView(all), shown = all.filter((r) => (sv ? inSaved(r, sv) : inView(r, view))); return shown.length ? `<table class="mw-table"><thead><tr><th>Item</th><th>Type</th><th>Program</th><th>Due</th><th>Owner</th></tr></thead><tbody>${shown.map(row).join("")}</tbody></table>` : `<p class="mw-empty">Nothing here.</p>`; };

  // The week ahead: Today to 7 days on, each day with what falls due.
  const week = (all) => { const out = []; for (let i = 0; i < 7; i++) { const d = new Date(TODAY.getTime() + i * 864e5); const due = all.filter((r) => r.due && days(r.due) === i); out.push(`<div class="mw-day${due.length ? " has" : ""}"><span class="mw-dn"><small>${d.toLocaleDateString("en-US", { weekday: "short" })}</small><b>${d.getDate()}</b></span><span class="mw-dl">${due.length ? due.map((r) => `<span>${esc(r.x.t)}</span>`).join("") : (i === 0 ? `<span class="mw-dim">Nothing due today</span>` : "")}</span></div>`); } return out.join(""); };
  const MENTIONS = [
    ["Nadia Fournier", "LRU-003 and LRU-020 release metadata", "is LRU-020's metadata in a second file?", "1d"],
    ["Priya Raghavan", "CVE-2024-6387 on the Mission Computer", "Taking Mission Computer version 2 closes it for every consumer.", "3d"],
  ];

  const TICK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
  function viewMenu(all, n) {
    const sv = curView(all), name = sv ? sv.name : view === "all" ? "All my work" : VIEWS.find((v) => v[0] === view)[1];
    const item = (on, attr, label, ct, sub) => `<button type="button" role="menuitemradio" aria-checked="${on}" class="k3-menu-i k3-vi${on ? " on" : ""}" ${attr}><span class="k3-vi-c">${on ? TICK : ""}</span><span class="k3-vi-n">${esc(label)}</span>${sub ? `<span class="k3-vi-s">${esc(sub)}</span>` : ""}<span class="k3-vi-ct num">${ct}</span></button>`;
    return `<details class="k3-menu k3-vmenu mw-vm"><summary class="k3-vbtn" aria-label="View: ${esc(name)}" title="Saved views"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"/></svg><span class="k3-vname">${esc(name)}</span><span class="k3-caret" aria-hidden="true">⌄</span></summary><div class="k3-menu-l k3-vlist" role="menu" aria-label="Views"><div class="k3-vg">Views</div>${VIEWS.map(([k, l]) => item(!sv && view === k, `data-mw-v="${k}"`, k === "all" ? "All my work" : l, n(k))).join("")}<div class="k3-vg">Saved views</div>${saved(all).map((x) => item(sv === x, `data-mw-sv="${esc(x.id)}"`, x.name, all.filter((r) => inSaved(r, x)).length, x.shared ? "Shared" : "Private")).join("")}<button type="button" role="menuitem" class="k3-menu-i k3-vcmd" data-mw-save>Save view…</button></div></details>`;
  }
  function page() {
    const all = rows();
    const n = (v) => all.filter((r) => inView(r, v)).length;
    const STATS = [["late", "Overdue", "bad"], ["week", "Due this week", ""], ["approval", "Needs my approval", ""], ["waiting", "Waiting on others", ""]];
    return `<div class="main mw">
      <header class="hh-top"><h1>My work</h1><span class="hh-acts"><a class="btn" href="#review-queue">Review queue</a></span></header>
      <div class="hh-stats" role="group" aria-label="My work at a glance">${STATS.map(([k, l, tone]) => `<button type="button" class="hh-stat ${tone}${view === k ? " on" : ""}" data-mw-v="${k}" aria-pressed="${view === k}"><span>${esc(l)}</span><b>${n(k)}</b></button>`).join("")}</div>
      <div class="hh">
        <div class="hh-main"><section class="hh-sec">
          <div class="hh-f" role="group" aria-label="Show">${viewMenu(all, n)}${VIEWS.slice(0, 4).map(([k, l]) => `<button type="button" class="qv${view === k ? " on" : ""}" data-mw-v="${k}" aria-pressed="${view === k}">${esc(l)} <span class="ct">${n(k)}</span></button>`).join("")}${["late", "week"].includes(view) ? `<button type="button" class="qv on" data-mw-v="all">${esc(VIEWS.find((v) => v[0] === view)[1])} ✕</button>` : ""}</div>
          <div class="hh-tw mw-tw">${list(all)}</div>
        </section></div>
        <aside class="hh-side">
          <section class="hh-card"><div class="hh-h"><h2>This week</h2></div><div class="mw-week">${week(all)}</div></section>
          <section class="hh-card"><div class="hh-h"><h2>Mentions</h2><span class="mw-dim">2</span></div>${MENTIONS.map(([who, on, t, age]) => `<div class="mw-men">${AK.avatar(who, 28)}<span><b>${esc(who)}</b> on ${esc(on)}<q>${esc(t)}</q></span><small>${esc(age)}</small></div>`).join("")}</section>
        </aside>
      </div></div>`;
  }

  V3.S(/^my-work(-mine|-approval|-waiting)?$/, (orig, r) => {
    const v = { "my-work-mine": "mine", "my-work-approval": "approval", "my-work-waiting": "waiting" }[r];
    if (v) view = v;
    const t = document.createElement("template"); t.innerHTML = String(orig() || "");
    const m = t.content.querySelector(".main");
    if (!m) return t.innerHTML;
    const w = document.createElement("template"); w.innerHTML = page();
    m.replaceWith(w.content.firstElementChild);
    return t.innerHTML;
  });

  const redraw = () => { const m = document.querySelector("#proto .main.mw"); if (!m) return; const w = document.createElement("template"); w.innerHTML = page(); m.replaceWith(w.content.firstElementChild); };
  document.addEventListener("click", (e) => {
    const s1 = e.target.closest && e.target.closest("[data-mw-sv]");
    if (s1) { cur = s1.getAttribute("data-mw-sv"); view = (SAVED.find((x) => x.id === cur) || {}).v || "all"; redraw(); return; }
    const sb = e.target.closest && e.target.closest("[data-mw-save]");
    if (sb && PA.v3k) { const base = SAVED.find((x) => x.id === cur), label = base ? base.name : (VIEWS.find((v) => v[0] === view) || [0, "All"])[1];
      PA.v3k.form({ title: "Save view", submit: "Save view", intro: `This view will ask: <b>${esc(label)}</b>.`, fields: [{ key: "name", label: "Name", required: true, value: `${label} (mine)` }, { key: "share", label: "Visibility", type: "select", required: true, options: [["0", "Private"], ["1", "Shared with the workspace"]], value: "0" }],
        onSubmit: (v) => { const id = "u" + (SAVED.length + 1); SAVED.push({ id, name: v.name, v: view, prog: base ? base.prog : "", by: ME, shared: v.share === "1" }); cur = id; redraw(); PA.v3k.toast(`View “${v.name}” saved`); return null; } }); return; }
    const b = e.target.closest && e.target.closest("[data-mw-v]");
    if (b) { cur = ""; const k = b.getAttribute("data-mw-v"); view = view === k && b.classList.contains("hh-stat") ? "all" : k; redraw(); return; }
    const tr = e.target.closest && e.target.closest("tr.mw-r");
    if (tr && !e.target.closest("a, button")) { const a = tr.querySelector(".mw-t"); if (a) a.click(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; const tr = e.target.closest && e.target.closest("tr.mw-r"); if (tr && e.target === tr) { const a = tr.querySelector(".mw-t"); if (a) a.click(); } });
})();

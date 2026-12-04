# Program Assurance, v3 SaaS edition (2026-12-04)

A separate prototype built only from **V3** of the Vanta Flow Study (`../vanta-v8`, V3 on), restyled and finished as a production SaaS app.
Published as the artifact "Program Assurance" (slug f439106d-8e4f-44f1-830c-bc3dac1f3b38). The Flow Study, v4 and v10 are untouched.

- `src/`: a copy of `vanta-v8/src` minus every experiment layer (version bar, Drata, Canvas Kit, Review all, Board, Visual DNA,
  section studies, Before & after, nav lab, About study). V3 is forced on; the v2 switch and compare drawer are hidden.
- `src/mod-zzzzzzz-saas.css` / `.js`: the whole finishing layer, loaded last and scoped to `html.saas`:
  blue primary (#0a6bd6) and orange accent (#f28c00) on a slate canvas, Inter; top bar with product mark, help and account menus;
  side nav with icons; every list toolbar's filter `<select>` becomes a searchable dropdown with counts, check and clear;
  toolbars keep More/Add on the first line; column sorting on every unpaged table (severity ranks, dates, fractions);
  the earlier kit's picture-of-a-search-box becomes a working list search with a no-matches state; tooltips for titled controls;
  toasts with dismiss; dialog, panel, menu and page entrance motion; route progress bar; boot splash; keyboard
  (`/` search the list, `?` shortcuts, `g` + letter to jump, Esc); phone layout.
- `src/build.py`: also turns selections the V3 CSS drew in ink (borders, rings, fills) into the primary blue (`--sel`).
- Build: `cd src && python3 -I build.py prototype`, then stage `out/index.html` with `<!DOCTYPE html>` prepended and publish it.
- `removed/`: the About-only modules left out of this edition (mod-zz-compare*, mod-v9-navlab).
- Checked: all 902 routes render with no script error at 1440px; filters, search, sorting, menus, dialogs and toasts driven in a browser.

## Bringing v1 in (from Dec 4 2026)
Joe's direction: keep this edition's layout and bring v1's pages in slowly, one reviewed change at a time. Each step is a
`mod-zzzzzzzz-v1-<n><name>` module that loads after the SaaS layer.
1. `mod-zzzzzzzz-v1-1stig.js/.css`: STIG checklists is the Evidence page's third tab (route `stigs`), v1's page with its four
   views (Checklists, Open rules, Benchmarks, Imports) as a segmented switch, its alert and actions. The checklists left the
   Evidence Kind filter; `stigs` is no longer a folded page (0core MERGED, 8d-docs redirect). Cells keep v1's values under the
   one-value rule (STIG with release, CAT counts, deadlines).

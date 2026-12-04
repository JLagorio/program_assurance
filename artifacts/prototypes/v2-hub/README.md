# Program Assurance v2 · hub look (Dec 4 2026)

A copy of the v3 SaaS edition (`../v3-saas`, with v1 step 1, STIG checklists) restyled after the Zoom Hub screenshots Joe added
(`docs/products/zoom/images/ux/hub` on branch ux-proposal-build). The SaaS edition is untouched; this is a separate artifact.

- `src/mod-zzzzzzzzz-hub.css/.js` loads last, scoped to `html.hub`: one white canvas, no top bar line, a centred pill search, a round
  New button beside the mark, a plain side nav with a soft blue pill for the current place, grey pill filters, frameless lists with
  hairlines and a soft row hover, quiet grey secondaries and one blue primary. Home opens with "What do you want to work on?", an ask box
  that opens the search with what was typed, and a row of tools, above Home as it was.
- Artifact "Program Assurance v2", slug e61bbadd-fb23-4c74-b53c-47c5ccdbf4e4.
- Our own mark and name only; no other brand's logo or wording.
- Build: `python3 -I src/build.py prototype`, prepend `<!DOCTYPE html>` into `src/out/index.html`, publish_files.

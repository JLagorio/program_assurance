# Program Assurance · v1 modern

A new standalone prototype built from **v1 of the Vanta Flow Study** (`vanta-v8/src-v1`, the app at `vanta-v8/prototype-v1.html`), restyled one small step at a time so Joe can review each change. v1 itself and every other version stay unchanged.

- Artifact "Program Assurance · v1 modern", slug `db3c3da6-5b5f-4326-8936-95b28f7bf4b5`.
- `src/` is a copy of `vanta-v8/src-v1`. Changes go in new `mod-zzzzz-*` layers that load last, so v1's modules stay readable as they were.
- Build: `python3 -I src/build.py prototype`, then prepend `<!DOCTYPE html>` into `src/out/index.html` and publish it with publish_files (patch mode).

## Steps
1. **Modern base** (`mod-zzzzz-modern.css/.js`): slate neutrals, blue primary, orange count badges, Inter, 12px corners, blue selected nav and tabs, hover and focus states, and the stray 8px body margin removed. No screen, text or flow changed. Dark mode keeps v1's tokens.

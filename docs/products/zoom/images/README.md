# Zoom's app screens, grouped

Screenshots of a free (Basic) Zoom Workplace account, captured on 2026-12-04 by driving it in Chrome: Zoom Hub, Canvas docs and data tables, Whiteboard, Slides, Sheets, My Notes, the web portal (meetings, settings, admin, reports), the Workplace web app (chat, calendar, contacts), Zoom Tasks, Clips and ZoomMate (the AI agent workspace). 250 files, 19 MB, JPEG at the browser viewport (1465×812 for Hub, 1512×789 for the other apps), so one screen each, not full pages. Each was captured on purpose and described as it was taken.

Unlike the HubSpot capture, content was created so the screens had something to show: a shared folder from the Project management template (with its data tables and docs), an "AC-2 Account Management" doc with an inline comment and a linked table, two extra views on the tracker (Feed, Form), a comment on one tracker row, a whiteboard with a kanban and a timeline, a blank Slides deck, a copy of the Financial Risk Management sheet template, one scheduled meeting with no invitees, a private chat channel with one message and only the owner in it, three tasks assigned to the owner, a ZoomMate project and a Canvas space. Nothing was sent to anyone, no trial was started, and the account's settings were left as they were (an automation was opened and discarded).

Identifying details are painted out of every image: the owner's name and initials, the sign-in email, the personal meeting ID, the scheduled meeting's ID, invite links with their passcodes, and one meeting passcode. Each was found by on-device text recognition and filled with the colour around it; a second pass looked for name fragments the first read wrongly ("Josel", "Lago"), and the "JL" avatar in the calendar was painted by position. A final pass found none left. Where a name sat inside a sentence the gap is visible ("Welcome to Zoom Docs,", "Hi there,"). Names on cards in the templates (Emily Carter, Frank Brown and so on) are Zoom's sample data.

| Folder | Images | What is in it |
|---|---:|---|
| `ux/<area>/` | 250 | Screens Zoom draws in the account: homes, registers, data table views, records and their side panels, editors, menus, dialogs, settings, empty, first-run and upgrade states. One folder per product area. |

## Product areas (`ux/`)

| Area | Images | Shows |
|---|---:|---|
| `data-tables` | 58 | Canvas data tables: dashboard, grid, grouped grid, board, timeline, calendar, gallery, feed and form views; filter, personal filter bar, sort, group, columns, conditional colour; the column menu, column types, inline cell edit; a row as a record panel with comments and per-field version history; automations; share, page info, page version history |
| `hub` | 41 | Zoom Hub: AI composer home and its tool modes, create menu, template gallery and preview, Recent with filters, row actions and selection bar, My files, All files, shared folders (create, list, a folder page with pinned tabs), meeting assets, recordings, summaries, trash, settings menu |
| `docs` | 27 | Canvas docs: blank doc, slash menu, blocks, linked tables inside a doc, selection toolbar, block menu with last-edited provenance, inline comments, comments panel, outline, page tree and its menu, Canvas home, Spaces (create, a space, analytics) |
| `web-portal` | 24 | zoom.us portal: profile, home, meetings tabs, schedule form, a meeting's record page, personal room, settings (tabs, section rail, locked settings, search), admin nav, reports, upgrade walls |
| `zoommate` | 18 | ZoomMate: home, skills menu, AI agents, connectors, skills, workflow templates, activity logs, pending actions, a workflow template page, the workflow builder and a node's settings, meetings, projects, files |
| `whiteboard` | 16 | Whiteboard: start cards, the four-step tour, add menu, tools and facilitate panels, a kanban and a timeline on the canvas, a card as an edit-record panel, menus |
| `tasks` | 13 | Zoom Tasks: home with count tiles, new task panel, priority and date pickers, My tasks table and board, sort and filter menus, a task's panel with status and activity history |
| `ai` | 12 | AI panels across products: answer with citations and sources, chat history, table AI, doc AI, quick edit, Polished View (website, dashboard, slide styles), upgrade prompts |
| `workplace` | 10 | Workplace web app: home, calendar and an event popover, the More app grid, contacts, global search and results, Activity Center, settings, Scheduler's trial wall |
| `chat` | 9 | Team Chat: first run, new menu, create a channel, a channel with tabs, message hover actions, add a tab, resources |
| `search` | 5 | Hub search: recent visits, results by kind with highlights, location filter, tabs |
| `sheets` | 5 | Sheets: a risk dashboard template preview, the editor, a Risk Register sheet, a getting-started sheet, the Data menu |
| `notifications` | 3 | Hub notifications panel and its settings |
| `my-notes` | 3 | My Notes: home with AI panel, templates, settings menu |
| `slides` | 3 | Slides: editor with AI panel, Insert menu, Smart Diagram picker |
| `clips` | 2 | Clips: recent with start tiles, avatars gallery |
| `global` | 1 | The avatar menu |

## Worth a look first

| For | Files |
|---|---|
| A register with saved views | `ux/data-tables/table-grid--*`, `table-board--*`, `table-timeline--01.jpg`, `table-views-list--01.jpg`, `table-add-view--01.jpg` |
| Filters, personal filter bar, sort, group, columns | `ux/data-tables/table-filter--*`, `table-sort--*`, `table-columns--01.jpg`, `table-conditional-color--01.jpg` |
| Record as a side panel, with comments and history | `ux/data-tables/table-record--*` (per-field before and after), `ux/tasks/task-record--02.jpg`, `ux/whiteboard/whiteboard-record--01.jpg` |
| Audit and versions | `ux/data-tables/version-history--*`, `page-info--*`, `ux/zoommate/workflow-activity--01.jpg`, `ux/docs/block-menu--01.jpg` (last edited by) |
| A register embedded in a document | `ux/docs/doc-linked-table--*`, `ux/docs/slash-menu--03.jpg` |
| Folder or space with pinned tabs and a page tree | `ux/hub/shared-folder--01.jpg`, `ux/data-tables/table-dashboard--01.jpg`, `ux/docs/space--01.jpg`, `ux/docs/tree-menu--01.jpg` |
| Dashboards and count tiles | `ux/data-tables/table-dashboard--01.jpg`, `ux/ai/polished-view--02.jpg` and `--04.jpg`, `ux/sheets/risk-dashboard-sheet--01.jpg`, `ux/tasks/tasks-home--02.jpg` |
| Risk register (template) | `ux/sheets/risk-register-sheet--01.jpg`, `ux/sheets/sheet-template-preview--01.jpg` |
| Settings with a section rail, locked settings, search | `ux/web-portal/settings--*`, `settings-search--01.jpg` |
| Automation and approvals | `ux/data-tables/table-automations--*`, `ux/zoommate/workflow-builder--*`, `workflow-pending--01.jpg` |
| AI in context | `ux/ai/ai-panel--*`, `ux/ai/doc-ai-panel--01.jpg`, `ux/hub/recent-row--03.jpg`, `ux/zoommate/zoommate-home--01.jpg` |

## Finding things

- A file is named after the page or flow it shows and its order there: `table-record--03.jpg` is the third capture of a data-table row opened as a record.
- `index.json` lists every image: its folder, the page (`title`), the address it was taken at (`url`), its number in that page (`n`), its size, what it shows (`screen`), its patterns (`patterns`, such as list, drawer, saved-views, filters, audit-log, empty-state, upgrade), whether it shows a whole page (`whole_page`) and the day it was captured. Patterns use the same words as the Vanta, Drata and HubSpot indexes where they overlap.
- Addresses have the account's document, table, board, folder, space, project and meeting identifiers replaced by placeholders such as `<table-id>`.

# HubSpot's app screens, grouped

Screenshots of a free HubSpot account (CRM free tools, one seat, HubSpot's sample contacts, company, deal, tasks and calls), driven through every navigation destination on 2026-11-30: 321 files, 25 MB, JPEG at 1465×812 (the browser viewport, so one screen each, not full pages). Each was captured on purpose and described as it was taken.

Nothing was saved in the account: create forms, composers, editors and builders were opened and cancelled, filters were left unsaved, and the sidebar and the Deals view were put back as they were. Tours and the Home welcome panel were dismissed.

Identifying details are painted out of every image: the owner's name and initials, the sign-in email, the account name and its email and web domain, the hub ID (in text, addresses and embed code) and the sign-in IP address. Each was found by on-device text recognition and filled with the colour around it, and the account name was also cleared from the top bar wherever that bar shows. A second recognition pass found none left. Where a name sat inside a sentence the gap is visible ("Good afternoon,", "Meet with").

| Folder | Images | What is in it |
|---|---:|---|
| `ux/<area>/` | 263 | Screens HubSpot draws in the account: registers, previews, records, side panels, dialogs, menus, editors, settings, empty and first-run states. One folder per product area. |
| `upgrade/<feature>/` | 58 | The upgrade page HubSpot shows for each locked feature on a free account. Each one illustrates the paid screens (workflows, help desk, forecast, data quality, agents), so they show the features the free account cannot open. One folder per feature. |

## Product areas (`ux/`)

| Area | Images | Shows |
|---|---:|---|
| `settings` | 51 | Settings: preferences, notifications, account defaults, audit log, users and seats, security, privacy, AI, properties, objects, tracking, import and export, tools, domains, billing, tax |
| `contacts` | 48 | The Contacts register: views, quick and advanced filters, sort, columns, board, selection bar, nested associated rows, the preview panel, the contact record and its activities, composers, history |
| `data-management` | 21 | Data integration, event management, the data model (table, graph, associations, lifecycle stages), enrichment, Data Agent |
| `navigation` | 15 | The More menu by group, Manage navigation, the collapsed icon rail |
| `marketing` | 12 | AEO, marketing email, ads, marketing events, forms, buyer intent, brand kit |
| `reporting` | 12 | Dashboards, the report viewer modal, the reports list, the report builder |
| `global` | 12 | The top bar: search and commands, create menu, calling, marketplace, help, notifications, credits, account menu, product updates |
| `home` | 11 | Home: welcome, suggestion cards, Your day at a glance tabs, Customize Home |
| `segments` | 9 | Segments index and the segment builder with its live preview |
| `record-layout-editor` | 8 | The record and preview layout editors and the card library |
| `deals` | 8 | Deals board with column totals, table, create panel, the deal record |
| `revenue` | 8 | Revenue overview, contracts, invoices, payments, subscriptions, payment links, Revenue Agent |
| `account-billing` | 6 | Account & Billing: plan, credits, limits, transactions, delete account |
| `development` | 6 | Development: overview, private apps, service keys, logs, API call usage |
| `tasks` | 5 | Tasks index and working a task queue |
| `content` | 5 | Website pages, landing pages, blog, memberships, Design Manager |
| `agents` | 5 | AI Context and the agent marketplace |
| `ai` | 4 | The Breeze assistant panel |
| `activities` | 3 | Calls and meetings indexes |
| `sales` | 3 | Activity feed, calendar, meetings scheduler |
| `onboarding` | 2 | The start guide |
| `companies` | 2 | Companies index and a company record |
| `templates` | 2 | Message templates and snippets |
| `tickets` | 1 | Tickets board |
| `products` | 1 | Products first run |
| `orders` | 1 | Orders index |
| `inbox` | 1 | Inbox first run |
| `service` | 1 | Chatflows |

## Locked features (`upgrade/`)

`documents` 4, `agent-hub` 3, `data-quality` 3, `sequences` 3, `workflows` 3, `campaigns` 2, `customer-agent` 2, `customer-portal` 2, `customer-success` 2, `data-studio` 2, `feedback-surveys` 2, `forecast` 2, `help-desk` 2, `knowledge-base` 2, `lead-scoring` 2, `playbooks` 2, `prospecting-agent` 2, `quotes` 2, `sales-analytics` 2, `sales-workspace` 2, `service-analytics` 2, `billing-portal` 1, `case-studies` 1, `embeds` 1, `marketing-analytics` 1, `podcasts` 1, `remix` 1, `seo` 1, `social` 1, `upgrade` 1, `videos` 1.

Most hold the page's top section and one or two feature sections below it. The plan comparison table at the foot of every upgrade page is captured once, in `upgrade/documents/documents--04.jpg`.

## Worth a look first

| For | Files |
|---|---|
| Register, preview, record | `ux/contacts/contacts-index--*`, `ux/contacts/contact-preview--*`, `ux/contacts/contact-record--*` |
| Views and filters | `ux/contacts/view-settings--*`, `ux/contacts/filters--*`, `ux/segments/segment-builder--*` |
| History and audit | `ux/contacts/contact-record--11.jpg` and `--12.jpg` (property and association history), `ux/settings/audit-log--*`, `ux/settings/import-export--01.jpg` |
| Configurable records | `ux/record-layout-editor/*` (layout editor, card library, preview editor with a live preview) |
| Data model as a graph | `ux/data-management/data-model--03.jpg` and `--04.jpg` (objects as cards, 1-to-many edges) |
| Findings-like screens | `ux/settings/security--02.jpg` (a posture checklist), `upgrade/workflows/workflows--03.jpg` (issues by severity), `upgrade/data-quality/data-quality--03.jpg` (accept, reject, automate per issue), `upgrade/help-desk/help-desk--02.jpg` (SLA status) |
| Working a queue | `ux/tasks/task-queue--*` |
| AI in the record | `ux/ai/breeze-assistant--*`, `ux/global/search--02.jpg`, `ux/contacts/contact-record--01.jpg` |

## Finding things

- A file is named after the page or flow it shows and its order there: `contact-preview--03.jpg` is the third capture of the contact preview panel, taken as it was scrolled or opened further.
- `index.json` lists every image: its folder, the page (`title`), the address it was taken at (`url`), its number in that page (`n`), its size, what it shows (`screen`), its patterns (`patterns`, such as list, drawer, saved-views, filters, audit-log, empty-state, upgrade), and whether it shows a whole page (`whole_page`). Patterns use the same words as Vanta's and Drata's indexes where they overlap.
- Addresses have the account's hub ID replaced by `<hub-id>`.

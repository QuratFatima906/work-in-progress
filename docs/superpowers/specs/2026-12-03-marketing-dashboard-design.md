# Marketing Learning Dashboard: design

Status: awaiting approval

## Intent
A personal dashboard for working through an 8-week, 40-task marketing curriculum. Plain, straightforward and functional; no UI for its own sake. The supplied `CLAUDE.md` is the base requirement; this document records decisions on top of it.

## Decided by the owner
- One browser. No database, backend or login.
- Only app on `wip.quratt.com`, at the root of this repo. Public, not indexed.
- Push to `main` deploys through Vercel.
- Current week = week of the first task, in day order, that is not Completed.
- Reset clears task statuses only. Notes, deliverable notes and journal stay.
- Layout C: a page per task.

## Approaches
- A, single page: fewest parts, long scroll.
- B, sections with inline tasks: was recommended; everything on one screen.
- C, a page per task: focused reading, at the cost of extra navigation. **Chosen.**

## Screens
| Route | Content |
| --- | --- |
| `/` | Completion %, completed out of 40, current week, link to next incomplete task |
| `/weeks` | Week and status filters; 8 expandable weeks with objective, task rows, deliverable and its notes; empty state |
| `/tasks/[id]` | Title, learning, assignment, resources, estimated minutes, status, notes; previous/next links |
| `/resources` | Books and talks with their metadata, then deduplicated task links |
| `/journal` | Add, edit and delete entries; confirm delete |

Desktop: sidebar with Overview, Weeks (each week with its count), Resources, Journal, overall progress, Export, Import, Reset. Mobile: the same links as a top nav.

## Calls made by the builder (correct any of these)
- Each row on `/weeks` has the status select beside the task link, so changing status needs no page visit. This offsets C's main cost.
- Previous/next follow day order across weeks, ignoring filters.
- When all 40 are Completed, Overview says so; current week shows 8.
- Show the JSON's `estimatedMinutes` (60), not the README's 45-60.
- Journal fields: date plus the six JSON prompts, labelled verbatim. Date defaults to today; everything else is optional, but an entry with no text cannot be saved.
- Light theme only.

## Architecture
Next.js static export, TypeScript, Tailwind. No state, UI or animation library. `curriculum.json` is copied in unchanged and drives all routes.

Storage: one key, `marketing-dashboard:v1`, separate from the curriculum:
- `version`, `statuses` (by task ID), `taskNotes` (by task ID), `deliverableNotes` (by week ID), `journal` (entries with their own IDs).
- Saved on every edit. Load before the first write, so reload never overwrites progress.
- Invalid stored data is copied to a backup key, the app starts empty, and a message says so.
- If a save fails, show a visible error; do not imply it saved.
- Changes in another tab are picked up through the `storage` event.

Import: validate the whole file (version, shapes, known IDs, allowed statuses), reject it entirely with a reason if invalid, and confirm before replacing. Export uses the same shape.

## Visual and interaction
Warm off-white, charcoal, green for completion only, hairline dividers rather than cards, generous spacing. Native `select`, `details`, `textarea` and `dialog`. Visible focus; status always in text. Motion is limited to button press feedback (`scale(0.97)`, 160ms ease-out), off under reduced motion. No page animation.

## Non-goals
Sync, accounts, dark mode, start dates, reminders, charts, analytics.

## Checks
Node's built-in test runner: progress, current week, next task, persistence, invalid data, import/export round trip, reset scope, and 40 unique tasks. Build and type check. Browser check of keyboard use, mobile width, reload persistence and link attributes.

## Release
`noindex` metadata. First push, Vercel project creation and attaching `wip.quratt.com` each happen only after the owner's OK. Progress saved on localhost or a preview URL does not carry over, except through export/import.

## Amendment, 2026-12-03: visual reference
The owner named aiforui.dev/learn as the UI inspiration; it replaces the visual and sidebar descriptions above. Inter (self-hosted by Next), near-white background, 8px fields, pill buttons, blue focus. Header holds Overview, Weeks, Resources and Journal; the desktop sidebar lists all tasks by week with their status. On mobile the sidebar is hidden and Export/Import/Reset move to the footer. Light only, no thumbnail grid, field borders darker than the reference for visibility.

## Amendment, 2026-12-03: done/not done
Owner's request: no status dropdowns. Week rows link to the task and show a green tick when done; the task page has one "Mark as done" button that can be reverted. "In progress" is no longer settable; stored or imported values of it still load and count as not done. The status filter is All / Not done / Done.

## Amendment, 2026-12-03: no Weeks page
Owner's request: the left menu replaces `/weeks`, so the filters and their empty state are gone. Builder's calls: each task page shows its week and objective; the week's last task shows the deliverable and its notes; on mobile the menu is an expandable "All tasks" list.

## Amendment, 2026-12-03: curriculum wording
Owner's request: the course refers to no specific business. Day 1 asks the learner to think of a business idea, and the six affected lines refer to that idea. The repo's `curriculum.json` therefore no longer matches the supplied file.

## Amendment, 2026-12-03: softer boxes
Owner's request: light field and button borders like the reference (replaces the darker borders above), and a filled green circled tick in the menu.

## Amendment, 2026-12-03: grey tick
Owner's request: the tick is muted grey instead of green.

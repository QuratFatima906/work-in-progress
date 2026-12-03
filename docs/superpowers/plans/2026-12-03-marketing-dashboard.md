# Marketing Dashboard Implementation Plan

**Goal:** Static, browser-persisted learning dashboard for 40 tasks.
**Architecture:** Pure logic in `lib/progress.ts`; one client store over localStorage; thin pages.
**Tech Stack:** Next.js static export, TypeScript, Tailwind, node:test.
**Spec:** ../specs/2026-12-03-marketing-dashboard-design.md
**Execution:** native, in session. No commits until the owner asks.

## Global Constraints
- `curriculum.json` drives all content (wording amended, see spec). Key `marketing-dashboard:v1`.
- No state, UI or animation libraries. External links: `target=_blank rel="noopener noreferrer"`.

## Review Focus
- Corrupt stored JSON: backed up, never silently overwritten (Task 1).
- Import with unknown IDs or bad status: rejected whole (Task 1).
- Inherited keys such as `__proto__`/`toString` as IDs: rejected (Task 1).
- Storage quota/blocked: visible error (Task 2).
- Edits in a second tab: picked up, not clobbered (Task 2).

## Tasks
- [x] 1. `lib/curriculum.ts`, `lib/progress.ts` (`emptyData`, `parseData(text)`, `summary(data)`, `resetStatuses(data)`), `lib/storage.ts` (`load(storage)`, `save(storage, data)`); tests first in `tests/progress.test.ts`.
- [x] 2. `components/store.tsx`: `useProgress()` giving data, update, error; hydrate before any write.
- [x] 3. Shell (sidebar/top nav, export, import, reset) and pages `/`, `/weeks`, `/tasks/[id]`, `/resources`, `/journal`.
- [x] 4. `npm test`, typecheck, build; browser check of reload, import/export, reset, keyboard, mobile.
- [x] 5. README run instructions. Release only after the owner's OK.

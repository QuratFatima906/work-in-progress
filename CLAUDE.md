# Marketing Learning Dashboard

Build a personal, responsive learning dashboard using Next.js, TypeScript and Tailwind CSS. Use curriculum.json as the source of truth. Do not rewrite or omit curriculum content.

## Features
- Overview: overall completion percentage, completed tasks out of 40, current week, next incomplete task.
- Eight expandable weeks with five daily tasks each, learning objective and weekly deliverable.
- Each task shows title, learning activity, practical assignment, resource links, status and editable notes.
- Status options: Not started, In progress, Completed. Only Completed counts toward progress. Allow reverting status.
- Filter by week and status; provide a resource library and journal.
- Journal fields: date, brand/campaign, attention hook, audience, emotion, technique, application to my business.
- Persist task status, notes, journal and deliverable notes in localStorage using stable IDs and a versioned storage key. Do not overwrite saved progress on reload. Handle invalid stored data gracefully. Export/import progress as JSON; validate imports and confirm before replacing data. No backend or login required for v1. Progress is browser-specific.
- Resource links open in a new tab with rel=noopener noreferrer. Provide an empty state for filters and a confirmation before resetting progress.
- All tasks start as Not started. No mandatory start date; learn at your own pace.

## Design
Clean editorial learning workspace, warm off-white background, charcoal typography, restrained green completion accents, generous spacing, thin borders. Avoid excessive cards, gradients and decorative dashboards. Desktop sidebar for weeks, overview and resources; mobile-friendly navigation. Use accessible native controls, visible focus states and text status labels. Show task progress and weekly deliverables clearly.

## Acceptance criteria
All 40 tasks render from JSON; progress updates immediately and survives reload; notes and journal persist; export/import round-trip works; keyboard navigation and mobile layout work; links are clickable; no paid campaign is required. Add tests for progress calculations and persistence. Build and run checks before handoff.

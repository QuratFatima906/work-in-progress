# Accounts, sync, analytics and feedback: design

Status: Better Auth + Neon approved. The remaining design decisions are awaiting approval. Replaces "no backend or login" in the first design.

## Intent
The dashboard will be shared with other learners. Their progress should follow them across devices, and the owner needs to know how many people start and complete the course and what they suggest. Plain and functional, as before.

## Decided by the owner
- Google sign-in. Anyone with the link can create an account.
- Signing in is optional; guests keep working in browser storage.
- Owner sees analytics (people who started/completed) plus feedback and suggestions.

## Auth, database and hosting
- Better Auth handles Google sign-in and sessions. Neon Postgres stores auth records and application data.
- Proposed deployment: run the existing Next.js app on hosting that supports server routes for auth and the application API. This replaces the current static-only export. Guest progress continues to use browser storage.
- Neon compute wakes on the next database request after inactivity. The first request may take longer. See [Neon scale to zero](https://neon.com/docs/introduction/scale-to-zero).

## Builder's calls (correct any)
1. Started = signed-in account with at least one task ever done. Completed = all 40 done at least once. Both dates are kept, so undoing or resetting does not change the counts.
2. Analytics also shows accounts, active in the last 7 days, and people done per task (shows where they drop off). Totals only: no names, notes or journals.
3. Guests are not counted. Counting them would need tracking.
4. Feedback is one page linked from the header: type (Feedback or Suggestion), message, and the task they came from. Sign-in required, to limit spam. Owner sees the sender's name and email; the form says so.
5. `/admin` shows analytics and feedback. The server checks the signed-in user against an admin list in the database before returning either. The list holds the owner's user ID.
6. First sign-in with progress in the browser: ask before copying. Account data wins over conflicts; notes that differ are both kept, separated by a line. Guest data is removed from the browser only after the copy is confirmed.
7. Signing out clears the account's data from that browser.
8. Short privacy page, and "Delete my account", which removes progress, journal and feedback after confirmation. Export stays.

## Data
- `progress` (user, kind, item ID, value, updated time): one row per status, task note or deliverable note, so two devices do not overwrite each other's other items.
- `journal` (user, entry ID, fields), `feedback` (user, type, message, task ID), `milestones` (user, started, completed), `admins` (user).
- Database credentials stay on the server. Learner endpoints derive the user ID from the Better Auth session and scope reads and writes to that user. Admin membership is managed outside learner endpoints. The database records `milestones` when progress changes. The server enforces input length limits.
- The admin API checks membership on every request. It returns aggregate analytics and exposes feedback through an admin-only endpoint.

## Behaviour
- Same item edited on two devices: the latest save wins.
- Offline or failed save: edits stay in the browser, a message says they are not synced, and they retry.
- Guests see no change except a "Sign in" link.

## Checks
Existing tests, plus merge rules and API access checks with two users and a non-admin. Verify that a user cannot read or change another learner's records and that a non-admin cannot access analytics or feedback. Full sign-in test by the owner, since it uses a Google account.

## Non-goals
Email sign-in, per-person reports, guest tracking, email notifications, live updates between open devices.

## Owner steps and approvals
Set up the Neon project and Google sign-in client, choose hosting for the Next.js server routes, and approve pushing and deploying. Each is asked for at the time.

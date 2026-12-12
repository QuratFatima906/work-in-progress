# WIP

WIP has two self-paced courses. Social Media Marketing covers 40 tasks in eight weeks (`curriculum.json`). The Etsy Experiment covers 70 tasks in 14 days (`etsy.json`).

Guests save progress in their browser. Signed-in learners can sync progress, notes and journal entries across devices. Export and import are available in either mode.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run build
```

## Accounts and hosting

1. Use a Node.js host that runs Next.js route handlers. Start the production build with `npm start`.
2. Create a Neon database and Google OAuth web client. In Google, register the redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`. Use the exact public origin for `BETTER_AUTH_URL`.
3. Set the five variables in [.env.example](.env.example), including a unique secret of at least 32 characters and your Neon connection string. Keep them on the server. Locally, put them in `.env.local`. Leave all five unset for guest-only development.
4. Run `npm run db:migrate` with those variables available. It creates the Better Auth and dashboard tables.
5. Sign in as the owner, then use the Neon SQL editor to look up the owner’s ID and grant that specific ID access.

```sql
SELECT id, email FROM "user" WHERE email = 'owner@example.com';
INSERT INTO learner_admins (user_id) VALUES ('owner-user-id') ON CONFLICT DO NOTHING;
```

Open `/admin` to view totals and feedback. Recent activity counts signed-in accounts that used the dashboard in the last seven days. Task counts reflect learners who completed each task at least once. Account deletion removes the learner from those totals.

For local integration checks, set `TEST_DATABASE_URL` to an empty, disposable PostgreSQL database and run `npm run test:accounts`. This check applies migrations and creates test accounts. The Google sign-in check uses the owner’s configured OAuth client and Google account.

# Accounts and analytics setup guide

Set up Neon and Google sign-in locally, then configure your production host and verify the live dashboard before sharing it. The hosting steps use Vercel as an example.

The [feature walkthrough](feature-walkthrough.mp4) is saved alongside this guide. It uses a local PostgreSQL database and test sessions for the signed-in flows.

## 1 Create the Neon database

1. Create a project in the Neon Console.
2. Open **Connect**, select your database and its owner role, and copy the connection string.
3. Keep the complete string, including its SSL parameters. Store it as `DATABASE_URL` in your local or hosting environment. It contains a database password.

[Neon connection guide](https://neon.com/docs/connect/connect-from-any-app)

## 2 Create the Google OAuth client

1. In Google Cloud Console, create or select a project and open **Google Auth Platform**.
2. Under **Branding**, enter the dashboard name, support email, and developer contact email.
3. Under **Audience**, choose **External** so learners outside your organization can use it. Add your Google account as a test user if prompted.
4. Under **Clients**, create a **Web application** client and add this exact **Authorized redirect URI**.

```text
http://localhost:3000/api/auth/callback/google
```

5. Save the client ID and client secret.

[Google OAuth setup](https://developers.google.com/identity/protocols/oauth2/web-server) · [Better Auth callback guide](https://better-auth.com/docs/authentication/google)

## 3 Run the migration and test sign in locally

From the repository on the `accounts-and-analytics` branch, add these five entries to the existing `.env.local` file. Preserve any other entries. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32` and paste the result into the file.

```dotenv
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your-generated-secret
DATABASE_URL=your-neon-connection-string
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Run these commands in the repository.

```sh
npm ci
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. Complete a task as a guest, then select **Sign in** followed by **Continue with Google**. Accept **Copy progress** and confirm the completed task appears when you sign into the same account from a second browser profile.

## 4 Grant yourself admin access

After signing in once, open the **SQL Editor** in Neon and select the same database you migrated. Substitute the exact email you used to sign in and run:

```sql
INSERT INTO learner_admins (user_id)
SELECT id FROM "user" WHERE email = 'your-google-email@example.com'
ON CONFLICT DO NOTHING;
```

Reload the dashboard and open `/admin`. Send a test suggestion from **Feedback** and confirm it appears in the admin inbox. If the insert adds zero rows, check that the email and database match your sign-in, or verify that the admin entry already exists.

## 5 Configure production and approve deployment

1. Choose a Node.js host and the stable HTTPS address learners will use. On Vercel, use the existing project if it is connected to this repository. Select the **Next.js** preset, clear any output-directory override pointing to `out`, and confirm which branch Vercel tracks for production.
2. Add the production callback under Google’s **Authorized redirect URIs**. Use the actual hostname and append `/api/auth/callback/google`.
3. Set all five environment variables on the host. Set `BETTER_AUTH_URL` to the production origin, such as `https://your-dashboard.vercel.app`, and generate a fresh production `BETTER_AUTH_SECRET`. If you use a separate production database, migrate it and grant admin access there after your first live sign-in.
4. Share your host and URL with Codex and explicitly approve the push and deployment. The implementation is on the local `accounts-and-analytics` branch.

[Vercel build settings](https://vercel.com/docs/builds) · [Production branch settings](https://vercel.com/docs/git) · [Vercel environment variables](https://vercel.com/docs/environment-variables)

## 6 Verify the live site before sharing

1. Sign in on the production URL, check sync in a second browser profile, and send feedback.
2. Confirm your owner account can open `/admin` and a regular learner account sees an access-denied message.
3. In Google Auth Platform, publish the **External** OAuth app and complete any branding steps Google shows. Share the stable production URL after the checks pass.

[Google OAuth publishing states](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)

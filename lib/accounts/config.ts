export function accountConfig() {
  const { DATABASE_URL, BETTER_AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

  if (!DATABASE_URL && !BETTER_AUTH_URL && !BETTER_AUTH_SECRET && !GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_SECRET) {
    return null;
  }
  if (!DATABASE_URL || !BETTER_AUTH_URL || !BETTER_AUTH_SECRET || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    throw new Error('Account configuration is incomplete.');
  }

  return {
    databaseUrl: DATABASE_URL,
    baseURL: new URL(BETTER_AUTH_URL).origin,
    secret: BETTER_AUTH_SECRET,
    google: { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET },
  };
}

import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import { accountConfig } from './config.ts';

function connect(config: NonNullable<ReturnType<typeof accountConfig>>) {
  const database = new Pool({ connectionString: config.databaseUrl, connectionTimeoutMillis: 10000, max: 5 });
  const auth = betterAuth({
    database,
    baseURL: config.baseURL,
    secret: config.secret,
    socialProviders: { google: config.google },
    disabledPaths: ['/delete-user', '/delete-user/callback'],
  });

  return { database, auth, origin: config.baseURL };
}

let services: ReturnType<typeof connect> | undefined;

export function accountServices(): ReturnType<typeof connect> | null {
  const config = accountConfig();
  if (!config) {
    return null;
  }
  return services ??= connect(config);
}

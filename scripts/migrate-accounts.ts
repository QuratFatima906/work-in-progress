import { readFile } from 'node:fs/promises';
import { getMigrations } from 'better-auth/db/migration';
import { accountServices } from '../lib/accounts/auth.ts';

const services = accountServices();
if (!services) {
  throw new Error('Set the account environment variables before migrating.');
}

try {
  const { runMigrations } = await getMigrations(services.auth.options);
  await runMigrations();
  await services.database.query(await readFile(new URL('../db/accounts.sql', import.meta.url), 'utf8'));
} finally {
  await services.database.end();
}

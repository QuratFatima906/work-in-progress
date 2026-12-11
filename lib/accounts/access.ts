import { accountServices } from './auth.ts';

export function privateJson(value: unknown, status = 200): Response {
  return Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function learner(request: Request) {
  const services = accountServices();
  if (!services) {
    return null;
  }
  const session = await services.auth.api.getSession({ headers: request.headers });
  return session ? { ...services, user: session.user } : null;
}

export async function isAdmin(database: NonNullable<ReturnType<typeof accountServices>>['database'], userId: string): Promise<boolean> {
  const result = await database.query('SELECT 1 FROM learner_admins WHERE user_id = $1', [userId]);
  return result.rowCount === 1;
}

export async function admin(request: Request) {
  const account = await learner(request);
  if (!account) {
    return privateJson({ error: 'Sign in to continue.' }, 401);
  }
  if (!await isAdmin(account.database, account.user.id)) {
    return privateJson({ error: 'This page is for administrators.' }, 403);
  }
  return account.database;
}

export function permitsWrite(request: Request, account: NonNullable<Awaited<ReturnType<typeof learner>>>): boolean {
  return request.headers.get('origin') === account.origin &&
    request.headers.get('x-learner') === account.user.id;
}

export async function readJson(request: Request, limit: number): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) {
    return null;
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        return JSON.parse(text + decoder.decode());
      }
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

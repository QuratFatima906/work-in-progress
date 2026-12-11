import { learner, permitsWrite, privateJson } from '../../../../lib/accounts/access.ts';

export async function POST(request: Request): Promise<Response> {
  const account = await learner(request);
  if (!account) {
    return privateJson({ error: 'Your session has expired.' }, 401);
  }
  if (!permitsWrite(request, account)) {
    return privateJson({ error: 'The active account has changed. Refresh and try again.' }, 403);
  }
  return account.auth.api.signOut({ headers: request.headers, asResponse: true });
}

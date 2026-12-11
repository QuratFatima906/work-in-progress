import { learner, permitsWrite, privateJson } from '../../../lib/accounts/access.ts';

export async function DELETE(request: Request): Promise<Response> {
  const account = await learner(request);
  if (!account) {
    return privateJson({ error: 'Sign in to delete your account.' }, 401);
  }
  if (!permitsWrite(request, account)) {
    return privateJson({ error: 'The active account has changed. Refresh and try again.' }, 403);
  }

  await account.database.query('DELETE FROM "user" WHERE id = $1', [account.user.id]);
  return privateJson({ deleted: true });
}

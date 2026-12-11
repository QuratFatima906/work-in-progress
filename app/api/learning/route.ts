import { isAdmin, learner, permitsWrite, privateJson, readJson } from '../../../lib/accounts/access.ts';
import { parseSave, SYNC_LIMIT } from '../../../lib/accounts/changes.ts';
import { markActive, MergeLimitError, readLearning, saveLearning } from '../../../lib/accounts/learning-db.ts';

export async function GET(request: Request): Promise<Response> {
  const account = await learner(request);
  if (!account) {
    return privateJson({ user: null });
  }

  const { user, database } = account;
  await markActive(database, user.id);
  const [data, admin] = await Promise.all([readLearning(database, user.id), isAdmin(database, user.id)]);
  return privateJson({ user: { id: user.id, name: user.name, email: user.email, admin }, data });
}

export async function POST(request: Request): Promise<Response> {
  const account = await learner(request);
  if (!account) {
    return privateJson({ error: 'Sign in to sync your progress.' }, 401);
  }
  if (!permitsWrite(request, account)) {
    return privateJson({ error: 'The active account has changed. Refresh and try again.' }, 403);
  }

  const save = parseSave(await readJson(request, SYNC_LIMIT));
  if (!save) {
    return privateJson({ error: 'Progress exceeds the sync limits or contains invalid entries.' }, 422);
  }

  try {
    return privateJson({ data: await saveLearning(account.database, account.user.id, save) });
  } catch (error) {
    if (error instanceof MergeLimitError) {
      return privateJson({ error: error.message }, 422);
    }
    throw error;
  }
}

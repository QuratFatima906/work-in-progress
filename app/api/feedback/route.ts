import { learner, permitsWrite, privateJson, readJson } from '../../../lib/accounts/access.ts';
import { FEEDBACK_LIMIT } from '../../../lib/accounts/changes.ts';
import { lessons } from '../../../lib/lesson-links.ts';

export async function POST(request: Request): Promise<Response> {
  const account = await learner(request);
  if (!account) {
    return privateJson({ error: 'Sign in to send feedback.' }, 401);
  }
  if (!permitsWrite(request, account)) {
    return privateJson({ error: 'The active account has changed. Refresh and try again.' }, 403);
  }

  const payload = await readJson(request, 32768);
  if (!payload || typeof payload !== 'object' || !('message' in payload) || !('type' in payload) || !('taskId' in payload)) {
    return privateJson({ error: 'Enter a message and choose a type.' }, 422);
  }
  const { message, type, taskId } = payload;
  if (typeof message !== 'string' || !message.trim() || message.length > FEEDBACK_LIMIT || message.includes('\0') ||
    (type !== 'Feedback' && type !== 'Suggestion') || (taskId !== null && !lessons.some(({ id }) => id === taskId))) {
    return privateJson({ error: 'Check the message, type and task and try again.' }, 422);
  }

  await account.database.query(
    'INSERT INTO learner_feedback (user_id, type, message, task_id) VALUES ($1, $2, $3, $4)',
    [account.user.id, type, message.trim(), taskId],
  );
  return privateJson({ sent: true }, 201);
}

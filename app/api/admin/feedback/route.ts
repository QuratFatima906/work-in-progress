import { admin, privateJson } from '../../../../lib/accounts/access.ts';

export async function GET(request: Request): Promise<Response> {
  const db = await admin(request);
  if (db instanceof Response) {
    return db;
  }

  const before = new URL(request.url).searchParams.get('before');
  if (before !== null && !/^\d{1,18}$/.test(before)) {
    return privateJson({ error: 'Invalid feedback page.' }, 400);
  }
  const { rows } = await db.query(
    `SELECT f.id, f.type, f.message, f.task_id AS "taskId", f.created_at AS "createdAt", u.name, u.email
     FROM learner_feedback f JOIN "user" u ON u.id = f.user_id
     WHERE ($1::bigint IS NULL OR f.id < $1) ORDER BY f.id DESC LIMIT 51`,
    [before],
  );
  return privateJson({ feedback: rows.slice(0, 50), before: rows.length > 50 ? rows[49].id : null });
}

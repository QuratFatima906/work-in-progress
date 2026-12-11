import { admin, privateJson } from '../../../../lib/accounts/access.ts';

export async function GET(request: Request): Promise<Response> {
  const db = await admin(request);
  if (db instanceof Response) {
    return db;
  }
  const [totals, tasks] = await Promise.all([
    db.query(`SELECT (SELECT count(*)::int FROM "user") AS accounts,
      count(started_at)::int AS started, count(completed_at)::int AS completed,
      count(*) FILTER (WHERE active_at >= now() - interval '7 days')::int AS active
      FROM learner_milestones`),
    db.query('SELECT task_id AS id, count(*)::int AS done FROM learner_task_history GROUP BY task_id'),
  ]);
  return privateJson({ totals: totals.rows[0], tasks: tasks.rows });
}

import { admin, privateJson } from '../../../../lib/accounts/access.ts';
import { etsyTasks, tasks } from '../../../../lib/curriculum.ts';

const marketing = tasks.map(task => task.id);
const etsy = etsyTasks.map(task => task.id);

export async function GET(request: Request): Promise<Response> {
  const db = await admin(request);
  if (db instanceof Response) {
    return db;
  }

  /* Include completions saved before Etsy history tracking. */
  const { rows: [report] } = await db.query(`
    WITH history AS (
      SELECT user_id, task_id FROM learner_task_history
      UNION
      SELECT user_id, item_id FROM learner_progress
      WHERE kind = 'statuses' AND value = '"Completed"'::jsonb
    ), learners AS (
      SELECT user_id,
        count(*) FILTER (WHERE task_id = ANY($1::text[])) AS marketing,
        count(*) FILTER (WHERE task_id = ANY($2::text[])) AS etsy
      FROM history GROUP BY user_id
    ), counts AS (
      SELECT task_id AS id, count(*)::int AS done FROM history GROUP BY task_id
    )
    SELECT
      (SELECT count(*)::int FROM "user") AS accounts,
      (SELECT count(*)::int FROM learner_milestones WHERE active_at >= now() - interval '7 days') AS active,
      count(*) FILTER (WHERE marketing > 0 OR etsy > 0)::int AS started,
      count(*) FILTER (WHERE marketing = cardinality($1) OR etsy = cardinality($2))::int AS completed,
      count(*) FILTER (WHERE marketing > 0)::int AS marketing_started,
      count(*) FILTER (WHERE marketing = cardinality($1))::int AS marketing_completed,
      count(*) FILTER (WHERE etsy > 0)::int AS etsy_started,
      count(*) FILTER (WHERE etsy = cardinality($2))::int AS etsy_completed,
      (SELECT coalesce(json_agg(counts), '[]') FROM counts) AS tasks
    FROM learners`, [marketing, etsy]);

  const { accounts, active, started, completed } = report;
  return privateJson({
    totals: { accounts, active, started, completed },
    courses: {
      marketing: { started: report.marketing_started, completed: report.marketing_completed },
      etsy: { started: report.etsy_started, completed: report.etsy_completed },
    },
    tasks: report.tasks,
  });
}

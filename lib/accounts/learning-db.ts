import type { Pool, PoolClient } from 'pg';
import { tasks, etsyTasks, taskIds } from '../curriculum.ts';
import { emptyData, type Data } from '../progress.ts';
import { apply, diff, mergeGuest, NOTE_LIMIT, type Change, type Save } from './changes.ts';

const marketingIds = tasks.map(({ id }) => id);
const etsyIds = etsyTasks.map(({ id }) => id);

export async function readLearning(db: Pool | PoolClient, userId: string): Promise<Data> {
  const { rows } = await db.query<Change>(
    `SELECT kind, item_id AS id, value FROM learner_progress WHERE user_id = $1 AND value IS NOT NULL
     UNION ALL SELECT 'journal', item_id, value FROM learner_journal WHERE user_id = $1`,
    [userId],
  );
  return apply(emptyData(), rows);
}

async function writeChanges(db: PoolClient, userId: string, changes: Change[]): Promise<void> {
  // A batch can edit the same item twice. Only the final value belongs in storage.
  const latest = new Map(changes.map(change => [change.kind + ':' + change.id, change]));
  const rows = [...latest.values()];
  const progress = rows.filter(row => row.kind !== 'journal');
  const entries = rows.filter(row => row.kind === 'journal' && row.value !== null);
  const deleted = rows.filter(row => row.kind === 'journal' && row.value === null).map(row => row.id);

  if (progress.length) {
    await db.query(
      `INSERT INTO learner_progress (user_id, kind, item_id, value)
       SELECT $1, kind, id, value FROM jsonb_to_recordset($2::jsonb) AS changes(kind text, id text, value jsonb)
       ON CONFLICT (user_id, kind, item_id) DO UPDATE SET value = EXCLUDED.value, updated_at = clock_timestamp()`,
      [userId, JSON.stringify(progress)],
    );
  }
  if (entries.length) {
    await db.query(
      `INSERT INTO learner_journal (user_id, item_id, value)
       SELECT $1, id, value FROM jsonb_to_recordset($2::jsonb) AS changes(id text, value jsonb)
       ON CONFLICT (user_id, item_id) DO UPDATE SET value = EXCLUDED.value`,
      [userId, JSON.stringify(entries)],
    );
  }
  if (deleted.length) {
    await db.query('DELETE FROM learner_journal WHERE user_id = $1 AND item_id = ANY($2::text[])', [userId, deleted]);
  }
}

export async function markActive(db: Pool | PoolClient, userId: string): Promise<void> {
  await db.query(
    `INSERT INTO learner_milestones (user_id) VALUES ($1)
     ON CONFLICT (user_id) DO UPDATE SET active_at = clock_timestamp()
     WHERE learner_milestones.active_at < now() - interval '5 minutes'`,
    [userId],
  );
}

export class MergeLimitError extends Error {}

export async function saveLearning(pool: Pool, userId: string, save: Save): Promise<Data> {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    /* Serialize merges and milestones for each learner. */
    await db.query('SELECT id FROM "user" WHERE id = $1 FOR UPDATE', [userId]);
    const receipt = await db.query(
      'INSERT INTO learner_saves VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, save.id],
    );

    if (receipt.rowCount) {
      await markActive(db, userId);
      let changes: Change[];
      if ('guest' in save) {
        const account = await readLearning(db, userId);
        changes = diff(account, mergeGuest(account, save.guest));
        if (changes.some(({ value }) => typeof value === 'string' && value.length > NOTE_LIMIT)) {
          throw new MergeLimitError('Combined notes exceed the account limit. Shorten the browser notes and try again.');
        }
      } else {
        changes = save.changes;
      }

      const completed = changes.filter(({ kind, value }) => kind === 'statuses' && value === 'Completed').map(({ id }) => id);
      if (changes.some(change => change.kind === 'statuses')) {
        /* Capture existing Etsy progress before a reset. */
        await db.query(
          `INSERT INTO learner_task_history (user_id, task_id)
           SELECT $1, task_id FROM unnest($2::text[]) AS task_id WHERE task_id = ANY($3::text[])
           UNION SELECT user_id, item_id FROM learner_progress
             WHERE user_id = $1 AND kind = 'statuses' AND value = '"Completed"'::jsonb AND item_id = ANY($3::text[])
           ON CONFLICT DO NOTHING`,
          [userId, completed, [...taskIds]],
        );
      }
      await writeChanges(db, userId, changes);

      await db.query(
        `UPDATE learner_milestones SET
           started_at = coalesce(started_at, CASE WHEN history.done > 0 THEN now() END),
           completed_at = coalesce(completed_at, CASE WHEN history.marketing = cardinality($2::text[]) OR history.etsy = cardinality($3::text[]) THEN now() END)
         FROM (SELECT count(*) AS done,
                 count(*) FILTER (WHERE task_id = ANY($2::text[])) AS marketing,
                 count(*) FILTER (WHERE task_id = ANY($3::text[])) AS etsy
               FROM learner_task_history WHERE user_id = $1) AS history
         WHERE user_id = $1`,
        [userId, marketingIds, etsyIds],
      );
    }

    const data = await readLearning(db, userId);
    await db.query('COMMIT');
    return data;
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}

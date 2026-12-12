import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { getMigrations } from 'better-auth/db/migration';
import { GET as analytics } from '../app/api/admin/analytics/route.ts';
import { GET as feedbackInbox } from '../app/api/admin/feedback/route.ts';
import { GET as learning, POST as save } from '../app/api/learning/route.ts';
import { POST as feedback } from '../app/api/feedback/route.ts';
import { POST as startAuth } from '../app/api/auth/[...nextauth]/route.ts';
import { POST as signOut } from '../app/api/account/sign-out/route.ts';
import { DELETE as deleteAccount } from '../app/api/account/route.ts';
import { accountServices } from '../lib/accounts/auth.ts';
import { tasks, etsyTasks } from '../lib/curriculum.ts';
import { emptyData } from '../lib/progress.ts';

const origin = 'http://localhost:3000';
const secret = 'integration-test-secret-for-local-auth-sessions';
const testURL = process.env.TEST_DATABASE_URL;
type Actor = { id: string; cookie: string };

function request(actor?: Actor, payload?: unknown, expected = actor?.id, method = payload ? 'POST' : 'GET'): Request {
  const headers = new Headers({ Origin: origin, 'Content-Type': 'application/json' });
  if (actor && expected) {
    headers.set('Cookie', actor.cookie);
    headers.set('X-Learner', expected);
  }
  return new Request(`${origin}/api/test`, { method, headers, body: payload ? JSON.stringify(payload) : undefined });
}

test('real PostgreSQL and Better Auth sessions isolate learners and protect admin endpoints', { skip: !testURL }, async () => {
  process.env.DATABASE_URL = testURL;
  process.env.BETTER_AUTH_URL = origin;
  process.env.BETTER_AUTH_SECRET = secret;
  process.env.GOOGLE_CLIENT_ID = 'local-test-client';
  process.env.GOOGLE_CLIENT_SECRET = 'local-test-secret';
  const services = accountServices();
  assert.ok(services);
  const { database, auth } = services;
  const ids: string[] = [];

  async function actor(name: string): Promise<Actor> {
    const context = await auth.$context;
    const user = await context.internalAdapter.createUser({ name, email: `${randomUUID()}@example.com`, emailVerified: true }, { method: 'admin' });
    ids.push(user.id);
    const session = await context.internalAdapter.createSession(user.id);
    assert.ok(session);
    const signature = createHmac('sha256', secret).update(session.token).digest('base64');
    const cookie = `${context.authCookies.sessionToken.name}=${encodeURIComponent(`${session.token}.${signature}`)}`;
    return { id: user.id, cookie };
  }

  try {
    const { runMigrations } = await getMigrations(auth.options);
    await runMigrations();
    await database.query(await readFile(new URL('../db/accounts.sql', import.meta.url), 'utf8'));

    const oauth = await startAuth(new Request(`${origin}/api/auth/sign-in/social`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google', callbackURL: '/feedback?task=w1-d1' }),
    }));
    assert.equal(oauth.status, 200);
    const redirect = new URL((await oauth.json()).url);
    assert.equal(redirect.hostname, 'accounts.google.com');
    assert.equal(redirect.searchParams.get('redirect_uri'), `${origin}/api/auth/callback/google`);

    const owner = await actor('Owner');
    const learner = await actor('Learner');
    await database.query('INSERT INTO learner_admins (user_id) VALUES ($1)', [owner.id]);

    assert.equal((await save(request(undefined, { id: randomUUID(), changes: [] }))).status, 401);
    assert.equal((await analytics(request())).status, 401);
    assert.equal((await analytics(request(learner))).status, 403);
    assert.equal((await feedbackInbox(request(learner))).status, 403);

    const [first, second] = tasks.map(({ id }) => id);
    const initial = {
      id: randomUUID(),
      changes: [{ kind: 'taskNotes', id: first, value: 'Learner’s private note' }],
    };
    assert.equal((await save(request(owner, initial, learner.id))).status, 403);
    assert.equal((await save(request(learner, initial))).status, 200);
    assert.deepEqual((await (await learning(request(owner))).json()).data, emptyData());

    const entry = {
      id: randomUUID(), date: '2026-12-03', brand: 'Example', hook: '', audience: '', emotion: '', technique: '', application: '',
    };
    const batch = await save(request(learner, { id: randomUUID(), changes: [
      { kind: 'taskNotes', id: second, value: 'First' },
      { kind: 'journal', id: entry.id, value: entry },
      { kind: 'taskNotes', id: second, value: 'Last' },
    ] }));
    assert.equal(batch.status, 200);
    const { data } = await batch.json();
    assert.equal(data.taskNotes[second], 'Last');
    assert.equal(data.journal[0].brand, entry.brand);
    const removed = await save(request(learner, { id: randomUUID(), changes: [
      { kind: 'journal', id: entry.id, value: null },
      { kind: 'taskNotes', id: second, value: null },
    ] }));
    assert.equal(removed.status, 200);
    const cleared = (await removed.json()).data;
    assert.deepEqual(cleared.journal, []);
    assert.equal(cleared.taskNotes[second], undefined);

    const guest = emptyData();
    guest.taskNotes[first] = 'Browser note';
    const copy = { id: randomUUID(), guest };
    assert.equal((await save(request(learner, copy))).status, 200);
    const retried = await (await save(request(learner, copy))).json();
    assert.equal(retried.data.taskNotes[first], 'Learner’s private note\n---\nBrowser note');

    const separate = { id: randomUUID(), changes: [{ kind: 'taskNotes', id: second, value: 'Second device' }] };
    const completed = { id: randomUUID(), changes: tasks.map(({ id }) => ({ id, kind: 'statuses', value: 'Completed' })) };
    const responses = await Promise.all([save(request(learner, separate)), save(request(learner, completed))]);
    assert.deepEqual(responses.map(({ status }) => status), [200, 200]);
    assert.equal((await save(request(learner, {
      id: randomUUID(), changes: tasks.map(({ id }) => ({ id, kind: 'statuses', value: null })),
    }))).status, 200);

    const response = await (await learning(request(learner))).json();
    assert.equal(response.data.taskNotes[second], 'Second device');
    assert.deepEqual(response.data.statuses, {});
    const report = await (await analytics(request(owner))).json();
    assert.deepEqual(report.totals, { accounts: 2, started: 1, completed: 1, active: 2 });
    assert.equal(report.tasks.length, tasks.length);
    assert.ok(report.tasks.every(({ done }: { done: number }) => done === 1));

    assert.deepEqual(report.courses.etsy, { started: 0, completed: 0 });
    assert.deepEqual(report.courses.marketing, { started: 1, completed: 1 });
    await database.query(
      `INSERT INTO learner_progress (user_id,kind,item_id,value) VALUES ($1,'statuses',$2,'"Completed"')`,
      [learner.id, etsyTasks[0].id],
    );
    const previous = await (await analytics(request(owner))).json();
    assert.deepEqual(previous.courses.etsy, { started: 1, completed: 0 });
    const etsyChanges = etsyTasks.map(({ id }) => ({ id, kind: 'statuses', value: 'Completed' }));
    for (const changes of [etsyChanges.slice(1), etsyChanges.map(change => ({ ...change, value: null }))]) {
      assert.equal((await save(request(learner, { id: randomUUID(), changes }))).status, 200);
    }
    const both = await (await analytics(request(owner))).json();
    assert.deepEqual(both.courses.etsy, { started: 1, completed: 1 });
    assert.deepEqual(both.courses.marketing, report.courses.marketing);
    assert.equal(both.totals.completed, 1);
    assert.equal(both.tasks.length, tasks.length + etsyTasks.length);
    assert.ok(both.tasks.every(({ done }: { done: number }) => done === 1));

    const message = { message: 'Add a practice example', type: 'Suggestion', taskId: first };
    assert.equal((await feedback(request(learner, message))).status, 201);
    assert.equal((await feedback(request(learner, { ...message, taskId: 'etsy-d01' }))).status, 201);
    const inbox = await (await feedbackInbox(request(owner))).json();
    assert.ok(inbox.feedback.some((item: { taskId: string }) => item.taskId === 'etsy-d01'));
    assert.equal(inbox.feedback[0].message, message.message);
    assert.equal(inbox.feedback[0].name, 'Learner');

    assert.equal((await deleteAccount(request(owner, undefined, learner.id, 'DELETE'))).status, 403);
    assert.equal((await deleteAccount(request(learner, undefined, learner.id, 'DELETE'))).status, 200);
    assert.deepEqual(await (await learning(request(learner))).json(), { user: null });
    assert.deepEqual((await (await feedbackInbox(request(owner))).json()).feedback, []);
    assert.deepEqual((await (await analytics(request(owner))).json()).totals, {
      accounts: 1, started: 0, completed: 0, active: 1,
    });
    const signedOut = await signOut(request(owner, {}));
    assert.equal(signedOut.status, 200);
    assert.deepEqual(await (await learning(request(owner))).json(), { user: null });
  } finally {
    await database.query('DELETE FROM "user" WHERE id = ANY($1::text[])', [ids]);
    await database.end();
  }
});

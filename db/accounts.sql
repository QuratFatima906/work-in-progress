CREATE TABLE IF NOT EXISTS learner_progress (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('statuses', 'taskNotes', 'deliverableNotes')),
  item_id text NOT NULL,
  value jsonb,
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (user_id, kind, item_id)
);

CREATE TABLE IF NOT EXISTS learner_journal (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  item_id text NOT NULL,
  value jsonb NOT NULL,
  PRIMARY KEY (user_id, item_id)
);

CREATE TABLE IF NOT EXISTS learner_milestones (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  started_at timestamptz,
  completed_at timestamptz,
  active_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learner_task_history (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  task_id text NOT NULL,
  PRIMARY KEY (user_id, task_id)
);

CREATE TABLE IF NOT EXISTS learner_saves (
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  save_id uuid NOT NULL,
  PRIMARY KEY (user_id, save_id)
);

CREATE TABLE IF NOT EXISTS learner_feedback (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('Feedback', 'Suggestion')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 3000),
  task_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learner_admins (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE
);

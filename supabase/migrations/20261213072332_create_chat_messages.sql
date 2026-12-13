/*
# Create chat_messages table for the InsiderWatch assistant

1. New Tables
- `chat_messages` — persisted chat history for the in-app assistant.
  - `id` (uuid, primary key)
  - `session_id` (text, groups messages into one conversation; the app generates a random id per browser)
  - `role` (text: 'user' or 'assistant')
  - `content` (text, message body)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on `chat_messages`.
- Grant SELECT, INSERT, DELETE to `anon` + `authenticated` (no sign-in in this app).
- Policies allow anon + authenticated to read/insert/delete chat rows: this is a single-tenant, no-auth app and the chat is the user's own assistant conversation, intentionally accessible to the current browser session.
*/

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON chat_messages TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_chat_messages" ON chat_messages;
CREATE POLICY "public_select_chat_messages" ON chat_messages FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_chat_messages" ON chat_messages;
CREATE POLICY "public_insert_chat_messages" ON chat_messages FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_chat_messages" ON chat_messages;
CREATE POLICY "public_delete_chat_messages" ON chat_messages FOR DELETE TO anon, authenticated USING (true);

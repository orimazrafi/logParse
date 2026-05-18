CREATE TABLE IF NOT EXISTS uploads (
  id UUID PRIMARY KEY,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  byte_size BIGINT NOT NULL,
  content_hash TEXT,
  line_count INTEGER,
  status TEXT NOT NULL DEFAULT 'processing',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS log_entries (
  id BIGSERIAL PRIMARY KEY,
  upload_id UUID NOT NULL REFERENCES uploads (id) ON DELETE CASCADE,
  time TIMESTAMPTZ NOT NULL,
  level TEXT NOT NULL,
  message TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS log_entries_upload_id_idx ON log_entries (upload_id);
CREATE INDEX IF NOT EXISTS log_entries_time_idx ON log_entries (time);
CREATE INDEX IF NOT EXISTS log_entries_upload_time_idx ON log_entries (upload_id, time);

ALTER TABLE uploads ADD COLUMN IF NOT EXISTS content_hash TEXT;

CREATE INDEX IF NOT EXISTS uploads_content_hash_idx ON uploads (content_hash)
  WHERE content_hash IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uploads_content_hash_active_uidx
  ON uploads (content_hash)
  WHERE status IN ('processing', 'done') AND content_hash IS NOT NULL;

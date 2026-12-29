CREATE TABLE IF NOT EXISTS studio_auth (id TEXT PRIMARY KEY, digest TEXT NOT NULL, expires INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS studio_versions (doc TEXT NOT NULL, rev INTEGER NOT NULL, stage TEXT NOT NULL, payload TEXT NOT NULL, modified INTEGER NOT NULL, PRIMARY KEY(doc,rev));
CREATE INDEX IF NOT EXISTS studio_published ON studio_versions(doc,stage,rev);
CREATE TABLE IF NOT EXISTS studio_media (id TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, bytes INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS form_submissions (id TEXT PRIMARY KEY, response TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS form_submissions_created ON form_submissions(created);

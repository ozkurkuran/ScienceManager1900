BEGIN;
CREATE TABLE IF NOT EXISTS decision(version TEXT PRIMARY KEY, manifest TEXT NOT NULL CHECK(json_valid(manifest)));
CREATE UNIQUE INDEX IF NOT EXISTS imported ON batch(digest);
PRAGMA user_version=1;
COMMIT;

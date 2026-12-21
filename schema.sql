-- D1 schema for the visitor counter (functions/api/visits.js).
-- The count starts from 563: 562 visitors before counting began, plus one
-- visit already counted by the previous counter service.
CREATE TABLE IF NOT EXISTS counter (
  name  TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO counter (name, value) VALUES ('visits', 563);

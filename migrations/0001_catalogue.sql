-- A read model of content/. It is rewritten on every deploy, so never edit rows by hand.
CREATE TABLE ifp (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  subject TEXT NOT NULL,
  grades TEXT NOT NULL,   -- JSON array, empty = every grade
  modes TEXT NOT NULL,    -- JSON array
  status TEXT NOT NULL,
  topics INTEGER NOT NULL,
  preview TEXT NOT NULL,  -- JSON, see shared/preview.ts
  search TEXT NOT NULL,   -- lower case title, summary, terms and topic titles
  body TEXT NOT NULL      -- the whole IFP as JSON
);
CREATE INDEX ifp_subject ON ifp (subject, title);
CREATE TABLE curriculum (code TEXT NOT NULL, level TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, PRIMARY KEY (code, level));
CREATE TABLE topic (
  code TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  grade INTEGER NOT NULL,
  semester INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL
);
CREATE INDEX topic_place ON topic (subject, grade, semester);
CREATE TABLE outcome (code TEXT PRIMARY KEY, subject TEXT NOT NULL, phase TEXT NOT NULL, element TEXT NOT NULL, text TEXT NOT NULL);
CREATE INDEX outcome_place ON outcome (subject, phase);
CREATE TABLE ifp_topic (ifp TEXT NOT NULL, topic TEXT NOT NULL, PRIMARY KEY (ifp, topic)) WITHOUT ROWID;
CREATE INDEX ifp_topic_topic ON ifp_topic (topic);
CREATE TABLE source (id TEXT PRIMARY KEY, site TEXT NOT NULL, url TEXT NOT NULL, body TEXT NOT NULL);

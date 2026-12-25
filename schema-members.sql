-- Members area: accounts, links, CVs, sessions and the "latest news" posts.
-- Apply once to each database (safe to run again: it only adds what is missing):
--   local:      npx wrangler d1 execute suqoor-visits --local  --file=schema-members.sql
--   production: npx wrangler d1 execute suqoor-visits --remote --file=schema-members.sql
-- Accounts start with no password. Create the first "set password" link with
--   node scripts/invite.mjs munira --remote --base=https://<your-domain>
-- and the team leader can make links for the others from /team/.

CREATE TABLE IF NOT EXISTS members (
  slug          TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  is_admin      INTEGER NOT NULL DEFAULT 0,
  can_news      INTEGER NOT NULL DEFAULT 0,
  cv_static     TEXT,
  position      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS member_links (
  slug  TEXT NOT NULL REFERENCES members(slug) ON DELETE CASCADE,
  kind  TEXT NOT NULL CHECK (kind IN ('call', 'email', 'linkedin', 'github', 'portfolio')),
  value TEXT NOT NULL,
  PRIMARY KEY (slug, kind)
);

CREATE TABLE IF NOT EXISTS member_cv (
  slug        TEXT PRIMARY KEY REFERENCES members(slug) ON DELETE CASCADE,
  filename    TEXT NOT NULL,
  content     BLOB NOT NULL,
  size        INTEGER NOT NULL,
  uploaded_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  slug       TEXT NOT NULL REFERENCES members(slug) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_slug ON sessions(slug);

CREATE TABLE IF NOT EXISTS invites (
  token_hash TEXT PRIMARY KEY,
  slug       TEXT NOT NULL REFERENCES members(slug) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  failures     INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS news_posts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  platform   TEXT NOT NULL CHECK (platform IN ('x', 'linkedin')),
  url        TEXT NOT NULL UNIQUE,
  position   INTEGER NOT NULL,
  created_by TEXT,
  created_at INTEGER NOT NULL
);

-- Current members and links, as on the site today.
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('munira', 'منيرة فهيد الشمري', 'moneera.fahaid@gmail.com', 1, 1, 'assets/cv/munira.pdf', 0);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('nouf', 'نوف نايف الشمري', 'nouf.naif77@gmail.com', 0, 0, 'assets/cv/nouf.pdf', 1);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('mona', 'منى مرشد الشمري', 'mona.3003m@gmail.com', 0, 0, 'assets/cv/mona.pdf', 2);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('abeer', 'عبير الشمري', 'abeer.engals@icloud.com', 0, 0, NULL, 3);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('falak', 'فلك سعد الدهام', 'falak01sa@gmail.com', 0, 0, 'assets/cv/falak.pdf', 4);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('anfal', 'أنفال غانم الركاد', 'anfalganem55@gmail.com', 0, 0, 'assets/cv/anfal.pdf', 5);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('tala', 'تالا المرمش', 't26983076@gmail.com', 0, 0, NULL, 6);
INSERT OR IGNORE INTO members (slug, name, email, is_admin, can_news, cv_static, position) VALUES ('tarfah', 'ترفه ثامر الشمري', 'tarfahalshammari0@gmail.com', 0, 1, 'assets/cv/tarfah.pdf', 7);
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('munira', 'call', '+966533506105');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('munira', 'email', 'moneera.fahaid@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('munira', 'linkedin', 'https://www.linkedin.com/in/munirah-fuhaid-938991384');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('munira', 'github', 'https://github.com/moneerafahaid-collab');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('munira', 'portfolio', 'https://mw-sa.onrender.com/');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('nouf', 'call', '+966541156649');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('nouf', 'email', 'nouf.naif77@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('nouf', 'linkedin', 'https://www.linkedin.com/in/eng-nouf');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('mona', 'call', '+966550086853');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('mona', 'email', 'mona.3003m@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('mona', 'linkedin', 'https://www.linkedin.com/in/mona-alshammri-b14722330/');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('abeer', 'call', '+966505106317');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('abeer', 'email', 'abeer.engals@icloud.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('abeer', 'linkedin', 'https://www.linkedin.com/in/eng-abeer-al-shammari-6656aa233');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('falak', 'call', '+966555651720');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('falak', 'email', 'falak01sa@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('anfal', 'call', '+966504421481');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('anfal', 'email', 'anfalganem55@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('anfal', 'linkedin', 'https://www.linkedin.com/in/anfal-ghanem-3443a234b');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tala', 'call', '+966531119131');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tala', 'email', 't26983076@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tala', 'linkedin', 'https://www.linkedin.com/in/tala-almermesh-383882420');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tarfah', 'call', '+966506320339');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tarfah', 'email', 'tarfahalshammari0@gmail.com');
INSERT OR IGNORE INTO member_links (slug, kind, value) VALUES ('tarfah', 'linkedin', 'https://www.linkedin.com/in/tarfah-alshammari-9ba03b385/');

-- Posts shown in "latest news" today.
INSERT OR IGNORE INTO news_posts (platform, url, position, created_at) VALUES ('x', 'https://x.com/tuwaiqfalcons/status/2134265796868092175', 0, 0);
INSERT OR IGNORE INTO news_posts (platform, url, position, created_at) VALUES ('x', 'https://x.com/tuwaiqfalcons/status/2134262896330768762', 1, 0);
INSERT OR IGNORE INTO news_posts (platform, url, position, created_at) VALUES ('linkedin', 'https://www.linkedin.com/posts/aepaesaesaevaewaesabraepaesaezaeqaetaey-aedaeqaewaezabraefaewaeyaeq-share-7542331214964166657--eWE/', 2, 0);
INSERT OR IGNORE INTO news_posts (platform, url, position, created_at) VALUES ('linkedin', 'https://www.linkedin.com/posts/%D8%A8%D9%81%D8%B6%D9%84-%D8%A7%D9%84%D9%84%D9%87-%D8%A7%D8%AD%D8%AA%D8%B6%D9%86%D8%A7-%D9%85%D8%B4%D8%A7%D8%B1%D9%8A%D8%B9-%D8%B9%D8%AF%D8%AF-%D9%85%D9%86-%D8%A7%D9%84%D9%85%D8%B4%D8%A7%D8%B1%D9%83%D9%8A%D9%86-ugcPost-7536890413656281088--LMJ/', 3, 0);

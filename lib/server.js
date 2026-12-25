// Shared server code for the members area (Cloudflare Pages Functions + D1).
// Lives outside functions/ so it is bundled into the routes, not served as one.

export const SESSION_COOKIE = "__Host-suqoor_session";
const SESSION_DAYS = 7;
const INVITE_DAYS = 7;
const PBKDF2_ITERATIONS = 100000; // the most Workers allow
const LOGIN_WINDOW_MIN = 15;
const LOGIN_MAX_FAILURES = 5;
export const CV_MAX_BYTES = 1900000; // D1 stores at most 2,000,000 bytes per value
export const PASSWORD_MIN = 10;

// The link types a member may set, in the order the icons appear.
export const LINK_KINDS = ["call", "email", "linkedin", "github", "portfolio"];

// ---------- Responses ----------

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });

export const fail = (status, error, message) => json({ error, message }, status);

export const readJson = async (request) => {
  try {
    return await request.json();
  } catch (error) {
    return null;
  }
};

// Requests that change data must come from this site's own pages.
export const sameOrigin = (request) => {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  return origin === new URL(request.url).origin;
};

export const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ---------- Crypto helpers ----------

const encoder = new TextEncoder();

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

const toBase64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export const sha256Hex = async (text) => toHex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));

export const randomToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));

const derive = async (password, salt) => {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS }, key, 256);
};

export const hashPassword = async (password) => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
};

const equalStrings = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// A stored hash for nobody: checking against it keeps a missing account as
// slow as a wrong password, so timing doesn't reveal which emails exist.
const DUMMY_HASH = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

export const verifyPassword = async (password, stored) => {
  const [scheme, iterations, salt, hash] = (stored || DUMMY_HASH).split("$");
  if (scheme !== "pbkdf2" || Number(iterations) !== PBKDF2_ITERATIONS) return false;
  const derived = toBase64(await derive(password, fromBase64(salt)));
  return Boolean(stored) && equalStrings(derived, hash);
};

export const passwordProblem = (password) => {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) {
    return `كلمة المرور يجب أن تكون ${PASSWORD_MIN} أحرف على الأقل.`;
  }
  if (password.length > 200) return "كلمة المرور طويلة جدًا.";
  return null;
};

// ---------- Sessions ----------

const readCookie = (request, name) => {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
};

export const sessionCookie = (token, maxAge) =>
  `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export const createSession = async (env, slug) => {
  const token = randomToken();
  const expires = Date.now() + SESSION_DAYS * 86400000;
  await env.DB.prepare("INSERT INTO sessions (token_hash, slug, expires_at) VALUES (?1, ?2, ?3)")
    .bind(await sha256Hex(token), slug, expires)
    .run();
  // Old sessions are cleared here rather than on a schedule.
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?1").bind(Date.now()).run();
  return sessionCookie(token, SESSION_DAYS * 86400);
};

export const endSession = async (request, env) => {
  const token = readCookie(request, SESSION_COOKIE);
  if (token) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(await sha256Hex(token)).run();
  }
  return sessionCookie("", 0);
};

// The signed-in member, or null.
export const currentMember = async (request, env) => {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  return env.DB.prepare(
    `SELECT m.slug, m.name, m.email, m.is_admin, m.can_news
       FROM sessions s JOIN members m ON m.slug = s.slug
      WHERE s.token_hash = ?1 AND s.expires_at > ?2`
  )
    .bind(await sha256Hex(token), Date.now())
    .first();
};

// Wraps a handler that needs a signed-in member (and, for writes, a request
// from this site). `need` can ask for "admin" or "news" rights.
export const withMember = (handler, need) => async (context) => {
  const { request, env } = context;
  if (request.method !== "GET" && !sameOrigin(request)) {
    return fail(403, "bad_origin", "طلب غير مسموح.");
  }
  const member = await currentMember(request, env);
  if (!member) return fail(401, "signed_out", "انتهت الجلسة، سجّلي الدخول من جديد.");
  if (need === "admin" && !member.is_admin) return fail(403, "forbidden", "هذه الصفحة لقائدة الفريق فقط.");
  if (need === "news" && !member.can_news && !member.is_admin) {
    return fail(403, "forbidden", "إدارة الأخبار غير متاحة لحسابك.");
  }
  return handler({ ...context, member });
};

// ---------- Login rate limit ----------

export const loginBlocked = async (env, keys) => {
  const since = Date.now() - LOGIN_WINDOW_MIN * 60000;
  for (const key of keys) {
    const row = await env.DB.prepare("SELECT failures, window_start FROM login_attempts WHERE key = ?1").bind(key).first();
    if (row && row.window_start > since && row.failures >= LOGIN_MAX_FAILURES) return true;
  }
  return false;
};

export const recordLoginFailure = async (env, keys) => {
  const since = Date.now() - LOGIN_WINDOW_MIN * 60000;
  for (const key of keys) {
    await env.DB.prepare(
      `INSERT INTO login_attempts (key, failures, window_start) VALUES (?1, 1, ?2)
       ON CONFLICT(key) DO UPDATE SET
         failures = CASE WHEN window_start < ?3 THEN 1 ELSE failures + 1 END,
         window_start = CASE WHEN window_start < ?3 THEN ?2 ELSE window_start END`
    )
      .bind(key, Date.now(), since)
      .run();
  }
};

export const clearLoginFailures = async (env, keys) => {
  for (const key of keys) {
    await env.DB.prepare("DELETE FROM login_attempts WHERE key = ?1").bind(key).run();
  }
};

// ---------- Invites (one-time "set your password" links) ----------

export const createInvite = async (env, slug) => {
  const token = randomToken();
  await env.DB.prepare("DELETE FROM invites WHERE slug = ?1").bind(slug).run();
  await env.DB.prepare("INSERT INTO invites (token_hash, slug, expires_at) VALUES (?1, ?2, ?3)")
    .bind(await sha256Hex(token), slug, Date.now() + INVITE_DAYS * 86400000)
    .run();
  return token;
};

// ---------- Member links ----------

const clean = (value) => (typeof value === "string" ? value.trim() : "");

const httpsUrl = (value, hosts) => {
  let url;
  try {
    url = new URL(value);
  } catch (error) {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  if (hosts && !hosts.some((h) => host === h || host.endsWith(`.${h}`))) return null;
  url.hash = "";
  return url.toString();
};

// Returns { value } with the stored form, or { error } with a message.
export const normalizeLink = (kind, raw) => {
  const value = clean(raw);
  if (!value) return { value: "" };
  if (value.length > 300) return { error: "الرابط طويل جدًا." };
  switch (kind) {
    case "call": {
      let digits = value.replace(/[\s()-]/g, "");
      if (/^05\d{8}$/.test(digits)) digits = `+966${digits.slice(1)}`;
      if (/^9665\d{8}$/.test(digits)) digits = `+${digits}`;
      if (!/^\+\d{8,15}$/.test(digits)) return { error: "رقم الجوال غير صحيح. مثال: 0551234567" };
      return { value: digits };
    }
    case "email":
      if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value)) return { error: "الإيميل غير صحيح." };
      return { value: value.toLowerCase() };
    case "linkedin": {
      const url = httpsUrl(value, ["linkedin.com"]);
      return url ? { value: url } : { error: "رابط لينكدإن يجب أن يبدأ بـ https://www.linkedin.com/" };
    }
    case "github": {
      const url = httpsUrl(value, ["github.com"]);
      return url ? { value: url } : { error: "رابط GitHub يجب أن يبدأ بـ https://github.com/" };
    }
    case "portfolio": {
      const url = httpsUrl(value);
      return url ? { value: url } : { error: "رابط البورتفوليو يجب أن يبدأ بـ https://" };
    }
    default:
      return { error: "نوع رابط غير معروف." };
  }
};

export const linkHref = (kind, value) => {
  if (kind === "call") return `tel:${value}`;
  if (kind === "email") return `mailto:${value}`;
  return value;
};

const ICONS = {
  call: "icon-phone",
  email: "icon-mail",
  linkedin: "icon-linkedin",
  github: "icon-github",
  portfolio: "icon-portfolio",
  cv: "icon-cv",
};

// The icon buttons for one member's card, in the site's markup. Labels are
// filled in by the page's language script from data-person / data-action.
export const renderContacts = (slug, links, cvUrl) => {
  const buttons = [];
  for (const kind of LINK_KINDS) {
    const value = links[kind];
    if (!value) continue;
    const external = kind !== "call" && kind !== "email";
    buttons.push(
      `<a class="icon-btn" href="${escapeHtml(linkHref(kind, value))}" data-person="${escapeHtml(slug)}" data-action="${kind}"` +
        (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
        `><svg><use href="#${ICONS[kind]}"></use></svg></a>`
    );
  }
  if (cvUrl) {
    buttons.push(
      `<a class="icon-btn" href="${escapeHtml(cvUrl)}" data-person="${escapeHtml(slug)}" data-action="cv" target="_blank" rel="noopener noreferrer"><svg><use href="#icon-cv"></use></svg></a>`
    );
  }
  return buttons.join("\n");
};

// ---------- News posts ----------

// Returns { platform, url } with the link reduced to its plain form, or null.
export const normalizePost = (raw) => {
  const value = clean(raw);
  if (!value || value.length > 600) return null;
  let url;
  try {
    url = new URL(value);
  } catch (error) {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www\.|mobile\.)/, "");
  if (host === "x.com" || host === "twitter.com") {
    const match = url.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{5,25})/);
    if (!match) return null;
    return { platform: "x", url: `https://x.com/${match[1]}/status/${match[2]}` };
  }
  if (host === "linkedin.com") {
    const path = decodeURIComponent(url.pathname);
    if (!/(share|ugcPost|activity)[-:]\d{10,}/.test(path)) return null;
    return { platform: "linkedin", url: `https://www.linkedin.com${url.pathname}` };
  }
  return null;
};

const NEWS_TEXT = {
  x: {
    icon: "icon-x",
    name: ["news_x", "X"],
    read: ["news_x_post", "اقرأ التغريدة"],
    fallback: ["news_x_fallback", "تعذّر عرض التغريدة هنا. افتحوها مباشرة على حسابنا."],
    cta: ["news_x_cta", "افتح حسابنا على X"],
    profile: "https://x.com/tuwaiqfalcons",
  },
  linkedin: {
    icon: "icon-linkedin",
    name: ["news_linkedin", "لينكدإن"],
    read: ["news_li_open", "اقرأ المنشور"],
    fallback: ["news_li_fallback", "اطّلعوا على آخر منشوراتنا وأخبار مشاريعنا في صفحة الفريق."],
    cta: ["news_li_cta", "افتح صفحتنا على لينكدإن"],
    profile: "https://www.linkedin.com/company/falcons-tuwaiq/",
  },
};

export const renderNewsCard = (post) => {
  const t = NEWS_TEXT[post.platform];
  if (!t) return "";
  const url = escapeHtml(post.url);
  return `<article class="news-card news-post" data-platform="${post.platform}" data-post="${url}">
  <div class="news-embed"></div>
  <div class="news-fallback" hidden>
    <p data-i18n="${t.fallback[0]}">${t.fallback[1]}</p>
    <a class="btn btn-ghost" href="${t.profile}" target="_blank" rel="noopener noreferrer">
      <svg><use href="#${t.icon}"></use></svg>
      <span data-i18n="${t.cta[0]}">${t.cta[1]}</span>
    </a>
  </div>
  <footer class="news-card-foot">
    <span class="news-icon" aria-hidden="true"><svg><use href="#${t.icon}"></use></svg></span>
    <span class="news-platform" data-i18n="${t.name[0]}">${t.name[1]}</span>
    <a class="news-open" href="${url}" target="_blank" rel="noopener noreferrer">
      <span data-i18n="${t.read[0]}">${t.read[1]}</span>
      <svg aria-hidden="true"><use href="#icon-arrow"></use></svg>
    </a>
  </footer>
</article>`;
};

// ---------- Reading member data ----------

export const memberLinks = async (env, slug) => {
  const { results } = await env.DB.prepare("SELECT kind, value FROM member_links WHERE slug = ?1").bind(slug).all();
  const links = {};
  for (const row of results) links[row.kind] = row.value;
  return links;
};

// Where a member's CV can be read: an uploaded file wins over the one that
// shipped with the site.
export const cvUrlFor = (slug, uploadedAt, staticPath) => {
  if (uploadedAt) return `/cv/${encodeURIComponent(slug)}?v=${uploadedAt}`;
  if (staticPath) return staticPath;
  return null;
};

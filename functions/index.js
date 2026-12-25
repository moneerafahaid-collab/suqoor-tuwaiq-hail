// GET /  -> the static home page, with members' contact icons and the
// "latest news" cards filled in from the database. If the database can't be
// read, the page is served exactly as it is in public/.
import { renderContacts, renderNewsCard, cvUrlFor } from "../lib/server.js";

const loadSiteData = async (env) => {
  const [members, links, posts] = await env.DB.batch([
    env.DB.prepare(
      `SELECT m.slug, m.cv_static, c.uploaded_at FROM members m LEFT JOIN member_cv c ON c.slug = m.slug`
    ),
    env.DB.prepare("SELECT slug, kind, value FROM member_links"),
    env.DB.prepare("SELECT platform, url FROM news_posts ORDER BY position, id"),
  ]);
  const contacts = new Map();
  for (const m of members.results) {
    const own = {};
    for (const l of links.results) if (l.slug === m.slug) own[l.kind] = l.value;
    contacts.set(m.slug, renderContacts(m.slug, own, cvUrlFor(m.slug, m.uploaded_at, m.cv_static ? `/${m.cv_static}` : null)));
  }
  return { contacts, news: posts.results.map(renderNewsCard).join("\n") };
};

export async function onRequestGet({ request, env, next }) {
  const page = await next();
  const type = page.headers.get("Content-Type") || "";
  if (!env.DB || page.status !== 200 || !type.includes("text/html")) return page;

  let data;
  try {
    data = await loadSiteData(env);
  } catch (error) {
    console.error("home page data", error);
    return page;
  }

  const rewritten = new HTMLRewriter()
    .on(".member-contacts[data-i18n-aria]", {
      element(el) {
        const slug = (el.getAttribute("data-i18n-aria") || "").replace(/^contacts_/, "");
        if (data.contacts.has(slug)) el.setInnerContent(data.contacts.get(slug), { html: true });
      },
    })
    .on("#news-track", {
      element(el) {
        if (data.news) el.setInnerContent(data.news, { html: true });
      },
    })
    .transform(page);

  const headers = new Headers(rewritten.headers);
  headers.delete("ETag");
  headers.set("Cache-Control", "no-cache");
  return new Response(rewritten.body, { status: 200, headers });
}

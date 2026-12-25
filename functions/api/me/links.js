// PUT /api/me/links  { links: { call, email, linkedin, github, portfolio } }
// Empty values remove the icon from her card.
import { json, fail, readJson, withMember, LINK_KINDS, normalizeLink, memberLinks } from "../../../lib/server.js";

export const onRequestPut = withMember(async ({ request, env, member }) => {
  const body = await readJson(request);
  const input = body?.links;
  if (!input || typeof input !== "object") return fail(400, "missing", "لا توجد روابط لحفظها.");

  const errors = {};
  const statements = [];
  for (const kind of LINK_KINDS) {
    if (!(kind in input)) continue;
    const { value, error } = normalizeLink(kind, input[kind]);
    if (error) {
      errors[kind] = error;
      continue;
    }
    statements.push(
      value
        ? env.DB.prepare(
            `INSERT INTO member_links (slug, kind, value) VALUES (?1, ?2, ?3)
             ON CONFLICT(slug, kind) DO UPDATE SET value = excluded.value`
          ).bind(member.slug, kind, value)
        : env.DB.prepare("DELETE FROM member_links WHERE slug = ?1 AND kind = ?2").bind(member.slug, kind)
    );
  }
  if (Object.keys(errors).length) return json({ error: "invalid", message: "راجعي الحقول المظللة.", fields: errors }, 400);
  if (statements.length) await env.DB.batch(statements);
  return json({ ok: true, links: await memberLinks(env, member.slug) });
});

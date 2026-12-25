// POST /api/admin/invite  { slug }  -> a one-time link for that member to set
// (or reset) her password. Valid for 7 days; making a new one cancels the old.
import { json, fail, readJson, withMember, createInvite } from "../../../lib/server.js";

export const onRequestPost = withMember(async ({ request, env }) => {
  const slug = (await readJson(request))?.slug;
  const target = typeof slug === "string"
    ? await env.DB.prepare("SELECT slug, name FROM members WHERE slug = ?1").bind(slug).first()
    : null;
  if (!target) return fail(404, "not_found", "العضوة غير موجودة.");
  const token = await createInvite(env, target.slug);
  const link = `${new URL(request.url).origin}/team/?token=${token}`;
  return json({ ok: true, name: target.name, link });
}, "admin");

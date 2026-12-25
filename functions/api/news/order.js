// POST /api/news/order  { ids: [..] }  -> saves the card order shown on the site.
import { json, fail, readJson, withMember } from "../../../lib/server.js";
import { listPosts } from "./index.js";

export const onRequestPost = withMember(async ({ request, env }) => {
  const ids = (await readJson(request))?.ids;
  const current = await listPosts(env);
  const known = new Set(current.map((p) => p.id));
  if (!Array.isArray(ids) || ids.length !== known.size || !ids.every((id) => known.has(id)) || new Set(ids).size !== ids.length) {
    return fail(400, "bad_order", "تغيّرت القائمة، حدّثي الصفحة وحاولي مرة أخرى.");
  }
  await env.DB.batch(ids.map((id, i) => env.DB.prepare("UPDATE news_posts SET position = ?1 WHERE id = ?2").bind(i, id)));
  return json({ ok: true, posts: await listPosts(env) });
}, "news");

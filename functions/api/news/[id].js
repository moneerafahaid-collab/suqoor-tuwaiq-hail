// PUT    /api/news/:id  { url }  -> swaps the post in that card for another.
// DELETE /api/news/:id  -> removes the card.
import { json, fail, readJson, withMember, normalizePost } from "../../../lib/server.js";
import { listPosts } from "./index.js";

const postId = (params) => (/^\d+$/.test(params.id) ? Number(params.id) : null);

export const onRequestPut = withMember(async ({ request, env, params }) => {
  const id = postId(params);
  if (!id) return fail(404, "not_found", "المنشور غير موجود.");
  const post = normalizePost((await readJson(request))?.url);
  if (!post) return fail(400, "bad_url", "الصقي رابط تغريدة من X أو رابط منشور من لينكدإن.");
  const other = await env.DB.prepare("SELECT id FROM news_posts WHERE url = ?1 AND id != ?2").bind(post.url, id).first();
  if (other) return fail(409, "duplicate", "هذا المنشور موجود في بطاقة أخرى.");
  const result = await env.DB.prepare("UPDATE news_posts SET platform = ?1, url = ?2 WHERE id = ?3")
    .bind(post.platform, post.url, id)
    .run();
  if (!result.meta.changes) return fail(404, "not_found", "المنشور غير موجود.");
  return json({ ok: true, posts: await listPosts(env) });
}, "news");

export const onRequestDelete = withMember(async ({ env, params }) => {
  const id = postId(params);
  if (!id) return fail(404, "not_found", "المنشور غير موجود.");
  await env.DB.prepare("DELETE FROM news_posts WHERE id = ?1").bind(id).run();
  return json({ ok: true, posts: await listPosts(env) });
}, "news");

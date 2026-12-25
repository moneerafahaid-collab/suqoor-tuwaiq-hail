// GET  /api/news  -> the posts in "latest news", in order (public).
// POST /api/news  { url }  -> adds a post at the start (news managers only).
import { json, fail, readJson, withMember, normalizePost } from "../../../lib/server.js";

export const listPosts = async (env) =>
  (await env.DB.prepare("SELECT id, platform, url, position FROM news_posts ORDER BY position, id").all()).results;

export async function onRequestGet({ env }) {
  return json({ posts: await listPosts(env) });
}

export const onRequestPost = withMember(async ({ request, env, member }) => {
  const body = await readJson(request);
  const post = normalizePost(body?.url);
  if (!post) return fail(400, "bad_url", "الصقي رابط تغريدة من X أو رابط منشور من لينكدإن.");
  const exists = await env.DB.prepare("SELECT id FROM news_posts WHERE url = ?1").bind(post.url).first();
  if (exists) return fail(409, "duplicate", "هذا المنشور موجود في القائمة.");
  await env.DB.batch([
    env.DB.prepare("UPDATE news_posts SET position = position + 1"),
    env.DB.prepare("INSERT INTO news_posts (platform, url, position, created_by, created_at) VALUES (?1, ?2, 0, ?3, ?4)")
      .bind(post.platform, post.url, member.slug, Date.now()),
  ]);
  return json({ ok: true, posts: await listPosts(env) }, 201);
}, "news");

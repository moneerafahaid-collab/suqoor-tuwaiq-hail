// GET  /api/auth/set-password?token=...  -> who the link is for (to greet her).
// POST /api/auth/set-password  { token, password }  -> sets the password from a
// one-time link, signs her in, and ends her other sessions.
import {
  json, fail, readJson, sameOrigin, sha256Hex, hashPassword, passwordProblem, createSession,
} from "../../../lib/server.js";

const findInvite = async (env, token) => {
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null;
  return env.DB.prepare(
    `SELECT i.token_hash, m.slug, m.name, m.email FROM invites i JOIN members m ON m.slug = i.slug
      WHERE i.token_hash = ?1 AND i.expires_at > ?2`
  )
    .bind(await sha256Hex(token), Date.now())
    .first();
};

const expired = () => fail(410, "expired", "الرابط غير صالح أو انتهت مدته. اطلبي رابطًا جديدًا من قائدة الفريق.");

export async function onRequestGet({ request, env }) {
  const invite = await findInvite(env, new URL(request.url).searchParams.get("token"));
  if (!invite) return expired();
  return json({ name: invite.name, email: invite.email });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail(403, "bad_origin", "طلب غير مسموح.");
  const body = await readJson(request);
  const invite = await findInvite(env, body?.token);
  if (!invite) return expired();
  const problem = passwordProblem(body?.password);
  if (problem) return fail(400, "weak", problem);

  await env.DB.batch([
    env.DB.prepare("UPDATE members SET password_hash = ?1 WHERE slug = ?2").bind(await hashPassword(body.password), invite.slug),
    env.DB.prepare("DELETE FROM invites WHERE slug = ?1").bind(invite.slug),
    env.DB.prepare("DELETE FROM sessions WHERE slug = ?1").bind(invite.slug),
  ]);
  const cookie = await createSession(env, invite.slug);
  return json({ ok: true }, 200, { "Set-Cookie": cookie });
}

// POST /api/auth/login  { email, password }  -> sets the session cookie.
import {
  json, fail, readJson, sameOrigin, verifyPassword, createSession,
  loginBlocked, recordLoginFailure, clearLoginFailures,
} from "../../../lib/server.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail(403, "bad_origin", "طلب غير مسموح.");
  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return fail(400, "missing", "اكتبي الإيميل وكلمة المرور.");

  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const keys = [`email:${email}`, `ip:${ip}`];
  if (await loginBlocked(env, keys)) {
    return fail(429, "too_many", "محاولات كثيرة. انتظري 15 دقيقة ثم حاولي مرة أخرى.");
  }

  const member = await env.DB.prepare("SELECT slug, password_hash FROM members WHERE email = ?1").bind(email).first();
  const ok = await verifyPassword(password, member?.password_hash);
  if (!member || !ok) {
    await recordLoginFailure(env, keys);
    return fail(401, "wrong", "الإيميل أو كلمة المرور غير صحيحة.");
  }

  await clearLoginFailures(env, keys);
  const cookie = await createSession(env, member.slug);
  return json({ ok: true }, 200, { "Set-Cookie": cookie });
}

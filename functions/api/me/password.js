// POST /api/me/password  { current, password }  -> changes her password and
// signs out her other devices.
import {
  json, fail, readJson, withMember, verifyPassword, hashPassword, passwordProblem, createSession,
} from "../../../lib/server.js";

export const onRequestPost = withMember(async ({ request, env, member }) => {
  const body = await readJson(request);
  const row = await env.DB.prepare("SELECT password_hash FROM members WHERE slug = ?1").bind(member.slug).first();
  if (!(await verifyPassword(body?.current || "", row?.password_hash))) {
    return fail(400, "wrong", "كلمة المرور الحالية غير صحيحة.");
  }
  const problem = passwordProblem(body?.password);
  if (problem) return fail(400, "weak", problem);

  await env.DB.batch([
    env.DB.prepare("UPDATE members SET password_hash = ?1 WHERE slug = ?2").bind(await hashPassword(body.password), member.slug),
    env.DB.prepare("DELETE FROM sessions WHERE slug = ?1").bind(member.slug),
  ]);
  const cookie = await createSession(env, member.slug);
  return json({ ok: true }, 200, { "Set-Cookie": cookie });
});

// POST /api/auth/logout  -> ends this browser's session.
import { json, fail, sameOrigin, endSession } from "../../../lib/server.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return fail(403, "bad_origin", "طلب غير مسموح.");
  const cookie = await endSession(request, env);
  return json({ ok: true }, 200, { "Set-Cookie": cookie });
}

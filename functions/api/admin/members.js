// GET /api/admin/members  -> every member and whether she has set a password.
import { json, withMember } from "../../../lib/server.js";

export const onRequestGet = withMember(async ({ env }) => {
  const { results } = await env.DB.prepare(
    `SELECT m.slug, m.name, m.email, m.is_admin, m.can_news, m.password_hash IS NOT NULL AS active,
            (SELECT MAX(expires_at) FROM invites i WHERE i.slug = m.slug) AS invite_expires
       FROM members m ORDER BY m.position`
  ).all();
  return json({
    members: results.map((m) => ({
      slug: m.slug,
      name: m.name,
      email: m.email,
      isAdmin: Boolean(m.is_admin),
      canNews: Boolean(m.can_news || m.is_admin),
      active: Boolean(m.active),
      inviteExpires: m.invite_expires && m.invite_expires > Date.now() ? m.invite_expires : null,
    })),
  });
}, "admin");

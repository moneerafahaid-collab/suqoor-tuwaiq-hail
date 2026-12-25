// GET /api/me  -> the signed-in member, her links, CV and rights.
import { json, withMember, memberLinks, cvUrlFor } from "../../../lib/server.js";

export const onRequestGet = withMember(async ({ env, member }) => {
  const row = await env.DB.prepare(
    `SELECT m.cv_static, c.filename, c.size, c.uploaded_at
       FROM members m LEFT JOIN member_cv c ON c.slug = m.slug WHERE m.slug = ?1`
  )
    .bind(member.slug)
    .first();
  return json({
    slug: member.slug,
    name: member.name,
    email: member.email,
    isAdmin: Boolean(member.is_admin),
    canNews: Boolean(member.can_news || member.is_admin),
    links: await memberLinks(env, member.slug),
    cv: {
      url: cvUrlFor(member.slug, row?.uploaded_at, row?.cv_static ? `/${row.cv_static}` : null),
      uploaded: Boolean(row?.uploaded_at),
      filename: row?.filename || null,
      size: row?.size || null,
      uploadedAt: row?.uploaded_at || null,
    },
  });
});

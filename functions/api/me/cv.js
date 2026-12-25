// POST   /api/me/cv  (multipart, field "file": a PDF)  -> replaces her CV.
// DELETE /api/me/cv  -> removes the uploaded CV (the one shipped with the site,
// if any, shows again).
import { json, fail, withMember, CV_MAX_BYTES } from "../../../lib/server.js";

export const onRequestPost = withMember(async ({ request, env, member }) => {
  let form;
  try {
    form = await request.formData();
  } catch (error) {
    return fail(400, "missing", "اختاري ملف السيرة الذاتية.");
  }
  const file = form.get("file");
  if (!file || typeof file === "string") return fail(400, "missing", "اختاري ملف السيرة الذاتية.");
  if (file.size > CV_MAX_BYTES) return fail(413, "too_big", "حجم الملف أكبر من 1.9 ميجابايت. صغّري حجم الـ PDF ثم أعيدي الرفع.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const isPdf = bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  if (!isPdf) return fail(415, "not_pdf", "الملف يجب أن يكون PDF.");

  const filename = (file.name || "cv.pdf").replace(/[^\p{L}\p{N}._ -]/gu, "").slice(0, 120) || "cv.pdf";
  const uploadedAt = Date.now();
  await env.DB.prepare(
    `INSERT INTO member_cv (slug, filename, content, size, uploaded_at) VALUES (?1, ?2, ?3, ?4, ?5)
     ON CONFLICT(slug) DO UPDATE SET filename = excluded.filename, content = excluded.content,
       size = excluded.size, uploaded_at = excluded.uploaded_at`
  )
    .bind(member.slug, filename, bytes, bytes.length, uploadedAt)
    .run();
  return json({ ok: true, url: `/cv/${member.slug}?v=${uploadedAt}`, filename, size: bytes.length, uploadedAt });
});

export const onRequestDelete = withMember(async ({ env, member }) => {
  await env.DB.prepare("DELETE FROM member_cv WHERE slug = ?1").bind(member.slug).run();
  return json({ ok: true });
});

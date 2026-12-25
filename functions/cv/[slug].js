// GET /cv/:slug  -> a member's uploaded CV (public, like the files it replaces).
export async function onRequestGet({ env, params }) {
  const slug = String(params.slug || "");
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return new Response("Not found", { status: 404 });
  const row = await env.DB.prepare("SELECT filename, content FROM member_cv WHERE slug = ?1").bind(slug).first();
  if (!row) {
    const member = await env.DB.prepare("SELECT cv_static FROM members WHERE slug = ?1").bind(slug).first();
    if (member?.cv_static) return new Response(null, { status: 302, headers: { Location: `/${member.cv_static}` } });
    return new Response("Not found", { status: 404 });
  }
  const name = encodeURIComponent(row.filename);
  return new Response(new Uint8Array(row.content), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename*=UTF-8''${name}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=300",
    },
  });
}

// Visitor counter, served by Cloudflare Pages Functions at /api/visits.
// Needs a D1 database bound to the project as DB, with the table from schema.sql.
//   POST /api/visits  counts one visit and returns the new total.
//   GET  /api/visits  returns the total without counting.

const KEY = "visits";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

export async function onRequestPost({ env }) {
  try {
    const row = await env.DB.prepare(
      `INSERT INTO counter (name, value) VALUES (?1, 1)
       ON CONFLICT(name) DO UPDATE SET value = value + 1
       RETURNING value`
    )
      .bind(KEY)
      .first();
    return json({ visits: row.value });
  } catch (error) {
    console.error("visit count failed", error);
    return json({ error: "count_failed" }, 500);
  }
}

export async function onRequestGet({ env }) {
  try {
    const row = await env.DB.prepare("SELECT value FROM counter WHERE name = ?1")
      .bind(KEY)
      .first();
    return json({ visits: row ? row.value : 0 });
  } catch (error) {
    console.error("visit read failed", error);
    return json({ error: "read_failed" }, 500);
  }
}

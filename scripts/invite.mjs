// Makes a one-time "set your password" link for a member, straight in D1.
// Use it once to let the team leader in; after that she makes links for the
// others from the members page.
//
//   node scripts/invite.mjs munira --local  --base=http://localhost:8788
//   node scripts/invite.mjs munira --remote --base=https://<your-domain>
import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const where = args.includes("--remote") ? "--remote" : "--local";
const base = (args.find((a) => a.startsWith("--base="))?.slice(7) || "http://localhost:8788").replace(/\/$/, "");

if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) {
  console.error("Usage: node scripts/invite.mjs <member-slug> [--local|--remote] [--base=https://site]");
  process.exit(1);
}

const token = randomBytes(32).toString("hex");
const hash = createHash("sha256").update(token).digest("hex");
const expires = Date.now() + 7 * 86400000;
// SQL goes through files: on Windows npx runs in a shell that would split a
// --command argument at its spaces.
const dir = mkdtempSync(join(tmpdir(), "suqoor-invite-"));
const run = (name, sql) => {
  const file = join(dir, name);
  writeFileSync(file, sql);
  const shell = process.platform === "win32";
  const fileArg = shell ? `--file="${file}"` : `--file=${file}`;
  const out = execFileSync("npx", ["wrangler", "d1", "execute", "suqoor-visits", where, "--json", fileArg], {
    encoding: "utf8",
    shell,
    stdio: ["ignore", "pipe", "inherit"],
  });
  return JSON.parse(out);
};

try {
  run(
    "write.sql",
    `DELETE FROM invites WHERE slug = '${slug}';\n` +
      `INSERT INTO invites (token_hash, slug, expires_at) SELECT '${hash}', slug, ${expires} FROM members WHERE slug = '${slug}';\n`
  );
  const check = run("check.sql", `SELECT COUNT(*) AS made FROM invites WHERE token_hash = '${hash}';\n`);
  if (!check.at(-1)?.results?.[0]?.made) {
    console.error(`No member called "${slug}". Check the slug in schema-members.sql.`);
    process.exit(1);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`Link for ${slug} (valid 7 days, works once):\n${base}/team/?token=${token}`);

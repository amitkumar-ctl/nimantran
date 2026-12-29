// Upload the painted designs' clips and pictures to the Blob store.
//
//   node --env-file=.env.local scripts/upload-designs.mjs <folder> [group]
//
// <folder> holds files like roop.mp4, roop.webp, roop-s.webp (keep it outside
// the repo). [group] is the occasion, godh-bharai unless you say otherwise.
// Needs BLOB_READ_WRITE_TOKEN (in .env.local, or `vercel env pull .env.local`).
// Running it again replaces the files: older copies are removed.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { del, list, put } from '@vercel/blob';

const [folder, group = 'godh-bharai'] = process.argv.slice(2);
if (!folder) { console.error('Usage: node --env-file=.env.local scripts/upload-designs.mjs <folder> [group]'); process.exit(1); }
if (!process.env.BLOB_READ_WRITE_TOKEN) { console.error('BLOB_READ_WRITE_TOKEN is not set. Add it to .env.local, or run: vercel env pull .env.local'); process.exit(1); }

const FILE = /^[a-z]+(-s)?\.(mp4|webp)$/;
const TYPES = { mp4: 'video/mp4', webp: 'image/webp' };
const plain = (pathname) => pathname.replace(/-[A-Za-z0-9]{6,}(\.[a-z0-9]+)$/, '$1');

const files = (await readdir(folder)).filter((f) => FILE.test(f)).sort();
if (!files.length) { console.error(`No design files (like roop.mp4, roop.webp, roop-s.webp) in ${folder}`); process.exit(1); }

const before = [];
for (let cursor; ;) {
  const page = await list({ prefix: `designs/${group}/`, cursor, limit: 1000 });
  before.push(...page.blobs);
  if (!page.hasMore) break;
  cursor = page.cursor;
}

let access = 'private';
for (const name of files) {
  const path = `designs/${group}/${name}`, body = await readFile(join(folder, name));
  const opts = () => ({ access, addRandomSuffix: true, contentType: TYPES[name.split('.').pop()] });
  let r;
  try {
    r = await put(path, body, opts());
  } catch (e) {
    // A public store refuses private files: the site's route still keeps the address to itself.
    if (access === 'private' && /public|private/i.test(String(e?.message))) { access = 'public'; r = await put(path, body, opts()); }
    else throw e;
  }
  const old = before.filter((b) => plain(b.pathname) === path).map((b) => b.url);
  if (old.length) await del(old);
  console.log(`✓ ${name}  (${(body.length / 1024 / 1024).toFixed(1)} MB, ${access}${old.length ? `, replaced ${old.length}` : ''})`);
}
console.log(`\nDone: ${files.length} files in designs/${group}/. The site picks them up within ten minutes.`);

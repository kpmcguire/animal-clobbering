import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'alexislours/ACNHAPI';
const REF = 'master';
const RAW = `https://raw.githubusercontent.com/${REPO}/${REF}`;
const OUT = path.join(ROOT, 'public', 'api');
const CONCURRENCY = 10;

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return res;
}

async function pool(items, limit, worker) {
  let index = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (index < items.length) {
        const item = items[index++];
        await worker(item);
      }
    })
  );
}

const tree = await (await get(`https://api.github.com/repos/${REPO}/git/trees/${REF}?recursive=1`)).json();
const assets = tree.tree.filter(
  (entry) =>
    entry.type === 'blob' &&
    (entry.path.startsWith('icons/villagers/') || entry.path.startsWith('images/villagers/'))
);

const villagers = await (await get(`${RAW}/villagers.json`)).json();
for (const villager of Object.values(villagers)) {
  villager.icon_uri = `/api/villagers/icons/${villager['file-name']}.png`;
  villager.image_uri = `/api/villagers/images/${villager['file-name']}.png`;
}

await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, 'villagers.json'), JSON.stringify(villagers));

await pool(assets, CONCURRENCY, async (entry) => {
  const dest = path.join(OUT, entry.path.replace(/^(icons|images)\/villagers\//, 'villagers/$1/'));
  await mkdir(path.dirname(dest), { recursive: true });
  const bytes = Buffer.from(await (await get(`${RAW}/${entry.path}`)).arrayBuffer());
  await writeFile(dest, bytes);
});

console.log(`Wrote ${Object.keys(villagers).length} villagers and ${assets.length} images to ${OUT}`);

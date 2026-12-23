import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = await mkdtemp(join(tmpdir(), 'taha-pages-'));
await mkdir(join(output, 'demo'));
await mkdir(join(output, 'src'));
for (const path of ['demo/style.css', 'demo/fixture.mjs', 'src/reader-window.mjs', 'src/load-reader-window.mjs']) {
  await cp(join(root, path), join(output, path));
}
const html = await readFile(join(root, 'demo/index.html'), 'utf8');
const main = await readFile(join(root, 'demo/main.mjs'), 'utf8');
const check = (source, pattern, replacement) => {
  if (!source.includes(pattern)) throw new Error(`Expected demo entry reference missing: ${pattern}`);
  return source.replace(pattern, replacement);
};
await writeFile(join(output, 'index.html'), check(check(html, 'href="/demo/style.css"', 'href="./demo/style.css"'), 'src="/demo/main.mjs"', 'src="./demo/main.mjs"'));
await writeFile(join(output, 'demo/main.mjs'), check(check(main, "from '/src/load-reader-window.mjs'", "from '../src/load-reader-window.mjs'"), "from '/demo/fixture.mjs'", "from './fixture.mjs'"));
console.log(output);

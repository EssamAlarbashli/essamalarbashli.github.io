/**
 * Builds the site and copies the result to the repository root, which GitHub Pages serves.
 * Run with `npm run publish:pages`, then commit and push.
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(site, '..');
const out = join(site, 'out');
if (!existsSync(join(root, '.nojekyll'))) throw new Error(`${root} is not the published folder`);

execSync('npm run build', { cwd: site, stdio: 'inherit' });

// Old build files have new names each time, so clear them first.
for (const name of ['_next', 'img', 'work', 'about', 'business', 'sample']) rmSync(join(root, name), { recursive: true, force: true });
for (const name of readdirSync(out)) {
  if (name === '404' || name.startsWith('_not-found')) continue;
  // The .txt files only serve client-side navigation, which this site does not use.
  cpSync(join(out, name), join(root, name), { recursive: true, filter: (from) => !from.endsWith('.txt') || from === join(out, 'robots.txt') });
}
writeFileSync(join(root, '.nojekyll'), '');
console.log('Ready to commit.');

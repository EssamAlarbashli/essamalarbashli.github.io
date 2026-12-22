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
for (const name of ['_next', 'img']) rmSync(join(root, name), { recursive: true, force: true });
for (const name of readdirSync(out)) {
  // The .txt files and _not-found only serve client-side navigation, which one page does not need.
  if (name.endsWith('.txt') || name.startsWith('_not-found')) continue;
  cpSync(join(out, name), join(root, name), { recursive: true });
}
writeFileSync(join(root, '.nojekyll'), '');
console.log('Ready to commit.');

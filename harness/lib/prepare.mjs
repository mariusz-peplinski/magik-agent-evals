// Builds the working copy of one run: the subject project with the variant's aids removed, its own
// copy of the design-system package, every other dependency linked, and a baseline commit.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export function linkNodeModules(subject, workdir) {
  const from = join(subject, 'node_modules');
  const to = join(workdir, 'node_modules');
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const src = join(from, entry);
    const dst = join(to, entry);
    // the run's own copy: an agent that patches the package cannot poison the next run
    if (entry === 'magik-design-system') cpSync(src, dst, { recursive: true });
    else if (entry === '.bin') cpSync(src, dst, { recursive: true, verbatimSymlinks: true });
    else if (entry.startsWith('.')) continue; // .package-lock.json, .vite, .cache
    else symlinkSync(src, dst, statSync(src).isDirectory() ? 'junction' : 'file');
  }
}

/** A hash of every file of a folder (path and content): tells whether the agent changed the package. */
export function hashTree(root) {
  const hash = createHash('sha256');
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else hash.update(relative(root, path).replace(/\\/g, '/')).update(readFileSync(path));
    }
  };
  if (existsSync(root)) walk(root);
  return hash.digest('hex').slice(0, 16);
}

/** Remove parts of the run's copy of the design-system package (a package less prepared for agents). */
function stripPackage(subject, workdir, variant) {
  const pristine = join(subject, 'node_modules', 'magik-design-system');
  const pkgDir = join(workdir, 'node_modules', 'magik-design-system');
  for (const path of variant.removePackage ?? []) rmSync(join(pkgDir, path), { recursive: true, force: true });
  for (const path of variant.keepPackage ?? []) {
    mkdirSync(dirname(join(pkgDir, path)), { recursive: true });
    cpSync(join(pristine, path), join(pkgDir, path), { recursive: true });
  }
  if ((variant.removePackage ?? []).includes('bin')) {
    for (const shim of ['magik', 'magik.cmd', 'magik.ps1']) rmSync(join(workdir, 'node_modules', '.bin', shim), { force: true });
    const file = join(pkgDir, 'package.json');
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    delete pkg.bin; // no dangling hint at a command that is not there
    writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
  }
  // exports and files that point at removed paths go too
  const file = join(pkgDir, 'package.json');
  const pkg = JSON.parse(readFileSync(file, 'utf8'));
  const gone = (target) => typeof target === 'string' && !target.includes('*') ? !existsSync(join(pkgDir, target)) : typeof target === 'string' ? !existsSync(join(pkgDir, target.split('*')[0])) : Object.values(target).some(gone);
  for (const [key, target] of Object.entries(pkg.exports ?? {})) if (gone(target)) delete pkg.exports[key];
  pkg.files = (pkg.files ?? []).filter((p) => p.startsWith('!') ? existsSync(join(pkgDir, p.slice(1).split('*')[0])) : existsSync(join(pkgDir, p)));
  writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
}

/**
 * @param {{ subject: string, workdir: string, variant: { remove: string[], removeScripts?: string[] }, copyIgnore: string[], packageOverlay?: string | null }} input
 *   packageOverlay: a folder copied over the run's copy of the package (a changed package under
 *   test); it is part of the baseline, so it is not tampering. Scoring still uses the subject's.
 */
export function prepare({ subject, workdir, variant, copyIgnore, packageOverlay = null }) {
  rmSync(workdir, { recursive: true, force: true });
  mkdirSync(workdir, { recursive: true });
  const ignore = new Set(copyIgnore);
  for (const entry of readdirSync(subject)) {
    if (ignore.has(entry)) continue;
    cpSync(join(subject, entry), join(workdir, entry), { recursive: true });
  }
  for (const path of variant.remove) rmSync(join(workdir, path), { recursive: true, force: true });
  // an emptied .claude folder would still be a hint
  const claudeDir = join(workdir, '.claude');
  if (existsSync(claudeDir) && readdirSync(claudeDir).length === 0) rmSync(claudeDir, { recursive: true });

  if (variant.removeScripts?.length) {
    const file = join(workdir, 'package.json');
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    for (const name of variant.removeScripts) delete pkg.scripts[name];
    writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
  }

  linkNodeModules(subject, workdir);
  if (variant.removePackage?.length) stripPackage(subject, workdir, variant);
  if (packageOverlay) cpSync(packageOverlay, join(workdir, 'node_modules', 'magik-design-system'), { recursive: true });
  const packageHash = hashTree(join(workdir, 'node_modules', 'magik-design-system'));

  const git = (...args) => spawnSync('git', args, { cwd: workdir, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  // an identity of the working copy's own: a session that may commit (experiment 13) needs one, and
  // the person's global one must not end up in a transcript
  git('config', 'user.name', 'dev');
  git('config', 'user.email', 'dev@example.invalid');
  git('add', '-A');
  git('-c', 'user.name=eval', '-c', 'user.email=eval@example.invalid', 'commit', '-q', '-m', 'baseline');
  return { baseline: git('rev-parse', 'HEAD').stdout.trim(), packageHash };
}

// Copies the Cowork hand-off into the explorer's own folder, so the folder that
// is ported to Axiom-verity.com (src/lib/quantum) is self-contained.
//
//   visuals/manifest.json   -> src/lib/quantum/visuals/manifest.json
//   visuals/assets/*        -> src/lib/quantum/visuals/assets/*
//
// Design mockups in visuals/specs/ are NOT copied: they are local review
// material and must never ship (docs/PORTING.md section 3).
//
//   node scripts/sync-visuals.mjs           copy (runs before `npm run dev` and `npm run build`)
//   node scripts/sync-visuals.mjs --check   exit 1 if the copy is out of date (CI and pre-commit)

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const sourceDir = join(root, 'visuals');
const targetDir = join(root, 'src', 'lib', 'quantum', 'visuals');
const check = process.argv.includes('--check');

/** [relative source path, relative target path] for everything that should be synced. */
function wanted() {
	const pairs = [['manifest.json', 'manifest.json']];
	const assets = join(sourceDir, 'assets');
	if (existsSync(assets)) {
		for (const f of readdirSync(assets)) {
			if (!f.startsWith('.')) pairs.push([join('assets', f), join('assets', f)]);
		}
	}
	return pairs;
}

function same(a, b) {
	return existsSync(b) && readFileSync(a).equals(readFileSync(b));
}

const pairs = wanted();
const problems = [];
for (const [from, to] of pairs) {
	const src = join(sourceDir, from);
	const dst = join(targetDir, to);
	if (same(src, dst)) continue;
	if (check) problems.push(`out of date: src/lib/quantum/visuals/${to.replaceAll('\\', '/')}`);
	else {
		mkdirSync(join(dst, '..'), { recursive: true });
		copyFileSync(src, dst);
		console.log(`synced ${to.replaceAll('\\', '/')}`);
	}
}

// Remove synced assets whose source has gone.
const keep = new Set(pairs.map(([, to]) => to));
const targetAssets = join(targetDir, 'assets');
if (existsSync(targetAssets)) {
	for (const f of readdirSync(targetAssets)) {
		if (f.startsWith('.') || keep.has(join('assets', f))) continue;
		if (check) problems.push(`stale: src/lib/quantum/visuals/assets/${f}`);
		else {
			rmSync(join(targetAssets, f));
			console.log(`removed stale assets/${f}`);
		}
	}
}

if (problems.length) {
	console.error('Visuals are not synced into src/lib/quantum. Run: npm run visuals:sync');
	for (const p of problems) console.error(`  - ${p}`);
	process.exit(1);
}
if (check) console.log('Synced copy is up to date.');

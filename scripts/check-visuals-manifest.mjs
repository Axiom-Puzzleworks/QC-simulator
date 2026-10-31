// Validates visuals/manifest.json and the files Cowork has delivered.
// Run with: npm run visuals:check   (no dependencies; plain Node)
//
// Fails (exit 1) on: invalid JSON, duplicate ids, unknown status or delivery,
// missing required fields, or a delivered file whose name matches no id.
// Prints a status summary so progress on the visuals is visible at a glance.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, parse } from 'node:path';

const root = join(import.meta.dirname, '..');
const manifestPath = join(root, 'visuals', 'manifest.json');
const statuses = new Set(['placeholder', 'in-progress', 'draft-for-review', 'approved']);
const deliveries = new Set(['asset', 'spec']);
const required = [
	'id',
	'title',
	'module',
	'kind',
	'delivery',
	'format',
	'size',
	'purpose',
	'mustShow',
	'status'
];

const errors = [];
let manifest;
try {
	manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (e) {
	console.error(`visuals/manifest.json is not valid JSON: ${e.message}`);
	process.exit(1);
}

const ids = new Set();
for (const v of manifest.visuals ?? []) {
	for (const field of required) {
		if (v[field] === undefined || v[field] === '')
			errors.push(`${v.id ?? '(no id)'}: missing "${field}"`);
	}
	if (ids.has(v.id)) errors.push(`duplicate id "${v.id}"`);
	ids.add(v.id);
	if (!statuses.has(v.status)) errors.push(`${v.id}: unknown status "${v.status}"`);
	if (!deliveries.has(v.delivery)) errors.push(`${v.id}: unknown delivery "${v.delivery}"`);
	if (!Array.isArray(v.mustShow)) errors.push(`${v.id}: "mustShow" must be a list`);
}

// A delivered file belongs to an id if its name is the id, or starts with "<id>-"
// (icon sets such as module-thumbnails-0.svg) or is "<id>.json" (data specs).
function owner(fileName) {
	// Label sidecars are named <id>.labels.json (or <id>-<part>.labels.json).
	const base = parse(fileName).name.replace(/\.labels$/, '');
	if (ids.has(base)) return base;
	for (const id of ids) if (base.startsWith(`${id}-`)) return id;
	return undefined;
}

const delivered = {};
for (const folder of ['assets', 'specs']) {
	const dir = join(root, 'visuals', folder);
	if (!existsSync(dir)) continue;
	for (const file of readdirSync(dir)) {
		if (file.startsWith('.')) continue;
		const id = owner(file);
		if (!id) errors.push(`visuals/${folder}/${file}: file name matches no manifest id`);
		else (delivered[id] ??= []).push(`${folder}/${file}`);
	}
}

// Label sidecars must be valid (see src/lib/quantum/visuals/labels.ts).
const assetsDir = join(root, 'visuals', 'assets');
if (existsSync(assetsDir)) {
	for (const file of readdirSync(assetsDir).filter((f) => f.endsWith('.labels.json'))) {
		let sheet;
		try {
			sheet = JSON.parse(readFileSync(join(assetsDir, file), 'utf8'));
		} catch (e) {
			errors.push(`visuals/assets/${file}: not valid JSON (${e.message})`);
			continue;
		}
		const ok =
			sheet &&
			sheet.width > 0 &&
			sheet.height > 0 &&
			Array.isArray(sheet.labels) &&
			sheet.labels.every(
				(l) => typeof l.text === 'string' && Number.isFinite(l.x) && Number.isFinite(l.y)
			);
		if (!ok)
			errors.push(`visuals/assets/${file}: needs width, height and labels with text, x and y`);
	}
}

const counts = {};
for (const v of manifest.visuals) counts[v.status] = (counts[v.status] ?? 0) + 1;

console.log(`Visuals: ${manifest.visuals.length} in manifest`);
for (const s of statuses) console.log(`  ${s.padEnd(17)} ${counts[s] ?? 0}`);
console.log(`  files delivered for ${Object.keys(delivered).length} ids`);

if (errors.length) {
	console.error(`\n${errors.length} problem(s):`);
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}
console.log('Manifest OK.');

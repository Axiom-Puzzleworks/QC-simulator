// Checks the lesson files (src/lib/quantum/lessons/*.svx). Plain Node, no dependencies.
//
//   node scripts/check-content.mjs           errors fail; unverified sources warn
//   node scripts/check-content.mjs --frozen  unverified sources also fail (content freeze, phase 6)
//
// Errors: a lesson whose name is not a module slug; {@html} anywhere; a <Cite>
// to an unknown source (in a lesson or a lesson component); a <Term> with an
// unknown glossary id; a lesson without a <BoardSummary> or a <SelfCheck>; a
// resource estimate or memory-chart line without a range and verified sources.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const lessonsDir = join(root, 'src', 'lib', 'quantum', 'lessons');
const frozen = process.argv.includes('--frozen');

const citations = JSON.parse(
	readFileSync(join(root, 'src', 'lib', 'quantum', 'content', 'citations.json'), 'utf8')
).citations;
const byId = new Map(citations.map((c) => [c.id, c]));
const terms = new Set(
	JSON.parse(
		readFileSync(join(root, 'src', 'lib', 'quantum', 'content', 'glossary.json'), 'utf8')
	).terms.map((t) => t.id)
);
const estimates = JSON.parse(
	readFileSync(join(root, 'src', 'lib', 'quantum', 'content', 'estimates.json'), 'utf8')
);

const modulesSource = readFileSync(join(root, 'src', 'lib', 'quantum', 'modules.ts'), 'utf8');
const slugs = new Set([...modulesSource.matchAll(/slug: '([a-z0-9-]+)'/g)].map((m) => m[1]));

const errors = [];
const warnings = [];
const lessons = readdirSync(lessonsDir).filter((f) => f.endsWith('.svx'));

for (const file of lessons) {
	const text = readFileSync(join(lessonsDir, file), 'utf8');
	const slug = file.replace(/\.svx$/, '');
	const where = `lessons/${file}`;
	if (!slugs.has(slug)) errors.push(`${where}: "${slug}" is not a module slug in modules.ts`);
	if (text.includes('{@html')) errors.push(`${where}: {@html} is forbidden`);
	if (!text.includes('<BoardSummary')) errors.push(`${where}: no <BoardSummary>`);
	if (!text.includes('<SelfCheck')) errors.push(`${where}: no <SelfCheck>`);
	for (const [, id] of text.matchAll(/<Term\s+id="([^"]+)"/g)) {
		if (!terms.has(id)) errors.push(`${where}: <Term id="${id}"> is not in content/glossary.json`);
	}
	for (const [, id] of text.matchAll(/<Cite\s+id="([^"]+)"/g)) checkCite(where, id);
}

function checkCite(where, id) {
	const source = byId.get(id);
	if (!source) errors.push(`${where}: <Cite id="${id}"> names an unknown source`);
	else if (!source.verified) {
		(frozen ? errors : warnings).push(`${where}: source "${id}" is not yet verified`);
	}
}

// Lesson components (charts, panels) may cite sources too.
for (const entry of readdirSync(lessonsDir, { recursive: true })) {
	const file = String(entry).replaceAll('\\', '/');
	if (!file.endsWith('.svelte')) continue;
	const text = readFileSync(join(lessonsDir, file), 'utf8');
	for (const [, id] of text.matchAll(/<Cite\s+id="([^"]+)"/g)) checkCite(`lessons/${file}`, id);
}

const verified = (id) => byId.get(id)?.verified === true;
for (const e of estimates.estimates) {
	if (!e.range || !e.citations?.length || !e.citations.every(verified)) {
		errors.push(`content/estimates.json: "${e.id}" needs a range and verified sources`);
	}
}
for (const h of estimates.horizons ?? []) {
	if (!h.value || !verified(h.citation)) {
		errors.push(`content/estimates.json: horizon "${h.id}" needs a value and a verified source`);
	}
}

console.log(`Lessons: ${lessons.length} (${lessons.join(', ') || 'none'})`);
for (const w of warnings) console.warn(`  warning: ${w}`);
if (errors.length) {
	console.error(`${errors.length} problem(s):`);
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}
console.log('Content OK.');

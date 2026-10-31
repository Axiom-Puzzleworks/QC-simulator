import { describe, expect, it } from 'vitest';
import manifest from '../../visuals/manifest.json';
import { executiveMinutes, modules, totalMinutes } from '../../src/lib/quantum/modules';
import { aspectRatio } from '../../src/lib/quantum/visuals/registry';

const ids = new Set(manifest.visuals.map((v) => v.id));

describe('module journey', () => {
	it('has eight modules numbered 0 to 7 with unique slugs', () => {
		expect(modules.map((m) => m.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
		expect(new Set(modules.map((m) => m.slug)).size).toBe(8);
	});

	it('matches the design document timings', () => {
		expect(totalMinutes).toBe(35);
		expect(executiveMinutes).toBe(14);
		expect(modules.filter((m) => m.executivePath).map((m) => m.number)).toEqual([0, 5, 7]);
	});

	it('covers every learning outcome LO1 to LO9', () => {
		const covered = new Set(modules.flatMap((m) => m.outcomes));
		for (let i = 1; i <= 9; i++) expect(covered.has(`LO${i}` as never)).toBe(true);
	});

	it('references only visuals that exist in the manifest', () => {
		for (const m of modules)
			for (const id of m.visuals) expect(ids, `${m.slug}: ${id}`).toContain(id);
	});
});

describe('visuals manifest', () => {
	it('has unique ids', () => {
		expect(ids.size).toBe(manifest.visuals.length);
	});

	it('uses only known statuses and deliveries', () => {
		for (const v of manifest.visuals) {
			expect(manifest.statusValues).toContain(v.status);
			expect(['asset', 'spec']).toContain(v.delivery);
		}
	});

	it('parses sizes into aspect ratios', () => {
		expect(aspectRatio('960x360')).toBe('960 / 360');
		expect(aspectRatio('8 files, 160x96 each')).toBeUndefined();
	});
});

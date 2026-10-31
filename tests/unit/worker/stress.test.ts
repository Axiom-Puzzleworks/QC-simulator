import { describe, expect, it } from 'vitest';
import { stressCheck } from '../../../src/lib/quantum/worker/stress.ts';

describe('stressCheck', () => {
	it('allows 24 qubits when the device memory is unknown or ample, naming 256 MB', () => {
		expect(stressCheck(24, undefined)).toEqual({
			allowed: true,
			reason: 'The experiment allocates 256 MB in this tab for a few seconds.'
		});
		expect(stressCheck(24, 8).allowed).toBe(true);
		expect(stressCheck(26, 8).reason).toContain('1 GB');
	});

	it('refuses on a device reporting under 4 GB', () => {
		const r = stressCheck(24, 2);
		expect(r.allowed).toBe(false);
		expect(r.reason).toContain('about 2 GB');
	});
});

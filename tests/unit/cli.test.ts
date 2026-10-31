// The command-line report is the phase 1 milestone's side-by-side check
// against the specification's Python script, so it is tested end to end.

import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function shor(...args: string[]): string {
	return execFileSync(process.execPath, ['scripts/shor.ts', ...args], { encoding: 'utf8' });
}

describe('npm run shor', () => {
	it('breaks the specification key and reports a failed run honestly before retrying', () => {
		const out = shor('--seed', '1');
		expect(out).toContain('Modulus (N): 15 | Public Exponent (e): 3');
		expect(out).toContain('Plaintext (M): 7 | Ciphertext (C): 13');
		for (const line of [
			'|0000> (Int:  0) -> Phase: 0.0000 | Prob: 0.2500',
			'|0100> (Int:  4) -> Phase: 0.2500 | Prob: 0.2500',
			'|1000> (Int:  8) -> Phase: 0.5000 | Prob: 0.2500',
			'|1100> (Int: 12) -> Phase: 0.7500 | Prob: 0.2500'
		]) {
			expect(out).toContain(line);
		}
		expect(out).toContain('Expected success per run: 75.0% (50.0% without the multiple check)');
		expect(out).toContain('Run failed (zero-phase). Measuring again.');
		expect(out).toContain('Recovered Prime Factors: p = 3, q = 5');
		expect(out).toContain('Extracted Private Key (d) : 3 (Matches true key: True)');
		expect(out).toContain('Decrypted Message (M)     : 7');
		expect(out).toContain('Attack Result             : SUCCESS');
	});

	it('breaks a second key with the N = 21 preset', () => {
		const out = shor(
			'--p',
			'3',
			'--q',
			'7',
			'--e',
			'5',
			'--a',
			'2',
			'--t',
			'10',
			'--message',
			'4',
			'--seed',
			'3'
		);
		expect(out).toContain('Register: 15 qubits, 32768 amplitudes');
		expect(out).toContain('Recovered Prime Factors: p = 3, q = 7');
		expect(out).toContain('Attack Result             : SUCCESS');
	});
});

import { describe, expect, it } from 'vitest';
import {
	FINAL_QUIZ,
	SCALE_ROWS,
	digitsForBits,
	exposure,
	formatBytes,
	log10StateBytes,
	powerPath,
	qubitsForMemory,
	quizScore,
	summaryText,
	trialDivision,
	trialDivisionsExponent
} from '../../../src/lib/quantum/lessons/logic.ts';

describe('module 1: factoring by trial division', () => {
	it('finds the smallest factor and counts the divisions', () => {
		expect(trialDivision(15)).toEqual({ factor: 3, divisions: 2 });
		expect(trialDivision(143)).toEqual({ factor: 11, divisions: 10 });
		expect(trialDivision(13)).toEqual({ factor: 13, divisions: 2 });
		expect(() => trialDivision(3)).toThrow(RangeError);
	});

	it('scales with the square root: a 2,048-bit number has 617 digits', () => {
		expect(digitsForBits(2048)).toBe(617);
		expect(trialDivisionsExponent(2048)).toBeCloseTo(308.25, 2);
		expect(digitsForBits(4)).toBe(2);
	});
});

describe('module 2: the clock with 15 hours', () => {
	it('encrypts 7 to 13 via 4, and decrypts 13 to 7 via 4, as in the brief', () => {
		expect(powerPath(7, 3, 15).map((s) => s.value)).toEqual([7, 4, 13]);
		expect(powerPath(13, 3, 15).map((s) => s.value)).toEqual([13, 4, 7]);
		expect(powerPath(7, 3, 15)[1]).toEqual({ power: 2, previous: 7, product: 49, value: 4 });
		expect(() => powerPath(7, 0, 15)).toThrow(RangeError);
	});
});

describe('module 0: exposure of recorded data', () => {
	it('is the shelf life plus migration time beyond the assumed arrival', () => {
		expect(exposure(10, 5, 10)).toEqual({ secretUntil: 15, exposedYears: 5, atRisk: true });
		expect(exposure(2, 3, 10)).toEqual({ secretUntil: 5, exposedYears: 0, atRisk: false });
		expect(exposure(5, 5, 10).atRisk).toBe(false);
		expect(() => exposure(-1, 0, 0)).toThrow(RangeError);
	});
});

describe('module 7: the memory wall', () => {
	it('reproduces the specification scaling table', () => {
		expect(SCALE_ROWS.map((r) => formatBytes(r.log10Bytes))).toEqual([
			'4 KB',
			'256 MB',
			'4 PB',
			'about 10^464 bytes',
			'about 10^1851 bytes'
		]);
		expect(SCALE_ROWS.map((r) => r.qubits)).toEqual([8, 24, 48, 1536, 6144]);
		expect(log10StateBytes(8)).toBeCloseTo(Math.log10(4096), 12);
	});

	it('a 16 GB laptop holds 2^30 amplitudes: 30 qubits', () => {
		expect(qubitsForMemory(16 * 1024 ** 3)).toBe(30);
		expect(formatBytes(Math.log10(500))).toBe('500 bytes');
		expect(formatBytes(Math.log10(1536))).toBe('1.5 KB');
	});
});

describe('module 7: the final check', () => {
	it('has five questions, one per key outcome, each with exactly one right answer', () => {
		expect(FINAL_QUIZ.map((q) => q.outcome)).toEqual(['LO1', 'LO4', 'LO7', 'LO8', 'LO9']);
		for (const q of FINAL_QUIZ) expect(q.options.filter((o) => o.correct)).toHaveLength(1);
	});

	it('scores answers and writes a summary with no personal data', () => {
		const right = FINAL_QUIZ.map((q) => q.options.findIndex((o) => o.correct));
		expect(quizScore(right)).toBe(5);
		expect(quizScore([undefined, 0, 0, 0, 0])).toBe(0);
		const text = summaryText(4);
		expect(text).toContain('Final check: 4 of 5.');
		expect(text).toContain('ML-KEM');
	});
});

import { describe, expect, it } from 'vitest';
import {
	complexLabel,
	probabilityTick,
	probabilityTicks
} from '../../../src/lib/quantum/viz/format.ts';

describe('chart axis and tooltip formats (chart style sheet)', () => {
	it('writes ticks as fractions where exact, else percentages', () => {
		expect(probabilityTick(0)).toBe('0');
		expect(probabilityTick(1)).toBe('1');
		expect(probabilityTick(1 / 16)).toBe('1/16');
		expect(probabilityTick(0.25)).toBe('1/4');
		expect(probabilityTick(0.375)).toBe('3/8');
		expect(probabilityTick(0.997)).toBe('99.7%');
		expect(probabilityTick(0.5, 'percent')).toBe('50%');
		expect(probabilityTick(0, 'percent')).toBe('0%');
		expect(probabilityTicks(0.25, false)).toEqual([0, 0.25]);
		expect(probabilityTicks(1, true)).toEqual([0, 0.5, 1]);
	});

	it('writes amplitudes with a true minus sign', () => {
		expect(complexLabel(0.3536, 0.3536)).toBe('0.35 + 0.35i');
		expect(complexLabel(-0.5, 0)).toBe('−0.50');
		expect(complexLabel(0, 0.7071)).toBe('0.71i');
		expect(complexLabel(0, -0.7071)).toBe('−0.71i');
		expect(complexLabel(0.5, -0.5)).toBe('0.50 − 0.50i');
		expect(complexLabel(0, 0)).toBe('0');
	});
});

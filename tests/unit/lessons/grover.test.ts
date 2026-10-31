// Module 6 rendered on the server, as the prerender does.

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import GroverExplorer from '../../../src/lib/quantum/lessons/grover/GroverExplorer.svelte';
import GroverRotation from '../../../src/lib/quantum/lessons/grover/GroverRotation.svelte';
import EffectiveBits from '../../../src/lib/quantum/lessons/grover/EffectiveBits.svelte';
import Lesson from '../../../src/lib/quantum/lessons/shrinking-the-haystack.svx';

const text = (html: string): string =>
	html
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.replace(/ ([,.])/g, '$1');

describe('module 6 on the server', () => {
	it('the explorer opens on a 6-bit key at iteration 0, with its known pairs', () => {
		const body = text(render(GroverExplorer, { props: {} }).body);
		expect(body).toContain('6 bits (64 keys)');
		expect(body).toContain('0000 → 0001');
		expect(body).toContain('1001 → 0000');
		expect(body).toContain('Toy-4 is a teaching cipher with a 4-bit block. It is not AES.');
		expect(body).toContain('Grover iterations: 0 of a best 6');
		expect(body).toContain('1.56%');
		expect(body).toContain('64 basis states, 64 with any probability');
	});

	it('the rotation view after 6 of 64: 93.3 degrees, 14.4 per iteration', () => {
		const body = text(render(GroverRotation, { props: { N: 64, iterations: 6 } }).body);
		expect(body).toContain('93.3°');
		expect(body).toContain('14.4°');
		// Six is the best count: within half a step of 90 degrees, so not "past" it.
		expect(body).not.toContain('past the answer');
		const after = text(render(GroverRotation, { props: { N: 64, iterations: 8 } }).body);
		expect(after).toContain('122.');
		expect(after).toContain('It has now turned past the answer.');
	});

	it('effective strength: the toy key, AES-128 and AES-256', () => {
		const body = text(render(EffectiveBits, { props: { keyBits: 6 } }).body);
		expect(body).toContain('6 → 3 bits');
		expect(body).toContain('128 → 64 bits');
		expect(body).toContain('256 → 128 bits');
		expect(body).toContain('2^127');
		expect(body).toContain('about 2^128');
		expect(body).toContain('585 years');
	});

	it('the lesson has its board summary, maths, self-check and takeaway', () => {
		const { body } = render(Lesson, { props: {} });
		const plain = text(body);
		expect(plain).toContain('What this means for the board');
		expect(plain).toContain('Check your understanding');
		expect(plain).toContain('What this means for you');
		expect(body.split('<math').length - 1).toBeGreaterThanOrEqual(20);
	});
});

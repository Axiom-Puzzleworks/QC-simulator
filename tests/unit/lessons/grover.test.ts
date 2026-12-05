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
		expect(body).toContain('0 of 13 · the peak is at 6');
		expect(body).toContain('1.56%');
		expect(body).toContain('64 keys, all equal: each has probability 1/64 (1.56%).');
		expect(body).toContain('every key equal');
		expect(body).toContain('the right key');
		expect(body).toContain('32 tries on average');
	});

	it('the rotation view at the peak and past it, with no angles printed', () => {
		const body = text(render(GroverRotation, { props: { N: 64, iterations: 6 } }).body);
		expect(body).toContain('Right key 99.7%');
		expect(body).toContain('At iteration 6 it is almost straight up.');
		expect(body).toContain('the answer');
		expect(body).toContain('everything else');
		expect(body).not.toContain('°');
		const after = text(render(GroverRotation, { props: { N: 64, iterations: 8 } }).body);
		expect(after).toContain(
			'2 steps further it has passed the answer, and the chance falls back to 71.8%.'
		);
	});

	it('effective strength: AES-128 and AES-256 on one scale, with the caveat', () => {
		const body = text(render(EffectiveBits, { props: {} }).body);
		expect(body).toContain('128 → 64 bits');
		expect(body).toContain('256 → 128 bits');
		expect(body).toContain('preferred for long-lived data');
		expect(body).toContain('approved by NIST; fine for most uses');
		expect(body).toContain('Grover does not parallelise cheaply.');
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

import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import LabelledAsset from '../../../src/lib/quantum/visuals/LabelledAsset.svelte';
import { isLabelSheet, labelSheetProblems } from '../../../src/lib/quantum/visuals/labels.ts';

const sheet = {
	width: 480,
	height: 280,
	labels: [
		{
			text: 'public key',
			x: 120,
			y: 262,
			align: 'middle' as const,
			style: 'label' as const,
			size: 18
		},
		{ text: 'N = 15', x: 360, y: 140, style: 'number' as const }
	]
};

describe('label sidecars', () => {
	it('accepts a well-formed sheet', () => {
		expect(labelSheetProblems(sheet)).toEqual([]);
		expect(isLabelSheet(sheet)).toBe(true);
	});

	it('explains what is wrong with a malformed one', () => {
		expect(labelSheetProblems(null)).toEqual(['not a JSON object']);
		expect(labelSheetProblems({ width: 1, height: 1 })).toEqual(['"labels" must be a list']);
		const problems = labelSheetProblems({
			width: 0,
			height: 10,
			labels: [{ text: '', x: 'a', y: 1, align: 'left', style: 'bold', size: -1 }]
		});
		expect(problems).toEqual([
			'"width" must be a positive number',
			'label 1: "text" is required',
			'label 1: "x" and "y" must be numbers',
			'label 1: "align" must be start, middle or end',
			'label 1: "style" must be title, label or number',
			'label 1: "size" must be positive'
		]);
	});

	it('draws labels as real text over the image, scaled to its width', () => {
		const { body } = render(LabelledAsset, { props: { src: '/a.svg', alt: 'A padlock', sheet } });
		expect(body).toContain('alt="A padlock"');
		expect(body).toContain('aspect-ratio: 480 / 280');
		expect(body).toContain('>public key');
		expect(body).toContain('left: 25%');
		expect(body).toContain('font-size: 3.75cqw');
		expect(body).toContain('translate(-50%, -85%)');
		expect(body).toContain('qte-label-number');
		expect(body).toContain('aria-hidden="true"');
	});

	it('shows a plain image when there are no labels', () => {
		const { body } = render(LabelledAsset, { props: { src: '/a.svg', alt: 'A padlock' } });
		expect(body).toContain('class="qte-plain');
		expect(body).not.toContain('qte-labels');
	});
});

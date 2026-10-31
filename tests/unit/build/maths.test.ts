import { describe, expect, it } from 'vitest';
import { mathsPreprocessor, renderMaths, toMathML } from '../../../src/lib/quantum/build/maths.ts';

describe('build-time maths', () => {
	it('turns inline LaTeX into MathML with no raw braces left for Svelte', () => {
		const out = renderMaths(String.raw`The phase is \(\frac{x}{2^t}\) here.`);
		expect(out).toContain('<math');
		expect(out).toContain('<mfrac>');
		// Every brace is wrapped as a Svelte text expression; none is left bare.
		expect(out).toContain('{String.fromCharCode(123)}');
		const rest = out
			.replaceAll('{String.fromCharCode(123)}', '')
			.replaceAll('{String.fromCharCode(125)}', '');
		expect(rest).not.toMatch(/[{}]/);
		expect(out.startsWith('The phase is ')).toBe(true);
		expect(out.endsWith(' here.')).toBe(true);
	});

	it('renders displayed equations as block maths on one line', () => {
		const out = renderMaths(String.raw`\[ \gcd(a^{r/2} - 1, N) \]`);
		expect(out).toContain('display="block"');
		expect(out).not.toContain('\n');
	});

	it('fails the build on a LaTeX mistake', () => {
		expect(() => toMathML(String.raw`\frac{1}{`, false)).toThrow();
	});

	it('only touches .svx files, and never script or style blocks', () => {
		const pre = mathsPreprocessor();
		expect(pre.markup({ content: String.raw`\(x\)`, filename: 'a.svelte' })).toBeUndefined();
		const source = String.raw`<script>const s = '\(x\)';</script>

Text \(x^2\).

<style>p { color: red; }</style>`;
		const { code } = pre.markup({ content: source, filename: 'lesson.svx' })!;
		expect(code).toContain(String.raw`const s = '\(x\)';`);
		expect(code).toContain('p { color: red; }');
		expect(code).toContain('<msup>');
	});
});

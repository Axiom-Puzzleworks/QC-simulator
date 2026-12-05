// The plain-English caption for each stage of the Shor walkthrough, written
// from the actual parameters so it stays true when the visitor changes the base
// or switches to N = 21 (DESIGN.md section 4, module 5).

import { modPow, multiplicativeOrder } from '../../algorithms/number-theory';
import type { ShorParameters } from '../../algorithms/shor';
import { topIndices } from '../../viz/format';

export const STAGE_TITLES = [
	'Setup',
	'Superposition',
	'Modular exponentiation',
	'Inverse QFT',
	'Measure',
	'Continued fractions',
	'Factors',
	'Private key'
] as const;

/** Index of the last quantum stage; stages after it are classical. */
export const LAST_QUANTUM_STAGE = 3;

export function narrate(
	stage: number,
	params: ShorParameters,
	finalDistribution: Float64Array
): string {
	const { N, a, t } = params;
	const values = 2 ** t;
	const r = multiplicativeOrder(a, N);
	const cycle = Array.from({ length: r }, (_, x) => modPow(a, x, N)).join(', ');
	const peaks = topIndices(finalDistribution, Math.min(r, 6)).sort((x, y) => x - y);
	const exact = values % r === 0;
	switch (stage) {
		case 0:
			return `The counting register starts at 0 and the target register is set to 1. One cell is lit: the computer holds exactly one state.`;
		case 1:
			return `Hadamard gates put the counting register into all ${values} values at once, each with probability 1/${values}, all beside target value 1. This mix alone is not useful: one measurement would give one random value. The next steps make the values interfere.`;
		case 2:
			return `Each counting value x now sits beside ${a}^x mod ${N}. Reading down the columns, the target repeats ${cycle}, over and over. That repeating rhythm hides the key, but measuring now would show just one random cell, not the rhythm.`;
		case 3:
			return exact
				? `The inverse quantum Fourier transform makes the cells interfere. Wrong answers cancel and right ones reinforce: only counting values ${peaks.join(', ')} survive. A hidden rhythm has become ${peaks.length} clear notes.`
				: `The inverse quantum Fourier transform makes the cells interfere. Probability gathers near counting values ${peaks.join(', ')}, evenly spaced across all ${values}. With ${t} counting qubits the peaks are sharp but not perfect, which is the general case.`;
		case 4:
			return `Measuring the counting register gives one number, chosen at random by the probabilities above. Every run of a real quantum computer ends here. Press Measure.`;
		case 5:
			return `From here on it is ordinary arithmetic on an ordinary computer. The measured number, divided by ${values}, approximates a fraction whose denominator is the period, or a factor of it.`;
		case 6:
			return `The period turns into the factors with one more step: raise ${a} to half the period, then take two greatest common divisors with ${N}.`;
		default:
			return `With the two primes, anyone can rebuild the private key from the public key, then read the intercepted message. RSA rested entirely on the factoring being hard.`;
	}
}

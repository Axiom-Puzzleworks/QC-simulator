// Plain-English explanations of every way a Shor run can fail. Shown as they
// happen, because failure is normal and cheap to retry (learning outcome LO6).

import type { ShorFailure } from '../../algorithms/shor';

export const FAILURE_TEXT: Record<ShorFailure, { title: string; body: string }> = {
	'zero-phase': {
		title: 'This run failed: the measurement was 0.',
		body: 'A phase of 0 carries no information about the period. Real quantum computers do this too; how often depends on the base (one run in four for a = 7). Run the circuit again.'
	},
	'no-period': {
		title: 'This run failed: no period was found.',
		body: 'The fraction pointed to a candidate period, but none of its small multiples worked. Run the circuit again for a different measurement.'
	},
	'odd-order': {
		title: 'This run failed: the period is odd.',
		body: 'The method needs to halve the period, and an odd number cannot be halved. Choose a different base and try again.'
	},
	'trivial-root': {
		title: 'This run failed: the factors came out as 1 and N.',
		body: 'For this base, a raised to half the period equals −1 modulo N, which only reproduces the trivial split. Choose a different base and try again.'
	}
};

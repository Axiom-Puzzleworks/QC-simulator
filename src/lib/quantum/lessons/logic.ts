// The arithmetic behind modules 0, 1, 2 and 7, kept apart from the UI so every
// number the visitor sees is unit-tested. Nothing here is an estimate of real
// hardware; where a figure depends on an assumption, the assumption is an
// argument the visitor sets.

import { modPow } from '../algorithms/number-theory';

// --- Module 1: multiplying is easy, factoring is hard -----------------------

export type TrialDivision = { factor: number; divisions: number };

/** Factor n by trying divisors 2, 3, 4, ... and count the divisions tried. */
export function trialDivision(n: number): TrialDivision {
	if (!Number.isSafeInteger(n) || n < 4) throw new RangeError('Give a whole number of at least 4');
	let divisions = 0;
	for (let d = 2; d * d <= n; d++) {
		divisions++;
		if (n % d === 0) return { factor: d, divisions };
	}
	return { factor: n, divisions };
}

/**
 * Worst-case trial divisions for a number of `digits` decimal digits: up to
 * its square root, about 10^(digits/2). Returned as a power of ten.
 */
export function trialDivisionsExponent(digits: number): number {
	return digits / 2;
}

/** Decimal digits of a number with this many bits. */
export function digitsForBits(bits: number): number {
	return Math.floor(bits * Math.log10(2)) + 1;
}

// --- Module 2: clock arithmetic ----------------------------------------------

export type PowerStep = { power: number; previous: number; product: number; value: number };

/**
 * Repeated multiplication on a clock with n hours: m, m^2, ..., m^e mod n,
 * one multiplication per step, as the dial animates it.
 */
export function powerPath(m: number, e: number, n: number): PowerStep[] {
	if (e < 1) throw new RangeError('Exponent must be at least 1');
	const steps: PowerStep[] = [{ power: 1, previous: m, product: m, value: m % n }];
	for (let k = 2; k <= e; k++) {
		const previous = steps[steps.length - 1].value;
		const product = previous * m;
		steps.push({ power: k, previous, product, value: product % n });
	}
	if (steps[steps.length - 1].value !== modPow(m, e, n)) {
		/* c8 ignore next */
		throw new Error('Clock path disagrees with modPow');
	}
	return steps;
}

// --- Module 0: when does recorded data become readable? ---------------------

export type Exposure = {
	/** Years from now until the last data protected by today's cryptography is safe to reveal. */
	secretUntil: number;
	/** Years during which that data would be readable while still sensitive. */
	exposedYears: number;
	atRisk: boolean;
};

/**
 * Data encrypted with today's cryptography keeps being produced until
 * migration finishes (`migrationYears`), and each item must stay secret for
 * `shelfLifeYears`. If a capable quantum computer exists after
 * `quantumYears` (the visitor's assumption, not a forecast), recorded data is
 * exposed whenever shelf life + migration time exceeds that.
 */
export function exposure(
	shelfLifeYears: number,
	migrationYears: number,
	quantumYears: number
): Exposure {
	for (const v of [shelfLifeYears, migrationYears, quantumYears]) {
		if (!Number.isFinite(v) || v < 0) throw new RangeError('Years must be zero or more');
	}
	const secretUntil = shelfLifeYears + migrationYears;
	const exposedYears = Math.max(0, secretUntil - quantumYears);
	return { secretUntil, exposedYears, atRisk: exposedYears > 0 };
}

// --- Module 7: the memory wall ------------------------------------------------

export type ScaleRow = {
	label: string;
	modulusBits: number;
	qubits: number;
	/** log10 of the bytes needed for the state vector (16 bytes per amplitude). */
	log10Bytes: number;
};

/** log10 of the memory, in bytes, to simulate `qubits` qubits: 16 x 2^qubits. */
export function log10StateBytes(qubits: number): number {
	return Math.log10(16) + qubits * Math.log10(2);
}

/**
 * The specification's scaling table. N = 15 uses 8 qubits (4 counting, 4
 * target); larger moduli use the general layout of 3 qubits per bit (2m
 * counting plus m target).
 */
export const SCALE_ROWS: readonly ScaleRow[] = [
	{ label: 'N = 15 (4 bits)', modulusBits: 4, qubits: 8 },
	{ label: '8-bit N', modulusBits: 8, qubits: 24 },
	{ label: '16-bit N', modulusBits: 16, qubits: 48 },
	{ label: 'RSA-512', modulusBits: 512, qubits: 1536 },
	{ label: 'RSA-2048', modulusBits: 2048, qubits: 6144 }
].map((r) => ({ ...r, log10Bytes: log10StateBytes(r.qubits) }));

/** A byte count written for people: 4 KB, 256 MB, 4.5 PB, or 10^n bytes. */
export function formatBytes(log10Bytes: number): string {
	const units = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
	const bytes = 10 ** log10Bytes;
	if (log10Bytes > 20) return `about 10^${Math.round(log10Bytes)} bytes`;
	let value = bytes;
	let u = 0;
	while (value >= 1024 && u < units.length - 1) {
		value /= 1024;
		u++;
	}
	const rounded =
		value >= 100 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, '');
	return `${rounded} ${units[u]}`;
}

/** Qubits a machine with this much memory could simulate: largest n with 16 x 2^n <= bytes. */
export function qubitsForMemory(bytes: number): number {
	return Math.floor(Math.log2(bytes / 16));
}

// --- Module 7: the final check -------------------------------------------------

export type QuizQuestion = {
	id: string;
	outcome: string;
	question: string;
	options: { label: string; correct?: boolean }[];
	explanation: string;
};

export const FINAL_QUIZ: readonly QuizQuestion[] = [
	{
		id: 'rsa',
		outcome: 'LO1',
		question: 'What does RSA rely on?',
		options: [
			{
				label: 'Multiplying two large primes is easy, but splitting their product back is hard.',
				correct: true
			},
			{ label: 'Its keys are too long for any computer to read.' },
			{ label: 'The encryption algorithm is kept secret.' }
		],
		explanation:
			'The public key contains the product of two secret primes. Anyone who can split it can rebuild the private key.'
	},
	{
		id: 'interference',
		outcome: 'LO4',
		question: 'Where does a quantum computer’s advantage come from?',
		options: [
			{ label: 'Reading out every possible answer at once.' },
			{ label: 'Interference: wrong answers cancel and right answers reinforce.', correct: true },
			{ label: 'A much faster clock speed.' }
		],
		explanation:
			'A measurement returns one answer. The art is arranging interference so that the useful answer is the likely one.'
	},
	{
		id: 'aes',
		outcome: 'LO7',
		question: 'What does Grover’s algorithm do to AES-256?',
		options: [
			{ label: 'Breaks it as easily as Shor breaks RSA.' },
			{
				label: 'Halves its effective strength to about 128 bits, which remains safe.',
				correct: true
			},
			{ label: 'Nothing.' }
		],
		explanation:
			'A square-root speed-up halves the effective key length. 128 bits is beyond any foreseeable search.'
	},
	{
		id: 'scale',
		outcome: 'LO8',
		question: 'Why can this explorer not simply simulate an attack on RSA-2048?',
		options: [
			{ label: 'Browsers are not allowed to run the algorithm.' },
			{
				label:
					'Every extra qubit doubles the memory a simulation needs; thousands of qubits need more memory than the universe could hold.',
				correct: true
			},
			{ label: 'The algorithm only works on small numbers.' }
		],
		explanation:
			'Simulation cost doubles with each qubit. A quantum computer does not store the amplitudes, so it is not bound by that wall.'
	},
	{
		id: 'actions',
		outcome: 'LO9',
		question: 'Which data should move to post-quantum cryptography first?',
		options: [
			{ label: 'Whatever is easiest to change.' },
			{
				label:
					'Data that must stay secret for many years, because it can be recorded now and read later.',
				correct: true
			},
			{ label: 'Nothing until a large quantum computer is announced.' }
		],
		explanation:
			'Encrypted traffic recorded today can be decrypted once a capable machine exists. Long-lived secrets are exposed first.'
	}
];

export function quizScore(answers: readonly (number | undefined)[]): number {
	return FINAL_QUIZ.reduce((score, q, i) => {
		const chosen = answers[i];
		return score + (chosen !== undefined && q.options[chosen]?.correct ? 1 : 0);
	}, 0);
}

/** A plain-text summary a visitor can paste into notes or a board paper. No personal data. */
export function summaryText(score: number): string {
	return [
		'Quantum Threat Explorer: my summary',
		'',
		'1. RSA and elliptic-curve cryptography rest on problems a large quantum computer can solve (Shor’s algorithm).',
		'2. Symmetric encryption is only weakened: Grover’s algorithm halves the effective key length, so AES-256 stays safe.',
		'3. Data recorded today can be read later: what matters is how long it must stay secret, plus how long migration takes.',
		'4. Actions: inventory our cryptography; build crypto-agility; migrate long-lived data first to the NIST post-quantum standards (ML-KEM, ML-DSA).',
		'',
		`Final check: ${score} of ${FINAL_QUIZ.length}.`
	].join('\n');
}

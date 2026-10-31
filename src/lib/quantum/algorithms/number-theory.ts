// Classical number theory used by RSA and by Shor's post-processing.
// Inputs are small in this simulator, but modPow falls back to BigInt so the
// helpers stay correct for any safe integer.

function assertInteger(name: string, value: number): void {
	if (!Number.isSafeInteger(value))
		throw new RangeError(`${name} must be a safe integer, got ${value}`);
}

export function gcd(a: number, b: number): number {
	assertInteger('a', a);
	assertInteger('b', b);
	a = Math.abs(a);
	b = Math.abs(b);
	while (b !== 0) [a, b] = [b, a % b];
	return a;
}

export type ExtendedGcdStep = { a: number; b: number; quotient: number; remainder: number };

export type ExtendedGcd = {
	gcd: number;
	/** Bezout coefficients: x*a + y*b = gcd. */
	x: number;
	y: number;
	/** Division steps, for the extended-Euclid ladder in module 2. */
	steps: ExtendedGcdStep[];
};

export function extendedGcd(a: number, b: number): ExtendedGcd {
	assertInteger('a', a);
	assertInteger('b', b);
	if (a < 0 || b < 0) throw new RangeError('extendedGcd expects non-negative inputs');
	const steps: ExtendedGcdStep[] = [];
	let [oldR, r] = [a, b];
	let [oldS, s] = [1, 0];
	let [oldT, t] = [0, 1];
	while (r !== 0) {
		const q = Math.floor(oldR / r);
		steps.push({ a: oldR, b: r, quotient: q, remainder: oldR - q * r });
		[oldR, r] = [r, oldR - q * r];
		[oldS, s] = [s, oldS - q * s];
		[oldT, t] = [t, oldT - q * t];
	}
	return { gcd: oldR, x: oldS, y: oldT, steps };
}

/** The d with a*d = 1 mod m. Throws if gcd(a, m) is not 1. */
export function modInverse(a: number, m: number): number {
	if (m < 2) throw new RangeError('Modulus must be at least 2');
	const { gcd: g, x } = extendedGcd(((a % m) + m) % m, m);
	if (g !== 1) throw new RangeError(`${a} has no inverse modulo ${m}`);
	return ((x % m) + m) % m;
}

/** base^exponent mod modulus, by repeated squaring. */
export function modPow(base: number, exponent: number, modulus: number): number {
	assertInteger('base', base);
	assertInteger('exponent', exponent);
	assertInteger('modulus', modulus);
	if (exponent < 0) throw new RangeError('Exponent must be non-negative');
	if (modulus < 1) throw new RangeError('Modulus must be positive');
	if (modulus === 1) return 0;
	if (modulus > 94906265) {
		// (modulus - 1)^2 would exceed 2^53: use exact BigInt arithmetic.
		let result = 1n;
		let b = BigInt(((base % modulus) + modulus) % modulus);
		let e = BigInt(exponent);
		const m = BigInt(modulus);
		while (e > 0n) {
			if (e & 1n) result = (result * b) % m;
			b = (b * b) % m;
			e >>= 1n;
		}
		return Number(result);
	}
	let result = 1;
	let b = ((base % modulus) + modulus) % modulus;
	let e = exponent;
	while (e > 0) {
		if (e % 2 === 1) result = (result * b) % modulus;
		b = (b * b) % modulus;
		e = Math.floor(e / 2);
	}
	return result;
}

/**
 * The smallest r > 0 with a^r = 1 mod n, found classically by trying every r.
 * Used only to build reference tables and to check the quantum result; this
 * brute force is exactly what becomes impossible at real key sizes.
 */
export function multiplicativeOrder(a: number, n: number): number {
	if (gcd(a, n) !== 1) throw new RangeError(`${a} and ${n} share a factor; no order exists`);
	let value = ((a % n) + n) % n;
	for (let r = 1; r <= n; r++) {
		if (value === 1 % n) return r;
		value = (value * a) % n;
	}
	/* c8 ignore next */
	throw new Error('unreachable: an order always exists below n');
}

export function isPrime(n: number): boolean {
	assertInteger('n', n);
	if (n < 2) return false;
	for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
	return true;
}

/** Number of bits needed to write n in binary (at least 1). */
export function bitLength(n: number): number {
	assertInteger('n', n);
	if (n < 0) throw new RangeError('bitLength expects a non-negative number');
	return n === 0 ? 1 : Math.floor(Math.log2(n)) + 1;
}

export type Fraction = { numerator: number; denominator: number };

/** Partial quotients of numerator/denominator, from the Euclidean algorithm. */
export function continuedFraction(numerator: number, denominator: number): number[] {
	assertInteger('numerator', numerator);
	assertInteger('denominator', denominator);
	if (denominator <= 0) throw new RangeError('Denominator must be positive');
	if (numerator < 0) throw new RangeError('Numerator must be non-negative');
	const quotients: number[] = [];
	let [n, d] = [numerator, denominator];
	while (d !== 0) {
		const q = Math.floor(n / d);
		quotients.push(q);
		[n, d] = [d, n - q * d];
	}
	return quotients;
}

/** The convergents h_k/k_k of a continued fraction, by the standard recurrence. */
export function convergents(quotients: readonly number[]): Fraction[] {
	const out: Fraction[] = [];
	let [h2, h1] = [0, 1];
	let [k2, k1] = [1, 0];
	for (const a of quotients) {
		const h = a * h1 + h2;
		const k = a * k1 + k2;
		out.push({ numerator: h, denominator: k });
		[h2, h1] = [h1, h];
		[k2, k1] = [k1, k];
	}
	return out;
}

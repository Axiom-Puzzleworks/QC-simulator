// A deliberately tiny RSA cryptosystem with the same algebra as the real thing.
// The specification's key: p = 3, q = 5, N = 15, phi = 8, e = 3, d = 3.

import { gcd, isPrime, modInverse, modPow } from './number-theory.ts';

export type RsaKey = {
	readonly p: number;
	readonly q: number;
	readonly n: number;
	readonly phi: number;
	/** Public exponent. */
	readonly e: number;
	/** Private exponent. */
	readonly d: number;
};

/** Exponents e that make a valid key for this totient: 1 < e < phi and gcd(e, phi) = 1. */
export function validPublicExponents(phi: number): number[] {
	const out: number[] = [];
	for (let e = 2; e < phi; e++) if (gcd(e, phi) === 1) out.push(e);
	return out;
}

export function createKey(p: number, q: number, e: number): RsaKey {
	if (!isPrime(p) || !isPrime(q)) throw new RangeError('p and q must both be prime');
	if (p === q) throw new RangeError('p and q must be different primes');
	const n = p * q;
	const phi = (p - 1) * (q - 1);
	if (e <= 1 || e >= phi || gcd(e, phi) !== 1) {
		throw new RangeError(`e = ${e} is not valid: need 1 < e < ${phi} and gcd(e, ${phi}) = 1`);
	}
	return { p, q, n, phi, e, d: modInverse(e, phi) };
}

function checkMessage(value: number, n: number): void {
	if (!Number.isInteger(value) || value < 0 || value >= n) {
		throw new RangeError(`Message must be an integer from 0 to ${n - 1}`);
	}
}

/** c = m^e mod n: anyone can do this with the public key (n, e). */
export function encrypt(message: number, key: Pick<RsaKey, 'n' | 'e'>): number {
	checkMessage(message, key.n);
	return modPow(message, key.e, key.n);
}

/** m = c^d mod n: needs the private exponent d. */
export function decrypt(ciphertext: number, key: Pick<RsaKey, 'n' | 'd'>): number {
	checkMessage(ciphertext, key.n);
	return modPow(ciphertext, key.d, key.n);
}

/**
 * What an attacker does once the factors are known: rebuild phi and d from the
 * public key alone. This is the step Shor's algorithm makes possible.
 */
export function privateKeyFromFactors(
	p: number,
	q: number,
	publicKey: { n: number; e: number }
): RsaKey {
	if (p * q !== publicKey.n) throw new RangeError(`${p} x ${q} is not ${publicKey.n}`);
	return createKey(p, q, publicKey.e);
}

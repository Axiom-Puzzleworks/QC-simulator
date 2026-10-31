import { describe, expect, it } from 'vitest';
import {
	bitLength,
	continuedFraction,
	convergents,
	extendedGcd,
	gcd,
	isPrime,
	modInverse,
	modPow,
	multiplicativeOrder
} from '../../../src/lib/quantum/algorithms/number-theory.ts';
import {
	createKey,
	decrypt,
	encrypt,
	privateKeyFromFactors,
	validPublicExponents
} from '../../../src/lib/quantum/algorithms/rsa-toy.ts';

describe('number theory', () => {
	it('gcd', () => {
		expect(gcd(4 - 1, 15)).toBe(3);
		expect(gcd(4 + 1, 15)).toBe(5);
		expect(gcd(-12, 18)).toBe(6);
		expect(gcd(0, 7)).toBe(7);
		expect(() => gcd(1.5, 2)).toThrow(RangeError);
	});

	it('extended Euclid records its steps and Bezout coefficients', () => {
		const r = extendedGcd(3, 8);
		expect(r.gcd).toBe(1);
		expect(3 * r.x + 8 * r.y).toBe(1);
		expect(r.steps[0]).toEqual({ a: 3, b: 8, quotient: 0, remainder: 3 });
		expect(() => extendedGcd(-1, 3)).toThrow(RangeError);
	});

	it('modular inverse: d = 3 is the inverse of e = 3 modulo 8', () => {
		expect(modInverse(3, 8)).toBe(3);
		expect(modInverse(7, 40)).toBe(23);
		expect(modInverse(-3, 8)).toBe(5);
		expect(() => modInverse(2, 8)).toThrow(/no inverse/);
		expect(() => modInverse(3, 1)).toThrow(RangeError);
	});

	it('modPow, including the BigInt path for large moduli', () => {
		expect(modPow(7, 3, 15)).toBe(13);
		expect(modPow(13, 3, 15)).toBe(7);
		expect(modPow(7, 0, 15)).toBe(1);
		expect(modPow(5, 3, 1)).toBe(0);
		expect(modPow(-2, 3, 15)).toBe(7);
		const big = 2147483647; // 2^31 - 1, prime
		expect(modPow(16807, big - 1, big)).toBe(1);
		expect(() => modPow(2, -1, 5)).toThrow(RangeError);
		expect(() => modPow(2, 1, 0)).toThrow(RangeError);
	});

	it('multiplicative order, the classical brute force', () => {
		expect(multiplicativeOrder(7, 15)).toBe(4);
		expect(multiplicativeOrder(14, 15)).toBe(2);
		expect(multiplicativeOrder(2, 21)).toBe(6);
		expect(multiplicativeOrder(1, 15)).toBe(1);
		expect(() => multiplicativeOrder(5, 15)).toThrow(/share a factor/);
	});

	it('primes and bit lengths', () => {
		expect([2, 3, 5, 7, 11, 13].every(isPrime)).toBe(true);
		expect([0, 1, 4, 9, 15].some(isPrime)).toBe(false);
		expect(bitLength(14)).toBe(4);
		expect(bitLength(20)).toBe(5);
		expect(bitLength(0)).toBe(1);
		expect(() => bitLength(-1)).toThrow(RangeError);
	});

	it('continued fractions and convergents of the measured phases', () => {
		expect(continuedFraction(4, 16)).toEqual([0, 4]);
		expect(continuedFraction(12, 16)).toEqual([0, 1, 3]);
		expect(convergents([0, 1, 3]).at(-1)).toEqual({ numerator: 3, denominator: 4 });
		expect(convergents(continuedFraction(8, 16)).at(-1)).toEqual({ numerator: 1, denominator: 2 });
		// 171/1024 is close to 1/6: one of its convergents is exactly 1/6.
		expect(convergents(continuedFraction(171, 1024))).toContainEqual({
			numerator: 1,
			denominator: 6
		});
		expect(() => continuedFraction(1, 0)).toThrow(RangeError);
		expect(() => continuedFraction(-1, 4)).toThrow(RangeError);
	});
});

describe('toy RSA, as in the specification', () => {
	const key = createKey(3, 5, 3);

	it('builds the key p = 3, q = 5, N = 15, phi = 8, e = 3, d = 3', () => {
		expect(key).toEqual({ p: 3, q: 5, n: 15, phi: 8, e: 3, d: 3 });
	});

	it('encrypts 7 to 13 and decrypts 13 back to 7', () => {
		expect(encrypt(7, key)).toBe(13);
		expect(decrypt(13, key)).toBe(7);
		for (let m = 0; m < 15; m++) expect(decrypt(encrypt(m, key), key)).toBe(m);
	});

	it('lists valid public exponents', () => {
		expect(validPublicExponents(8)).toEqual([3, 5, 7]);
	});

	it('rebuilds the private key from the factors and the public key alone', () => {
		expect(privateKeyFromFactors(3, 5, { n: 15, e: 3 }).d).toBe(3);
		expect(() => privateKeyFromFactors(3, 7, { n: 15, e: 3 })).toThrow(RangeError);
	});

	it('rejects invalid keys and messages', () => {
		expect(() => createKey(4, 5, 3)).toThrow(/prime/);
		expect(() => createKey(5, 5, 3)).toThrow(/different/);
		expect(() => createKey(3, 5, 2)).toThrow(/not valid/);
		expect(() => createKey(3, 5, 8)).toThrow(/not valid/);
		expect(() => encrypt(15, key)).toThrow(RangeError);
		expect(() => decrypt(-1, key)).toThrow(RangeError);
	});
});

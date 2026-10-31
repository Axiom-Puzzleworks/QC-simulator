// Toy-4: a deliberately tiny block cipher for module 6. It is NOT AES, and the
// explorer always says so. It exists only to give Grover's "checker" (the
// oracle) something real to check: does this candidate key turn the known
// plaintexts into the known ciphertexts?
//
// Shape: a 4-bit block and an n-bit key (n from 4 to 12), four rounds of a
// substitution-permutation network:
//   for each round r:  state = rotl1(SBOX[state XOR roundKey(r)])
//   finally:           state = state XOR roundKey(4)
// The S-box is the 4-bit S-box of the PRESENT lightweight cipher. Round key r
// is the low 4 bits of the key rotated right by 3r places within n bits.
//
// With a 4-bit block, one known pair rules out only about 15 keys in 16, so an
// attacker needs several pairs before exactly one key fits. knownPairs() keeps
// adding pairs until the secret key is the only one that fits all of them.

export const SBOX: readonly number[] = [
	0xc, 0x5, 0x6, 0xb, 0x9, 0x0, 0xa, 0xd, 0x3, 0xe, 0xf, 0x8, 0x4, 0x7, 0x1, 0x2
];
export const ROUNDS = 4;
export const MIN_KEY_BITS = 4;
export const MAX_KEY_BITS = 12;

/** Plaintexts an attacker is assumed to know, in the order they are used. */
const PLAINTEXTS = [0x0, 0x9, 0x5, 0xc, 0x3, 0xa, 0x6, 0xf, 0x1, 0xe, 0x2, 0xd, 0x7, 0x8, 0x4, 0xb];

function checkKeyBits(n: number): void {
	if (!Number.isInteger(n) || n < MIN_KEY_BITS || n > MAX_KEY_BITS) {
		throw new RangeError(`Toy-4 keys are ${MIN_KEY_BITS} to ${MAX_KEY_BITS} bits, not ${n}`);
	}
}

export function roundKey(key: number, n: number, round: number): number {
	const mask = (1 << n) - 1;
	const rot = (3 * round) % n;
	const rotated = ((key >>> rot) | (key << (n - rot))) & mask;
	return rotated & 0xf;
}

const rotl1 = (x: number): number => ((x << 1) | (x >>> 3)) & 0xf;

export function encrypt(block: number, key: number, n: number): number {
	checkKeyBits(n);
	if (!Number.isInteger(block) || block < 0 || block > 0xf)
		throw new RangeError('Block must be 4 bits');
	if (!Number.isInteger(key) || key < 0 || key >= 1 << n)
		throw new RangeError(`Key must be ${n} bits`);
	let s = block;
	for (let r = 0; r < ROUNDS; r++) s = rotl1(SBOX[s ^ roundKey(key, n, r)]);
	return s ^ roundKey(key, n, ROUNDS);
}

export type KnownPair = { plaintext: number; ciphertext: number };

export function keyFits(key: number, n: number, pairs: readonly KnownPair[]): boolean {
	return pairs.every((p) => encrypt(p.plaintext, key, n) === p.ciphertext);
}

/** For every possible key, whether it fits all the pairs: the oracle's truth table. */
export function fittingKeys(n: number, pairs: readonly KnownPair[]): Uint8Array {
	checkKeyBits(n);
	const fits = new Uint8Array(1 << n);
	for (let key = 0; key < fits.length; key++) fits[key] = keyFits(key, n, pairs) ? 1 : 0;
	return fits;
}

/** As few known pairs as it takes for `secret` to be the only key that fits. */
export function knownPairs(secret: number, n: number): KnownPair[] {
	checkKeyBits(n);
	const pairs: KnownPair[] = [];
	for (const plaintext of PLAINTEXTS) {
		pairs.push({ plaintext, ciphertext: encrypt(plaintext, secret, n) });
		if (fittingKeys(n, pairs).reduce((a, b) => a + b, 0) === 1) return pairs;
	}
	/* c8 ignore next */
	throw new Error(`No set of pairs singles out key ${secret} for ${n} bits`);
}

/** The demonstration's secret key for each size: the top n bits of 1011 0111 0011. */
export function demoKey(n: number): number {
	checkKeyBits(n);
	return 0xb73 >>> (MAX_KEY_BITS - n);
}

/** The key written as n bits, most significant first. */
export function keyBits(key: number, n: number): string {
	return key.toString(2).padStart(n, '0');
}

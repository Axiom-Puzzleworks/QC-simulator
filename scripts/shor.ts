// End-to-end RSA break on the command line, for side-by-side comparison with
// the reference Python script in the specification. Runs on Node's built-in
// TypeScript support:
//
//   npm run shor                        # the specification: N = 15, a = 7, t = 4
//   npm run shor -- --p 3 --q 7 --e 5 --a 2 --t 10 --message 4
//   npm run shor -- --seed 7            # a different measurement sequence
//
// One deliberate difference from the reference script: when a run fails, it
// is reported and the circuit is measured again. The reference script instead
// substitutes a known-good measurement, which would hide the fact that Shor's
// algorithm is probabilistic (DESIGN.md section 3.3).

import { parseArgs } from 'node:util';
import {
	createKey,
	decrypt,
	encrypt,
	privateKeyFromFactors
} from '../src/lib/quantum/algorithms/rsa-toy.ts';
import {
	postProcess,
	runOrderFinding,
	successProbability
} from '../src/lib/quantum/algorithms/shor.ts';
import { createRng, randomSeed, sampleIndex } from '../src/lib/quantum/core/measure.ts';

const { values } = parseArgs({
	options: {
		p: { type: 'string', default: '3' },
		q: { type: 'string', default: '5' },
		e: { type: 'string', default: '3' },
		message: { type: 'string', default: '7' },
		a: { type: 'string', default: '7' },
		t: { type: 'string', default: '4' },
		seed: { type: 'string' },
		attempts: { type: 'string', default: '10' }
	}
});
const num = (name: keyof typeof values): number => Number(values[name]);

const rule = '='.repeat(70);
const key = createKey(num('p'), num('q'), num('e'));
const message = num('message');
const ciphertext = encrypt(message, key);
const params = { N: key.n, a: num('a'), t: num('t') };
const seed = values.seed === undefined ? randomSeed() : num('seed');

console.log(rule);
console.log('TARGET CRYPTOSYSTEM PARAMETERS');
console.log(`Modulus (N): ${key.n} | Public Exponent (e): ${key.e}`);
console.log(`Plaintext (M): ${message} | Ciphertext (C): ${ciphertext}`);
console.log(rule);
console.log(
	`Executing Quantum Order Finding (Base a=${params.a}, Evaluation Qubits t=${params.t})...`
);

const { circuit, distribution } = runOrderFinding(params);
console.log(
	`Register: ${circuit.qubits} qubits, ${2 ** circuit.qubits} amplitudes; controlled multipliers ${circuit.multipliers.join(', ')}`
);
console.log('\nNon-zero Probability Distribution Across Counting Basis States:');
const shown = Array.from(distribution, (p, x) => ({ p, x })).filter(({ p }) => p > 1e-4);
for (const { p, x } of shown.slice(0, 24)) {
	const bits = x.toString(2).padStart(params.t, '0');
	const phase = (x / 2 ** params.t).toFixed(4);
	console.log(
		`  |${bits}> (Int: ${String(x).padStart(2)}) -> Phase: ${phase} | Prob: ${p.toFixed(4)}`
	);
}
if (shown.length > 24) console.log(`  ... and ${shown.length - 24} more`);
console.log(
	`\nExpected success per run: ${(successProbability(distribution, params) * 100).toFixed(1)}% ` +
		`(${(successProbability(distribution, params, { allowMultiples: false }) * 100).toFixed(1)}% without the multiple check)`
);

const rng = createRng(seed);
let outcome;
for (let attempt = 1; attempt <= num('attempts'); attempt++) {
	const measured = sampleIndex(distribution, rng);
	outcome = postProcess(measured, params);
	const fraction = outcome.candidate
		? ` -> ${outcome.candidate.numerator}/${outcome.candidate.denominator}`
		: '';
	console.log(
		`\nRun ${attempt} (seed ${seed}): measured ${measured} (Binary: ${outcome.bits}), ` +
			`phase ${outcome.phaseValue.toFixed(4)}${fraction}`
	);
	for (const c of outcome.checks) {
		console.log(
			`  check r = ${c.r}: ${params.a}^${c.r} mod ${key.n} = ${c.power} ${c.holds ? 'holds' : 'fails'}`
		);
	}
	if (outcome.success) break;
	console.log(`  Run failed (${outcome.failure}). Measuring again.`);
}

if (!outcome?.success || !outcome.factors || outcome.order === undefined) {
	console.log(`\nNo factors found in ${num('attempts')} runs.`);
	process.exitCode = 1;
} else {
	const [p, q] = outcome.factors;
	console.log(
		`Recovered Order (r): ${outcome.order}${outcome.viaMultiple ? ' (via a multiple)' : ''}`
	);
	console.log(`Recovered Prime Factors: p = ${p}, q = ${q}`);
	const recovered = privateKeyFromFactors(p, q, { n: key.n, e: key.e });
	const decrypted = decrypt(ciphertext, recovered);
	console.log('\n' + rule);
	console.log('CRYPTANALYTIC BREAK SUMMARY');
	console.log(`Calculated Totient phi(N) : ${recovered.phi}`);
	console.log(
		`Extracted Private Key (d) : ${recovered.d} (Matches true key: ${recovered.d === key.d ? 'True' : 'False'})`
	);
	console.log(`Decrypted Message (M)     : ${decrypted}`);
	console.log(`Attack Result             : ${decrypted === message ? 'SUCCESS' : 'FAILURE'}`);
	console.log(rule);
	if (decrypted !== message) process.exitCode = 1;
}

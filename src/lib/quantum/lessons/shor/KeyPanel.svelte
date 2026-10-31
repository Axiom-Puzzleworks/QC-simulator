<!--
	The attacker's last step: with p and q, rebuild the private key from the
	public key alone, then read the intercepted message. School arithmetic: the
	only hard part of RSA was the factoring.
-->
<script lang="ts">
	import { extendedGcd } from '../../algorithms/number-theory';
	import { decrypt, privateKeyFromFactors, type RsaKey } from '../../algorithms/rsa-toy';
	import Visual from '../../visuals/Visual.svelte';

	type Props = {
		factors: [number, number];
		/** The genuine key, used only to confirm the attacker got it right. */
		key: RsaKey;
		message: number;
		ciphertext: number;
	};
	let { factors, key, message, ciphertext }: Props = $props();

	let recovered = $derived(privateKeyFromFactors(factors[0], factors[1], { n: key.n, e: key.e }));
	let euclid = $derived(extendedGcd(recovered.e, recovered.phi));
	let plain = $derived(decrypt(ciphertext, recovered));
</script>

<ol class="qte-steps">
	<li>
		Totient: <span class="mono"
			>φ({key.n}) = ({factors[0]} − 1) × ({factors[1]} − 1) = {recovered.phi}</span
		>.
	</li>
	<li>
		The private exponent <span class="mono">d</span> undoes the public
		<span class="mono">e = {key.e}</span>: it solves
		<span class="mono">{key.e} × d = 1 mod {recovered.phi}</span>. The extended Euclidean algorithm
		takes {euclid.steps.length} division{euclid.steps.length === 1 ? '' : 's'} and gives
		<span class="mono">d = {recovered.d}</span>. Check:
		<span class="mono"
			>{key.e} × {recovered.d} = {key.e * recovered.d} = {Math.floor(
				(key.e * recovered.d) / recovered.phi
			)} × {recovered.phi} + 1</span
		>.
	</li>
	<li>
		Decrypt the intercepted ciphertext:
		<span class="mono">{ciphertext}^{recovered.d} mod {key.n} = {plain}</span>.
	</li>
</ol>

<div class="qte-unlocked" role="status">
	<Visual id="m5-padlock-open" alt="An open padlock" />
	<p>
		The message was <span class="mono">{plain}</span>.
		{plain === message && recovered.d === key.d
			? `The recovered private key, d = ${recovered.d}, is the real one. The lock is open.`
			: 'Something went wrong: the recovered key does not match.'}
	</p>
</div>

<style>
	.qte-steps {
		display: grid;
		gap: 0.45rem;
		margin: 0;
		padding-left: 1.4rem;
	}

	.qte-unlocked {
		display: grid;
		grid-template-columns: minmax(8rem, 14rem) 1fr;
		gap: 1rem;
		align-items: center;
		margin-top: 0.5rem;
	}

	.qte-unlocked p {
		font-size: 1.1rem;
		font-weight: 600;
	}

	@media (max-width: 560px) {
		.qte-unlocked {
			grid-template-columns: 1fr;
		}
	}
</style>

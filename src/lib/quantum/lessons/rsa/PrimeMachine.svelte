<!--
	The asymmetry RSA rests on (LO1), built to visuals/specs/m1-prime-machine.md.
	Two prime tiles feed a multiplier; the forward arrow is "easy" and the
	product appears at once. The way back is a dashed path blocked by a
	padlock: "hard". Pressing the button then works through the trial
	divisions below the panel, with how that work grows with the number.
-->
<script lang="ts">
	import { digitsForBits, trialDivision, trialDivisionsExponent } from '../logic';

	const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

	let p = $state(3);
	let q = $state(5);
	let n = $derived(p * q);
	let split = $derived(p === q ? undefined : trialDivision(n));
	let tried = $derived(split ? Array.from({ length: split.divisions }, (_, i) => i + 2) : []);
	let showSplit = $state(false);

	// Tiles widen with the number of digits (mono 26 is about 16 px a digit).
	let tileW = (v: number) => Math.max(50, String(v).length * 17 + 14);
	let productW = $derived(Math.max(56, String(n).length * 17 + 16));

	const scale = [
		{ label: 'This toy key', bits: 4 },
		{ label: 'A 64-bit number', bits: 64 },
		{ label: 'RSA-2048', bits: 2048 }
	];
</script>

<section class="qte-machine" aria-labelledby="qte-machine-title">
	<h3 id="qte-machine-title">Multiplying is easy. Undoing it is not.</h3>
	<div class="qte-machine-body">
		<svg
			class="qte-machine-diagram"
			viewBox="0 0 500 230"
			role="img"
			aria-label="{p} and {q} go into the multiplier and {n} comes out at once: easy, one multiplication. The way back from {n} to its primes is blocked: hard, nobody gives you the primes back."
		>
			<defs>
				<marker
					id="qte-arrow"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="8"
					markerHeight="8"
					orient="auto-start-reverse"
				>
					<path d="M1,1 L9,5 L1,9" class="qte-arrowhead" />
				</marker>
				<marker
					id="qte-arrow-muted"
					viewBox="0 0 10 10"
					refX="9"
					refY="5"
					markerWidth="8"
					markerHeight="8"
					orient="auto-start-reverse"
				>
					<path d="M1,1 L9,5 L1,9" class="qte-arrowhead-muted" />
				</marker>
			</defs>
			<rect class="qte-tile" x={70 - tileW(p)} y="20" width={tileW(p)} height="50" rx="3" />
			<text class="qte-tile-num" x={70 - tileW(p) / 2} y="54">{p}</text>
			<rect class="qte-tile" x={70 - tileW(q)} y="110" width={tileW(q)} height="50" rx="3" />
			<text class="qte-tile-num" x={70 - tileW(q) / 2} y="144">{q}</text>

			<path class="qte-wire" d="M70,45 H120" />
			<path class="qte-wire" d="M70,135 H96 V82 H120" />
			<rect class="qte-multiplier" x="120" y="34" width="110" height="84" rx="3" />
			<text class="qte-times" x="175" y="85">×</text>

			<path class="qte-wire" d="M230,76 H332" marker-end="url(#qte-arrow)" />
			<text class="qte-easy" x="281" y="66">easy</text>
			<text class="qte-easy-note" x="281" y="98">one multiplication</text>
			<rect class="qte-product-tile" x="340" y="50" width={productW} height="52" rx="3" />
			<text class="qte-product-num" x={340 + productW / 2} y="85">{n}</text>

			<!-- The way back: dashed, blocked by the padlock. -->
			<path
				class="qte-back"
				d="M{340 + productW / 2},104 V196 H45 V166"
				marker-end="url(#qte-arrow-muted)"
			/>
			<g class="qte-padlock" transform="translate(146 183)">
				<rect x="-3" y="-6" width="24" height="32" class="qte-padlock-gap" />
				<path class="qte-shackle" d="M3,10 V4 a6,6 0 0 1 12,0 V10" />
				<rect class="qte-lock-body" x="0" y="10" width="18" height="15" rx="2" />
				<circle class="qte-keyhole" cx="9" cy="16" r="2" />
				<path class="qte-keyhole-stem" d="M9,17 V21" />
			</g>
			<text class="qte-hard" x="176" y="190">hard</text>
			<text class="qte-hard-note" x="176" y="214">nobody gives you the primes back</text>
		</svg>

		<div class="qte-machine-controls">
			<p class="qte-kicker">Choose two primes</p>
			<div class="qte-select-row">
				<select aria-label="First prime" bind:value={p} onchange={() => (showSplit = false)}>
					{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}
				</select>
				<span class="mono" aria-hidden="true">×</span>
				<select aria-label="Second prime" bind:value={q} onchange={() => (showSplit = false)}>
					{#each PRIMES as v (v)}<option value={v}>{v}</option>{/each}
				</select>
				<span class="qte-equals mono"
					><span aria-hidden="true">=</span>
					<output class="qte-product" aria-live="polite">{n}</output></span
				>
			</div>
			<p class="qte-machine-note">
				{#if p === q}
					RSA needs two different primes. Choose another.
				{:else}
					The product appears at once, whatever the size.
				{/if}
			</p>
			<!-- On a phone the diagram gives way to this readout. -->
			<dl class="qte-machine-readout">
				<dt>Forward</dt>
				<dd class="mono">easy: one multiplication</dd>
				<dt>Backward</dt>
				<dd class="mono">hard: no primes given</dd>
			</dl>
			<button
				class="button-secondary qte-split"
				type="button"
				disabled={p === q}
				onclick={() => (showSplit = true)}
			>
				Now split {n} back
			</button>
		</div>
	</div>
</section>

<div class="qte-reverse" aria-live="polite">
	{#if showSplit && split}
		<p>
			<strong>Hard:</strong> nobody gives you the primes. Try dividing {n} by 2, 3, 4 and so on:
		</p>
		<ol class="qte-tries mono">
			{#each tried as d (d)}
				<li class:qte-hit={d === split.factor}>
					{n} ÷ {d}{d === split.factor ? ` = ${n / d} exactly` : ': remainder ' + (n % d)}
				</li>
			{/each}
		</ol>
		<p>
			Found after <strong>{split.divisions}</strong> division{split.divisions === 1 ? '' : 's'}: {n}
			= {split.factor} × {n / split.factor}.
		</p>
	{/if}
</div>

<table class="qte-scale">
	<caption>How the work grows by trying divisors</caption>
	<thead>
		<tr>
			<th scope="col">Number</th>
			<th scope="col">Digits</th>
			<th scope="col">Divisions to try, worst case</th>
		</tr>
	</thead>
	<tbody>
		{#each scale as row (row.label)}
			{@const digits = digitsForBits(row.bits)}
			{@const power = trialDivisionsExponent(row.bits)}
			{@const mantissa = Math.round(10 ** (power - Math.floor(power)))}
			<tr>
				<th scope="row">{row.label}</th>
				<td class="mono">{digits.toLocaleString('en-GB')}</td>
				<td class="mono"
					>{#if row.bits <= 4}about 4{:else}about {mantissa > 1 ? `${mantissa} × ` : ''}10<sup
							>{Math.floor(power)}</sup
						>{/if}</td
				>
			</tr>
		{/each}
	</tbody>
</table>
<p class="qte-note">
	Multiplying stays one step at every size. Better methods than trying divisors exist, but even the
	best known ones are believed to be out of reach for a 617-digit number. That belief is exactly
	what RSA rests on.
</p>

<style>
	.qte-machine {
		container-type: inline-size;
		display: grid;
		gap: 12px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	h3 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	.qte-machine-body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 15rem;
		gap: 24px;
		align-items: start;
	}

	.qte-machine-diagram {
		display: block;
		width: 100%;
		max-width: 34rem;
		height: auto;
	}

	.qte-tile {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-tile-num,
	.qte-product-num {
		font-family: var(--font-mono);
		font-size: 26px;
		text-anchor: middle;
		fill: var(--text);
	}

	.qte-product-num {
		fill: #ffffff;
	}

	.qte-product-tile {
		fill: var(--navy);
	}

	.qte-wire {
		fill: none;
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-arrowhead {
		fill: none;
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-arrowhead-muted {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1.5;
	}

	.qte-multiplier {
		fill: var(--surface-inset);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-times {
		font-family: var(--font-mono);
		font-size: 26px;
		text-anchor: middle;
		fill: var(--text);
	}

	.qte-easy,
	.qte-hard {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 600;
		fill: var(--text);
	}

	.qte-easy,
	.qte-easy-note {
		text-anchor: middle;
	}

	.qte-easy-note,
	.qte-hard-note {
		font-family: var(--font-sans);
		font-size: 11.5px;
		fill: var(--muted);
	}

	.qte-back {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}

	.qte-padlock-gap {
		fill: var(--surface);
	}

	.qte-shackle {
		fill: none;
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.qte-lock-body {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-keyhole {
		fill: var(--accent);
	}

	.qte-keyhole-stem {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.qte-machine-controls {
		display: grid;
		gap: 10px;
		justify-items: start;
	}

	.qte-kicker {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.qte-select-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	/* 40 px selects, mono 18, with a 1.5 px navy chevron. */
	select {
		height: 40px;
		min-width: 4.5rem;
		padding: 0 32px 0 12px;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface)
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%230e2a4a' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
			no-repeat right 12px center / 12px 8px;
		color: var(--text);
		font-family: var(--font-mono);
		font-size: 18px;
		appearance: none;
		cursor: pointer;
	}

	select:hover {
		background-color: var(--surface-inset);
	}

	select:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	/* The product beside the selects: shown on a phone, read by assistive tech always. */
	.qte-equals {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		font-size: 22px;
	}

	.qte-machine-note {
		margin: 0;
		font-size: 14px;
		color: var(--muted);
	}

	.qte-machine-readout {
		display: none;
	}

	@container (max-width: 620px) {
		.qte-machine-body {
			grid-template-columns: 1fr;
		}

		.qte-machine-diagram {
			display: none;
		}

		.qte-equals {
			position: static;
			width: auto;
			height: auto;
			overflow: visible;
			clip-path: none;
		}

		.qte-machine-controls {
			justify-items: stretch;
		}

		.qte-kicker,
		.qte-machine-note {
			display: none;
		}

		.qte-machine-readout {
			display: grid;
			grid-template-columns: auto 1fr;
			gap: 4px 16px;
			margin: 0;
			padding: 8px 12px;
			background: var(--surface-inset);
			border-radius: 4px;
			font-size: 13px;
		}

		.qte-machine-readout dt {
			color: var(--muted);
		}

		.qte-machine-readout dd {
			margin: 0;
		}
	}

	.qte-reverse:empty {
		display: none;
	}

	.qte-tries {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.2rem;
		margin: 0.3rem 0;
		padding: 0;
		list-style: none;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.qte-hit {
		color: var(--text);
		font-weight: 700;
	}

	.qte-scale {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	.qte-scale caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 0.3rem;
	}

	.qte-scale th,
	.qte-scale td {
		padding: 0.35rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	.qte-scale thead th {
		background: var(--surface-inset);
	}

	.qte-note {
		color: var(--muted);
		max-width: var(--content-narrow);
	}
</style>

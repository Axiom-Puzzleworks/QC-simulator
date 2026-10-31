<!--
	Modular arithmetic as a clock with n hours, built to
	visuals/specs/m2-clock-dial.md: multiply, then keep only the position on the
	dial. Raising a number to a power is repeated multiplication, one chord
	per step. An Encrypt / Decrypt switch shows either path; the start is
	ringed in navy and the answer in gold-bronze.
-->
<script lang="ts" module>
	import type { PowerStep } from '../logic';

	export type DialMode = {
		id: string;
		label: string;
		title: string;
		steps: PowerStep[];
		/** The whole sum in one line, for example 7³ = 343 = 22 × 15 + 13. */
		sum: string;
	};
</script>

<script lang="ts">
	type Props = { n: number; modes: DialMode[] };
	let { n, modes }: Props = $props();

	let selected = $state(0);
	/** Chords draw in sequence only after the reader switches mode, not on first load. */
	let switched = $state(false);
	let mode = $derived(modes[Math.min(selected, modes.length - 1)]);
	let path = $derived(mode.steps.map((s) => s.value));

	const C = 150;
	const R = 112;
	const pos = (v: number, r = R): [number, number] => {
		const a = (v / n) * 2 * Math.PI - Math.PI / 2;
		return [C + r * Math.cos(a), C + r * Math.sin(a)];
	};
	let drawable = $derived(n <= 40);
	let on = (v: number) => path.includes(v);
	let labelled = (v: number) => n <= 24 || on(v) || v % 5 === 0;
	let chordLength = (i: number) => {
		const [x1, y1] = pos(path[i]);
		const [x2, y2] = pos(path[i + 1]);
		return Math.hypot(x2 - x1, y2 - y1);
	};
</script>

<figure class="qte-dial" class:qte-animate={switched}>
	<figcaption>{mode.title}</figcaption>
	{#if modes.length > 1}
		<div class="qte-segmented" role="group" aria-label="Show">
			{#each modes as m, i (m.id)}
				<button
					type="button"
					aria-pressed={i === selected}
					onclick={() => {
						switched = true;
						selected = i;
					}}>{m.label}</button
				>
			{/each}
		</div>
	{/if}
	{#key mode.id}
		{#if drawable}
			<svg viewBox="0 0 300 300" role="img" aria-label="{mode.title}: {path.join(', then ')}">
				<circle class="qte-face" cx={C} cy={C} r={R} />
				{#each Array.from({ length: n }, (_, v) => v) as v (v)}
					{@const [x, y] = pos(v)}
					{@const [lx, ly] = pos(v, R + 17)}
					<circle class="qte-tick" class:qte-on={on(v)} cx={x} cy={y} r={on(v) ? 4 : 3} />
					{#if labelled(v)}
						<text x={lx} y={ly} class:qte-on-label={on(v)} dominant-baseline="middle">{v}</text>
					{/if}
				{/each}
				{#each path.slice(0, -1) as v, i (i)}
					{@const [x1, y1] = pos(v)}
					{@const [x2, y2] = pos(path[i + 1])}
					<line
						class="qte-hop"
						{x1}
						{y1}
						{x2}
						{y2}
						style:--qte-len={chordLength(i)}
						style:animation-delay="{i * 400}ms"
					/>
				{/each}
				{#if path.length}
					{@const [sx, sy] = pos(path[0])}
					{@const [ex, ey] = pos(path[path.length - 1])}
					<circle class="qte-start" cx={sx} cy={sy} r="9" />
					<circle class="qte-end" cx={ex} cy={ey} r="9" />
				{/if}
			</svg>
		{/if}
		<div class="qte-working">
			<ol class="qte-steps mono">
				{#each mode.steps as s, i (s.power)}
					<li style:animation-delay="{i * 400}ms">
						{#if s.power === 1}
							start at {s.value}
						{:else}
							{s.previous} × {mode.steps[0].product} = {s.product} = {s.value}
						{/if}
					</li>
				{/each}
			</ol>
			<p class="qte-sum mono" style:animation-delay="{(mode.steps.length - 1) * 400}ms">
				{mode.sum}
			</p>
		</div>
	{/key}
</figure>

<style>
	.qte-dial {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	figcaption {
		font-family: var(--font-serif);
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
	}

	/* A 32 px segmented control; the selected segment navy. */
	.qte-segmented {
		display: inline-flex;
		justify-self: start;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		overflow: hidden;
	}

	.qte-segmented button {
		min-height: 32px;
		padding: 0 14px;
		border: 0;
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 14px;
		cursor: pointer;
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	.qte-segmented button:hover {
		background: var(--surface-inset);
	}

	.qte-segmented button[aria-pressed='true'] {
		background: var(--navy);
		color: #ffffff;
	}

	.qte-segmented button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	svg {
		display: block;
		width: 100%;
		max-width: 20rem;
		height: auto;
		justify-self: center;
	}

	.qte-face {
		fill: none;
		stroke: var(--border);
	}

	.qte-tick {
		fill: var(--border-strong);
	}

	.qte-tick.qte-on {
		fill: var(--navy);
	}

	text {
		font-family: var(--font-mono);
		font-size: 12px;
		text-anchor: middle;
		fill: var(--muted);
	}

	.qte-on-label {
		fill: var(--text);
		font-weight: 700;
	}

	.qte-hop {
		stroke: var(--navy);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.qte-start {
		fill: none;
		stroke: var(--navy);
		stroke-width: 2;
	}

	.qte-end {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
	}

	.qte-working {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: end;
		gap: 8px 24px;
		padding-top: 12px;
		border-top: 1px solid var(--border);
	}

	.qte-steps {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-sum {
		margin: 0;
		font-size: 13px;
		color: var(--text);
	}

	/* Chords draw in sequence, 400 ms each; each step's text appears as its chord completes. */
	@media (prefers-reduced-motion: no-preference) {
		.qte-animate .qte-hop {
			stroke-dasharray: var(--qte-len);
			stroke-dashoffset: var(--qte-len);
			animation: qte-draw 400ms cubic-bezier(0.33, 1, 0.68, 1) forwards;
		}

		.qte-animate .qte-steps li,
		.qte-animate .qte-sum {
			animation: qte-appear 300ms ease-out backwards;
		}
	}

	@keyframes qte-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes qte-appear {
		from {
			opacity: 0;
		}
	}
</style>

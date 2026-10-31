<!--
	Harvest now, decrypt later (LO9), as Mosca's inequality drawn on a timeline:
	data recorded under today's cryptography is exposed if the years it must
	stay secret plus the years migration takes run past the arrival of a
	capable quantum computer. Arrival is the visitor's assumption, drawn as an
	uncertain range that starts at their earliest year, never as a date.
-->
<script lang="ts">
	import ChartFigure from '../../viz/ChartFigure.svelte';
	import { exposure } from '../logic';

	type Preset = { label: string; years: number };
	type Props = {
		/** Example data types to try, shown as buttons (module 7). */
		presets?: Preset[];
	};
	let { presets = [] }: Props = $props();

	const uid = $props.id();
	const MAX = 50;
	const W = 720;
	const LEFT = 150;
	const RIGHT = 20;
	const x = (years: number) => LEFT + (Math.min(years, MAX) / MAX) * (W - LEFT - RIGHT);

	let shelfLife = $state(10);
	let migration = $state(5);
	let arrival = $state(10);
	let result = $derived(exposure(shelfLife, migration, arrival));

	let summary = $derived(
		result.atRisk
			? `At risk: data recorded at the end of migration must stay secret until year ${result.secretUntil}, ${result.exposedYears} year${result.exposedYears === 1 ? '' : 's'} after your earliest assumed arrival in year ${arrival}.`
			: `Not exposed under these assumptions: the last data recorded under today's cryptography is safe to reveal by year ${result.secretUntil}, before your earliest assumed arrival in year ${arrival}.`
	);
	const ticks = [0, 10, 20, 30, 40, 50];
</script>

<div class="qte-hndl">
	<ChartFigure title="Harvest now, decrypt later" {summary}>
		{#snippet chart()}
			<svg viewBox="0 0 {W} 200" role="img" aria-label={summary}>
				<defs>
					<linearGradient id="qte-arrival-{uid}" x1="0" x2="1">
						<stop offset="0" class="qte-arrival-stop" stop-opacity="0.35" />
						<stop offset="1" class="qte-arrival-stop" stop-opacity="0.08" />
					</linearGradient>
				</defs>
				<!-- Uncertain arrival: from the earliest assumption onward. -->
				<rect
					x={x(arrival)}
					y="10"
					width={x(MAX) - x(arrival)}
					height="150"
					fill="url(#qte-arrival-{uid})"
				/>
				<text class="qte-label" x={x(arrival) + 6} y="24">Capable quantum computer: uncertain</text>
				<line class="qte-arrival" x1={x(arrival)} x2={x(arrival)} y1="10" y2="160" />

				<text class="qte-row" x={LEFT - 10} y="64" text-anchor="end">Migration</text>
				<rect
					class="qte-band qte-migration"
					x={x(0)}
					y="50"
					width={x(migration) - x(0)}
					height="20"
				/>

				<text class="qte-row" x={LEFT - 10} y="104" text-anchor="end">Must stay secret</text>
				<rect
					class="qte-band qte-secret"
					x={x(migration)}
					y="90"
					width={Math.max(0, x(result.secretUntil) - x(migration))}
					height="20"
				/>
				{#if result.atRisk}
					<rect
						class="qte-band qte-exposed"
						x={x(arrival)}
						y="90"
						width={x(result.secretUntil) - x(arrival)}
						height="20"
					/>
					<text
						class="qte-label qte-exposed-label"
						x={arrival <= 25 ? x(arrival) + 4 : x(Math.min(result.secretUntil, MAX))}
						y="128"
						text-anchor={arrival <= 25 ? 'start' : 'end'}
						>Readable while still sensitive: {result.exposedYears} yr</text
					>
				{/if}

				<line class="qte-today" x1={x(0)} x2={x(0)} y1="36" y2="160" />
				<text class="qte-label" x={x(0)} y="178" text-anchor="middle">Today</text>
				{#each ticks.slice(1) as t (t)}
					<line class="qte-tick" x1={x(t)} x2={x(t)} y1="160" y2="165" />
					<text class="qte-label" x={x(t)} y="178" text-anchor="middle">{t} yr</text>
				{/each}
				<line class="qte-axis" x1={x(0)} x2={x(MAX)} y1="160" y2="160" />
			</svg>
		{/snippet}
		{#snippet footer()}
			<div class="qte-hndl-controls">
				<label for="qte-shelf-{uid}"
					>How long the data must stay secret: <strong class="mono">{shelfLife} years</strong
					></label
				>
				<input id="qte-shelf-{uid}" type="range" min="0" max="40" bind:value={shelfLife} />
				{#if presets.length}
					<div class="qte-presets" role="group" aria-label="Example data">
						{#each presets as p (p.label)}
							<button
								type="button"
								class="button-secondary"
								aria-pressed={shelfLife === p.years}
								onclick={() => (shelfLife = p.years)}
							>
								{p.label}: {p.years} yr
							</button>
						{/each}
					</div>
				{/if}
				<label for="qte-migration-{uid}"
					>How long migration to post-quantum cryptography takes: <strong class="mono"
						>{migration} years</strong
					></label
				>
				<input id="qte-migration-{uid}" type="range" min="0" max="20" bind:value={migration} />
				<label for="qte-arrival-{uid}"
					>Earliest year you assume a capable quantum computer could exist: <strong class="mono"
						>year {arrival}</strong
					></label
				>
				<input id="qte-arrival-{uid}" type="range" min="1" max="40" bind:value={arrival} />
				<p class="qte-assumption">
					This is your assumption, not a forecast. Nobody knows the date.
				</p>
			</div>
		{/snippet}
		{#snippet table()}
			<table>
				<tbody>
					<tr><th scope="row">Must stay secret</th><td class="mono">{shelfLife} years</td></tr>
					<tr><th scope="row">Migration takes</th><td class="mono">{migration} years</td></tr>
					<tr><th scope="row">Secret until</th><td class="mono">year {result.secretUntil}</td></tr>
					<tr><th scope="row">Earliest assumed arrival</th><td class="mono">year {arrival}</td></tr>
					<tr
						><th scope="row">Readable while still sensitive</th><td class="mono"
							>{result.exposedYears} years</td
						></tr
					>
				</tbody>
			</table>
		{/snippet}
	</ChartFigure>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.qte-arrival-stop {
		stop-color: var(--accent);
	}

	.qte-arrival {
		stroke: var(--accent-ink);
		stroke-dasharray: 4 3;
	}

	.qte-band {
		rx: 2;
	}

	.qte-migration {
		fill: var(--border-strong);
	}

	.qte-secret {
		fill: var(--navy);
	}

	.qte-exposed {
		fill: var(--accent-ink);
	}

	.qte-row {
		font-family: var(--font-sans);
		font-size: 13px;
		fill: var(--text);
	}

	.qte-label {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
	}

	.qte-exposed-label {
		fill: var(--accent-ink);
		font-weight: 700;
	}

	.qte-today {
		stroke: var(--text);
		stroke-width: 2;
	}

	.qte-axis,
	.qte-tick {
		stroke: var(--border-strong);
	}

	.qte-hndl-controls {
		display: grid;
		gap: 0.35rem;
	}

	.qte-hndl-controls label {
		font-size: 0.9rem;
	}

	.qte-hndl-controls input {
		width: 100%;
		max-width: 28rem;
		accent-color: var(--navy);
	}

	.qte-presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}

	.qte-presets button[aria-pressed='true'] {
		border-color: var(--navy);
		font-weight: 600;
	}

	.qte-assumption {
		color: var(--muted);
		font-size: 0.85rem;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}

	th,
	td {
		padding: 0.3rem 0.8rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}
</style>

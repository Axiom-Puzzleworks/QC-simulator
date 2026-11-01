<!--
	Harvest now, decrypt later (LO9), as Mosca's inequality drawn on a timeline:
	data recorded under today's cryptography is exposed if the years it must
	stay secret plus the years migration takes run past the arrival of a
	capable quantum computer. Built to visuals/specs/m0-hndl-timeline.md.

	Arrival is the visitor's assumption, drawn as an uncertain hatched range,
	never as a date: the axis has only "Today" and "years ahead". The secret
	band has a handle at its end that can be dragged or moved with the arrow
	keys; the first slider is its accessible twin.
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
	const SHELF_MAX = 40;

	let width = $state(720);
	let phone = $derived(width < 560);
	let LEFT = $derived(phone ? 4 : 132);
	let RIGHT = $derived(phone ? 4 : 12);
	let rowA = $derived(phone ? 66 : 62); // migration bar centre
	let rowB = $derived(phone ? 120 : 106); // secret bar centre
	let BASE = $derived(phone ? 150 : 132);
	let H = $derived(BASE + 30);
	let x = (years: number) => LEFT + (Math.min(years, MAX) / MAX) * (width - LEFT - RIGHT);

	let shelfLife = $state(10);
	let migration = $state(5);
	let arrival = $state(10);
	let result = $derived(exposure(shelfLife, migration, arrival));

	let summary = $derived(
		result.atRisk
			? `At risk: data recorded at the end of migration must stay secret until year ${result.secretUntil}, ${result.exposedYears} year${result.exposedYears === 1 ? '' : 's'} after your earliest assumed arrival in year ${arrival}.`
			: `Not exposed under these assumptions: the last data recorded under today's cryptography is safe to reveal by year ${result.secretUntil}, before your earliest assumed arrival in year ${arrival}.`
	);

	const years = (n: number) => `${n} year${n === 1 ? '' : 's'}`;

	// The handle at the end of the secret band.
	let dragging = $state(false);
	function setFromPointer(e: PointerEvent) {
		const svg = (e.currentTarget as Element).closest('svg')!;
		const px = e.clientX - svg.getBoundingClientRect().left;
		const value = Math.round(((px - LEFT) / (width - LEFT - RIGHT)) * MAX) - migration;
		shelfLife = Math.max(0, Math.min(SHELF_MAX, value));
	}
	function onkeydown(e: KeyboardEvent) {
		const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
		if (e.key === 'Home') shelfLife = 0;
		else if (e.key === 'End') shelfLife = SHELF_MAX;
		else if (step) shelfLife = Math.max(0, Math.min(SHELF_MAX, shelfLife + step));
		else return;
		e.preventDefault();
	}

	const pct = (v: number, max: number, min = 0) => `${((v - min) / (max - min)) * 100}%`;
</script>

<div class="qte-hndl">
	<ChartFigure title="Harvest now, decrypt later" {summary} live>
		{#snippet chart()}
			<div class="qte-hndl-plot" bind:clientWidth={width}>
				<svg viewBox="0 0 {width} {H}" {width} height={H} style:height="{H}px">
					<defs>
						<pattern
							id="qte-hatch-{uid}"
							width="8"
							height="8"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(45)"
						>
							<line class="qte-hatch" x1="0" y1="0" x2="0" y2="8" />
						</pattern>
					</defs>
					<!-- The uncertain range: from the earliest assumption onward. -->
					<rect
						class="qte-zone"
						x={x(arrival)}
						y="4"
						width={Math.max(0, x(MAX) - x(arrival))}
						height={BASE - 4}
					/>
					<rect
						x={x(arrival)}
						y="4"
						width={Math.max(0, x(MAX) - x(arrival))}
						height={BASE - 4}
						fill="url(#qte-hatch-{uid})"
					/>
					<line class="qte-zone-edge" x1={x(arrival)} x2={x(arrival)} y1="4" y2={BASE} />
					<text class="qte-zone-title" x={x(arrival) + 10} y="22">
						{#if phone}<tspan>Capable quantum computer:</tspan><tspan x={x(arrival) + 10} dy="15"
								>uncertain</tspan
							>{:else}Capable quantum computer: uncertain{/if}
					</text>
					<text class="qte-zone-note" x={x(arrival) + 10} y={phone ? 52 : 40}
						>a range, not a date</text
					>

					{#if phone}
						<text class="qte-row" x={LEFT + 8} y={rowA - 16}>Migration</text>
						<text class="qte-row" x={LEFT + 8} y={rowB - 16}>Must stay secret</text>
					{:else}
						<text class="qte-row" x={LEFT - 14} y={rowA + 5} text-anchor="end">Migration</text>
						<text class="qte-row" x={LEFT - 14} y={rowB + 5} text-anchor="end"
							>Must stay secret</text
						>
					{/if}

					<rect
						class="qte-migration"
						x={x(0)}
						y={rowA - 10}
						width={Math.max(0, x(migration) - x(0))}
						height="20"
						rx="2"
					/>
					<rect
						class="qte-secret"
						x={x(migration)}
						y={rowB - 10}
						width={Math.max(0, x(result.secretUntil) - x(migration))}
						height="20"
						rx="2"
					/>
					{#if result.atRisk}
						<rect
							class="qte-exposed"
							x={x(arrival)}
							y={rowB - 10}
							width={Math.max(0, x(result.secretUntil) - x(arrival))}
							height="20"
						/>
						<text
							class="qte-exposed-label"
							x={phone ? x(arrival) : (x(arrival) + x(result.secretUntil)) / 2}
							y={rowB + 26}
							text-anchor={phone ? 'start' : 'middle'}>readable while still sensitive</text
						>
					{/if}

					<!-- The draggable end of the secret band; the first slider is its twin. -->
					<g
						class="qte-band-handle"
						class:qte-dragging={dragging}
						role="slider"
						tabindex="0"
						aria-label="End of the secret band, in years"
						aria-valuemin="0"
						aria-valuemax={SHELF_MAX}
						aria-valuenow={shelfLife}
						aria-valuetext={years(shelfLife)}
						{onkeydown}
						onpointerdown={(e) => {
							dragging = true;
							(e.currentTarget as Element).setPointerCapture(e.pointerId);
						}}
						onpointermove={(e) => dragging && setFromPointer(e)}
						onpointerup={() => (dragging = false)}
						onpointercancel={() => (dragging = false)}
					>
						<rect
							class="qte-handle-ring"
							x={x(result.secretUntil) - 9}
							y={rowB - 22}
							width="18"
							height="44"
							rx="5"
						/>
						<rect
							class="qte-handle-body"
							x={x(result.secretUntil) - 5}
							y={rowB - 18}
							width="10"
							height="36"
							rx="3"
						/>
						<path
							class="qte-grip"
							d="M{x(result.secretUntil) - 1.5},{rowB - 6} v12 M{x(result.secretUntil) +
								1.5},{rowB - 6} v12"
						/>
					</g>

					<line class="qte-today" x1={x(0)} x2={x(0)} y1="4" y2={BASE} />
					<line class="qte-axis" x1={x(0)} x2={x(MAX)} y1={BASE} y2={BASE} />
					<text
						class="qte-today-label"
						x={x(0)}
						y={BASE + 20}
						text-anchor={phone ? 'start' : 'middle'}>Today</text
					>
					<text class="qte-ahead" x={x(MAX)} y={BASE + 20} text-anchor="end">years ahead →</text>
				</svg>
			</div>
		{/snippet}
		{#snippet footer()}
			<div class="qte-hndl-controls">
				<label for="qte-shelf-{uid}">How long the data must stay secret</label>
				<input
					id="qte-shelf-{uid}"
					type="range"
					min="0"
					max={SHELF_MAX}
					bind:value={shelfLife}
					style:--qte-fill={pct(shelfLife, SHELF_MAX)}
				/>
				<p class="qte-note">
					<span class="mono">{years(shelfLife)}</span> · drag the band's end, or use this slider
				</p>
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
					>How long migration to post-quantum cryptography takes</label
				>
				<input
					id="qte-migration-{uid}"
					type="range"
					min="0"
					max="20"
					bind:value={migration}
					style:--qte-fill={pct(migration, 20)}
				/>
				<p class="qte-note"><span class="mono">{years(migration)}</span></p>

				<label for="qte-arrival-{uid}">Earliest a capable quantum computer could exist</label>
				<input
					id="qte-arrival-{uid}"
					type="range"
					min="1"
					max="40"
					bind:value={arrival}
					style:--qte-fill={pct(arrival, 40, 1)}
				/>
				<p class="qte-note">
					<span class="mono">in {years(arrival)}</span> · your assumption, not a forecast
				</p>
			</div>
		{/snippet}
		{#snippet table()}
			<table>
				<tbody>
					<tr><th scope="row">Must stay secret</th><td>{years(shelfLife)}</td></tr>
					<tr><th scope="row">Migration takes</th><td>{years(migration)}</td></tr>
					<tr><th scope="row">Secret until</th><td>year {result.secretUntil}</td></tr>
					<tr><th scope="row">Earliest assumed arrival</th><td>year {arrival}</td></tr>
					<tr>
						<th scope="row">Readable while still sensitive</th><td>{years(result.exposedYears)}</td>
					</tr>
				</tbody>
			</table>
		{/snippet}
	</ChartFigure>
</div>

<style>
	.qte-hndl-plot {
		min-width: 0;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.qte-zone {
		fill: var(--accent-tint);
	}

	.qte-hatch {
		stroke: var(--accent);
		stroke-width: 0.75;
		stroke-opacity: 0.35;
	}

	.qte-zone-edge {
		stroke: var(--accent-ink);
		stroke-dasharray: 3 3;
	}

	.qte-zone-title {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 600;
		fill: var(--accent-ink);
	}

	.qte-zone-note {
		font-family: var(--font-sans);
		font-size: 11.5px;
		fill: var(--accent-ink);
	}

	.qte-row {
		font-family: var(--font-sans);
		font-size: 13px;
		fill: var(--text);
	}

	.qte-migration {
		fill: var(--border-strong);
	}

	.qte-secret {
		fill: var(--navy);
	}

	.qte-exposed {
		fill: var(--accent);
	}

	.qte-exposed-label {
		font-family: var(--font-sans);
		font-size: 12px;
		font-weight: 600;
		fill: var(--accent-ink);
		paint-order: stroke;
		stroke: var(--accent-tint);
		stroke-width: 3px;
	}

	.qte-band-handle {
		cursor: ew-resize;
		touch-action: none;
	}

	.qte-band-handle:focus {
		outline: none;
	}

	.qte-handle-ring {
		fill: none;
		stroke: none;
	}

	.qte-band-handle:focus-visible .qte-handle-ring {
		stroke: var(--accent);
		stroke-width: 2;
	}

	.qte-handle-body {
		fill: var(--surface);
		stroke: var(--navy);
		stroke-width: 1.5;
	}

	.qte-grip {
		stroke: var(--navy);
		stroke-width: 1;
	}

	.qte-today {
		stroke: var(--text);
		stroke-width: 2;
	}

	.qte-axis {
		stroke: var(--border-strong);
	}

	.qte-today-label {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 600;
		fill: var(--text);
	}

	.qte-ahead {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--muted);
	}

	/* Label | slider | note, three to a row; stacked on a phone. */
	.qte-hndl-controls {
		display: grid;
		grid-template-columns: minmax(0, 18rem) minmax(0, 20rem) minmax(0, 1fr);
		align-items: center;
		gap: 10px 20px;
	}

	.qte-hndl-controls label {
		font-size: 14px;
		color: var(--text);
	}

	.qte-note {
		margin: 0;
		font-size: 13px;
		color: var(--muted);
	}

	.qte-note .mono {
		color: var(--text);
	}

	.qte-presets {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.qte-presets button[aria-pressed='true'] {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	@media (max-width: 760px) {
		.qte-hndl-controls {
			grid-template-columns: 1fr;
			gap: 4px;
		}

		.qte-note {
			margin-bottom: 10px;
		}
	}

	/* Sliders: a navy fill to the value on a surface-inset track, a navy thumb,
	   and a gold focus ring (shared with m3-interference). */
	input[type='range'] {
		width: 100%;
		height: 24px;
		margin: 0;
		background: transparent;
		appearance: none;
		cursor: pointer;
	}

	input[type='range']::-webkit-slider-runnable-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-moz-range-track {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(
			to right,
			var(--navy) var(--qte-fill, 0%),
			var(--surface-inset) var(--qte-fill, 0%)
		);
	}

	input[type='range']::-webkit-slider-thumb {
		width: 16px;
		height: 16px;
		margin-top: -6px;
		border: 0;
		border-radius: 50%;
		background: var(--navy);
		appearance: none;
	}

	input[type='range']::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border: 0;
		border-radius: 50%;
		background: var(--navy);
	}

	input[type='range']:focus {
		outline: none;
	}

	input[type='range']:focus-visible::-webkit-slider-thumb {
		box-shadow:
			0 0 0 2px var(--surface),
			0 0 0 4px var(--accent);
	}

	input[type='range']:focus-visible::-moz-range-thumb {
		box-shadow:
			0 0 0 2px var(--surface),
			0 0 0 4px var(--accent);
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
</style>

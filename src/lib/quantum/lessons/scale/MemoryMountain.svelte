<!--
	The scale wall (LO8), built to visuals/specs/m7-memory-mountain.md: memory
	needed to simulate Shor's algorithm, on a log scale, against the
	specification's scaling table. All bars are navy; RSA-512 and RSA-2048
	break off the top as "beyond any physical memory". Horizon lines carry
	their icons and two-line labels, with cited figures from
	content/estimates.json. Gold is only
	for "You are here". On a phone the chart turns to horizontal bars.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import estimates from '../../content/estimates.json';
	import ChartFigure from '../../viz/ChartFigure.svelte';
	import Cite from '../components/Cite.svelte';
	import { assetUrl } from '../../visuals/registry';
	import { SCALE_ROWS, formatBytes, log10StateBytes, qubitsForMemory } from '../logic';

	const LAPTOP_BYTES = 16 * 1024 ** 3;
	const laptopQubits = qubitsForMemory(LAPTOP_BYTES);
	const YMAX = 100; // log10 bytes at the top of the frame

	type Horizon = { id: string; name: string; value: string; log10: number; citation?: string };
	// The supercomputer line sits just above the laptop's, so its label goes
	// above the line and the laptop's below, to keep the two apart.
	const place: Record<string, 'above' | 'below'> = { supercomputer: 'above', laptop: 'below' };
	const horizons = [
		...[...(estimates.horizons as Horizon[])].sort((a, b) => b.log10 - a.log10),
		{
			id: 'laptop',
			name: 'A 16 GB laptop',
			value: `${laptopQubits}-qubit simulation`,
			log10: Math.log10(LAPTOP_BYTES)
		}
	].map((h) => ({ ...h, icon: assetUrl(`m7-horizon-icons-${h.id}`) }));

	const AMPLITUDES = [
		'256 amplitudes',
		'about 16.7 million',
		'about 2.8 × 10¹⁴',
		'2^1536',
		'2^6144'
	];
	const qubitText = (q: number) => `${q > 100 ? 'about ' : ''}${q.toLocaleString('en-GB')} qubits`;
	const off = (log10: number) => log10 > YMAX;
	const memoryText = (log10: number) =>
		off(log10) ? 'beyond any physical memory' : formatBytes(log10);

	let width = $state(960);
	let phone = $derived(width < 560);

	// Desktop geometry.
	const H = 440;
	const TOP = 36;
	const BASE = 360;
	let LEFT = $derived(Math.min(240, Math.max(190, width * 0.22)));
	let plotW = $derived(width - LEFT - 8);
	let slot = $derived(plotW / SCALE_ROWS.length);
	let bw = $derived(Math.min(64, slot * 0.55));
	let bx = (i: number) => LEFT + slot * (i + 0.5) - bw / 2;
	let y = (log10: number) => BASE - (Math.min(log10, YMAX) / YMAX) * (BASE - TOP);
	const grid = [20, 40, 60, 80, 100];

	// Phone geometry: rows down the screen, log scale across.
	const ROW = 64;
	const PH_TOP = 64;
	let PH_LEFT = 4;
	let phW = $derived(width - 8);
	let px = (log10: number) => PH_LEFT + (Math.min(log10, YMAX) / YMAX) * phW;
	let PH_H = $derived(PH_TOP + SCALE_ROWS.length * ROW + 8);

	const summary =
		'Memory doubles with every qubit. N = 15 needs 4 KB; RSA-512 and RSA-2048 need more bytes than there are atoms in the observable universe.';

	// One tab stop; the arrow keys read the bars.
	let active: number | undefined = $state();
	let announcement = $derived(
		active === undefined
			? ''
			: `${SCALE_ROWS[active].label}: ${qubitText(SCALE_ROWS[active].qubits)}, ${AMPLITUDES[active]}, ${memoryText(SCALE_ROWS[active].log10Bytes)}`
	);
	function onkeydown(e: KeyboardEvent) {
		const last = SCALE_ROWS.length - 1;
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown')
			active = Math.min(last, (active ?? -1) + 1);
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') active = Math.max(0, (active ?? 1) - 1);
		else if (e.key === 'Home') active = 0;
		else if (e.key === 'End') active = last;
		else if (e.key === 'Escape') active = undefined;
		else return;
		e.preventDefault();
	}

	// Bars rise once, over 400 ms, when the chart first scrolls into view.
	let plot: HTMLDivElement | undefined = $state();
	let armed = $state(false);
	let risen = $state(false);
	onMount(() => {
		if (!plot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (!('IntersectionObserver' in window)) return;
		const box = plot.getBoundingClientRect();
		if (box.top < window.innerHeight) return; // already on screen: no rise
		armed = true;
		const io = new IntersectionObserver((entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				risen = true;
				io.disconnect();
			}
		});
		io.observe(plot);
		return () => io.disconnect();
	});
</script>

<ChartFigure title="The memory mountain" {summary}>
	{#snippet chart()}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			class="qte-mountain"
			class:qte-armed={armed && !risen}
			class:qte-risen={risen}
			bind:clientWidth={width}
			bind:this={plot}
			role="group"
			tabindex="0"
			aria-label="Memory needed for each key size. Use the arrow keys to read each bar."
			{onkeydown}
			onblur={() => (active = undefined)}
		>
			{#if !phone}
				<svg viewBox="0 0 {width} {H}" {width} height={H} style:height="{H}px" aria-hidden="true">
					<text class="qte-caption" x={LEFT - 12} y="14" text-anchor="end">Memory (log scale)</text>
					{#each grid as g (g)}
						<line class="qte-grid" x1={LEFT} x2={width - 8} y1={y(g)} y2={y(g)} />
					{/each}
					{#each horizons as h (h.id)}
						<line class="qte-horizon" x1={LEFT} x2={width - 8} y1={y(h.log10)} y2={y(h.log10)} />
						{@const shift = place[h.id] === 'above' ? -16 : place[h.id] === 'below' ? 16 : 0}
						{#if h.icon}
							<image
								href={h.icon}
								x="0"
								y={y(h.log10) - 14 + shift * 0.75}
								width="24"
								height="24"
							/>
						{/if}
						<text class="qte-h-name" x="32" y={y(h.log10) - 3 + shift}>{h.name}</text>
						<text class="qte-h-value" x="32" y={y(h.log10) + 13 + shift}>{h.value}</text>
					{/each}

					{#each SCALE_ROWS as row, i (row.label)}
						{@const isOff = off(row.log10Bytes)}
						{@const top = isOff ? TOP : y(row.log10Bytes)}
						<g class="qte-bar-g" class:qte-active={active === i}>
							<title
								>{row.label}: {qubitText(row.qubits)}, {AMPLITUDES[i]}, {memoryText(
									row.log10Bytes
								)}</title
							>
							<rect
								class="qte-bar"
								x={bx(i)}
								y={top}
								width={bw}
								height={BASE - top}
								style:transform-origin="0 {BASE}px"
							/>
							{#if isOff}
								<!-- Broken off the top: a white zigzag, then the words on a white band. -->
								<path
									class="qte-zigzag"
									d="M{bx(i)},{TOP + 12} l{bw / 4},-7 l{bw / 4},7 l{bw / 4},-7 l{bw / 4},7"
								/>
								<rect
									class="qte-break-band"
									x={bx(i) - 30}
									y={TOP + 26}
									width={bw + 60}
									height="36"
								/>
								<text class="qte-beyond" x={bx(i) + bw / 2} y={TOP + 41}>beyond any</text>
								<text class="qte-beyond" x={bx(i) + bw / 2} y={TOP + 56}>physical memory</text>
							{:else}
								<text class="qte-value" x={bx(i) + bw / 2} y={top - 8}
									>{memoryText(row.log10Bytes)}</text
								>
							{/if}
							<rect
								class="qte-focus"
								x={bx(i) - 4}
								y={top - 4}
								width={bw + 8}
								height={BASE - top + 4}
								rx="2"
							/>
							<text class="qte-row" x={bx(i) + bw / 2} y={BASE + 22}
								>{row.label.replace(' (4 bits)', '')}</text
							>
							<text class="qte-row-sub" x={bx(i) + bw / 2} y={BASE + 40}
								>{qubitText(row.qubits)}</text
							>
							<text class="qte-row-sub" x={bx(i) + bw / 2} y={BASE + 56}>{AMPLITUDES[i]}</text>
						</g>
					{/each}
					<line class="qte-base" x1={LEFT} x2={width - 8} y1={BASE} y2={BASE} />

					<!-- You are here: a gold leader from the N = 15 bar to clear space. -->
					{#each [y(SCALE_ROWS[0].log10Bytes)] as hereY (hereY)}
						{@const hx = bx(0) + bw - 2}
						<g class="qte-here">
							<path d="M{hx},{hereY} V{y(34)} H{hx + 36}" />
							<circle cx={hx} cy={hereY} r="5" />
							<text class="qte-here-title" x={hx + 42} y={y(34) - 4}>You are here: 4 KB</text>
							<text class="qte-here-note" x={hx + 42} y={y(34) + 13}>this explorer, 8 qubits</text>
						</g>
					{/each}
				</svg>
			{:else}
				<svg
					viewBox="0 0 {width} {PH_H}"
					{width}
					height={PH_H}
					style:height="{PH_H}px"
					aria-hidden="true"
				>
					{#each horizons as h (h.id)}
						<line
							class="qte-horizon"
							x1={px(h.log10)}
							x2={px(h.log10)}
							y1={PH_TOP - 6}
							y2={PH_H - 4}
						/>
						{#if h.icon}
							<image href={h.icon} x={px(h.log10) - 10} y={PH_TOP - 32} width="20" height="20" />
						{/if}
					{/each}
					<text class="qte-caption" x={PH_LEFT} y="12">Memory (log scale) →</text>
					{#each SCALE_ROWS as row, i (row.label)}
						{@const isOff = off(row.log10Bytes)}
						{@const ry = PH_TOP + i * ROW}
						<g class="qte-bar-g" class:qte-active={active === i}>
							<text class="qte-row qte-start" x={PH_LEFT} y={ry + 12}
								>{row.label.replace(' (4 bits)', '')} · {qubitText(row.qubits)}</text
							>
							<rect
								class="qte-bar"
								x={PH_LEFT}
								y={ry + 20}
								width={Math.max(3, px(row.log10Bytes) - PH_LEFT)}
								height="18"
							/>
							<text
								class="qte-value qte-start"
								class:qte-on-bar={isOff}
								x={isOff ? PH_LEFT + 8 : px(row.log10Bytes) + (i === 0 ? 12 : 6)}
								y={ry + 33}>{memoryText(row.log10Bytes)}</text
							>
						</g>
					{/each}
					<g class="qte-here">
						<circle cx={px(SCALE_ROWS[0].log10Bytes) + 2} cy={PH_TOP + 29} r="4" />
					</g>
				</svg>
				<p class="qte-phone-key">
					<span class="qte-here-title-html">You are here:</span> N = 15, this explorer, 8 qubits. Dashed
					lines, left to right: laptop, a leading supercomputer, atoms in the Earth, atoms in the observable
					universe.
				</p>
			{/if}
			<p class="qte-visually-hidden" aria-live="polite">{announcement}</p>
		</div>
	{/snippet}
	{#snippet table()}
		<table>
			<thead>
				<tr>
					<th scope="col">Modulus</th>
					<th scope="col">Qubits</th>
					<th scope="col">Amplitudes</th>
					<th scope="col">Memory</th>
				</tr>
			</thead>
			<tbody>
				{#each SCALE_ROWS as row, i (row.label)}
					<tr>
						<th scope="row">{row.label}</th>
						<td>{row.qubits.toLocaleString('en-GB')}</td>
						<td>{AMPLITUDES[i]}</td>
						<td>{memoryText(row.log10Bytes)}</td>
					</tr>
				{/each}
				<tr>
					<th scope="row">A 16 GB laptop</th>
					<td>{laptopQubits}</td>
					<td>{(2 ** laptopQubits).toLocaleString('en-GB')}</td>
					<td>{formatBytes(log10StateBytes(laptopQubits))}</td>
				</tr>
			</tbody>
		</table>
		<p class="qte-tbc">
			Memory uses binary units (1 KB = 1,024 bytes) at 16 bytes per amplitude. Reference lines: El
			Capitan's memory,<Cite id="llnl-el-capitan" /> atoms in the Earth<Cite
				id="fermilab-atoms-earth"
			/> and atoms in the observable universe.<Cite id="universe-today-atoms" />
		</p>
	{/snippet}
</ChartFigure>

<style>
	.qte-mountain {
		position: relative;
		min-width: 0;
		border-radius: 2px;
	}

	.qte-mountain:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.qte-caption {
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		fill: var(--muted);
	}

	.qte-grid {
		stroke: var(--border);
	}

	.qte-horizon {
		stroke: var(--text);
		stroke-dasharray: 5 4;
	}

	.qte-h-name {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--text);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	.qte-h-value {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--muted);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	.qte-bar {
		fill: var(--navy);
		transition: transform 400ms cubic-bezier(0.33, 1, 0.68, 1);
	}

	.qte-armed .qte-bar {
		transform: scaleY(0);
	}

	.qte-zigzag {
		fill: none;
		stroke: var(--surface);
		stroke-width: 3;
	}

	.qte-break-band {
		fill: var(--surface);
	}

	.qte-beyond {
		font-family: var(--font-sans);
		font-size: 12px;
		font-weight: 600;
		text-anchor: middle;
		fill: var(--text);
	}

	.qte-value {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		text-anchor: middle;
		fill: var(--text);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	.qte-value.qte-on-bar {
		fill: #ffffff;
		stroke: none;
		font-weight: 400;
	}

	.qte-row {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 600;
		text-anchor: middle;
		fill: var(--text);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}

	text.qte-start {
		text-anchor: start;
	}

	.qte-row-sub {
		font-family: var(--font-mono);
		font-size: 11px;
		text-anchor: middle;
		fill: var(--muted);
	}

	.qte-focus {
		fill: none;
		stroke: none;
	}

	.qte-active .qte-focus,
	.qte-bar-g:hover .qte-focus {
		stroke: var(--text);
		stroke-width: 1;
	}

	.qte-base {
		stroke: var(--border-strong);
	}

	.qte-here path {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.5;
	}

	.qte-here circle {
		fill: var(--accent);
	}

	.qte-here-title {
		font-family: var(--font-sans);
		font-size: 14px;
		font-weight: 600;
		fill: var(--accent-ink);
	}

	.qte-here-note {
		font-family: var(--font-sans);
		font-size: 12px;
		fill: var(--accent-ink);
	}

	.qte-phone-key {
		margin: 8px 0 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-here-title-html {
		font-weight: 600;
		color: var(--accent-ink);
	}

	.qte-visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.qte-tbc {
		color: var(--muted);
		font-size: 0.85rem;
	}

	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
</style>

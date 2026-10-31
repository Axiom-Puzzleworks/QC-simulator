<!--
	Progress through the eight stages of the Shor walkthrough, built to
	visuals/specs/m5-stage-strip.md. Two groups say where the work happens:
	stages 1 to 5 on the quantum computer, 6 to 8 on an ordinary one. Each
	segment has a 3 px rule: navy once reached, gold-bronze for the current
	stage, hairline if not yet reached. A caption gives the position in words.
	On a phone: previous and next buttons around the stage name, over an
	eight-step bar.
-->
<script lang="ts">
	type Props = {
		stages: readonly string[];
		current: number;
		/** Highest stage index the visitor may jump to. */
		reachable: number;
		/** Index of the last stage that runs on the quantum computer. */
		lastQuantum: number;
		onselect: (index: number) => void;
	};

	let { stages, current, reachable, lastQuantum, onselect }: Props = $props();

	let groups = $derived([
		{ title: 'On the quantum computer', items: stages.slice(0, lastQuantum + 1), from: 0 },
		{
			title: 'On an ordinary computer',
			items: stages.slice(lastQuantum + 1),
			from: lastQuantum + 1
		}
	]);
	let currentGroup = $derived(current <= lastQuantum ? groups[0] : groups[1]);
	let state = (i: number) => (i === current ? 'current' : i <= reachable ? 'visited' : 'later');
</script>

<nav class="qte-stages" aria-label="Stages of Shor's algorithm">
	<div class="qte-stage-groups">
		{#each groups as g (g.title)}
			<div class="qte-stage-group" style:flex-grow={g.items.length}>
				<p class="qte-group-title">{g.title}</p>
				<ol>
					{#each g.items as title, k (title)}
						{@const i = g.from + k}
						<li class="qte-seg-{state(i)}">
							<button
								type="button"
								aria-current={i === current ? 'step' : undefined}
								disabled={i > reachable}
								onclick={() => onselect(i)}
							>
								<span class="mono">{i + 1}</span>
								<span class="qte-seg-label">{title}</span>
							</button>
						</li>
					{/each}
				</ol>
			</div>
		{/each}
	</div>
	<p class="qte-stage-caption">
		<span class="mono">Stage {current + 1} of {stages.length}</span> · {stages[current]}
	</p>

	<!-- Phone: one stage at a time, with an eight-step bar. -->
	<div class="qte-stage-phone">
		<p class="qte-group-title">{currentGroup.title}</p>
		<div class="qte-stage-phone-row">
			<button
				type="button"
				class="qte-step"
				aria-label="Previous stage"
				disabled={current === 0}
				onclick={() => onselect(current - 1)}
				><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10,3 L5,8 L10,13" /></svg></button
			>
			<p class="qte-stage-phone-title">
				<span class="mono">Stage {current + 1} of {stages.length}</span>
				<strong>{stages[current]}</strong>
			</p>
			<button
				type="button"
				class="qte-step"
				aria-label="Next stage"
				disabled={current + 1 > reachable || current === stages.length - 1}
				onclick={() => onselect(current + 1)}
				><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6,3 L11,8 L6,13" /></svg></button
			>
		</div>
		<ol class="qte-stage-bar" aria-hidden="true">
			{#each stages as title, i (title)}
				<li class="qte-seg-{state(i)}"></li>
			{/each}
		</ol>
	</div>
</nav>

<style>
	.qte-stages {
		container-type: inline-size;
		padding: 12px 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 6px;
	}

	.qte-stage-groups {
		display: flex;
		gap: 16px;
	}

	.qte-stage-group {
		flex: 1 1 0;
		min-width: 0;
	}

	.qte-group-title {
		margin: 0 0 6px;
		padding-bottom: 4px;
		border-bottom: 1px solid var(--border);
		font-family: var(--font-mono);
		font-size: 10.5px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}

	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		flex: 1 1 auto;
		display: grid;
		gap: 4px;
	}

	/* The 3 px progress rule under each segment. */
	li::after {
		content: '';
		height: 3px;
		border-radius: 1px;
		background: var(--border);
		transition: background-color var(--qte-motion-fast) ease-out;
	}

	li.qte-seg-visited::after {
		background: var(--navy);
	}

	li.qte-seg-current::after {
		background: var(--accent);
	}

	button {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 100%;
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid var(--border-strong);
		border-radius: 4px;
		background: var(--surface);
		color: var(--text);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color var(--qte-motion-fast) ease-out,
			border-color var(--qte-motion-fast) ease-out;
	}

	button .mono {
		font-size: 12px;
		color: var(--muted);
	}

	.qte-seg-label {
		font-size: 14px;
		font-weight: 600;
		white-space: nowrap;
	}

	button:hover:not(:disabled) {
		background: var(--surface-inset);
	}

	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	button[aria-current='step'],
	button[aria-current='step']:hover {
		background: var(--navy);
		border-color: var(--navy);
		color: #ffffff;
	}

	button[aria-current='step'] .mono {
		color: var(--border-strong);
	}

	button:disabled {
		background: var(--surface-inset);
		border-color: transparent;
		color: var(--muted);
		cursor: not-allowed;
	}

	button:disabled .qte-seg-label {
		font-weight: 500;
	}

	.qte-stage-caption {
		margin: 4px 0 0;
		font-size: 12px;
		color: var(--muted);
	}

	.qte-stage-caption .mono {
		color: var(--text);
	}

	/* Phone layout, chosen by the strip's own width. */
	.qte-stage-phone {
		display: none;
	}

	@container (max-width: 640px) {
		.qte-stage-groups,
		.qte-stage-caption {
			display: none;
		}

		.qte-stage-phone {
			display: grid;
			gap: 8px;
		}
	}

	.qte-stage-phone-row {
		display: grid;
		grid-template-columns: 40px 1fr 40px;
		align-items: center;
		gap: 8px;
	}

	.qte-step {
		justify-content: center;
		width: 40px;
		height: 40px;
		min-height: 40px;
		padding: 0;
	}

	.qte-step svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: var(--navy);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.qte-step:disabled {
		background: var(--surface);
		border-color: var(--border-strong);
	}

	.qte-step:disabled svg {
		stroke: var(--muted);
	}

	.qte-stage-phone-title {
		display: grid;
		justify-items: center;
		margin: 0;
		text-align: center;
	}

	.qte-stage-phone-title .mono {
		font-size: 12px;
		color: var(--muted);
	}

	.qte-stage-phone-title strong {
		font-size: 16px;
	}

	.qte-stage-bar {
		flex-wrap: nowrap;
		gap: 4px;
	}

	.qte-stage-bar li {
		gap: 0;
	}

	.qte-stage-bar li::after {
		height: 4px;
	}
</style>

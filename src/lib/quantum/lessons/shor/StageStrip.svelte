<!--
	Progress through the eight stages of the Shor walkthrough. Stages already
	reached can be revisited; later ones unlock as the visitor goes.
-->
<script lang="ts">
	type Props = {
		stages: readonly string[];
		current: number;
		/** Highest stage index the visitor may jump to. */
		reachable: number;
		onselect: (index: number) => void;
	};

	let { stages, current, reachable, onselect }: Props = $props();
</script>

<nav class="qte-stages" aria-label="Stages of Shor's algorithm">
	<ol>
		{#each stages as title, i (title)}
			<li>
				<button
					type="button"
					aria-current={i === current ? 'step' : undefined}
					class:qte-done={i < current}
					disabled={i > reachable}
					onclick={() => onselect(i)}
				>
					<span class="mono">{i + 1}</span>
					{title}
				</button>
			</li>
		{/each}
	</ol>
</nav>

<style>
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	button {
		display: inline-flex;
		gap: 0.35rem;
		align-items: baseline;
		padding: 0.35rem 0.6rem;
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-xs);
		background: var(--surface);
		color: var(--text);
		font: inherit;
		font-size: 0.85rem;
		cursor: pointer;
	}

	button .mono {
		color: var(--accent-ink);
		font-weight: 700;
	}

	button.qte-done {
		background: var(--surface-inset);
	}

	button[aria-current='step'] {
		border-color: var(--navy);
		background: var(--navy);
		color: #ffffff;
	}

	button[aria-current='step'] .mono {
		color: var(--accent-tint);
	}

	button:disabled {
		color: var(--muted);
		cursor: not-allowed;
		opacity: 0.6;
	}
</style>

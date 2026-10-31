<!--
	The closing takeaway card (m7-board-card): three actions, designed to be
	screenshotted into a board paper and to print on A4.
-->
<section class="qte-board-card" aria-labelledby="qte-board-heading">
	<span class="eyebrow">For the board</span>
	<h3 id="qte-board-heading">Three actions</h3>
	<ol>
		<li>
			<strong>Inventory your cryptography.</strong> Find where RSA and elliptic-curve keys protect data
			and identities: web and app traffic, card authentication, code signing, key wrapping in hardware
			security modules, and staff identity.
		</li>
		<li>
			<strong>Build crypto-agility.</strong> Make algorithms replaceable by configuration, and require
			it of suppliers, so the next change is routine rather than a programme.
		</li>
		<li>
			<strong>Migrate long-lived data first</strong> to the NIST post-quantum standards: ML-KEM for key
			exchange, ML-DSA for signatures. Data that must stay secret for years is exposed to recording today.
		</li>
	</ol>
</section>

<style>
	.qte-board-card {
		display: grid;
		gap: 0.5rem;
		padding: 1.5rem;
		background: var(--surface);
		border: 2px solid var(--navy);
		border-radius: var(--radius-md);
		break-inside: avoid;
	}

	h3 {
		margin: 0;
	}

	ol {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding-left: 1.4rem;
	}

	li::marker {
		font-family: var(--font-mono);
		font-weight: 700;
		color: var(--navy);
	}

	@media print {
		.qte-board-card {
			border-color: #000;
		}
	}
</style>

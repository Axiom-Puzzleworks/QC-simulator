<!--
	The closing takeaway card, built to visuals/specs/m7-board-card.md: three
	actions, designed to be screenshotted into a board paper and to print on
	A4. A hairline card with a navy top rule, numbered navy squares, and a
	footer that keeps the attribution in a screenshot.
-->
<section class="qte-board-card" aria-labelledby="qte-board-heading">
	<span class="qte-kicker">For the board</span>
	<h3 id="qte-board-heading">Three actions</h3>
	<ol>
		<li>
			<span class="qte-num" aria-hidden="true">1</span>
			<p>
				<strong>Inventory your cryptography.</strong> Find where RSA and elliptic-curve keys protect data
				and identities: web and app traffic, card authentication, code signing, key wrapping and staff
				identity.
			</p>
		</li>
		<li>
			<span class="qte-num" aria-hidden="true">2</span>
			<p>
				<strong>Build crypto-agility.</strong> Make algorithms replaceable by configuration, and require
				it of suppliers, so the next change is routine rather than a programme. Post-quantum keys are
				larger, so some hardware and protocols will need replacing, not just reconfiguring.
			</p>
		</li>
		<li>
			<span class="qte-num" aria-hidden="true">3</span>
			<p>
				<strong>Migrate long-lived data first</strong> to the NIST post-quantum standards: ML-KEM for
				key exchange, ML-DSA for signatures. Data that must stay secret for years is exposed to recording
				today. Signing keys built into long-lived hardware, such as cards and devices, take longest to
				replace, so plan them early too.
			</p>
		</li>
	</ol>
	<footer>
		<span>Quantum Threat Explorer</span>
		<span class="mono">Module 7</span>
	</footer>
</section>

<style>
	.qte-board-card {
		display: grid;
		gap: 6px;
		padding: 24px 28px 16px;
		background: var(--surface);
		border: 1px solid var(--border-strong);
		border-top: 4px solid var(--navy);
		border-radius: 6px;
		break-inside: avoid;
	}

	.qte-kicker {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--accent-ink);
	}

	h3 {
		margin: 0 0 8px;
		font-family: var(--font-serif);
		font-size: 28px;
		line-height: 1.2;
		font-weight: 600;
	}

	ol {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--border);
	}

	li {
		display: grid;
		grid-template-columns: 32px 1fr;
		gap: 16px;
		align-items: start;
		padding: 14px 0;
		border-bottom: 1px solid var(--border);
	}

	li:last-child {
		border-bottom: 0;
	}

	.qte-num {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: 2px;
		background: var(--navy);
		color: #ffffff;
		font-family: var(--font-mono);
		font-weight: 700;
		print-color-adjust: exact;
		-webkit-print-color-adjust: exact;
	}

	li p {
		margin: 0;
	}

	footer {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
		font-size: 11px;
		color: var(--muted);
	}

	@media print {
		.qte-board-card {
			margin: 20mm;
			border-top-width: 3px;
			box-shadow: none;
			font-size: 12pt;
			background: #ffffff;
		}

		h3 {
			font-size: 22pt;
		}
	}
</style>

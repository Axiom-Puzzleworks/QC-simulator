# Draft Labs entry for Axiom-verity.com

**For:** the real port ([port-rehearsal.md](port-rehearsal.md), checklist step 5). **Status:** draft for the sponsor's edit. Nothing here is in the site repository.

The site's `LabEntry` type describes a public GitHub repository. Three fields depend on decisions only the sponsor can make; they are marked **DECIDE** below.

```ts
{
	slug: 'quantum-threat-explorer',
	name: 'Quantum Threat Explorer',
	tagline: 'Break a tiny RSA key with a simulated quantum computer, then see why the real one matters.',
	summary:
		"An interactive, browser-based course for senior banking leaders: eight short modules that build a toy RSA key, break it with Shor's algorithm on eight simulated qubits, search a toy cipher's key with Grover's algorithm, and end with the three actions a board should ask for.",
	whatItIs:
		"A SvelteKit and TypeScript explorer with a quantum state-vector simulator running in a Web Worker. Every step of Shor's algorithm on N = 15 is shown as it happens: superposition, modular exponentiation, the inverse quantum Fourier transform, measurement and continued fractions, ending in the factors and the private key. Each module has a plain-English layer and an optional maths layer. It runs entirely in the browser: no account, no tracking and no server calls.",
	whyItExists:
		"Most explanations of the quantum threat either stop at \"quantum computers will break encryption\" or disappear into physics. This one lets a non-specialist watch the attack work on a key small enough to follow, then shows why the simulator itself hits a wall that a real quantum computer does not, and what that means for data that must stay secret for decades.",
	governanceNotes: [
		{
			title: 'Harvest now, decrypt later',
			body: 'Data encrypted today can be recorded now and read once a capable quantum computer exists, so exposure depends on how long data must stay secret and how long migration takes, not only on when the machine arrives.'
			// DECIDE: riskSlug, if the Risk & Control Library gains a matching entry.
		},
		{
			title: 'Cryptographic inventory and crypto-agility',
			body: 'The first two board actions: know where RSA and elliptic-curve cryptography are used, and be able to replace algorithms without rebuilding systems.'
			// DECIDE: controlSlug, if the library gains a matching entry.
		},
		{
			title: 'Migration to the NIST post-quantum standards',
			body: 'ML-KEM for key exchange and ML-DSA for signatures, with long-lived data moved first.'
			// DECIDE: glossarySlug, if the glossary gains "post-quantum cryptography".
		},
		{
			title: 'No data collected',
			body: 'The explorer runs entirely in the browser. It stores nothing, sets no cookies and makes no network requests after the page loads, which its test suite enforces.'
		}
	],
	repoUrl: 'https://github.com/Axiom-Puzzleworks/QC-simulator', // DECIDE: the repository is private today.
	language: 'TypeScript',
	license: 'TBC', // DECIDE: the repository has no licence file.
	lastReviewed: '2026-11-01',
	status: 'draft'
}
```

## Why the governance notes have no slugs

The site's comment on `GovernanceNote` says every slug must be "verified to exist against live Supabase data". The site repository contains no glossary, risk or control entry about quantum computing or post-quantum cryptography, and those libraries live in the database, which this project has not touched. The slugs are optional in the site's type, so the notes work without them. If the sponsor adds matching library entries first, the notes can link to them.

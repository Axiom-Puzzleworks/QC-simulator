# Projects entry for Axiom-verity.com

**For:** the port ([PORTING.md](PORTING.md) section 5, step 4). **Status:** approved by the sponsor on 5 December 2026 in the short form below.

The v5 site lists its research work in one registry, `$lib/projects.ts` (it replaced v4's `labs.ts`). The entry sets `home` to the explorer's own landing page, so `/projects` links straight there and the site generates no `/projects/[slug]` page for it. The repository is public under Apache-2.0 (sponsor, 4 December 2026).

```ts
{
	slug: 'quantum-threat-explorer',
	name: 'Quantum Threat Explorer',
	kind: 'instrument',
	stage: 'live',
	tagline: 'Break a tiny RSA key with a simulated quantum computer, then see why the real one matters.',
	summary:
		"An interactive, browser-based course for senior banking leaders: eight short modules that build a toy RSA key, break it with Shor's algorithm on eight simulated qubits, search a toy cipher's key with Grover's algorithm, and end with the three actions a board should ask for.",
	home: '/projects/quantum-threat-explorer',
	repo: {
		url: 'https://github.com/Axiom-Puzzleworks/QC-simulator',
		language: 'TypeScript',
		license: 'Apache-2.0'
	},
	lastReviewed: '2026-12-05',
	status: 'draft'
}
```

The first merge uses `status: 'draft'`; a second merge sets `published` (PORTING.md section 6).

## Fields left out

`whatItIs`, `demonstrates` and `governanceNotes` are rendered only on `/projects/[slug]` pages, which `home` suppresses, so the short entry omits them. The fuller text is kept here in case the explorer ever gets a registry page of its own.

```ts
	whatItIs:
		"A SvelteKit and TypeScript explorer with a quantum state-vector simulator running in a Web Worker. Every step of Shor's algorithm on N = 15 is shown as it happens: superposition, modular exponentiation, the inverse quantum Fourier transform, measurement and continued fractions, ending in the factors and the private key. Each module has a plain-English layer and an optional maths layer. It runs entirely in the browser: no account, no tracking and no server calls.",
	demonstrates:
		"Most explanations of the quantum threat either stop at \"quantum computers will break encryption\" or disappear into physics. This one lets a non-specialist watch the attack work on a key small enough to follow, then shows why the simulator itself hits a wall that a real quantum computer does not, and what that means for data that must stay secret for decades.",
	governanceNotes: [
		{
			title: 'Harvest now, decrypt later',
			body: 'Data encrypted today can be recorded now and read once a capable quantum computer exists, so exposure depends on how long data must stay secret and how long migration takes, not only on when the machine arrives.'
		},
		{
			title: 'Cryptographic inventory and crypto-agility',
			body: 'The first two board actions: know where RSA and elliptic-curve cryptography are used, and be able to replace algorithms without rebuilding systems.'
		},
		{
			title: 'Migration to the NIST post-quantum standards',
			body: 'ML-KEM for key exchange and ML-DSA for signatures, with long-lived data moved first.'
		},
		{
			title: 'No data collected',
			body: 'The explorer runs entirely in the browser. It stores nothing, sets no cookies and makes no network requests after the page loads, which its test suite enforces.'
		}
	]
```

## Why the governance notes have no slugs

The site's `GovernanceNote` type requires any risk, control or glossary slug to be verified against live library data. The site's library has no entry about quantum computing or post-quantum cryptography, and this project does not touch the database. The slugs are optional, so the notes work without them. If matching library entries are added later, the notes can link to them.

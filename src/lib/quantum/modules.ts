// The eight-module learning journey (DESIGN.md section 3.1). Single source of
// truth for the landing page, the progress rail and the module routes.

/** Where the explorer lives, locally and on axiom-verity.com (docs/PORTING.md section 2). */
export const EXPLORER_PATH = '/projects/quantum-threat-explorer';

/** The path of one module's page. */
export function modulePath(slug: string): string {
	return `${EXPLORER_PATH}/${slug}`;
}

export type LearningOutcome = 'LO1' | 'LO2' | 'LO3' | 'LO4' | 'LO5' | 'LO6' | 'LO7' | 'LO8' | 'LO9';

export type ModuleSummary = {
	number: number;
	slug: string;
	title: string;
	minutes: number;
	summary: string;
	coreVisual: string;
	outcomes: LearningOutcome[];
	executivePath: boolean;
	// Visual ids from visuals/manifest.json shown on this module's page.
	visuals: string[];
};

export const modules: ModuleSummary[] = [
	{
		number: 0,
		slug: 'why-you-are-here',
		title: 'Why you are here',
		minutes: 2,
		summary:
			'Data stolen today can be decrypted later. What "harvest now, decrypt later" means for a bank.',
		coreVisual: 'Harvest-now-decrypt-later timeline',
		outcomes: ['LO9'],
		executivePath: true,
		visuals: ['m0-hndl-timeline']
	},
	{
		number: 1,
		slug: 'locks-made-of-numbers',
		title: 'Locks made of numbers',
		minutes: 4,
		summary: 'RSA in one idea: multiplying two primes is easy, un-multiplying them is hard.',
		coreVisual: 'Prime multiplication machine',
		outcomes: ['LO1'],
		executivePath: false,
		visuals: ['m1-prime-machine', 'm1-padlock-keys', 'm1-rsa-in-the-bank']
	},
	{
		number: 2,
		slug: 'your-own-tiny-rsa-key',
		title: 'Your own tiny RSA key',
		minutes: 4,
		summary: 'Build a real RSA key from 3 and 5, then encrypt 7 and decrypt it again.',
		coreVisual: 'Clock-arithmetic dial',
		outcomes: ['LO2'],
		executivePath: false,
		visuals: ['m2-clock-dial', 'm2-key-panel', 'm2-euclid-ladder']
	},
	{
		number: 3,
		slug: 'meet-the-qubit',
		title: 'Meet the qubit',
		minutes: 5,
		summary: 'A qubit holds a weighted mix of 0 and 1. Interference is the trick that matters.',
		coreVisual: 'Bloch sphere and interference see-saw',
		outcomes: ['LO3', 'LO4'],
		executivePath: false,
		visuals: ['m3-bit-vs-qubit', 'm3-bloch-sphere', 'm3-interference', 'm3-entanglement']
	},
	{
		number: 4,
		slug: 'building-circuits',
		title: 'Building circuits',
		minutes: 3,
		summary: 'Put gates on wires and watch the state change, one step at a time.',
		coreVisual: 'Gate playground',
		outcomes: ['LO3', 'LO4'],
		executivePath: false,
		visuals: ['m4-gate-playground', 'gate-glyphs']
	},
	{
		number: 5,
		slug: 'breaking-the-key',
		title: "Breaking the key: Shor's algorithm",
		minutes: 8,
		summary: 'Run a real quantum algorithm that recovers the private key from the public one.',
		coreVisual: 'The 16 x 16 state grid with circuit playhead',
		outcomes: ['LO5', 'LO6'],
		executivePath: true,
		visuals: [
			'm5-stage-strip',
			'm5-state-grid',
			'm5-circuit',
			'm5-histogram',
			'm5-continued-fractions',
			'm5-padlock-open'
		]
	},
	{
		number: 6,
		slug: 'shrinking-the-haystack',
		title: "Shrinking the haystack: Grover's algorithm",
		minutes: 5,
		summary: 'Why a quantum search halves the strength of a symmetric key, and why AES-256 holds.',
		coreVisual: 'Amplitude bars and rotation view',
		outcomes: ['LO7'],
		executivePath: false,
		visuals: ['m6-toy-cipher', 'm6-amplitude-bars', 'm6-rotation', 'm6-effective-bits']
	},
	{
		number: 7,
		slug: 'the-scale-wall',
		title: 'The scale wall and what to do',
		minutes: 4,
		summary:
			'Why this simulator cannot touch RSA-2048, why a real machine could, and three actions.',
		coreVisual: 'Memory mountain',
		outcomes: ['LO8', 'LO9'],
		executivePath: true,
		visuals: ['m7-memory-mountain', 'm7-horizon-icons', 'm7-estimates-timeline', 'm7-board-card']
	}
];

export function getModule(slug: string): ModuleSummary | undefined {
	return modules.find((m) => m.slug === slug);
}

export const totalMinutes = modules.reduce((sum, m) => sum + m.minutes, 0);
export const executiveMinutes = modules
	.filter((m) => m.executivePath)
	.reduce((sum, m) => sum + m.minutes, 0);

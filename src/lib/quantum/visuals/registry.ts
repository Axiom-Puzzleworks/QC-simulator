// Reads the Cowork hand-off folder (visuals/) at build time.
//
// - visuals/manifest.json lists every visual the simulator needs.
// - visuals/assets/<id>.<ext> is a finished, shippable asset (delivery "asset").
// - visuals/specs/<id>.<ext> is a design mockup for an interactive component the
//   developer will build (delivery "spec"). It is shown inside the placeholder
//   in the local build so the sponsor can see the intended design in place.
//
// Nothing here runs a network request: Vite resolves every file at build time.

import manifestJson from '$visuals/manifest.json';

export type VisualStatus = 'placeholder' | 'in-progress' | 'draft-for-review' | 'approved';

export type VisualEntry = {
	id: string;
	title: string;
	module: string;
	kind: string;
	delivery: 'asset' | 'spec';
	format: string;
	size: string;
	purpose: string;
	mustShow: string[];
	status: VisualStatus;
	notes: string;
};

type Manifest = { version: number; visuals: VisualEntry[] };

const manifest = manifestJson as Manifest;

const assetFiles = import.meta.glob('/visuals/assets/*.{svg,png,webp,jpg}', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

const specFiles = import.meta.glob('/visuals/specs/*.{svg,png,webp,jpg}', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

function findFile(files: Record<string, string>, name: string): string | undefined {
	for (const [path, url] of Object.entries(files)) {
		const base = path.slice(path.lastIndexOf('/') + 1);
		if (base.slice(0, base.lastIndexOf('.')) === name) return url;
	}
	return undefined;
}

export const visuals: VisualEntry[] = manifest.visuals;

export function getVisual(id: string): VisualEntry | undefined {
	return visuals.find((v) => v.id === id);
}

/** URL of a finished asset, or undefined if Cowork has not delivered it yet. */
export function assetUrl(file: string): string | undefined {
	return findFile(assetFiles, file);
}

/** URL of a design mockup, or undefined if none has been delivered. */
export function specUrl(file: string): string | undefined {
	return findFile(specFiles, file);
}

/** Parses a manifest size such as "960x360" into an aspect ratio. */
export function aspectRatio(size: string): string | undefined {
	const match = /^(\d+)x(\d+)/.exec(size);
	return match ? `${match[1]} / ${match[2]}` : undefined;
}

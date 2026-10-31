// The visuals the explorer needs, resolved at build time. No network requests.
//
// - ./manifest.json lists every visual. It is a synced copy of the Cowork
//   hand-off's visuals/manifest.json (scripts/sync-visuals.mjs).
// - ./assets/<id>.<ext> is finished, shippable artwork, synced from
//   visuals/assets/. Because both live in this folder, the ported folder
//   (src/lib/quantum) is self-contained.
// - /visuals/specs/<id>.<ext> is a design mockup for an interactive component,
//   shown inside the placeholder in the local build only. After the port there
//   is no visuals/ folder, so this glob simply matches nothing.

import manifestJson from './manifest.json';
import { isLabelSheet, type LabelSheet } from './labels';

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

const assetFiles = import.meta.glob('./assets/*.{svg,png,webp,jpg}', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

// Label sidecars (assets/<id>.labels.json): text drawn over the artwork.
const labelFiles = import.meta.glob('./assets/*.labels.json', {
	eager: true,
	import: 'default'
}) as Record<string, unknown>;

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

/** The labels for an asset, if a valid sidecar was delivered with it. */
export function labelsFor(file: string): LabelSheet | undefined {
	for (const [path, sheet] of Object.entries(labelFiles)) {
		if (path.endsWith(`/${file}.labels.json`) && isLabelSheet(sheet)) return sheet;
	}
	return undefined;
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

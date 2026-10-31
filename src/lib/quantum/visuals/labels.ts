// Label sidecars: artwork carries no text of its own. Any words or numbers
// that belong on a picture live in assets/<id>.labels.json, and the page draws
// them as real HTML text over the image, in the site's fonts. This avoids the
// problem that an SVG loaded as an image cannot use the page's web fonts, and
// it keeps every label selectable, translatable and crisp at any size.
//
// The format (visuals/BRIEF.md section 4):
//   {
//     "width": 960, "height": 400,              the artwork's viewBox size
//     "labels": [
//       { "text": "public key", "x": 120, "y": 240,
//         "align": "middle", "style": "label", "size": 16 }
//     ]
//   }
// x and y are in viewBox units; y is the text baseline. align is start,
// middle or end. style is title (Newsreader), label (Inter) or number (IBM
// Plex Mono). size is the font size in viewBox units, default 14.

export type LabelStyle = 'title' | 'label' | 'number';

export type Label = {
	text: string;
	x: number;
	y: number;
	align?: 'start' | 'middle' | 'end';
	style?: LabelStyle;
	size?: number;
};

export type LabelSheet = { width: number; height: number; labels: Label[] };

/** Problems with a sidecar, as human-readable strings; empty when valid. */
export function labelSheetProblems(value: unknown): string[] {
	const problems: string[] = [];
	if (typeof value !== 'object' || value === null) return ['not a JSON object'];
	const sheet = value as Partial<LabelSheet>;
	if (!(Number(sheet.width) > 0)) problems.push('"width" must be a positive number');
	if (!(Number(sheet.height) > 0)) problems.push('"height" must be a positive number');
	if (!Array.isArray(sheet.labels)) return [...problems, '"labels" must be a list'];
	sheet.labels.forEach((l, i) => {
		const where = `label ${i + 1}`;
		if (typeof l?.text !== 'string' || !l.text.trim())
			problems.push(`${where}: "text" is required`);
		if (!Number.isFinite(l?.x) || !Number.isFinite(l?.y))
			problems.push(`${where}: "x" and "y" must be numbers`);
		if (l?.align && !['start', 'middle', 'end'].includes(l.align)) {
			problems.push(`${where}: "align" must be start, middle or end`);
		}
		if (l?.style && !['title', 'label', 'number'].includes(l.style)) {
			problems.push(`${where}: "style" must be title, label or number`);
		}
		if (l?.size !== undefined && !(Number(l.size) > 0))
			problems.push(`${where}: "size" must be positive`);
	});
	return problems;
}

export function isLabelSheet(value: unknown): value is LabelSheet {
	return labelSheetProblems(value).length === 0;
}

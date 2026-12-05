export type Rect = { x: number; y: number; w: number; h: number };

export type ScanRun = {
	id: number;
	rect: Rect;
	color: string;
	alpha: number;
	size: number;
	weight: number;
	text: string;
	element: string;
	background: string | null;
	pinned: boolean;
	/** Ink comes from a background clipped to the glyphs, not from `color`. */
	gradient: boolean;
	clipped: boolean;
};

export type ScanPseudo = {
	id: number;
	rect: Rect;
	color: string;
	alpha: number;
	size: number;
	weight: number;
	label: string;
	element: string;
	background: string | null;
	pinned: boolean;
	clipped: boolean;
};

/** What one scan of the page found, in CSS pixels and document coordinates. */
export type Scan = {
	width: number;
	height: number;
	headerBottom: number;
	runs: ScanRun[];
	pseudos: ScanPseudo[];
};

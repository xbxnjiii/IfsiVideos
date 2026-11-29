// Outils des vidéos d'anatomie au pixel (n° 102, 104 v3) : caméra par clés (`camAt`), point du dessin → écran
// (`toScreen`), légende bien visible (`bigLabel` : trait épais blanc cerné de bleu nuit, point rose qui pulse), scène
// type `AnatStep` (au mot : la caméra va sur la structure, elle seule reste en couleur = masque, une légende à la fois).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {dither, PixelFull, Px, PX, px12, pxCounter, pxTag, typedAt} from './pixel';
import {banner, ramp} from './pixelshow';

const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
/** Mélange de deux couleurs (k = 0 → a, 1 → b). */
export const mixHex = (a: string, b: string, k: number) => {
	const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
	return `#${[0, 1, 2].map((i) => hex(p(a, i) + (p(b, i) - p(a, i)) * k)).join('')}`;
};
/** Couleur éteinte (masque) : presque fondue dans le bleu nuit. */
export const dimHex = (c: string) => mixHex(c, PX.bg, 0.84);

/* ═══════════════════════════════ CAMÉRA ═══════════════════════════════ */

export type Zoom = {s: number; x: number; y: number};
export const Z1: Zoom = {s: 1, x: 90, y: 170};
/** Point de la cellule → point de l'écran (le calque HUD n'est pas zoomé). */
export const toScreen = ([x, y]: [number, number], z: Zoom): [number, number] => [Math.round(z.x + (x - z.x) * z.s), Math.round(z.y + (y - z.y) * z.s)];
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** Caméra par clés {t, zoom} : glisse de la clé précédente à la suivante en 10 images. */
export const camAt = (f: number, keys: {t: number; z: Zoom}[]): Zoom => {
	let z = keys[0].z;
	for (let i = 1; i < keys.length; i++) {
		const k = smooth(ramp(f, keys[i].t - 6, keys[i].t + 6));
		if (k <= 0) break;
		const a = z;
		const b = keys[i].z;
		// on glisse le point visé à l'écran (pas le centre de zoom) pour un mouvement sans à-coup
		z = {s: a.s + (b.s - a.s) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
	}
	return z;
};

/**
 * Légende bien visible : trait épais blanc cerné de bleu nuit qui se trace de la structure vers le texte, gros point
 * rose sur la structure, texte sur fond bleu nuit (machine à écrire).
 */
export const bigLabel = (g: Px, f: number, t0: number, text: string, ax: number, ay: number) => {
	if (f < t0 - 2) return;
	const lines = text.split('\n');
	const tw = Math.max(...lines.map((l) => l.length)) * 8;
	// texte en haut si la structure est en bas de l'écran, sinon en bas
	const top = ay > 150;
	const tx = Math.max(4, Math.min(176 - tw, Math.round(90 - tw / 2)));
	const ty = top ? 40 : 300 - lines.length * 11;
	const ex = Math.max(tx, Math.min(tx + tw, ax));
	const ey = top ? ty + lines.length * 11 : ty - 3;
	const k = ramp(f, t0 - 2, t0 + 4);
	const bx = ax + (ex - ax) * k;
	const by = ay + (ey - ay) * k;
	for (const [dx, dy] of [
		[-1, 0],
		[2, 0],
		[0, -1],
		[0, 2],
		[-1, -1],
		[2, 2],
	])
		g.line(ax + dx, ay + dy, bx + dx, by + dy, PX.bg);
	g.line(ax, ay, bx, by, PX.text);
	g.line(ax + 1, ay, bx + 1, by, PX.text);
	g.line(ax, ay + 1, bx, by + 1, PX.text);
	const pulse = Math.floor(f / 4) % 2;
	g.rect(ax - 3 - pulse, ay - 3 - pulse, 7 + 2 * pulse, 7 + 2 * pulse, PX.bg);
	g.rect(ax - 2 - pulse, ay - 2 - pulse, 5 + 2 * pulse, 5 + 2 * pulse, PX.pink);
	if (k < 1) return;
	let left = typedAt(f, t0 + 4, 1.4);
	lines.forEach((l, i) => {
		const n = Math.max(0, Math.min(l.length, left));
		left -= l.length;
		if (n <= 0) return;
		g.rect(tx - 3, ty - 3 + i * 11, l.length * 8 + 5, 12, PX.panel);
		g.box(tx - 3, ty - 3 + i * 11, l.length * 8 + 5, 12, PX.pink);
		g.textS(l.slice(0, n), tx, ty + i * 11, PX.text);
	});
};

/* ═══════════════════════════════ SCÈNE TYPE ═══════════════════════════════ */

export type AnatLab<K extends string> = {t: number; text: string; parts: K[]; at?: K; s?: number};

/**
 * Une étape : au début, tout le groupe est montré (`group`, plan `wide`) ; puis à chaque légende (au mot), la caméra va
 * sur la structure (`anchors[at ?? parts[0]]`, zoom `s`), elle seule reste en couleur (masque), une légende à la fois.
 */
export const AnatStep = <K extends string>({n, total, tag, anchors, draw, group, wide, labels, hud, children}: {n: number; total: number; tag: string; anchors: Record<K, [number, number]>; draw: (g: Px, f: number, lit: K[] | null) => void; group: K[] | null; wide: Zoom; labels: AnatLab<K>[]; hud?: (g: Px, f: number) => void; children?: React.ReactNode}) => {
	const frame = useCurrentFrame();
	const keys = [{t: 0, z: Z1}, {t: 10, z: wide}, ...labels.map((l) => ({t: l.t, z: {s: l.s ?? 2.1, x: anchors[l.at ?? l.parts[0]][0], y: anchors[l.at ?? l.parts[0]][1]}}))];
	const current = (f: number) => [...labels].reverse().find((l) => f >= l.t - 6);
	return (
		<AbsoluteFill>
			<PixelFull
				zoom={camAt(frame, keys)}
				draw={(g, f) => draw(g, f, current(f)?.parts ?? group)}
				hud={(g, f) => {
					pxTag(g, tag);
					pxCounter(g, n, total, f < 14);
					hud?.(g, f);
					const l = current(f);
					if (!l) return;
					const [ax, ay] = toScreen(anchors[l.at ?? l.parts[0]], camAt(f, keys));
					bigLabel(g, f, l.t, l.text, ax, ay);
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FORMES (dessin d'anatomie au pixel) ═══════════════════════════════ */

export type Pt = [number, number];
/** Nombre pseudo-aléatoire fixe (0 → 1) pour la graine `i`. */
export const rnd = (i: number) => {
	const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return s - Math.floor(s);
};
/** Point dans un polygone (règle pair / impair). */
export const inPoly = (pts: Pt[], x: number, y: number) => {
	let c = false;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
		const [xi, yi] = pts[i];
		const [xj, yj] = pts[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
};
/** Courbe fermée lisse (Catmull-Rom) passant par les points de contrôle : contour organique. */
export const spline = (ctrl: Pt[], per = 8, closed = true): Pt[] => {
	const out: Pt[] = [];
	const n = ctrl.length;
	const P = (i: number) => (closed ? ctrl[(i + n) % n] : ctrl[Math.max(0, Math.min(n - 1, i))]);
	for (let i = 0; i < (closed ? n : n - 1); i++) {
		const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
		for (let s = 0; s < per; s++) {
			const t = s / per;
			const t2 = t * t;
			const t3 = t2 * t;
			const q = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
			out.push([q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])]);
		}
	}
	if (!closed) out.push(ctrl[n - 1]);
	return out;
};
/** Boîte englobante d'un contour. */
export const bbox = (pts: Pt[], m = 2): [number, number, number, number] => [Math.floor(Math.min(...pts.map((p) => p[0]))) - m, Math.floor(Math.min(...pts.map((p) => p[1]))) - m, Math.ceil(Math.max(...pts.map((p) => p[0]))) + m, Math.ceil(Math.max(...pts.map((p) => p[1]))) + m];

export type Tone = {base: string; edge: string; hi?: string; sh?: string};
/**
 * Organe en volume : contour sombre, reflet en haut à gauche, ombre en bas à droite, texture `tex` (null = couleur de base).
 */
export const organ = (g: Px, inside: (x: number, y: number) => boolean, box: [number, number, number, number], c: Tone, tex?: (x: number, y: number) => string | null, rim = 3) => {
	for (let y = box[1]; y <= box[3]; y++)
		for (let x = box[0]; x <= box[2]; x++) {
			if (!inside(x, y)) continue;
			let col = c.base;
			if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) col = c.edge;
			else if (c.hi && !inside(x - rim, y - rim)) col = c.hi;
			else if (c.sh && !inside(x + rim, y + rim)) col = c.sh;
			else if (tex) col = tex(x, y) ?? col;
			g.set(x, y, col);
		}
};
/** Organe défini par un contour (points). */
export const organPoly = (g: Px, pts: Pt[], c: Tone, tex?: (x: number, y: number) => string | null, rim = 3) => organ(g, (x, y) => inPoly(pts, x + 0.5, y + 0.5), bbox(pts), c, tex, rim);
/** Ellipse pleine. */
export const ell = (g: Px, cx: number, cy: number, rx: number, ry: number, c: string) => {
	for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
		for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g.set(x, y, c);
};
/** Trait épais (disques le long du segment). */
export const thick = (g: Px, x0: number, y0: number, x1: number, y1: number, r: number, c: string) => {
	const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
	for (let i = 0; i <= n; i++) {
		const t = i / n;
		if (r <= 0.5) g.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
		else g.disk(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, c);
	}
};
/** Trait épais le long d'une ligne brisée. */
export const path = (g: Px, pts: Pt[], r: number, c: string) => {
	for (let i = 1; i < pts.length; i++) thick(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
};
/** Point à la fraction t (0 → 1) d'une ligne brisée. */
export const along = (pts: Pt[], t: number): Pt => {
	const L: number[] = [0];
	for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	const d = Math.max(0, Math.min(1, t)) * L[L.length - 1];
	for (let i = 1; i < pts.length; i++)
		if (d <= L[i]) {
			const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
			return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
		}
	return pts[pts.length - 1];
};
/** Copie (agrandie ou réduite, sans lissage) un rectangle d'une toile dans une autre. */
export const blit = (g: Px, src: Px, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, scale: number) => {
	const W = Math.round(sw * scale);
	const H = Math.round(sh * scale);
	for (let j = 0; j < H; j++)
		for (let i = 0; i < W; i++) {
			const x = dx + i;
			const y = dy + j;
			if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue;
			const s = (Math.floor(sy + j / scale) * src.w + Math.floor(sx + i / scale)) * 4;
			if (src.data[s + 3] === 0) continue;
			const d = (y * g.w + x) * 4;
			g.data[d] = src.data[s];
			g.data[d + 1] = src.data[s + 1];
			g.data[d + 2] = src.data[s + 2];
			g.data[d + 3] = 255;
		}
};

/* ═══════════════════════════════ LÉGENDE À CÔTÉ DE LA STRUCTURE ═══════════════════════════════ */

/**
 * Légende posée à côté de la structure : point rose qui pulse sur la structure (ax, ay), trait épais (blanc cerné de
 * bleu nuit) jusqu'au bord le plus proche de la boîte, boîte dont le coin haut gauche est (bx, by), texte qui s'écrit.
 */
export const callout = (g: Px, f: number, t0: number, text: string, ax: number, ay: number, bx: number, by: number) => {
	if (f < t0 - 2) return;
	const lines = text.split('\n');
	const bw = Math.max(...lines.map((l) => l.length)) * 8 + 6;
	const bh = lines.length * 11 + 3;
	bx = Math.max(2, Math.min(g.w - 2 - bw, Math.round(bx)));
	by = Math.max(30, Math.min(286 - bh, Math.round(by)));
	const ex = Math.max(bx, Math.min(bx + bw - 1, ax));
	const ey = Math.max(by, Math.min(by + bh - 1, ay));
	const k = ramp(f, t0 - 2, t0 + 3);
	const px = ax + (ex - ax) * k;
	const py = ay + (ey - ay) * k;
	for (const [dx, dy] of [
		[-1, 0],
		[2, 0],
		[0, -1],
		[0, 2],
		[-1, -1],
		[2, 2],
		[-1, 2],
		[2, -1],
	])
		g.line(ax + dx, ay + dy, px + dx, py + dy, PX.bg);
	g.line(ax, ay, px, py, PX.text);
	g.line(ax + 1, ay, px + 1, py, PX.text);
	g.line(ax, ay + 1, px, py + 1, PX.text);
	g.line(ax + 1, ay + 1, px + 1, py + 1, PX.text);
	const pulse = Math.floor(f / 4) % 2;
	g.rect(ax - 3 - pulse, ay - 3 - pulse, 7 + 2 * pulse, 7 + 2 * pulse, PX.bg);
	g.rect(ax - 2 - pulse, ay - 2 - pulse, 5 + 2 * pulse, 5 + 2 * pulse, PX.pink);
	g.set(ax, ay, PX.text);
	if (k < 1) return;
	g.rect(bx - 1, by - 1, bw + 2, bh + 2, PX.bg);
	g.rect(bx, by, bw, bh, PX.panel);
	g.box(bx, by, bw, bh, PX.pink);
	let left = typedAt(f, t0 + 3, 1.6);
	lines.forEach((l, i) => {
		const n = Math.max(0, Math.min(l.length, left));
		left -= l.length;
		if (n > 0) g.textS(l.slice(0, n), bx + 3, by + 3 + i * 11, PX.text);
	});
};

/* ═══════════════════════════════ SCÈNE EN PLANS ═══════════════════════════════ */

export type Callout = {t: number; text: string; a: Pt; b: Pt};
export type Shot<K extends string> = {tag?: string; draw: (g: Px, f: number, lit: K[] | null) => void};
/** Un temps de la scène (au mot) : plan montré, structures en couleur (masque), légendes, zoom léger, bandeau. */
export type ShotBeat<K extends string> = {t: number; shot: number; lit?: K[] | null; z?: Zoom; labels?: Callout[]; iris?: Pt; banner?: string};

/**
 * Scène en gros plans dessinés à leur taille (pas d'agrandissement des pixels) : à chaque temps (au mot), le plan change
 * en fondu tramé (ou s'ouvre dans un cercle de scanner `iris`), seules les structures `lit` restent en couleur, les
 * légendes se posent à côté de leur structure. Le zoom (léger) et le HUD utilisent la même image quantifiée.
 */
export const ShotScene = <K extends string>({n, total, tag, shots, beats, hud, children}: {n: number; total: number; tag: string; shots: Shot<K>[]; beats: ShotBeat<K>[]; hud?: (g: Px, f: number) => void; children?: React.ReactNode}) => {
	const frame = useCurrentFrame();
	const fq = px12(frame);
	const idx = (f: number) => {
		let i = 0;
		beats.forEach((b, j) => {
			if (f >= b.t - 4) i = j;
		});
		return i;
	};
	const zoomAt = (f: number) => {
		const i = idx(f);
		const keys = beats.filter((b, j) => j <= i + 1 && b.shot === beats[i].shot).map((b) => ({t: b.t, z: b.z ?? Z1}));
		return keys.length ? camAt(f, keys) : Z1;
	};
	return (
		<AbsoluteFill>
			<PixelFull
				zoom={zoomAt(fq)}
				draw={(g, f) => {
					const i = idx(f);
					const b = beats[i];
					shots[b.shot].draw(g, f, b.lit ?? null);
					const prev = i > 0 ? beats[i - 1] : null;
					if (!prev || prev.shot === b.shot) return;
					const k = ramp(f, b.t - 4, b.t + 5);
					if (k >= 1) return;
					const o = new Px(g.w, g.h);
					o.fill(PX.bg);
					shots[prev.shot].draw(o, f, prev.lit ?? null);
					const R = k * 360;
					for (let y = 0; y < g.h; y++)
						for (let x = 0; x < g.w; x++) {
							const keepNew = b.iris ? (x - b.iris[0]) ** 2 + (y - b.iris[1]) ** 2 <= R * R : dither(x, y, k);
							if (keepNew) continue;
							const p = (y * g.w + x) * 4;
							g.data[p] = o.data[p];
							g.data[p + 1] = o.data[p + 1];
							g.data[p + 2] = o.data[p + 2];
						}
					if (b.iris) {
						g.ring(b.iris[0], b.iris[1], R, PX.pink);
						g.ring(b.iris[0], b.iris[1], R + 1, PX.text);
					}
				}}
				hud={(g, f) => {
					const b = beats[idx(f)];
					pxTag(g, shots[b.shot].tag ?? tag);
					pxCounter(g, n, total, f < 14);
					hud?.(g, f);
					const z = zoomAt(f);
					for (const l of b.labels ?? []) {
						const [ax, ay] = toScreen(l.a, z);
						callout(g, f, l.t, l.text, ax, ay, l.b[0], l.b[1]);
					}
					if (b.banner) banner(g, b.banner, 256);
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

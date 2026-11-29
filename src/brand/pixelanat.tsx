// Outils des vidéos d'anatomie au pixel (n° 102, 104 v3) : caméra par clés (`camAt`), point du dessin → écran
// (`toScreen`), légende bien visible (`bigLabel` : trait épais blanc cerné de bleu nuit, point rose qui pulse), scène
// type `AnatStep` (au mot : la caméra va sur la structure, elle seule reste en couleur = masque, une légende à la fois).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PixelFull, Px, PX, pxCounter, pxTag, typedAt} from './pixel';
import {ramp} from './pixelshow';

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

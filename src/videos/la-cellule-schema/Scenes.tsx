// « La cellule à annoter » (n° 104, v2 au format pixel plein cadre, demandée : « reprends la vidéo du schéma de la
// cellule avec le nouveau format Pixel et les nouvelles briques pour faire des vidéos virales »). La cellule animale est
// dessinée au pixel d'après le schéma de manuel fourni par le propriétaire (cytoplasme beige, noyau violet, réticulum
// rugueux bleu piqué de ribosomes, Golgi rose, mitochondries orange, lysosomes roses, peroxysomes verts, centrosome,
// microtubules, microfilaments, filaments intermédiaires, vésicule de sécrétion à la membrane) : redessinée, jamais copiée.
// Accroche : le schéma « muet » numéroté de 1 à 15 (comme à l'examen) + « 15 STRUCTURES · TU LES CONNAIS ? » ; puis
// 4 temps, chacun avec une poussée de caméra vers sa zone (le reste s'estompe) et des légendes à trait de rappel au mot :
// 1 l'enveloppe (membrane plasmique, cytoplasme, cytosquelette : microtubules, microfilaments, filaments intermédiaires),
// 2 le noyau (double enveloppe, pores, chromatine = ADN, nucléole), 3 la fabrication (ribosomes, réticulum rugueux,
// réticulum lisse, appareil de Golgi, vésicules de sécrétion), 4 l'énergie et le ménage (mitochondries, lysosomes,
// peroxysomes, centrosome) ; fin = le schéma complet numéroté, puis la dernière image rejoint la première (boucle).
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines (la cellule et ses organites) ; Alberts, Biologie
// moléculaire de la cellule (réticulum, Golgi, lysosomes, peroxysomes, cytosquelette, centrosome).
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag, typedAt} from '../../brand/pixel';
import {banner, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;

/* ═══════════════════════════════ LA CELLULE AU PIXEL ═══════════════════════════════ */

type Part = 'membrane' | 'cyto' | 'mt' | 'mf' | 'fi' | 'noyau' | 'pore' | 'chromatine' | 'nucleole' | 'ribo' | 'rer' | 'rel' | 'golgi' | 'vsec' | 'mito' | 'lyso' | 'perox' | 'centro';

/** Couleurs de manuel (vraies couleurs du schéma de référence). */
const C = {
	cyto: '#F6E3B4',
	cytoDark: '#EDD39A',
	memb: '#D9A85B',
	membDark: '#9C6A2E',
	nuc: '#8E6BB8',
	nucLight: '#A98AD0',
	nucDark: '#4B2F7A',
	rer: '#6C6FD0',
	rerDark: '#2D2A6A',
	rel: '#5C8FD6',
	golgi: '#F29BB5',
	golgiDark: '#B8486E',
	mito: '#F39C3D',
	mitoDark: '#A4561A',
	lyso: '#EE7FA6',
	lysoDark: '#8E2F57',
	perox: '#7FB77E',
	peroxDark: '#3F7A44',
	centro: '#9A7A4E',
	mt: '#8F96A3',
	mf: '#6E8B6E',
	fi: '#9A84B6',
	ribo: '#3B2A55',
	vesicle: '#F7C6D3',
};

const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
/** Mélange de deux couleurs (k = 0 → a, 1 → b). */
const mix = (a: string, b: string, k: number) => {
	const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
	return `#${[0, 1, 2].map((i) => hex(p(a, i) + (p(b, i) - p(a, i)) * k)).join('')}`;
};

const CX = 90;
const CY = 172;
const RX = 80;
const RY = 68;
const NX = 66;
const NY = 178;
const NR = 26;

/** Repères des structures (point d'ancrage des légendes et des numéros), en pixels logiques. */
const P: Record<Part, [number, number]> = {
	membrane: [21, 138],
	cyto: [44, 214],
	mt: [140, 142],
	mf: [161, 196],
	fi: [44, 124],
	noyau: [88, 192],
	pore: [NX, NY - NR],
	chromatine: [74, 186],
	nucleole: [61, 175],
	ribo: [118, 138],
	rer: [32, 160],
	rel: [110, 202],
	golgi: [58, 214],
	vsec: [126, 228],
	mito: [112, 122],
	lyso: [154, 184],
	perox: [90, 230],
	centro: [128, 168],
};

const inCell = (x: number, y: number, k = 1) => ((x - CX) / (RX * k)) ** 2 + ((y - CY) / (RY * k)) ** 2 <= 1;

/** Ribosomes libres : points sombres semés dans le cytoplasme (positions fixes). */
const FREE_RIBO: [number, number][] = [];
for (let i = 0; i < 90; i++) {
	const x = 18 + ((i * 53) % 146);
	const y = 110 + ((i * 37) % 128);
	const dn = Math.hypot(x - NX, y - NY);
	if (inCell(x, y, 0.9) && dn > NR + 18) FREE_RIBO.push([x, y]);
}

/**
 * Dessine la cellule, vivante (membrane qui ondule, cytoplasme qui s'écoule, noyau qui respire, organites qui bougent).
 * `lit` : structures montrées en couleur ; toutes les autres sont presque éteintes dans le noir (effet masque).
 * null = tout en couleur (accroche, fin).
 */
const drawCell = (g: Px, f: number, lit: Part[] | null = null) => {
	const on = (k: Part) => !lit || lit.includes(k);
	// projecteur : autour d'un ribosome montré, le cytoplasme reste éclairé (sinon un point sombre sur du noir ne se voit pas)
	const spot = lit?.includes('ribo') ? P.ribo : null;
	const inSpot = (x: number, y: number) => !!spot && (x - spot[0]) ** 2 + (y - spot[1]) ** 2 <= 14 * 14;
	const col = (k: Part, c: string) => (on(k) ? c : mix(c, PX.bg, 0.84));
	/** petit mouvement vivant (en pixels entiers) */
	const w = (seed: number, amp = 1, speed = 9) => Math.round(Math.sin(f / speed + seed) * amp);
	const breathe = Math.sin(f / 14);
	const rx = RX + breathe;
	const ry = RY - breathe * 0.6;
	// cytoplasme : fond + grains qui s'écoulent lentement
	for (let y = CY - RY - 4; y <= CY + RY + 4; y++)
		for (let x = CX - RX - 4; x <= CX + RX + 4; x++) {
			const a = Math.atan2(y - CY, x - CX);
			const wob = 1 + 0.018 * Math.sin(a * 5 + f / 7);
			const d = ((x - CX) / (rx * wob)) ** 2 + ((y - CY) / (ry * wob)) ** 2;
			if (d > 1) continue;
			const grain = (x * 7 + y * 13 + Math.floor(f / 3)) % 29 === 0;
			g.set(x, y, inSpot(x, y) ? (grain ? C.cytoDark : C.cyto) : col('cyto', grain ? C.cytoDark : C.cyto));
		}
	// membrane : double trait qui ondule
	for (let a = 0; a < Math.PI * 2; a += 0.004) {
		const wob = 1 + 0.018 * Math.sin(a * 5 + f / 7);
		const ex = (k: number) => CX + Math.cos(a) * (rx + k) * wob;
		const ey = (k: number) => CY + Math.sin(a) * (ry + k) * wob;
		g.set(ex(1), ey(1), col('membrane', C.membDark));
		g.set(ex(0), ey(0), col('membrane', C.memb));
		g.set(ex(-1), ey(-1), col('membrane', C.memb));
		if (lit?.includes('membrane')) g.set(ex(2), ey(2), C.membDark);
	}
	// filaments intermédiaires (haut gauche, ondulés, qui vibrent)
	for (let i = 0; i <= 40; i++) {
		const t = i / 40;
		g.set(30 + 30 * t + Math.sin(t * 14 + f / 8) * 2, 142 - 26 * t, col('fi', C.fi));
		g.set(26 + 26 * t + Math.sin(t * 12 + 1 + f / 8) * 2, 152 - 20 * t, col('fi', C.fi));
	}
	// microfilaments (le long de la membrane à droite)
	for (let a = -0.7; a < 0.9; a += 0.02) g.set(CX + Math.cos(a) * (rx - 6) + w(a * 9, 1, 6), CY + Math.sin(a) * (ry - 6), col('mf', C.mf));
	// microtubules : doubles traits gris qui partent du centrosome ; un petit point avance dessus (transport)
	const tubes: [number, number][] = [
		[146, 134],
		[104, 140],
		[158, 172],
		[142, 206],
	];
	tubes.forEach(([ex, ey], i) => {
		g.line(128, 168, ex, ey, col('mt', C.mt));
		g.line(129, 169, ex + 1, ey + 1, col('mt', C.mt));
		const t = (f / 40 + i / 4) % 1;
		g.rect(128 + (ex - 128) * t, 168 + (ey - 168) * t, 2, 2, col('mt', C.vesicle));
	});
	// réticulum endoplasmique rugueux : 3 bandes autour du noyau, piquées de ribosomes, qui ondulent
	for (const [j, r] of [32, 37, 42].entries()) {
		for (let a = 2.8; a < 6.6; a += 0.012) {
			const rr = r + Math.sin(a * 6 + f / 6 + j) * 0.8;
			const x = NX + Math.cos(a) * rr;
			const y = NY + Math.sin(a) * rr;
			if (!inCell(x, y, 0.95)) continue;
			g.set(x, y, col('rer', C.rer));
			g.set(x, y + 1, col('rer', C.rer));
			if (Math.round(a * 100) % 9 === 0) g.set(x + Math.cos(a) * 2, y + Math.sin(a) * 2, col('ribo', C.ribo));
		}
	}
	// ribosomes libres (ils frémissent)
	FREE_RIBO.forEach(([x, y], i) => (on('ribo') && lit ? g.rect(x + w(i, 1, 4), y + w(i + 2, 1, 5), 2, 2, C.ribo) : g.set(x + w(i, 1, 4), y + w(i + 2, 1, 5), col('ribo', C.ribo))));
	for (const [dx, dy] of [[0, 0], [5, 3], [-4, 4], [3, -5], [-6, -2]]) g.rect(117 + dx + w(dx, 1, 4), 137 + dy, 2, 2, col('ribo', C.ribo));
	// réticulum lisse : tubes bleus sans ribosomes, qui serpentent
	for (let i = 0; i <= 26; i++) {
		const x = 98 + i;
		g.set(x, 200 + Math.sin(i / 2 + f / 6) * 2, col('rel', C.rel));
		g.set(x, 201 + Math.sin(i / 2 + f / 6) * 2, col('rel', C.rel));
		g.set(x, 206 + Math.sin(i / 2 + 1 + f / 6) * 2, col('rel', C.rel));
	}
	// appareil de Golgi : saccules roses empilés en arc, qui respirent
	for (let k = 0; k < 4; k++)
		for (let i = 0; i <= 22; i++) {
			const x = 46 + i;
			const y = 206 + k * 4 + Math.round(((i - 11) / 11) ** 2 * -3) + 3 + (k % 2 ? w(k, 1, 10) : 0);
			g.set(x, y, col('golgi', C.golgiDark));
			g.set(x, y + 1, col('golgi', C.golgi));
			g.set(x, y + 2, col('golgi', C.golgi));
		}
	// vésicules : elles partent du Golgi, voyagent et fusionnent avec la membrane (sécrétion)
	for (let i = 0; i < 3; i++) {
		const t = (f / 50 + i / 3) % 1;
		g.disk(70 + 56 * t, 214 + 14 * t, 2, col('vsec', C.vesicle));
	}
	const burst = (f / 50) % 1;
	g.ring(126, 228, 4 + (burst > 0.85 ? 1 : 0), col('vsec', C.golgiDark));
	g.disk(126, 228, 3, col('vsec', C.vesicle));
	// mitochondries (crêtes en zigzag), qui dérivent doucement
	const mito = (x: number, y: number, len: number, vert: boolean, seed: number) => {
		x += w(seed, 1, 11);
		y += w(seed + 2, 1, 13);
		for (let i = -len; i <= len; i++)
			for (let j = -4; j <= 4; j++) {
				const e = (i / len) ** 2 + (j / 4) ** 2;
				if (e > 1) continue;
				const [px, py] = vert ? [x + j, y + i] : [x + i, y + j];
				g.set(px, py, col('mito', e > 0.7 ? C.mitoDark : C.mito));
			}
		for (let i = -len + 2; i <= len - 2; i++) {
			const z = (Math.abs(i + Math.floor(f / 5)) % 4) - 2;
			const [px, py] = vert ? [x + z, y + i] : [x + i, y + z];
			g.set(px, py, col('mito', C.mitoDark));
		}
	};
	mito(112, 122, 10, false, 0);
	mito(152, 152, 9, true, 3);
	mito(84, 146, 7, false, 5);
	// lysosomes (roses, points sombres) et peroxysomes (verts), qui flottent
	[
		[154, 184, 5],
		[146, 214, 4],
	].forEach(([x0, y0, r], i) => {
		const x = x0 + w(i * 4, 1, 12);
		const y = y0 + w(i * 4 + 1, 1, 10);
		g.disk(x, y, r, col('lyso', C.lyso));
		g.ring(x, y, r, col('lyso', C.lysoDark));
		g.set(x - 1, y - 1, col('lyso', C.lysoDark));
		g.set(x + 1, y + 1, col('lyso', C.lysoDark));
	});
	[
		[90, 230, 5],
		[104, 226, 4],
	].forEach(([x0, y0, r], i) => {
		const x = x0 + w(i * 3 + 7, 1, 11);
		const y = y0 + w(i * 3 + 8, 1, 12);
		g.disk(x, y, r, col('perox', C.perox));
		g.ring(x, y, r, col('perox', C.peroxDark));
	});
	// centrosome : deux centrioles perpendiculaires, striés
	g.rect(124, 166, 9, 4, col('centro', C.centro));
	g.rect(130, 160, 4, 9, col('centro', C.centro));
	for (let i = 0; i < 9; i += 2) g.set(124 + i, 167, col('centro', C.membDark));
	// noyau : double enveloppe percée de pores, chromatine qui tourne lentement, nucléole ; il respire
	const nr = NR + Math.round(breathe * 0.8);
	g.disk(NX, NY, nr, col('noyau', C.nuc));
	g.disk(NX - 6, NY - 7, 10, col('noyau', C.nucLight));
	g.ring(NX, NY, nr, col('noyau', C.nucDark));
	g.ring(NX, NY, nr - 2, col('noyau', C.nucDark));
	for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
		const pc = col('pore', lit?.includes('pore') ? '#FFFFFF' : C.cyto);
		for (const k of [0, 1, 2]) g.set(NX + Math.cos(a) * (nr - k), NY + Math.sin(a) * (nr - k), pc);
	}
	for (let i = 0; i < 60; i++) {
		const a = i * 0.71 + f / 90;
		const r = 6 + ((i * 13) % 15);
		const cc = lit?.includes('chromatine') ? '#E4D2FF' : col('chromatine', C.nucDark);
		g.set(NX + Math.cos(a) * r, NY + Math.sin(a) * r, cc);
		g.set(NX + Math.cos(a + 0.12) * r, NY + Math.sin(a + 0.12) * r, cc);
	}
	const nl = lit?.includes('nucleole');
	g.disk(61, 175, 7, nl ? '#B58CE6' : col('nucleole', C.nucDark));
	if (nl) g.ring(61, 175, 7, '#F0E4FF');
	g.disk(59, 173, 2, nl ? '#E4D2FF' : col('nucleole', C.nuc));
};

/** Numéros de l'examen (schéma « muet ») : `n` premiers visibles. */
const NUMBERED: Part[] = ['membrane', 'cyto', 'mt', 'noyau', 'chromatine', 'nucleole', 'ribo', 'rer', 'rel', 'golgi', 'vsec', 'mito', 'lyso', 'perox', 'centro'];
const numbers = (g: Px, n: number, z: Zoom = Z1) => {
	NUMBERED.slice(0, n).forEach((k, i) => {
		const [x, y] = toScreen(P[k], z);
		const t = String(i + 1);
		const wd = t.length * 8 + 4;
		g.rect(x - wd / 2, y - 6, wd, 12, PX.panel);
		g.box(x - wd / 2, y - 6, wd, 12, PX.pink);
		g.textS(t, x - wd / 2 + 2, y - 3, PX.text);
	});
};

/* ═══════════════════════════════ CAMÉRA ═══════════════════════════════ */

type Zoom = {s: number; x: number; y: number};
const Z1: Zoom = {s: 1, x: 90, y: 170};
/** Point de la cellule → point de l'écran (le calque HUD n'est pas zoomé). */
const toScreen = ([x, y]: [number, number], z: Zoom): [number, number] => [Math.round(z.x + (x - z.x) * z.s), Math.round(z.y + (y - z.y) * z.s)];
const smooth = (k: number) => k * k * (3 - 2 * k);
/** Caméra par clés {t, zoom} : glisse de la clé précédente à la suivante en 10 images. */
const camAt = (f: number, keys: {t: number; z: Zoom}[]): Zoom => {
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
const bigLabel = (g: Px, f: number, t0: number, text: string, ax: number, ay: number) => {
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

type Lab = {t: number; text: string; parts: Part[]; at?: Part; s?: number};

/**
 * Une étape : au début, tout le groupe est montré (`group`) ; puis à chaque légende (au mot), la caméra va sur la
 * structure, elle seule reste en couleur (masque) et sa légende s'écrit ; une seule légende à la fois.
 */
const Step: React.FC<{n: number; tag: string; group: Part[]; wide: Zoom; labels: Lab[]; children?: React.ReactNode}> = ({n, tag, group, wide, labels, children}) => {
	const frame = useCurrentFrame();
	const keys = [{t: 0, z: Z1}, {t: 10, z: wide}, ...labels.map((l) => ({t: l.t, z: {s: l.s ?? 2.1, x: P[l.at ?? l.parts[0]][0], y: P[l.at ?? l.parts[0]][1]}}))];
	const current = (f: number) => [...labels].reverse().find((l) => f >= l.t - 6);
	return (
		<AbsoluteFill>
			<PixelFull
				zoom={camAt(frame, keys)}
				draw={(g, f) => drawCell(g, f, current(f)?.parts ?? group)}
				hud={(g, f) => {
					pxTag(g, tag);
					pxCounter(g, n, TOTAL, f < 14);
					const l = current(f);
					if (!l) return;
					const [ax, ay] = toScreen(P[l.at ?? l.parts[0]], camAt(f, keys));
					bigLabel(g, f, l.t, l.text, ax, ay);
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

export const Hook: React.FC = () => {
	const QUINZE = at('intro', 'quinze');
	const SCHEMA = at('intro', 'schéma');
	const ENSEMBLE = at('intro', 'ensemble');
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => drawCell(g, f)}
				hud={(g, f) => {
					pxBubble(g, '15 STRUCTURES', 'TU LES CONNAIS ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					// les numéros tombent un par un dès « quinze » (image 0 : déjà les trois premiers)
					numbers(g, Math.min(15, 3 + Math.max(0, Math.floor((f - QUINZE + 4) / 2))));
					if (f >= ENSEMBLE - 4) banner(g, 'À TOI !', 256);
				}}
			/>
			<Note at={SCHEMA - 4} y={NOTE_Y} size={46}>
				le schéma à savoir annoter
			</Note>
		</AbsoluteFill>
	);
};

/** Dernière image = image 0 de l'accroche (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · L'ENVELOPPE ═══════════════════════════════ */

export const Enveloppe: React.FC = () => {
	const MEMB = at('enveloppe', 'membrane');
	const CYTO = at('enveloppe', 'cytoplasme');
	const SQUEL = at('enveloppe', 'cytosquelette');
	const MT = at('enveloppe', 'microtubules');
	const MF = at('enveloppe', 'microfilaments');
	const FI = at('enveloppe', 'intermediaires');
	return (
		<Step
			n={1}
			tag="ENVELOPPE"
			group={['membrane', 'cyto', 'mt', 'mf', 'fi']}
			wide={{s: 1.1, x: 90, y: 170}}
			labels={[
				{t: MEMB, text: 'MEMBRANE\nPLASMIQUE', parts: ['membrane'], s: 2.2},
				{t: CYTO, text: 'CYTOPLASME', parts: ['cyto'], s: 1.3},
				{t: SQUEL, text: 'CYTOSQUELETTE', parts: ['mt', 'mf', 'fi'], at: 'centro', s: 1.2},
				{t: MT, text: 'MICROTUBULE', parts: ['mt'], s: 2.4},
				{t: MF, text: 'MICROFILAMENT', parts: ['mf'], s: 2.4},
				{t: FI, text: 'FILAMENT\nINTERMÉDIAIRE', parts: ['fi'], s: 2.4},
			]}
		>
			<Note at={SQUEL - 2} y={NOTE_Y} size={46}>
				le cytosquelette tient la cellule
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ 2 · LE NOYAU ═══════════════════════════════ */

export const Noyau: React.FC = () => {
	const NOYAU = at('noyau', 'noyau');
	const DOUBLE = at('noyau', 'double');
	const PORES = at('noyau', 'pores');
	const CHROM = at('noyau', 'chromatine');
	const ADN = at('noyau', "l'adn");
	const NUCL = at('noyau', 'nucleole');
	return (
		<Step
			n={2}
			tag="NOYAU"
			group={['noyau', 'pore', 'chromatine', 'nucleole']}
			wide={{s: 2, x: 66, y: 178}}
			labels={[
				{t: DOUBLE, text: 'NOYAU :\nDOUBLE ENVELOPPE', parts: ['noyau'], at: 'pore', s: 2.4},
				{t: PORES, text: 'PORE', parts: ['pore'], s: 3},
				{t: CHROM, text: 'CHROMATINE\n= ADN', parts: ['chromatine'], s: 3},
				{t: NUCL, text: 'NUCLÉOLE', parts: ['nucleole'], s: 3.2},
			]}
		>
			<Note at={NOYAU + 2} to={ADN - 4} y={NOTE_Y} size={46}>
				le centre de commande
			</Note>
			<Note at={ADN - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				chromatine = l'ADN
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ 3 · LA FABRICATION ═══════════════════════════════ */

export const Fabrication: React.FC = () => {
	const RIBO = at('fabrication', 'ribosomes');
	const PROT = at('fabrication', 'proteines');
	const RUG = at('fabrication', 'rugueux');
	const LISSE = at('fabrication', 'lisse');
	const GOLGI = at('fabrication', 'golgi');
	const VES = at('fabrication', 'vesicules');
	return (
		<Step
			n={3}
			tag="FABRICATION"
			group={['ribo', 'rer', 'rel', 'golgi', 'vsec']}
			wide={{s: 1.3, x: 84, y: 190}}
			labels={[
				{t: RIBO, text: 'RIBOSOME', parts: ['ribo'], s: 3},
				{t: RUG, text: 'RÉTICULUM\nRUGUEUX', parts: ['rer'], s: 2.2},
				{t: LISSE, text: 'RÉTICULUM\nLISSE', parts: ['rel'], s: 2.6},
				{t: GOLGI, text: 'APPAREIL\nDE GOLGI', parts: ['golgi'], s: 2.6},
				{t: VES, text: 'VÉSICULE DE\nSÉCRÉTION', parts: ['vsec'], s: 2.6},
			]}
		>
			<Note at={PROT - 2} to={GOLGI - 4} y={NOTE_Y} size={46}>
				les ribosomes font les protéines
			</Note>
			<Note at={GOLGI - 2} y={NOTE_Y} size={46}>
				Golgi emballe, la vésicule expédie
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ 4 · ÉNERGIE ET MÉNAGE ═══════════════════════════════ */

export const Energie: React.FC = () => {
	const MITO = at('energie', 'mitochondries');
	const LYSO = at('energie', 'lysosomes');
	const PEROX = at('energie', 'peroxysomes');
	const CENTRO = at('energie', 'centrosome');
	return (
		<Step
			n={4}
			tag="ÉNERGIE"
			group={['mito', 'lyso', 'perox', 'centro']}
			wide={{s: 1.3, x: 124, y: 176}}
			labels={[
				{t: MITO, text: 'MITOCHONDRIE', parts: ['mito'], s: 2.8},
				{t: LYSO, text: 'LYSOSOME', parts: ['lyso'], s: 3},
				{t: PEROX, text: 'PEROXYSOME', parts: ['perox'], s: 3},
				{t: CENTRO, text: 'CENTROSOME', parts: ['centro', 'mt'], at: 'centro', s: 3},
			]}
		>
			<Note at={MITO + 6} to={LYSO - 4} y={NOTE_Y} size={46}>
				les mitochondries font l'énergie
			</Note>
			<Note at={LYSO - 2} to={CENTRO - 4} y={NOTE_Y} size={46}>
				déchets, toxiques : le ménage
			</Note>
			<Note at={CENTRO - 2} y={NOTE_Y} size={46}>
				le centrosome organise la division
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const VOILA = at('fin', 'voila');
	const COMPLET = at('fin', 'complet');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => drawCell(g, f)}
				hud={(g, f) => {
					pxTag(g, 'COMPLET');
					pxCounter(g, 4, TOTAL);
					numbers(g, Math.min(15, Math.max(0, Math.floor((f - VOILA + 2) / 1.5))));
					if (f >= COMPLET && f < PROCH - 2) banner(g, 'BRAVO !', 256);
				}}
			/>
			<PixelNext t0={PROCH}>Les tissus</PixelNext>
		</AbsoluteFill>
	);
};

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
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {banner, label, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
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
 * Dessine la cellule. `focus` : structures nettes (les autres s'estompent vers le cytoplasme) ; `f` anime les vésicules.
 */
const drawCell = (g: Px, f: number, focus: Part[] | null = null) => {
	const dim = (k: Part) => !!focus && !focus.includes(k);
	const col = (k: Part, c: string) => (dim(k) ? mix(c, C.cyto, 0.7) : c);
	// fond autour de la cellule : bleu nuit de la marque (thème sombre = on est dans le corps)
	// cytoplasme + membrane (double trait)
	for (let y = CY - RY - 3; y <= CY + RY + 3; y++)
		for (let x = CX - RX - 3; x <= CX + RX + 3; x++) {
			const d = ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2;
			if (d <= 1) g.set(x, y, (x + y) % 7 === 0 ? C.cytoDark : C.cyto);
		}
	for (let a = 0; a < Math.PI * 2; a += 0.004) {
		g.set(CX + Math.cos(a) * (RX + 1), CY + Math.sin(a) * (RY + 1), col('membrane', C.membDark));
		g.set(CX + Math.cos(a) * RX, CY + Math.sin(a) * RY, col('membrane', C.memb));
		g.set(CX + Math.cos(a) * (RX - 1), CY + Math.sin(a) * (RY - 1), col('membrane', C.memb));
	}
	if (focus?.includes('cyto'))
		for (let y = CY - RY; y <= CY + RY; y++)
			for (let x = CX - RX; x <= CX + RX; x++) if (inCell(x, y, 0.96) && (x * 3 + y * 5 + Math.floor(f / 4)) % 23 === 0) g.set(x, y, C.cytoDark);
	// filaments intermédiaires (haut gauche, ondulés)
	for (let i = 0; i <= 40; i++) {
		const t = i / 40;
		g.set(30 + 30 * t + Math.sin(t * 14) * 2, 142 - 26 * t, col('fi', C.fi));
		g.set(26 + 26 * t + Math.sin(t * 12 + 1) * 2, 152 - 20 * t, col('fi', C.fi));
	}
	// microfilaments (le long de la membrane à droite)
	for (let a = -0.7; a < 0.9; a += 0.02) g.set(CX + Math.cos(a) * (RX - 6), CY + Math.sin(a) * (RY - 6), col('mf', C.mf));
	// microtubules : doubles traits gris qui partent du centrosome
	for (const [ex, ey] of [
		[146, 134],
		[104, 140],
		[158, 172],
		[142, 206],
	]) {
		g.line(128, 168, ex, ey, col('mt', C.mt));
		g.line(129, 169, ex + 1, ey + 1, col('mt', C.mt));
	}
	// réticulum endoplasmique rugueux : 3 bandes autour du noyau, piquées de ribosomes
	for (const r of [32, 37, 42]) {
		for (let a = 2.8; a < 6.6; a += 0.012) {
			const x = NX + Math.cos(a) * r;
			const y = NY + Math.sin(a) * r;
			if (!inCell(x, y, 0.95)) continue;
			g.set(x, y, col('rer', C.rer));
			g.set(x, y + 1, col('rer', C.rer));
			if (Math.round(a * 100) % 9 === 0) g.set(x + Math.cos(a) * 2, y + Math.sin(a) * 2, col('ribo', C.ribo));
		}
	}
	// ribosomes libres
	for (const [x, y] of FREE_RIBO) g.set(x, y, col('ribo', C.ribo));
	g.rect(117, 137, 2, 2, col('ribo', C.ribo));
	// réticulum lisse : tubes bleus sans ribosomes
	for (let i = 0; i <= 26; i++) {
		const x = 98 + i;
		g.set(x, 200 + Math.sin(i / 2) * 2, col('rel', C.rel));
		g.set(x, 201 + Math.sin(i / 2) * 2, col('rel', C.rel));
		g.set(x, 206 + Math.sin(i / 2 + 1) * 2, col('rel', C.rel));
	}
	// appareil de Golgi : saccules roses empilés en arc
	for (let k = 0; k < 4; k++)
		for (let i = 0; i <= 22; i++) {
			const x = 46 + i;
			const y = 206 + k * 4 + Math.round(((i - 11) / 11) ** 2 * -3) + 3;
			g.set(x, y, col('golgi', C.golgiDark));
			g.set(x, y + 1, col('golgi', C.golgi));
			g.set(x, y + 2, col('golgi', C.golgi));
		}
	// vésicules qui partent du Golgi vers la membrane (animées) + vésicule de sécrétion contre la membrane
	for (let i = 0; i < 3; i++) {
		const t = (f / 60 + i / 3) % 1;
		g.disk(72 + 50 * t, 214 + 12 * t, 2, col('vsec', C.vesicle));
	}
	g.ring(126, 228, 4, col('vsec', C.golgiDark));
	g.disk(126, 228, 3, col('vsec', C.vesicle));
	// mitochondries (crêtes en zigzag)
	const mito = (x: number, y: number, len: number, vert: boolean) => {
		for (let i = -len; i <= len; i++)
			for (let j = -4; j <= 4; j++) {
				const e = (i / len) ** 2 + (j / 4) ** 2;
				if (e > 1) continue;
				const [px, py] = vert ? [x + j, y + i] : [x + i, y + j];
				g.set(px, py, col('mito', e > 0.7 ? C.mitoDark : C.mito));
			}
		for (let i = -len + 2; i <= len - 2; i++) {
			const z = (Math.abs(i) % 4) - 2;
			const [px, py] = vert ? [x + z, y + i] : [x + i, y + z];
			g.set(px, py, col('mito', C.mitoDark));
		}
	};
	mito(112, 122, 10, false);
	mito(152, 152, 9, true);
	mito(84, 146, 7, false);
	// lysosomes (roses, points sombres) et peroxysomes (verts)
	for (const [x, y, r] of [
		[154, 184, 5],
		[146, 214, 4],
	]) {
		g.disk(x, y, r, col('lyso', C.lyso));
		g.ring(x, y, r, col('lyso', C.lysoDark));
		g.set(x - 1, y - 1, col('lyso', C.lysoDark));
		g.set(x + 1, y + 1, col('lyso', C.lysoDark));
	}
	for (const [x, y, r] of [
		[90, 230, 5],
		[104, 226, 4],
	]) {
		g.disk(x, y, r, col('perox', C.perox));
		g.ring(x, y, r, col('perox', C.peroxDark));
	}
	// centrosome : deux centrioles perpendiculaires, striés
	g.rect(124, 166, 9, 4, col('centro', C.centro));
	g.rect(130, 160, 4, 9, col('centro', C.centro));
	for (let i = 0; i < 9; i += 2) g.set(124 + i, 167, col('centro', C.membDark));
	// noyau : double enveloppe percée de pores, chromatine, nucléole
	g.disk(NX, NY, NR, col('noyau', C.nuc));
	g.disk(NX - 6, NY - 7, 10, col('noyau', C.nucLight));
	g.ring(NX, NY, NR, col('noyau', C.nucDark));
	g.ring(NX, NY, NR - 2, col('noyau', C.nucDark));
	for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
		const pc = col('pore', C.cyto);
		g.set(NX + Math.cos(a) * NR, NY + Math.sin(a) * NR, pc);
		g.set(NX + Math.cos(a) * (NR - 1), NY + Math.sin(a) * (NR - 1), pc);
		g.set(NX + Math.cos(a) * (NR - 2), NY + Math.sin(a) * (NR - 2), pc);
	}
	for (let i = 0; i < 60; i++) {
		const a = i * 0.71;
		const r = 6 + ((i * 13) % 15);
		g.set(NX + Math.cos(a) * r, NY + Math.sin(a) * r, col('chromatine', C.nucDark));
		g.set(NX + Math.cos(a + 0.12) * r, NY + Math.sin(a + 0.12) * r, col('chromatine', C.nucDark));
	}
	g.disk(61, 175, 7, col('nucleole', C.nucDark));
	g.disk(59, 173, 2, col('nucleole', C.nuc));
};

/** Numéros de l'examen (schéma « muet ») : `n` premiers visibles. */
const NUMBERED: Part[] = ['membrane', 'cyto', 'mt', 'noyau', 'chromatine', 'nucleole', 'ribo', 'rer', 'rel', 'golgi', 'vsec', 'mito', 'lyso', 'perox', 'centro'];
const numbers = (g: Px, n: number, z: Zoom = Z1) => {
	NUMBERED.slice(0, n).forEach((k, i) => {
		const [x, y] = toScreen(P[k], z);
		const t = String(i + 1);
		const w = t.length * 8 + 4;
		g.rect(x - w / 2, y - 6, w, 12, PX.panel);
		g.box(x - w / 2, y - 6, w, 12, PX.pink);
		g.textS(t, x - w / 2 + 2, y - 3, PX.text);
	});
};

/* ═══════════════════════════════ CAMÉRA ═══════════════════════════════ */

type Zoom = {s: number; x: number; y: number};
const Z1: Zoom = {s: 1, x: 90, y: 170};
/** Point de la cellule → point de l'écran (le calque HUD n'est pas zoomé). */
const toScreen = ([x, y]: [number, number], z: Zoom): [number, number] => [Math.round(z.x + (x - z.x) * z.s), Math.round(z.y + (y - z.y) * z.s)];
/** Poussée de caméra au début de la scène (12 images), qui reste jusqu'à la fin. */
const push = (f: number, target: Zoom, from = 4): Zoom => {
	const k = ramp(f, from, from + 14);
	const e = k * k * (3 - 2 * k);
	return {s: 1 + (target.s - 1) * e, x: target.x, y: target.y};
};

/* ═══════════════════════════════ SCÈNE TYPE ═══════════════════════════════ */

type Lab = {t: number; text: string; tx: number; ty: number; part: Part; tone?: string};

const Step: React.FC<{n: number; tag: string; zoom: Zoom; focus: Part[]; labels: Lab[]; children?: React.ReactNode}> = ({n, tag, zoom, focus, labels, children}) => {
	const frame = useCurrentFrame();
	const z = push(frame, zoom);
	return (
		<AbsoluteFill>
			<PixelFull
				zoom={z}
				draw={(g, f) => drawCell(g, f, focus)}
				hud={(g, f) => {
					pxTag(g, tag);
					pxCounter(g, n, TOTAL, f < 14);
					const zz = push(f, zoom);
					for (const l of labels) {
						const [ax, ay] = toScreen(P[l.part], zz);
						label(g, f, l.t, 1e9, l.text, l.tx, l.ty, ax, ay, l.tone);
					}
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
			zoom={{s: 1.15, x: 90, y: 170}}
			focus={['membrane', 'cyto', 'mt', 'mf', 'fi']}
			labels={[
				{t: MEMB, text: 'MEMBRANE\nPLASMIQUE', tx: 52, ty: 34, part: 'membrane', tone: PX.pink},
				{t: CYTO, text: 'CYTOPLASME', tx: 6, ty: 256, part: 'cyto'},
				{t: MT, text: 'MICROTUBULE', tx: 60, ty: 66, part: 'mt'},
				{t: MF, text: 'MICROFILAMENT', tx: 70, ty: 270, part: 'mf'},
				{t: FI, text: 'FILAMENT INTER.', tx: 6, ty: 284, part: 'fi'},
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
			zoom={{s: 1.9, x: 66, y: 178}}
			focus={['noyau', 'pore', 'chromatine', 'nucleole']}
			labels={[
				{t: DOUBLE, text: 'DOUBLE\nENVELOPPE', tx: 60, ty: 36, part: 'noyau'},
				{t: PORES, text: 'PORE', tx: 104, ty: 66, part: 'pore', tone: PX.pink},
				{t: CHROM, text: 'CHROMATINE', tx: 6, ty: 262, part: 'chromatine'},
				{t: NUCL, text: 'NUCLÉOLE', tx: 96, ty: 276, part: 'nucleole', tone: PX.pink},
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
			zoom={{s: 1.35, x: 84, y: 190}}
			focus={['ribo', 'rer', 'rel', 'golgi', 'vsec']}
			labels={[
				{t: RIBO, text: 'RIBOSOME', tx: 60, ty: 36, part: 'ribo'},
				{t: RUG, text: 'RÉTICULUM\nRUGUEUX', tx: 60, ty: 58, part: 'rer'},
				{t: LISSE, text: 'RÉTICULUM LISSE', tx: 46, ty: 250, part: 'rel'},
				{t: GOLGI, text: 'GOLGI', tx: 6, ty: 270, part: 'golgi', tone: PX.pink},
				{t: VES, text: 'VÉSICULE DE\nSÉCRÉTION', tx: 70, ty: 266, part: 'vsec', tone: PX.pink},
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
			zoom={{s: 1.35, x: 124, y: 176}}
			focus={['mito', 'lyso', 'perox', 'centro']}
			labels={[
				{t: MITO, text: 'MITOCHONDRIE', tx: 50, ty: 36, part: 'mito', tone: PX.pink},
				{t: LYSO, text: 'LYSOSOME', tx: 96, ty: 256, part: 'lyso'},
				{t: PEROX, text: 'PEROXYSOME', tx: 6, ty: 270, part: 'perox'},
				{t: CENTRO, text: 'CENTROSOME', tx: 60, ty: 62, part: 'centro'},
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

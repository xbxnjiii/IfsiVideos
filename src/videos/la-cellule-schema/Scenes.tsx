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
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {AnatLab, AnatStep, toScreen, Z1, Zoom} from '../../brand/pixelanat';
import {CELL_P, CellPart, drawCell} from '../../brand/pixelcell';
import {banner, NOTE_Y, PixelNext} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;

/* ═══════════════════════════════ LA CELLULE AU PIXEL ═══════════════════════════════ */

type Part = CellPart;
const P = CELL_P;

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

type Lab = AnatLab<Part>;
const Step: React.FC<{n: number; tag: string; group: Part[]; wide: Zoom; labels: Lab[]; children?: React.ReactNode}> = (p) => (
	<AnatStep n={p.n} total={TOTAL} tag={p.tag} anchors={P} draw={drawCell} group={p.group} wide={p.wide} labels={p.labels}>
		{p.children}
	</AnatStep>
);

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

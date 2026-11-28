// « La cicatrisation en 4 étapes » (n° 112, série « Les plaies » en pixel 8-bit, 8/10). Accroche : image 0 = une plaie
// vue de dessus (dehors, clair) + la frise des 4 étapes encore vides « ? » ; le scanner ouvre la coupe et la plaie
// guérit en accéléré, une étape par scène : 1 détersion (les globules blancs mangent microbes et tissus morts : noir,
// jaune), 2 bourgeonnement (tissu neuf rouge plein de petits vaisseaux, qui comble le creux), 3 épidermisation (la peau
// rose avance depuis les bords), 4 maturation (la cicatrice se solidifie et pâlit, plus d'un an) ; fin : une plaie
// bloquée devient chronique (prochaine vidéo). Sources : cours IFSI (UE 2.4 / UE 4.4, les phases de la cicatrisation
// dirigée : détersion, bourgeonnement, épidermisation, maturation / remodelage jusqu'à 1 à 2 ans) ; HAS 2009,
// « Les pansements : indications et utilisations recommandées ».
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {flowPhase, PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {pxReveal, pxSacrumSection, pxSkinPatch, pxWoundTop, SEC, SECTION_DEFAULT, SectionState, secY} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp, sectionLayer} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;
const OPEN: SectionState = {...SECTION_DEFAULT, comp: 0, mattress: false, arrows: 0, lesion: 0, rougeur: 0.6, o2: 0.8, crater: 0.5};
const sec = (f: number, more: Partial<SectionState>): SectionState => ({...OPEN, f, phase: flowPhase(() => 0.8, f), ...more});

const STEPS: [string, string][] = [
	['1', PX.fibrin],
	['2', PX.granu],
	['3', PX.epith],
	['4', PX.bone],
];
/** Frise des 4 étapes en bas : pastilles numérotées ; `done` = combien sont faites, `hi` = l'étape en cours. */
const frise = (g: Px, done: number, hi: number, f: number, stuck = -1) => {
	const y = 270;
	g.rect(8, y + 12, 164, 2, PX.line);
	STEPS.forEach(([n, col], i) => {
		const x = 22 + i * 46;
		const on = i < done || i === hi;
		const blink = i === stuck && Math.floor(f / 5) % 2 === 0;
		g.disk(x, y + 13, 14, i === hi || blink ? PX.pink : PX.line);
		g.disk(x, y + 13, 11, on ? col : PX.panel);
		g.textS(on ? n : '?', x - 4, y + 9, on && col !== PX.necro ? PX.bg : PX.text);
	});
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const SEREFERME = at('intro', 'referme');
	const QUATRE = at('intro', 'quatre');
	const COULEUR = at('intro', 'couleur');
	const ORDRE = at('intro', "l'ordre");
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxBubble(g, 'CICATRISATION', 'DANS L’ORDRE ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					frise(g, f >= COULEUR ? Math.min(4, Math.floor((f - COULEUR) / 6) + 1) : 0, -1, f);
				}}
				draw={(g, f) => {
					pxSkinPatch(g);
					// la plaie se referme en accéléré dès « se referme »
					const k = ramp(f, SEREFERME, ORDRE + 10);
					const r = 1 - 0.5 * k;
					pxWoundTop(g, {black: 0.3 * (1 - k), yellow: 0.3 * (1 - k), pink: Math.min(0.9, 0.1 + 0.8 * k), cx: 90, cy: 160, rx: 60 * r, ry: 46 * r, f});
				}}
			/>
			<Note at={QUATRE - 2} y={NOTE_Y} size={48}>
				4 étapes… chacune sa couleur
			</Note>
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/** Gabarit d'une étape : tag, compteur, frise, coupe (passage par le scanner au début de la 1re étape). */
const Step: React.FC<{n: number; tag: string; draw: (f: number) => SectionState; labels?: (g: Px, f: number, s: SectionState) => void; hud?: (g: Px, f: number) => void; reveal?: boolean; children?: React.ReactNode}> = ({n, tag, draw, labels, hud, reveal, children}) => (
	<AbsoluteFill>
		<PixelFull
			hud={(g, f) => {
				pxTag(g, tag);
				pxCounter(g, n, TOTAL, f < 6);
				frise(g, n - 1, n - 1, f);
				hud?.(g, f);
			}}
			draw={(g, f) => {
				const s = draw(f);
				if (reveal && f < 16) {
					pxSkinPatch(g);
					pxWoundTop(g, {black: 0.3, yellow: 0.3, pink: 0.1, cx: 90, cy: 160, rx: 60, ry: 46, f});
					pxReveal(g, sectionLayer(s), ramp(f, 2, 16), 90, 160);
					return;
				}
				pxSacrumSection(g, s);
				labels?.(g, f, s);
			}}
		/>
		{children}
	</AbsoluteFill>
);

/** Globules blancs : ronds clairs au noyau rose en plusieurs lobes, qui avancent vers le fond de la plaie. */
const whiteCells = (g: Px, s: SectionState, k: number, f: number) => {
	for (let i = 0; i < 8; i++) {
		const x = SEC.cx - 30 + i * 9 + Math.round(Math.sin(f / 6 + i) * 2);
		const d = 0.55 + 0.4 * ((i * 37) % 10) / 10 - 0.1 * k;
		const y = secY(x, Math.min(0.98, d), s);
		g.disk(x, y, 3.5, PX.text);
		g.rect(x - 2, y - 1, 2, 2, PX.pink);
		g.rect(x + 1, y, 2, 2, PX.pink);
	}
};

/* ═══════════════════════════════ 1 · DÉTERSION ═══════════════════════════════ */
export const Detersion: React.FC = () => {
	const GLOBULES = at('detersion', 'globules');
	const NETTOIENT = at('detersion', 'nettoient');
	const MANGENT = at('detersion', 'mangent');
	const NOIR = at('detersion', 'noir');
	return (
		<Step
			n={1}
			tag='DÉTERSION'
			reveal
			draw={(f) => sec(f, {scab: 0.6 * (1 - ramp(f, MANGENT, NOIR + 20)), bed: PX.fibrin})}
			labels={(g, f, s) => {
				if (f >= GLOBULES) whiteCells(g, s, ramp(f, NETTOIENT, NOIR), f);
				label(g, f, GLOBULES, MANGENT, 'GLOBULES\nBLANCS', 6, 176, SEC.cx - 22, secY(SEC.cx - 22, 0.8, s));
				label(g, f, MANGENT, 1e9, 'ILS MANGENT\nLES DÉCHETS', 6, 176, SEC.cx - 12, secY(SEC.cx - 12, 0.75, s), PX.pink);
				label(g, f, NOIR, 1e9, 'NOIR,\nJAUNE', 120, 236, SEC.cx + 20, secY(SEC.cx + 20, 0.95, s));
			}}
		>
			<Note at={GLOBULES - 2} y={NOTE_Y} size={46}>
				les globules blancs nettoient
			</Note>
			<Sfx name="whoosh" at={2} volume={0.18} />
		</Step>
	);
};

/* ═══════════════════════════════ 2 · BOURGEONNEMENT ═══════════════════════════════ */
export const Bourgeon: React.FC = () => {
	const TISSU = at('bourgeon', 'tissu');
	const VAISSEAUX = at('bourgeon', 'vaisseaux');
	const REMPLIT = at('bourgeon', 'remplit');
	const CIMENT = at('bourgeon', 'ciment');
	return (
		<Step
			n={2}
			tag='BOURGEON'
			draw={(f) => sec(f, {bed: PX.granu, fill: 0.1 + 0.78 * ramp(f, TISSU - 6, CIMENT + 10)})}
			labels={(g, f, s) => {
				label(g, f, TISSU, VAISSEAUX, 'TISSU NEUF,\nROUGE', 6, 176, SEC.cx - 16, secY(SEC.cx - 16, 0.66, s), PX.pink);
				label(g, f, VAISSEAUX, REMPLIT, 'PLEIN DE\nVAISSEAUX', 104, 92, SEC.cx + 10, secY(SEC.cx + 10, 0.6, s));
				label(g, f, REMPLIT, 1e9, 'IL COMBLE\nLE CREUX', 6, 176, SEC.cx - 10, secY(SEC.cx - 10, 0.85, s), PX.pink);
			}}
		>
			<Note at={TISSU - 2} to={CIMENT - 4} y={NOTE_Y} size={46}>
				un tissu neuf, rouge, plein de vaisseaux
			</Note>
			<Note at={CIMENT - 2} y={NOTE_Y} size={50} tone={LPI.blue}>
				il comble, comme du ciment
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ 3 · ÉPIDERMISATION ═══════════════════════════════ */
export const Epiderm: React.FC = () => {
	const PEAU = at('epiderm', 'peau');
	const BORDS = at('epiderm', 'bords');
	const RECOUVRE = at('epiderm', 'recouvre');
	return (
		<Step
			n={3}
			tag='PEAU ROSE'
			draw={(f) => sec(f, {bed: PX.granu, fill: 0.92, epi: 0.15 + 0.85 * ramp(f, PEAU - 4, RECOUVRE + 16)})}
			labels={(g, f, s) => {
				label(g, f, BORDS, 1e9, 'DEPUIS\nLES BORDS', 6, 230, SEC.cx - 44, secY(SEC.cx - 44, 0.98, s), PX.pink);
				label(g, f, RECOUVRE, 1e9, 'ELLE\nRECOUVRE', 120, 230, SEC.cx + 10, secY(SEC.cx + 10, 0.98, s));
			}}
		>
			<Note at={PEAU - 2} y={NOTE_Y} size={46}>
				la peau rose avance depuis les bords
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ 4 · MATURATION ═══════════════════════════════ */
export const Maturation: React.FC = () => {
	const SOLIDIFIE = at('maturation', 'solidifie');
	const PALIT = at('maturation', 'palit');
	const AN = at('maturation', 'an');
	return (
		<Step
			n={4}
			tag='MATURATION'
			hud={(g, f) => {
				if (f >= AN) banner(g, "+ D'1 AN", 40, PX.text);
			}}
			draw={(f) => sec(f, {crater: 0, rougeur: 0.6 * (1 - ramp(f, PALIT - 4, PALIT + 20))})}
			labels={(g, f, s) => {
				// la cicatrice : fibres claires bien rangées dans le derme, qui se resserrent
				const k = ramp(f, SOLIDIFIE - 6, SOLIDIFIE + 20);
				for (let x = SEC.cx - 34; x < SEC.cx + 34; x++) {
					for (const d of [0.7, 0.76, 0.82, 0.88, 0.94]) {
						if ((x + Math.round(d * 100)) % (k > 0.5 ? 2 : 3) !== 0) continue;
						g.set(x, secY(x, d, s), PX.bone);
					}
				}
				label(g, f, SOLIDIFIE, 1e9, 'LA CICATRICE\nSE SOLIDIFIE', 6, 176, SEC.cx - 20, secY(SEC.cx - 20, 0.8, s));
				label(g, f, PALIT, 1e9, 'ELLE PÂLIT', 104, 252, SEC.cx + 18, secY(SEC.cx + 18, 0.97, s), PX.pink);
			}}
		>
			<Note at={SOLIDIFIE - 2} y={NOTE_Y} size={46}>
				elle se solidifie et pâlit, lentement
			</Note>
		</Step>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const BLOQUE = at('fin', 'bloque');
	const CHRONIQUE = at('fin', 'chronique');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'ET SI ÇA BLOQUE ?');
					pxCounter(g, 4, TOTAL);
					if (f < PROCH - 4) frise(g, 1, -1, f, f >= BLOQUE ? 0 : -1);
					if (f >= CHRONIQUE && f < PROCH - 4) banner(g, 'CHRONIQUE', 40);
				}}
				draw={(g, f) => {
					const s = sec(f, {scab: 0.4, bed: PX.fibrin, rougeur: 1, pulse: true});
					pxSacrumSection(g, s);
					label(g, f, BLOQUE, 1e9, 'BLOQUÉE\nÉTAPE 1', 6, 176, SEC.cx - 16, secY(SEC.cx - 16, 0.75, s), PX.pink);
				}}
			/>
			<PixelNext t0={PROCH}>La plaie chronique</PixelNext>
		</AbsoluteFill>
	);
};

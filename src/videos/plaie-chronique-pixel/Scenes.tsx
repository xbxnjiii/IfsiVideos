// « La plaie chronique » (n° 113, série « Les plaies » en pixel 8-bit, 9/10). Accroche : image 0 = deux plaies vues de
// dessus, même taille, même jour ; le compteur des semaines défile, à 6 semaines l'une est fermée (cochée), l'autre
// non (« ? »). Puis la définition (4 à 6 semaines selon la cause), 1 bloquée au début (l'inflammation ne s'arrête pas,
// pas de bourgeon), 2 une cause sous la plaie (appui, circulation, diabète), 3 des freins autour (dénutrition,
// infection, tabac) ; fin : on soigne la cause. Sources : HAS 2011 (plaie chronique : cicatrisation non obtenue après
// 4 à 6 semaines selon l'étiologie ; ulcères, escarres, plaies du diabétique) ; recommandations SFFPC / HAS sur les
// facteurs qui retardent la cicatrisation (dénutrition protéique, infection, tabac, appui, ischémie, diabète).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {flowPhase, PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxGauge, pxTag} from '../../brand/pixel';
import {pxReveal, pxSacrumSection, pxSkinPatch, pxWoundTop, SEC, SEC_D, SECTION_DEFAULT, SectionState, secY} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp, sectionLayer} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
const OPEN: SectionState = {...SECTION_DEFAULT, comp: 0, mattress: false, arrows: 0, lesion: 0, rougeur: 1, o2: 0.7, crater: 0.45, bed: PX.fibrin};
const sec = (f: number, more: Partial<SectionState>, speed = 0.7): SectionState => ({...OPEN, f, phase: flowPhase(() => speed, f), ...more});

/** Deux plaies côte à côte : à gauche elle guérit (`heal` 0 → 1), à droite elle reste bloquée. */
const twoWounds = (g: Px, f: number, heal: number) => {
	pxSkinPatch(g);
	g.rect(89, 70, 2, 190, LPI.sky);
	const r = 1 - 0.75 * heal;
	pxWoundTop(g, {black: 0.2 * (1 - heal), yellow: 0.35 * (1 - heal), pink: Math.min(0.95, 0.1 + 0.85 * heal), cx: 46, cy: 160, rx: 32 * r, ry: 26 * r, f});
	pxWoundTop(g, {black: 0.2, yellow: 0.4, pink: 0.05, cx: 134, cy: 160, rx: 32, ry: 26, f});
};
/** Petite coche bleue. */
const check = (g: Px, x: number, y: number) => {
	for (let i = 0; i < 6; i++) g.rect(x + i, y + i, 3, 3, PX.blue);
	for (let i = 0; i < 12; i++) g.rect(x + 6 + i, y + 6 - i, 3, 3, PX.blue);
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const DEUX = at('intro', 'deux');
	const SIX = at('intro', 'six');
	const FERMEE = at('intro', 'fermee');
	const POURQUOI = at('intro', 'pourquoi');
	const week = (f: number) => (f < DEUX ? 1 : Math.min(6, 1 + Math.floor((f - DEUX) / ((SIX + 6 - DEUX) / 5))));
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxBubble(g, 'PLAIE CHRONIQUE', 'POURQUOI ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					banner(g, `SEMAINE ${week(f)}`, 268, PX.text);
					if (f >= FERMEE) check(g, 36, 206);
					if (f >= POURQUOI && Math.floor(f / 5) % 2 === 0) g.textS('?', 128, 206, PX.pink, 16);
				}}
				draw={(g, f) => twoWounds(g, f, ramp(f, DEUX, SIX + 6))}
			/>
			<Note at={FERMEE - 2} y={NOTE_Y} size={48}>
				six semaines : une seule est fermée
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

/* ═══════════════════════════════ DÉFINITION ═══════════════════════════════ */
export const Definition: React.FC = () => {
	const QUATRE = at('definition', 'quatre');
	const CAUSE = at('definition', 'cause');
	const CHRONIQUE = at('definition', 'chronique');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'DÉFINITION');
					pxCounter(g, 0, TOTAL);
					if (f >= QUATRE) banner(g, '4 À 6 SEM.', 268, PX.text);
					if (f >= CHRONIQUE) banner(g, 'CHRONIQUE', 230);
				}}
				draw={(g, f) => {
					twoWounds(g, f, 1);
					check(g, 36, 206);
					label(g, f, CAUSE, 1e9, 'SELON SA\nCAUSE', 100, 70, 134, 136);
				}}
			/>
			<Note at={QUATRE - 2} y={NOTE_Y} size={46}>
				pas fermée en 4 à 6 semaines
			</Note>
		</AbsoluteFill>
	);
};

/** Globules blancs en grand nombre : l'inflammation ne s'arrête pas. */
const inflammation = (g: Px, s: SectionState, f: number) => {
	for (let i = 0; i < 14; i++) {
		const x = SEC.cx - 36 + ((i * 23) % 72) + Math.round(Math.sin(f / 5 + i) * 2);
		const y = secY(x, 0.5 + ((i * 17) % 40) / 100, s);
		g.disk(x, y, 3, PX.text);
		g.rect(x - 1, y - 1, 2, 2, PX.pink);
	}
};

/* ═══════════════════════════════ 1 · BLOQUÉE ═══════════════════════════════ */
export const Bloquee: React.FC = () => {
	const BLOQUEE = at('bloquee', 'bloquee');
	const INFLAM = at('bloquee', "l'inflammation");
	const BOURGEON = at('bloquee', 'bourgeon');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, f < 14 ? 'SOUS LA PEAU' : 'BLOQUÉE', f < 14);
					pxCounter(g, 1, TOTAL, f < 6);
				}}
				draw={(g, f) => {
					const s = sec(f, {pulse: true});
					if (f < 14) {
						twoWounds(g, f, 1);
						pxReveal(g, sectionLayer(s), ramp(f, 0, 14), 134, 160);
						return;
					}
					pxSacrumSection(g, s);
					if (f >= INFLAM) inflammation(g, s, f);
					label(g, f, BLOQUEE, INFLAM, 'BLOQUÉE\nAU DÉBUT', 6, 176, SEC.cx - 20, secY(SEC.cx - 20, 0.8, s), PX.pink);
					label(g, f, INFLAM, BOURGEON, "L'INFLAMMATION\nCONTINUE", 6, 176, SEC.cx - 24, secY(SEC.cx - 24, 0.7, s), PX.pink);
					label(g, f, BOURGEON, 1e9, 'PAS DE\nBOURGEON', 112, 236, SEC.cx + 14, secY(SEC.cx + 14, 0.6, s));
				}}
			/>
			<Note at={INFLAM - 2} y={NOTE_Y} size={44}>
				l'inflammation ne s'arrête pas
			</Note>
			<Sfx name="whoosh" at={0} volume={0.18} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · UNE CAUSE SOUS LA PLAIE ═══════════════════════════════ */
export const Causes: React.FC = () => {
	const APPUI = at('causes', "l'appui");
	const SANG = at('causes', 'sang');
	const DIABETE = at('causes', 'diabete');
	const flow = (f: number) => (f >= SANG && f < DIABETE - 4 ? 0.15 : 0.7);
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'LA CAUSE');
					pxCounter(g, 2, TOTAL, f < 6);
					if (f >= APPUI) banner(g, f < SANG ? 'APPUI' : f < DIABETE - 4 ? 'CIRCULATION' : 'DIABÈTE', 40);
				}}
				draw={(g, f) => {
					const press = f >= APPUI && f < SANG - 4;
					const s = sec(f, {comp: press ? 1 : 0, arrows: press ? 1 : 0, mattress: press, o2: flow(f)}, flow(f));
					pxSacrumSection(g, s);
					// diabète : sucre en trop dans les vaisseaux
					if (f >= DIABETE - 4) for (let i = 0; i < 26; i++) { const x = (i * 29 + Math.floor(f / 2.5) * 2) % 180; g.rect(x, secY(x, SEC_D.art, s) - 1, 2, 2, PX.text); }
					label(g, f, APPUI, SANG - 4, "L'ESCARRE", 112, 92, SEC.cx + 6, secY(SEC.cx + 6, 0.02, s));
					label(g, f, SANG - 4, DIABETE - 4, "L'ULCÈRE", 6, 210, 40, secY(40, SEC_D.art, s), PX.pink);
					label(g, f, DIABETE - 4, 1e9, 'LE PIED', 112, 92, 140, secY(140, SEC_D.art, s));
				}}
			/>
			<Note at={APPUI - 2} y={NOTE_Y} size={46}>
				une cause sous la plaie
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · LES FREINS ═══════════════════════════════ */
export const Freins: React.FC = () => {
	const DENUT = at('freins', 'denutrition');
	const INFECTION = at('freins', "l'infection");
	const TABAC = at('freins', 'tabac');
	const PROTEINES = at('freins', 'proteines');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'LES FREINS');
					pxCounter(g, 3, TOTAL, f < 6);
					const rows: [string, number][] = [
						['DÉNUTRITION', DENUT],
						['INFECTION', INFECTION],
						['TABAC', TABAC],
					];
					rows.forEach(([t, w], i) => {
						if (f < w) return;
						const y = 40 + i * 28;
						g.rect(58, y, 118, 22, PX.panel);
						g.box(58, y, 118, 22, PX.pink);
						g.textS(t, 64, y + 7, PX.text);
						pxCross(g, 156, y + 4, 170, y + 18, 1);
					});
					if (f >= PROTEINES) {
						g.rect(96, 130, 82, 27, PX.panel);
						pxGauge(g, 'PROTÉINES', 100, 133, 74, 0.12, 'low', f, true);
					}
				}}
				draw={(g, f) => {
					const s = sec(f, {pulse: true});
					pxSacrumSection(g, s);
					if (f >= INFECTION) for (let i = 0; i < 20; i++) { const x = SEC.cx - 20 + ((i * 37) % 40); g.rect(x, secY(x, 0.9 - ((i * 13) % 30) / 100, s), 3, 2, PX.pink); }
				}}
			/>
			<Note at={DENUT - 2} to={PROTEINES - 4} y={NOTE_Y} size={44}>
				dénutrition, infection, tabac
			</Note>
			<Note at={PROTEINES - 2} y={NOTE_Y} size={44} tone={LPI.pink}>
				sans protéines, pas de quoi réparer
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const CAUSE = at('fin', 'cause');
	const PROCH = at('fin', 'derniere');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'À RETENIR');
					pxCounter(g, 3, TOTAL);
					if (f >= CAUSE && f < PROCH - 4) banner(g, 'LA CAUSE', 40);
				}}
				draw={(g, f) => twoWounds(g, f, 1)}
			/>
			<Note at={CAUSE - 2} to={PROCH - 4} y={NOTE_Y} size={46} tone={LPI.blue}>
				on soigne la cause, pas que le pansement
			</Note>
			<PixelNext t0={PROCH}>Dernière vidéo : le score de Braden</PixelNext>
		</AbsoluteFill>
	);
};

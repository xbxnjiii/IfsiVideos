// « Pied diabétique : il ne sent rien » (n° 109, série « Les plaies » en pixel 8-bit, 5/10). Accroche : image 0 = le
// pied dans sa chaussure vu en transparence, un caillou sous l'avant du pied, « JOUR 1 → 3 », jauge DOULEUR à zéro ;
// sur « amputation », le scanner ouvre la coupe de la plante du pied (os du pied en haut, graisse, peau, semelle et
// caillou en bas). 1 les nerfs s'éteignent (le sucre en trop), 2 la corne puis la plaie qui se creuse sans douleur,
// 3 moins de sang (guérit mal, s'infecte vite) ; le bon réflexe (miroir, chaussures, jamais pieds nus) ; fin.
// Sources : HAS 2007 et IWGDF 2023 (prévention du pied diabétique : neuropathie, artériopathie, appui ; inspection
// quotidienne des pieds avec un miroir, inspection des chaussures, ne pas marcher pieds nus, consulter à la moindre
// plaie) ; le pied diabétique est la première cause d'amputation non traumatique (HAS).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Stamp} from '../../brand/kit';
import {flowPhase, PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxGauge, pxTag} from '../../brand/pixel';
import {FOOT_PT, pxReveal, pxSacrumSection, pxShoeFoot, SEC, SEC_D, SECTION_DEFAULT, SectionState, secY} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp, sectionLayer} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
/** La plante du pied en coupe : os du pied en haut, la peau appuie sur la semelle, le caillou dessous. */
const SOLE: SectionState = {...SECTION_DEFAULT, comp: 1, mattress: false, insole: true, pebble: 1, lesion: 0, rougeur: 0.3, o2: 0.8, nerve: 1, arrows: 1};
const sole = (f: number, more: Partial<SectionState>, speed = 0.8): SectionState => ({...SOLE, f, phase: flowPhase(() => speed, f), ...more});

/** Jauge « DOULEUR » (vide : il ne sent rien) en haut à droite. */
const pain = (g: Px, f: number, v: number, y = 32) => {
	g.rect(120, y - 3, 58, 27, PX.panel);
	pxGauge(g, 'DOULEUR', 123, y, 52, v, 'low', f);
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const CAILLOU = at('intro', 'caillou');
	const TROIS = at('intro', 'trois');
	const SENT = at('intro', 'sent');
	const AMPUT = at('intro', "l'amputation");
	const IN = AMPUT - 14;
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					if (f < IN) pxBubble(g, 'PIED DIABÉTIQUE', 'IL NE SENT RIEN ?', Infinity, 30, 13);
					else pxTag(g, 'SOUS LE PIED', true);
					pxCounter(g, 0, TOTAL);
					if (f >= SENT) pain(g, f, 0.02, f < IN ? 98 : 32);
					if (f >= TROIS && f < IN) banner(g, `JOUR ${f < TROIS + 8 ? 1 : f < TROIS + 16 ? 2 : 3}`, 64, PX.text);
				}}
				draw={(g, f) => {
					const s = sole(f, {nerve: 0.25, callus: 1, crater: 0.3, bed: PX.fibrin});
					pxShoeFoot(g, f, {pebble: 1, rays: f >= CAILLOU ? 1 : 0});
					label(g, f, CAILLOU, IN, 'UN CAILLOU', 98, 290, FOOT_PT.x, FOOT_PT.y + 2);
					if (f >= IN) pxReveal(g, sectionLayer(s), ramp(f, IN, IN + 12), FOOT_PT.x, FOOT_PT.y);
				}}
			/>
			<Note at={SENT - 2} to={AMPUT - 4} y={NOTE_Y} size={48}>
				trois jours… et il ne sent rien
			</Note>
			<Note at={AMPUT - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				une petite plaie… jusqu'à l'amputation
			</Note>
			<Sfx name="whoosh" at={IN} volume={0.2} />
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · LES NERFS ═══════════════════════════════ */
export const Nerfs: React.FC = () => {
	const SUCRE = at('nerfs', 'sucre');
	const NERFS = at('nerfs', 'nerfs');
	const DOULEUR = at('nerfs', 'douleur');
	const CAILLOU = at('nerfs', 'caillou');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'SOUS LE PIED');
					pxCounter(g, 1, TOTAL, f < 6);
					if (f >= DOULEUR) pain(g, f, 0.6 * (1 - ramp(f, DOULEUR, DOULEUR + 14)));
				}}
				draw={(g, f) => {
					const s = sole(f, {nerve: 1 - 0.85 * ramp(f, NERFS, NERFS + 40), callus: 0.3});
					pxSacrumSection(g, s);
					// le sucre en trop : petits cristaux blancs dans le sang des vaisseaux
					if (f >= SUCRE) for (let i = 0; i < 26; i++) { const x = (i * 29 + Math.floor(f / 2.5) * 2) % 180; g.rect(x, secY(x, SEC_D.art, s) - 1, 2, 2, PX.text); }
					label(g, f, SUCRE, NERFS, 'TROP DE\nSUCRE', 104, 92, 140, secY(140, SEC_D.art, s));
					label(g, f, NERFS, 1e9, 'LE NERF\nS’ÉTEINT', 6, 176, 40, secY(40, 0.5, s) + 2, PX.pink);
					label(g, f, CAILLOU, 1e9, 'CAILLOU', 112, 300, SEC.cx + 8, secY(SEC.cx, 1, s) + 6);
				}}
			/>
			<Note at={NERFS - 2} to={DOULEUR - 4} y={NOTE_Y} size={46}>
				le sucre abîme les petits nerfs
			</Note>
			<Note at={DOULEUR - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				plus de douleur pour prévenir
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · LA PLAIE SANS DOULEUR ═══════════════════════════════ */
export const Plaie: React.FC = () => {
	const APPUIE = at('plaie', 'appuie');
	const CORNE = at('plaie', 'corne');
	const CREUSE = at('plaie', 'creuse');
	const MAL = at('plaie', 'mal');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'SOUS LE PIED');
					pxCounter(g, 2, TOTAL, f < 6);
					pain(g, f, 0.02);
				}}
				draw={(g, f) => {
					const s = sole(f, {nerve: 0.15, callus: 0.3 + 0.7 * ramp(f, CORNE - 4, CORNE + 12), crater: 0.42 * ramp(f, CREUSE - 10, CREUSE + 20), bed: PX.fibrin, rougeur: 0.6, arrows: f >= APPUIE ? 1 : 0});
					pxSacrumSection(g, s);
					label(g, f, CORNE, CREUSE, 'LA CORNE', 104, 300, SEC.cx + 20, secY(SEC.cx + 20, 1, s) + 3);
					label(g, f, CREUSE, 1e9, 'UNE PLAIE\nSE CREUSE', 6, 176, SEC.cx - 14, secY(SEC.cx - 14, 0.8, s), PX.pink);
				}}
			/>
			<Note at={APPUIE - 2} to={CREUSE - 4} y={NOTE_Y} size={46}>
				ça appuie toujours au même endroit
			</Note>
			<Note at={CREUSE - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				une plaie… qui ne fait pas mal
			</Note>
			<Stamp at={MAL + 2} x={620} y={1000} text="0 DOULEUR" size={60} />
			<Sfx name="stamp" at={MAL + 2} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · MOINS DE SANG ═══════════════════════════════ */
export const Sang: React.FC = () => {
	const ARTERES = at('sang', 'arteres');
	const MOINS = at('sang', 'moins');
	const INFECTE = at('sang', "s'infecte");
	const flow = (f: number) => 0.8 - 0.65 * ramp(f, MOINS, MOINS + 14);
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'SOUS LE PIED');
					pxCounter(g, 3, TOTAL, f < 6);
					if (f >= MOINS) {
						g.rect(120, 29, 58, 27, PX.panel);
						pxGauge(g, 'SANG', 123, 32, 52, flow(f), 'low', f, true);
					}
				}}
				draw={(g, f) => {
					const s = sole(f, {nerve: 0.15, callus: 1, crater: 0.42, bed: PX.fibrin, rougeur: 0.5, o2: flow(f), phase: flowPhase(flow, f)});
					pxSacrumSection(g, s);
					// microbes qui se multiplient dans la plaie
					const n = Math.round(30 * ramp(f, INFECTE - 4, INFECTE + 30));
					for (let i = 0; i < n; i++) {
						const x = SEC.cx - 18 + ((i * 37) % 36);
						const y = secY(x, 0.9 - ((i * 13) % 30) / 100, s);
						g.rect(x, y, 3, 2, PX.pink);
						g.set(x + 1, y - 1, PX.text);
					}
					label(g, f, ARTERES, INFECTE, 'ARTÈRES\nABÎMÉES', 104, 92, 150, secY(150, SEC_D.deep, s));
					label(g, f, INFECTE, 1e9, 'ELLE\nS’INFECTE', 6, 176, SEC.cx - 12, secY(SEC.cx - 12, 0.86, s), PX.pink);
				}}
			/>
			<Note at={MOINS - 2} to={INFECTE - 4} y={NOTE_Y} size={46}>
				moins de sang : elle guérit mal
			</Note>
			<Note at={INFECTE - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				et elle s'infecte vite
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ LE BON RÉFLEXE ═══════════════════════════════ */
/** Miroir à main, chaussure retournée d'où tombe un caillou, pied nu barré (dehors, clair). */
const drawReflexes = (g: Px, f: number, a: number, b: number, c: number) => {
	g.rect(0, 0, 180, 320, LPI.paper);
	for (let y = 0; y < 320; y += 22) g.rect(0, y, 180, 1, LPI.sky);
	const card = (y: number, k: number, title: string) => {
		if (k <= 0) return false;
		g.rect(8, y, 164, 74, LPI.sky);
		g.box(8, y, 164, 74, LPI.navy);
		g.textS(title, 84, y + 8, LPI.navy);
		return true;
	};
	if (card(28, a, 'TOUS LES')) {
		g.textS('JOURS', 84, 46, LPI.navy);
		g.textS('+ MIROIR', 84, 64, PX.granu);
		// miroir à main : cadre, reflet du dessous du pied
		g.disk(42, 62, 24, LPI.navy);
		g.disk(42, 62, 21, LPI.paper);
		g.disk(44, 64, 15, PX.epi);
		g.rect(38, 84, 8, 18, LPI.navy);
	}
	if (card(116, b, 'VÉRIFIER')) {
		g.textS('LA', 84, 134, LPI.navy);
		g.textS('CHAUSSURE', 84, 152, PX.granu);
		// chaussure renversée, un caillou tombe
		g.rect(16, 144, 54, 18, LPI.blue);
		g.box(16, 144, 54, 18, LPI.navy);
		g.rect(14, 162, 58, 6, LPI.paper);
		g.box(14, 162, 58, 6, LPI.navy);
		for (let i = 0; i < 3; i++) g.rect(40 + i * 8, 148, 6, 2, LPI.pink);
		const py = 172 + ((Math.floor(f / 2.5) * 2) % 16);
		g.disk(40, py, 4, LPI.navy);
	}
	if (card(204, c, 'JAMAIS')) {
		g.textS('PIEDS', 84, 222, LPI.navy);
		g.textS('NUS', 84, 240, PX.granu);
		// pied nu barré
		for (let x = 18; x < 66; x++) g.rect(x, 236 - Math.round((x - 18) * 0.25), 1, 18 + Math.round((x - 18) * 0.25), PX.epi);
		for (let i = 0; i < 5; i++) g.disk(64 + (i % 2), 232 + i * 5, 3, PX.epi);
		pxCross(g, 14, 214, 74, 270, c);
	}
};

export const Geste: React.FC = () => {
	const REGARDER = at('geste', 'regarder');
	const MIROIR = at('geste', 'miroir');
	const CHAUSSURES = at('geste', 'chaussures');
	const NUS = at('geste', 'nus');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'BON RÉFLEXE');
					pxCounter(g, 3, TOTAL);
				}}
				draw={(g, f) => drawReflexes(g, f, ramp(f, REGARDER - 4, REGARDER + 2), ramp(f, CHAUSSURES - 6, CHAUSSURES), ramp(f, NUS - 8, NUS + 2))}
			/>
			<Note at={MIROIR - 2} y={NOTE_Y} size={44}>
				regarder ses pieds, même dessous
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const PLAIE = at('fin', 'plaie');
	const CONSULTE = at('fin', 'consulte');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LA MOINDRE PLAIE');
					pxCounter(g, 3, TOTAL);
					if (f >= CONSULTE && f < PROCH - 4) banner(g, 'ON CONSULTE', 140);
				}}
				draw={(g, f) => {
					pxShoeFoot(g, f, {pebble: 0, rays: 0});
					label(g, f, PLAIE, 1e9, 'LA MOINDRE\nPLAIE ?', 96, 290, FOOT_PT.x, FOOT_PT.y - 6, PX.pink);
				}}
			/>
			<PixelNext t0={PROCH}>Ulcère veineux ou artériel ?</PixelNext>
		</AbsoluteFill>
	);
};

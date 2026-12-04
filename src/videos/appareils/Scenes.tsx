// « Les appareils et systèmes » (n° 121, format pixel plein cadre), demandé : « maintenant fais la vidéo sur les appareils
// et systèmes » (suite de la cellule n° 104, des tissus n° 119 et des organes n° 120). Accroche : « Pouls, respiration,
// conscience, transit, diurèse : chaque surveillance infirmière regarde un appareil du corps. Tu sais lesquels ? » (image 0 :
// le corps éteint, « ? » roses sur les 5 appareils, bulle « 5 SURVEILLANCES / QUEL APPAREIL ? » ; chaque appareil s'allume
// au mot de sa surveillance). Puis la définition (plusieurs organes pour une grande fonction ; 11 appareils), et pour
// chacun des 5 : le corps (l'appareil allumé), sa planche avec ses organes nommés au mot, puis sa surveillance en bandeau :
// cardiovasculaire (pouls, tension), respiratoire (FR, saturation), nerveux (conscience), digestif (transit), urinaire
// (diurèse) ; fin = circuler, respirer, commander, digérer, éliminer, boucle.
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines (11 systèmes : tégumentaire, osseux, musculaire, nerveux,
// endocrinien, cardiovasculaire, lymphatique / immunitaire, respiratoire, digestif, urinaire, génital).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {blit, Pt, ShotBeat, ShotScene} from '../../brand/pixelanat';
import * as B from '../../brand/pixelbody';
import {NOTE_Y} from '../../brand/pixelshow';
import {at} from './timeline';

const TOTAL = 5;
const only = (draw: (g: Px, f: number) => void) => (g: Px, f: number) => draw(g, f);

/* ═══════════════════════════════ LE CORPS ENTIER (accroche et fin) ═══════════════════════════════ */

const DY = 38; // le corps descend sous la bulle
const SYS: {k: B.BodyPart; a: Pt}[] = [
	{k: 'coeur', a: [96, 118]},
	{k: 'respi', a: [70, 120]},
	{k: 'nerveux', a: [90, 46]},
	{k: 'digestif', a: [90, 172]},
	{k: 'urinaire', a: [104, 147]},
];
const NAMES = ['CARDIO', 'RESPIRATOIRE', 'NERVEUX', 'DIGESTIF', 'URINAIRE'];

const BodyScene: React.FC<{scene: 'intro' | 'fin'; words: string[]; l1: string; l2: string; done?: boolean; notes?: string[]; children?: React.ReactNode}> = ({scene, words, l1, l2, done, children}) => {
	const ts = words.map((w) => at(scene, w));
	const lit = (f: number) => SYS.filter((_, i) => f >= ts[i] - 3).map((s) => s.k);
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => {
					const o = new Px(180, 320);
					o.fill(PX.bg);
					const l = lit(f);
					B.drawOrganism(o, f, l.length === 5 ? null : l);
					blit(g, o, 0, 26, 180, 294, 0, 26 + DY, 1);
				}}
				hud={(g, f) => {
					SYS.forEach((s, i) => {
						if (f >= ts[i] - 3) return;
						const [x, y] = [s.a[0], s.a[1] + DY];
						const p = Math.floor(f / 6 + i) % 2;
						g.rect(x - 4 - p, y - 5 - p, 9 + 2 * p, 11 + 2 * p, PX.bg);
						g.rect(x - 3 - p, y - 4 - p, 7 + 2 * p, 9 + 2 * p, PX.pink);
						g.textS('?', x - 3, y - 3, PX.text);
					});
					if (done) pxTag(g, 'COMPLET');
					pxBubble(g, l1, l2, Infinity, 30, 13);
					pxCounter(g, done ? 5 : 0, TOTAL);
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

export const Hook: React.FC = () => (
	<BodyScene scene="intro" words={['pouls', 'respiration', 'conscience', 'transit', 'diurese']} l1="5 SURVEILLANCES" l2="QUEL APPAREIL ?">
		<Note at={at('intro', 'chaque') - 4} y={NOTE_Y} size={46}>
			1 surveillance = 1 appareil
		</Note>
	</BodyScene>
);

/** Dernière image = image 0 de l'accroche (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ DÉFINITION ═══════════════════════════════ */

export const Definition: React.FC = () => {
	const t = (w: string) => at('definition', w);
	const t0 = t('organes');
	const step = Math.max(6, Math.floor((t('fonction') - t0) / 5));
	const ORDER: B.BodyPart[] = ['coeur', 'respi', 'nerveux', 'digestif', 'urinaire'];
	const beats: ShotBeat<B.BodyPart>[] = [
		{t: 0, shot: 0},
		...ORDER.map((k, i) => ({t: t0 + i * step, shot: 0, lit: [k]})),
		{t: t('onze'), shot: 0, banner: '11 APPAREILS'},
		{t: t('cinq'), shot: 0, banner: '5 À SURVEILLER'},
	];
	return (
		<ShotScene n={0} total={TOTAL} tag="UN APPAREIL" shots={[{draw: B.drawOrganism}]} beats={beats}>
			<Note at={t('plusieurs') - 4} to={t('onze') - 6} y={NOTE_Y} size={46}>
				des organes qui travaillent ensemble
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ LES 5 APPAREILS ═══════════════════════════════ */

type L = {w: string; text: string; a: Pt; b: Pt};
const System = <K extends string>({scene, n, k, draw, labels, organ, watch}: {scene: string; n: number; k: B.BodyPart; draw: (g: Px, f: number, l: K[] | null) => void; labels: L[]; organ: string; watch: string}) => {
	const t = (w: string) => at(scene as never, w);
	const ls = labels.map((l) => ({t: t(l.w), text: l.text, a: l.a, b: l.b}));
	const beats: ShotBeat<K>[] = [
		{t: 0, shot: 0, lit: [k as never]},
		...ls.map((l, i) => ({t: l.t, shot: 1, iris: i === 0 ? ls[0].a : undefined, labels: ls.slice(0, i + 1)})),
		{t: t('surveilles'), shot: 1, banner: watch},
	];
	void organ;
	return <ShotScene n={n} total={TOTAL} tag={NAMES[n - 1]} shots={[{tag: 'OÙ ?', draw: (g, f) => B.drawOrganism(g, f, [k])}, {draw}]} beats={beats} />;
};

export const Cardio: React.FC = () => {
	const C = B.CARDIO_P;
	return (
		<System<B.CardioPart>
			scene="cardio"
			n={1}
			k="coeur"
			organ="cœur"
			draw={B.drawCardio}
			labels={[
				{w: 'cœur', text: 'CŒUR', a: C.coeur, b: [114, 76]},
				{w: 'arteres', text: 'ARTÈRES', a: C.art, b: [8, 232]},
				{w: 'veines', text: 'VEINES', a: C.vein, b: [118, 232]},
			]}
			watch="POULS ET TENSION"
		/>
	);
};

export const Respi: React.FC = () => {
	const R = B.RESP_P;
	return (
		<System
			scene="respi"
			n={2}
			k="respi"
			organ="trachée"
			draw={only(B.drawRespiratory)}
			labels={[
				{w: 'trachee', text: 'TRACHÉE', a: R.trachee, b: [108, 52]},
				{w: 'bronches', text: 'BRONCHES', a: [74, 120], b: [4, 70]},
				{w: 'poumons', text: 'POUMONS', a: R.poumons, b: [6, 220]},
			]}
			watch="FR ET SATURATION"
		/>
	);
};

export const Nerveux: React.FC = () => {
	const N = B.NERVOUS_P;
	return (
		<System
			scene="nerveux"
			n={3}
			k="nerveux"
			organ="cerveau"
			draw={only(B.drawNervous)}
			labels={[
				{w: 'cerveau', text: 'CERVEAU', a: N.cerveau, b: [18, 150]},
				{w: 'moelle', text: 'MOELLE', a: N.moelle, b: [16, 236]},
				{w: 'nerfs', text: 'NERFS', a: [140, 214], b: [128, 160]},
			]}
			watch="CONSCIENCE"
		/>
	);
};

export const Digestif: React.FC = () => {
	const D = B.DIG_P;
	return (
		<System
			scene="digestif"
			n={4}
			k="digestif"
			organ="estomac"
			draw={only(B.drawDigestive)}
			labels={[
				{w: "l'estomac", text: 'ESTOMAC', a: D.estomac, b: [114, 48]},
				{w: 'intestins', text: 'INTESTINS', a: D.intestin, b: [96, 266]},
				{w: 'foie', text: 'FOIE', a: D.foie, b: [14, 48]},
			]}
			watch="TRANSIT"
		/>
	);
};

export const Urinaire: React.FC = () => {
	const U = B.URI_P;
	return (
		<System
			scene="urinaire"
			n={5}
			k="urinaire"
			organ="reins"
			draw={only(B.drawUrinary)}
			labels={[
				{w: 'reins', text: 'REINS', a: U.reins, b: [8, 48]},
				{w: 'ureteres', text: 'URETÈRES', a: U.uretere, b: [2, 150]},
				{w: 'vessie', text: 'VESSIE', a: U.vessie, b: [124, 206]},
			]}
			watch="DIURÈSE"
		/>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => (
	<BodyScene
		scene="fin"
		words={['circuler', 'respirer', 'commander', 'digerer', 'eliminer']}
		l1="5 APPAREILS"
		l2="5 SURVEILLANCES"
		done
	>
		<Note at={at('fin', 'cinq') - 4} y={NOTE_Y} size={46}>
			1 appareil = 1 surveillance
		</Note>
	</BodyScene>
);

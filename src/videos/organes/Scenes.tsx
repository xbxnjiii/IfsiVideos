// « Les organes » (n° 120, format pixel plein cadre), demandé : « maintenant fais la vidéo sur les organes » (suite de la
// cellule n° 104 et des tissus n° 119). Accroche : le corps éteint, cinq « ? » sur les organes vitaux, bulle « 5 ORGANES
// VITAUX / TU SAIS OÙ ? » dès l'image 0 ; chaque organe s'allume et se nomme au mot. Puis l'organe = plusieurs tissus pour
// une mission (la paroi du cœur : muscle, conjonctif, épithélium, nerfs), et pour chacun des 5 : d'abord OÙ il est (le corps,
// caméra sur l'organe, le reste éteint), puis À QUOI il sert (sa planche détaillée) : cerveau (crâne, commande, moelle,
// nerfs), cœur (entre les poumons, un peu à gauche, pompe), poumons (cage thoracique, diaphragme, O2 entre, CO2 sort), foie
// (en haut à droite du ventre, sous les côtes : à gauche de l'écran ; nettoie le sang, stocke le sucre, bile), reins (dans
// le dos, de chaque côté de la colonne ; filtrent, urine → vessie) ; fin = les 5 nommés au mot, boucle.
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines ; Netter, Atlas d'anatomie humaine.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {blit, callout, Pt, ShotBeat, ShotScene} from '../../brand/pixelanat';
import * as B from '../../brand/pixelbody';
import {NOTE_Y} from '../../brand/pixelshow';
import {at} from './timeline';

const TOTAL = 5;
const only = (draw: (g: Px, f: number) => void) => (g: Px, f: number) => draw(g, f);

/* ═══════════════════════════════ LE CORPS ENTIER (accroche et fin) ═══════════════════════════════ */

const DY = 38; // le corps descend sous la bulle
type Vital = {k: B.BodyPart; name: string; a: Pt; b: Pt};
const VITAL: Vital[] = [
	{k: 'nerveux', name: 'CERVEAU', a: [90, 46], b: [118, 66]},
	{k: 'coeur', name: 'CŒUR', a: [96, 120], b: [128, 142]},
	{k: 'respi', name: 'POUMONS', a: [72, 120], b: [2, 136]},
	{k: 'digestif', name: 'FOIE', a: [72, 148], b: [4, 196]},
	{k: 'urinaire', name: 'REINS', a: [103, 147], b: [128, 196]},
];
/** Le corps, organes éteints sauf ceux de `lit`. */
const body = (g: Px, f: number, lit: B.BodyPart[]) => {
	const o = new Px(180, 320);
	o.fill(PX.bg);
	B.drawOrganism(o, f, lit.length === 5 ? null : lit);
	blit(g, o, 0, 26, 180, 294, 0, 26 + DY, 1);
};
/** « ? » sur les organes pas encore nommés, nom à côté des autres (calque HUD). */
const marks = (g: Px, f: number, named: (number | undefined)[]) =>
	VITAL.forEach((v, i) => {
		const [x, y] = [v.a[0], v.a[1] + DY];
		const n = named[i];
		if (n === undefined) {
			const p = Math.floor(f / 6 + i) % 2;
			g.rect(x - 4 - p, y - 5 - p, 9 + 2 * p, 11 + 2 * p, PX.bg);
			g.rect(x - 3 - p, y - 4 - p, 7 + 2 * p, 9 + 2 * p, PX.pink);
			g.textS('?', x - 3, y - 3, PX.text);
		} else callout(g, f, n, v.name, x, y, v.b[0], v.b[1] + DY);
	});
/** Accroche et fin : le corps, les 5 organes nommés au mot. */
const BodyScene: React.FC<{scene: 'intro' | 'fin'; l2: string; done?: boolean; children?: React.ReactNode}> = ({scene, l2, done, children}) => {
	const ts = ['cerveau', 'cœur', 'poumons', 'foie', 'reins'].map((w) => at(scene, w));
	const named = (f: number) => ts.map((t) => (f >= t - 3 ? t : undefined));
	const lit = (f: number) => VITAL.filter((_, i) => f >= ts[i] - 3).map((v) => v.k);
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => body(g, f, lit(f))}
				hud={(g, f) => {
					marks(g, f, named(f));
					if (done) pxTag(g, 'COMPLET');
					pxBubble(g, '5 ORGANES VITAUX', l2, Infinity, 30, 13);
					pxCounter(g, done ? 5 : 0, TOTAL);
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

export const Hook: React.FC = () => (
	<BodyScene scene="intro" l2="TU SAIS OÙ ?">
		<Note at={at('intro', 'sans') - 4} y={NOTE_Y} size={46}>
			impossible de vivre sans eux
		</Note>
	</BodyScene>
);

/** Dernière image = image 0 de l'accroche (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ UN ORGANE = PLUSIEURS TISSUS ═══════════════════════════════ */

export const Organe: React.FC = () => {
	const t = (w: string) => at('organe', w);
	const W = B.WALL_P;
	const beats: ShotBeat<B.WallPart>[] = [
		{t: 0, shot: 0, labels: [{t: 8, text: 'LE CŒUR =\nUN ORGANE', a: B.HEART_P.heart, b: [10, 236]}]},
		{t: t('paroi'), shot: 1, iris: B.HEART_P.wall},
		{t: t('muscle'), shot: 1, lit: ['myo'], labels: [{t: t('muscle'), text: 'MUSCLE', a: W.myo, b: [96, 40]}]},
		{t: t('conjonctif'), shot: 1, lit: ['peri'], labels: [{t: t('conjonctif'), text: 'CONJONCTIF', a: W.peri, b: [64, 112]}]},
		{t: t('epithelium'), shot: 1, lit: ['endo'], labels: [{t: t('epithelium'), text: 'ÉPITHÉLIUM', a: W.endo, b: [74, 150]}]},
		{t: t('nerfs'), shot: 1, lit: ['nerf'], labels: [{t: t('nerfs'), text: 'NERFS', a: W.nerf, b: [14, 150]}]},
	];
	return (
		<ShotScene n={0} total={TOTAL} tag="UN ORGANE" shots={[{tag: 'LE CŒUR', draw: (g, f) => B.drawHeart(g, f)}, {tag: 'SA PAROI', draw: B.drawWall}]} beats={beats}>
			<Note at={t('plusieurs') - 4} to={t('paroi') - 6} y={NOTE_Y} size={46}>
				plusieurs tissus, une mission
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ LES 5 ORGANES VITAUX ═══════════════════════════════ */

type L = {t: number; text: string; a: Pt; b: Pt};
const where = (k: B.BodyPart, z: {s: number; x: number; y: number}, label: L): ShotBeat<B.BodyPart>[] => [
	{t: 0, shot: 0, lit: [k]},
	{t: label.t, shot: 0, lit: [k], z, labels: [label]},
];

export const Cerveau: React.FC = () => {
	const t = (w: string) => at('cerveau', w);
	const N = B.NERVOUS_P;
	const cerv = {t: t('commande'), text: 'CERVEAU', a: N.cerveau, b: [18, 150] as Pt};
	const beats: ShotBeat<B.BodyPart>[] = [
		...where('nerveux', {s: 2.4, x: 90, y: 46}, {t: t('crane'), text: 'DANS LE\nCRÂNE', a: [90, 44], b: [104, 76]}),
		{t: t('recoit'), shot: 1, iris: N.cerveau},
		{t: t('commande'), shot: 1, labels: [cerv]},
		{t: t('moelle'), shot: 1, labels: [cerv, {t: t('moelle'), text: 'MOELLE\nÉPINIÈRE', a: N.moelle, b: [16, 236]}]},
	];
	return (
		<ShotScene n={1} total={TOTAL} tag="1 CERVEAU" shots={[{tag: 'OÙ ?', draw: B.drawOrganism}, {tag: 'À QUOI ?', draw: only(B.drawNervous)}]} beats={beats}>
			<Note at={t('commande') - 4} y={NOTE_Y} size={46}>
				il reçoit et il commande
			</Note>
		</ShotScene>
	);
};

export const Coeur: React.FC = () => {
	const t = (w: string) => at('coeur', w);
	const beats: ShotBeat<B.BodyPart>[] = [
		...where('coeur', {s: 2.8, x: 94, y: 118}, {t: t('poumons'), text: 'ENTRE LES\nPOUMONS', a: [94, 118], b: [8, 160]}),
		{t: t('pompe'), shot: 1, iris: B.HEART_P.heart, labels: [{t: t('pompe'), text: 'UNE POMPE', a: B.HEART_P.heart, b: [10, 236]}]},
	];
	return (
		<ShotScene n={2} total={TOTAL} tag="2 CŒUR" shots={[{tag: 'OÙ ?', draw: B.drawOrganism}, {tag: 'À QUOI ?', draw: (g, f) => B.drawHeart(g, f)}]} beats={beats}>
			<Note at={t('gauche') - 4} to={t('pompe') - 6} y={NOTE_Y} size={46}>
				un peu à gauche
			</Note>
			<Note at={t('sang') - 4} y={NOTE_Y} size={46}>
				le sang dans tout le corps
			</Note>
		</ShotScene>
	);
};

export const Poumons: React.FC = () => {
	const t = (w: string) => at('poumons', w);
	const R = B.RESP_P;
	const o2 = {t: t("l'oxygene"), text: 'OXYGÈNE\nDANS LE SANG', a: R.poumons, b: [6, 256] as Pt};
	const beats: ShotBeat<B.BodyPart>[] = [
		{t: 0, shot: 0, lit: ['respi']},
		{t: t('cage'), shot: 0, lit: ['respi'], z: {s: 2.2, x: 90, y: 118}, labels: [{t: t('cage'), text: 'CAGE\nTHORACIQUE', a: [70, 118], b: [4, 60]}]},
		{t: t('diaphragme'), shot: 0, lit: ['respi'], z: {s: 2.2, x: 90, y: 118}, labels: [{t: t('diaphragme'), text: 'DIAPHRAGME', a: [90, 139], b: [40, 204]}]},
		{t: t('entrer'), shot: 1, iris: R.poumons},
		{t: t("l'oxygene"), shot: 1, labels: [o2]},
		{t: t('sortir'), shot: 1, labels: [o2, {t: t('sortir'), text: 'CO2 DEHORS', a: R.trachee, b: [96, 52]}]},
	];
	return (
		<ShotScene n={3} total={TOTAL} tag="3 POUMONS" shots={[{tag: 'OÙ ?', draw: B.drawOrganism}, {tag: 'À QUOI ?', draw: only(B.drawRespiratory)}]} beats={beats}>
			<Note at={t('entrer') - 4} y={NOTE_Y} size={46}>
				l'oxygène entre, le CO₂ sort
			</Note>
		</ShotScene>
	);
};

export const Foie: React.FC = () => {
	const t = (w: string) => at('foie', w);
	const beats: ShotBeat<B.BodyPart>[] = [
		...where('digestif', {s: 2.6, x: 80, y: 146}, {t: t('droite'), text: 'SOUS LES\nCÔTES', a: [72, 147], b: [6, 186]}),
		{t: t('nettoie'), shot: 1, iris: B.DIG_P.foie, labels: [{t: t('nettoie'), text: 'LE FOIE', a: B.DIG_P.foie, b: [14, 48]}]},
	];
	return (
		<ShotScene n={4} total={TOTAL} tag="4 FOIE" shots={[{tag: 'OÙ ?', draw: B.drawOrganism}, {tag: 'À QUOI ?', draw: only(B.drawDigestive)}]} beats={beats}>
			<Note at={t('droite') - 4} to={t('nettoie') - 6} y={NOTE_Y} size={46}>
				sa droite = ta gauche à l'écran
			</Note>
			<Note at={t('nettoie') - 4} y={NOTE_Y} size={46}>
				nettoie · stocke · fait la bile
			</Note>
		</ShotScene>
	);
};

export const Reins: React.FC = () => {
	const t = (w: string) => at('reins', w);
	const U = B.URI_P;
	const rein = {t: t('filtrent'), text: 'REINS', a: U.reins, b: [8, 48] as Pt};
	const beats: ShotBeat<B.BodyPart>[] = [
		...where('urinaire', {s: 2.6, x: 90, y: 160}, {t: t('colonne'), text: 'DE CHAQUE CÔTÉ\nDE LA COLONNE', a: [102, 146], b: [40, 62]}),
		{t: t('filtrent'), shot: 1, iris: U.reins, labels: [rein]},
		{t: t('vessie'), shot: 1, labels: [rein, {t: t('vessie'), text: 'VESSIE', a: U.vessie, b: [124, 206]}]},
	];
	return (
		<ShotScene n={5} total={TOTAL} tag="5 REINS" shots={[{tag: 'OÙ ?', draw: B.drawOrganism}, {tag: 'À QUOI ?', draw: only(B.drawUrinary)}]} beats={beats}>
			<Note at={t('dos') - 4} to={t('filtrent') - 6} y={NOTE_Y} size={46}>
				dans le dos
			</Note>
			<Note at={t('filtrent') - 4} y={NOTE_Y} size={46}>
				ils filtrent le sang
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => <BodyScene scene="fin" l2="CHACUN À SA PLACE" done />;

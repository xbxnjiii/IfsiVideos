// « Les tissus » (n° 119, format pixel plein cadre), demandé : « comme la vidéo sur la cellule, la vidéo sur les tissus »
// (annoncée à la fin de la n° 104). Accroche : les 4 tissus en vignettes vivantes, noms cachés (« ? »), bulle « 4 TISSUS /
// TU LES CONNAIS ? » dès l'image 0 ; la peau, le cœur, le cerveau s'allument au mot. 1 · épithélial (épiderme : cellules
// serrées, sans vaisseaux, puis la muqueuse de l'intestin : microvillosités, cellules caliciformes, une glande) ;
// 2 · conjonctif (conjonctif lâche : fibroblaste, collagène, substance fondamentale ; puis graisse, cartilage, os, sang) ;
// 3 · musculaire (fibres qui se contractent, puis squelettique, cardiaque qui bat, lisse) ; 4 · nerveux (neurone, influx,
// cellules gliales) ; fin = les 4 vignettes nommées au mot, la dernière image rejoint la première (boucle).
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines (4 tissus fondamentaux) ; Young, Wheater's Functional
// Histology (épithéliums, conjonctifs, muscles, tissu nerveux).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {ShotBeat, ShotScene} from '../../brand/pixelanat';
import * as B from '../../brand/pixelbody';
import * as T from '../../brand/pixeltissue';
import {NOTE_Y} from '../../brand/pixelshow';
import {at} from './timeline';

const TOTAL = 4;
const only = (draw: (g: Px, f: number) => void) => (g: Px, f: number) => draw(g, f);

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

export const Hook: React.FC = () => {
	const t = (w: string) => at('intro', w);
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => {
					const lit: B.TissuePart[] | null = f >= t('quatre') - 3 ? null : f >= t('cerveau') - 3 ? ['nerv'] : f >= t('cœur') - 3 ? ['musc'] : f >= t('peau') - 3 ? ['epi'] : null;
					B.drawTissueGrid(g, f, lit, false, 18);
				}}
				hud={(g) => {
					pxBubble(g, '4 TISSUS', 'TU LES CONNAIS ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
				}}
			/>
			<Note at={t('reconnaitre') - 4} y={NOTE_Y} size={46}>
				au microscope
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

/* ═══════════════════════════════ 1 · ÉPITHÉLIAL ═══════════════════════════════ */

type EP = T.ColPart;
export const Epithelial: React.FC = () => {
	const t = (w: string) => at('epithelial', w);
	const serre = {t: t('serrees'), text: 'CELLULES\nSERRÉES', a: B.EPI_P.basal, b: [10, 214] as [number, number]};
	const vx = {t: t('vaisseaux'), text: 'SANS\nVAISSEAUX', a: [128, 150] as [number, number], b: [100, 100] as [number, number]};
	const beats: ShotBeat<EP>[] = [
		{t: 0, shot: 0},
		{t: t('serrees'), shot: 0, labels: [serre]},
		{t: t('vaisseaux'), shot: 0, labels: [serre, vx]},
		{t: t('peau'), shot: 0, labels: [{t: t('peau'), text: 'LA PEAU', a: B.EPI_P.surface, b: [100, 44]}]},
		{t: t('tapisse'), shot: 1},
		{t: t('organes'), shot: 1, lit: ['cells', 'micro', 'calici'], labels: [{t: t('organes'), text: 'MUQUEUSE\nINTESTIN', a: T.COL_P.cells, b: [4, 196]}]},
		{t: t('glandes'), shot: 1, lit: ['glande'], labels: [{t: t('glandes'), text: 'GLANDE', a: T.COL_P.glande, b: [30, 214]}]},
	];
	return (
		<ShotScene n={1} total={TOTAL} tag="1 ÉPITHÉLIAL" shots={[{tag: 'LA PEAU', draw: only(B.drawEpithelium)}, {tag: 'LA MUQUEUSE', draw: T.drawColumnar}]} beats={beats}>
			<Note at={t('serrees') - 4} to={t('vaisseaux') - 6} y={NOTE_Y} size={46}>
				collées les unes aux autres
			</Note>
			<Note at={t('vaisseaux') - 4} to={t('recouvre') - 6} y={NOTE_Y} size={46}>
				nourri par le tissu du dessous
			</Note>
			<Note at={t('recouvre') - 4} to={t('glandes') - 6} y={NOTE_Y} size={46}>
				il recouvre et il tapisse
			</Note>
			<Note at={t('glandes') - 4} y={NOTE_Y} size={46}>
				il forme les glandes
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 2 · CONJONCTIF ═══════════════════════════════ */

type CP = T.ConjPart;
export const Conjonctif: React.FC = () => {
	const t = (w: string) => at('conjonctif', w);
	const fibro = {t: t('cellules'), text: 'FIBROBLASTE', a: B.FIBRO[1], b: [70, 158] as [number, number]};
	const coll = {t: t('fibres'), text: 'FIBRES DE\nCOLLAGÈNE', a: B.CONJ_P.fiber, b: [6, 96] as [number, number]};
	const subst = {t: t('substance'), text: 'SUBSTANCE\nFONDAMENTALE', a: [146, 180] as [number, number], b: [60, 226] as [number, number]};
	const beats: ShotBeat<CP>[] = [
		{t: 0, shot: 0},
		{t: t('cellules'), shot: 0, labels: [fibro]},
		{t: t('fibres'), shot: 0, labels: [fibro, coll]},
		{t: t('substance'), shot: 0, labels: [fibro, coll, subst]},
		{t: t('graisse'), shot: 1, lit: ['graisse']},
		{t: t('cartilage'), shot: 1, lit: ['cartilage']},
		{t: t("l'os"), shot: 1, lit: ['os']},
		{t: t('sang'), shot: 1, lit: ['sang']},
	];
	return (
		<ShotScene n={2} total={TOTAL} tag="2 CONJONCTIF" shots={[{tag: 'CONJONCTIF', draw: only(B.drawConnective)}, {tag: '4 VARIÉTÉS', draw: T.drawConjVarieties}]} beats={beats}>
			<Note at={t('peu') - 4} to={t('soutient') - 6} y={NOTE_Y} size={46}>
				peu de cellules, beaucoup de fibres
			</Note>
			<Note at={t('soutient') - 4} to={t('sang') - 6} y={NOTE_Y} size={46}>
				il soutient et il relie
			</Note>
			<Note at={t('sang') - 4} y={NOTE_Y} size={46}>
				même le sang !
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · MUSCULAIRE ═══════════════════════════════ */

type MP = T.MuscPart;
export const Musculaire: React.FC = () => {
	const t = (w: string) => at('musculaire', w);
	const beats: ShotBeat<MP>[] = [
		{t: 0, shot: 0},
		{t: t('fibres'), shot: 0, labels: [{t: t('fibres'), text: 'FIBRE\nMUSCULAIRE', a: B.MUSC_P.fiber, b: [6, 178]}]},
		{t: t('contractent'), shot: 0, banner: 'ELLES SE CONTRACTENT'},
		{t: t('existe'), shot: 1},
		{t: t('squelettique'), shot: 1, lit: ['squel']},
		{t: t('cardiaque'), shot: 1, lit: ['card']},
		{t: t('lisse'), shot: 1, lit: ['lisse']},
	];
	return (
		<ShotScene n={3} total={TOTAL} tag="3 MUSCULAIRE" shots={[{tag: 'MUSCULAIRE', draw: only(B.drawMuscle)}, {tag: '3 SORTES', draw: T.drawMuscleTypes}]} beats={beats}>
			<Note at={t('squelettique') - 4} to={t('cardiaque') - 6} y={NOTE_Y} size={46}>
				strié, on le commande
			</Note>
			<Note at={t('cardiaque') - 4} to={t('lisse') - 6} y={NOTE_Y} size={46}>
				strié, il bat tout seul
			</Note>
			<Note at={t('lisse') - 4} y={NOTE_Y} size={46}>
				sans stries : les organes
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 4 · NERVEUX ═══════════════════════════════ */

export const Nerveux: React.FC = () => {
	const t = (w: string) => at('nerveux', w);
	const neur = {t: t('neurones'), text: 'NEURONE', a: B.NERV_P.soma, b: [96, 102] as [number, number]};
	const infl = {t: t("l'influx"), text: 'INFLUX', a: B.NERV_P.axon, b: [24, 176] as [number, number]};
	const glia = {t: t('gliales'), text: 'CELLULE\nGLIALE', a: [150, 120] as [number, number], b: [112, 88] as [number, number]};
	const beats: ShotBeat<never>[] = [
		{t: 0, shot: 0},
		{t: t('neurones'), shot: 0, labels: [neur]},
		{t: t("l'influx"), shot: 0, labels: [neur, infl]},
		{t: t('gliales'), shot: 0, labels: [infl, glia]},
	];
	return (
		<ShotScene n={4} total={TOTAL} tag="4 NERVEUX" shots={[{draw: only(B.drawNeuron)}]} beats={beats}>
			<Note at={t('protegent') - 4} y={NOTE_Y} size={46}>
				elles protègent et nourrissent
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

const ORDER: B.TissuePart[] = ['epi', 'conj', 'musc', 'nerv'];
export const Fin: React.FC = () => {
	const ts = ['epithelial', 'conjonctif', 'musculaire', 'nerveux'].map((w) => at('fin', w));
	const Q = at('fin', 'quatre');
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => {
					const n = ts.filter((t) => f >= t - 3).length;
					B.drawTissueGrid(g, f, f >= Q - 3 ? null : ORDER.slice(0, Math.max(1, n)), true, 18);
				}}
				hud={(g, f) => {
					pxTag(g, 'COMPLET');
					pxCounter(g, 4, TOTAL);
					pxBubble(g, '4 TISSUS', f >= Q - 3 ? 'TOUT LE CORPS !' : 'TU LES CONNAIS ?', Infinity, 30, 13);
				}}
			/>
		</AbsoluteFill>
	);
};

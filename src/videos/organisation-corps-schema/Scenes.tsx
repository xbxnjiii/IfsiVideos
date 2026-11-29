// « L'organisation du corps humain » (n° 102, v3 au format pixel plein cadre). Demandé : « tous les éléments doivent
// ressembler à ce qui existe en vrai chez nous, détaille plus… ça va trop vite… les traits vers le texte sont mal
// placés ». Chaque structure a maintenant son gros plan dessiné à sa taille (planches de `pixelbody.tsx`, détaillées
// comme un manuel), le plan change au mot en fondu tramé ou dans un cercle de scanner, la voix est plus lente
// (≈ 2 – 3 s par structure) et chaque légende se pose juste à côté de sa structure (`callout` : boîte voisine, trait
// court jusqu'au bord le plus proche). Accroche : cellules qui se multiplient + « 37 000 MILLIARDS » + bulle « 5 NIVEAUX
// / TU LES CONNAIS ? », puis l'entonnoir des 5 niveaux. 1 · la cellule (membrane, cytoplasme, mitochondries, noyau,
// ADN) ; 2 · le tissu (les 4 vignettes, puis l'épiderme, le conjonctif lâche, le muscle strié, le neurone) ;
// 3 · l'organe (le cœur de face qui bat, puis sa paroi en coupe : péricarde, myocarde, endocarde, nerfs) ;
// 4 · l'appareil cardiovasculaire (silhouette, vrais trajets des artères et des veines, cœur, artère et veine en coupe,
// valvule) ; 5 · l'organisme (organes en place, puis systèmes nerveux, respiratoire, digestif, urinaire) ; fin =
// l'entonnoir rempli au mot, puis la dernière image rejoint la première (boucle).
// Sources : Bianconi E. et al., Ann Hum Biol 2013 (≈ 3,7 × 10¹³ cellules) ; Marieb & Hoehn, Anatomie et physiologie
// humaines (niveaux d'organisation, 4 tissus fondamentaux, paroi du cœur, vaisseaux) ; Netter, Atlas d'anatomie
// humaine ; Young, Wheater's Functional Histology.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {ShotBeat, ShotScene} from '../../brand/pixelanat';
import * as B from '../../brand/pixelbody';
import {CELL_P, CellPart, drawCell} from '../../brand/pixelcell';
import {banner, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {at} from './timeline';

const TOTAL = 5;

/* ═══════════════════════════════ L'ENTONNOIR DES 5 NIVEAUX ═══════════════════════════════ */

const LEVELS = ['CELLULE', 'TISSU', 'ORGANE', 'APPAREIL', 'ORGANISME'];
/** Entonnoir : du plus petit (cellule) au plus grand (organisme). `shown` = lignes visibles, `named` = noms écrits. */
const funnel = (g: Px, f: number, shown: number, named: number, y0 = 112) => {
	LEVELS.forEach((name, i) => {
		if (i >= shown) return;
		const w = 74 + i * 22;
		const x = Math.round(90 - w / 2);
		const y = y0 + i * 30;
		const lit = i < named;
		const hot = i === named - 1;
		g.rect(x, y, w, 24, lit ? (hot ? PX.pink : PX.blue) : PX.panel);
		g.box(x, y, w, 24, hot && Math.floor(f / 4) % 2 ? PX.text : PX.line);
		g.textS(String(i + 1), x + 5, y + 8, PX.text);
		g.textS(lit ? name : '?', x + 18, y + 8, lit && hot ? PX.bg : PX.text);
	});
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

/** Petites cellules qui se multiplient dans le fond (`n` visibles). */
const swarm = (g: Px, f: number, n: number) => {
	for (let i = 0; i < n; i++) {
		const x = 10 + ((i * 47) % 160) + Math.round(Math.sin(f / 9 + i) * 1);
		const y = 70 + ((i * 29) % 240) + Math.round(Math.cos(f / 11 + i) * 1);
		g.disk(x, y, 4, '#E7C48A');
		g.ring(x, y, 4, '#9C6A2E');
		g.disk(x - 1, y, 1.5, '#8E6BB8');
	}
};

export const Hook: React.FC = () => {
	const MIL = at('intro', 'milliards');
	const CINQ = at('intro', 'cinq');
	const SCHEMA = at('intro', 'schéma');
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => {
					// les cellules se multiplient pendant que le compteur roule, puis s'effacent derrière l'entonnoir
					const n = Math.round(8 + 60 * ramp(f, 0, MIL + 10));
					swarm(g, f, f < CINQ - 4 ? n : Math.round(n * (1 - ramp(f, CINQ - 4, CINQ + 8))));
				}}
				hud={(g, f) => {
					pxBubble(g, '5 NIVEAUX', 'TU LES CONNAIS ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					if (f < CINQ - 2) {
						const v = Math.round(37000 * ramp(f, 0, MIL + 6));
						const t = v.toLocaleString('fr-FR').replace(/\s/g, ' ');
						g.rect(16, 150, 148, 50, PX.panel);
						g.box(16, 150, 148, 50, PX.pink);
						g.textS(t, Math.round(90 - (t.length * 16) / 2), 158, PX.text, 16);
						g.textS('MILLIARDS', 54, 180, PX.pink);
						g.textS('DE CELLULES', 46, 190, PX.text);
					} else funnel(g, f, Math.min(5, 1 + Math.floor((f - CINQ + 2) / 4)), 0);
				}}
			/>
			<Note at={SCHEMA - 4} y={NOTE_Y} size={46}>
				le schéma à connaître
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

/* ═══════════════════════════════ 1 · LA CELLULE ═══════════════════════════════ */

type CB = ShotBeat<CellPart>;
export const Cellule: React.FC = () => {
	const t = (w: string) => at('cellule', w);
	const P = CELL_P;
	const beats: CB[] = [
		{t: 0, shot: 0, z: {s: 1.05, x: 90, y: 172}},
		{t: t('membrane'), shot: 0, lit: ['membrane'], z: {s: 2, x: P.membrane[0], y: P.membrane[1]}, labels: [{t: t('membrane'), text: 'MEMBRANE', a: P.membrane, b: [44, 176]}]},
		{t: t('cytoplasme'), shot: 0, lit: ['cyto'], z: {s: 1.3, x: P.cyto[0], y: P.cyto[1]}, labels: [{t: t('cytoplasme'), text: 'CYTOPLASME', a: P.cyto, b: [62, 248]}]},
		{t: t('mitochondries'), shot: 0, lit: ['mito'], z: {s: 2.6, x: P.mito[0], y: P.mito[1]}, labels: [{t: t('mitochondries'), text: 'MITOCHONDRIE\n= L’ÉNERGIE', a: P.mito, b: [24, 154]}]},
		{t: t('noyau'), shot: 0, lit: ['noyau', 'chromatine', 'nucleole', 'pore'], z: {s: 2.2, x: P.noyau[0], y: P.noyau[1]}, labels: [{t: t('noyau'), text: 'NOYAU', a: P.noyau, b: [104, 236]}]},
		{t: t("l'adn"), shot: 0, lit: ['chromatine'], z: {s: 3, x: P.chromatine[0], y: P.chromatine[1]}, labels: [{t: t("l'adn"), text: 'ADN\n(CHROMATINE)', a: P.chromatine, b: [86, 120]}]},
	];
	return (
		<ShotScene n={1} total={TOTAL} tag="1 CELLULE" shots={[{draw: drawCell}]} beats={beats}>
			<Note at={t('petite') - 4} to={t('membrane') - 6} y={NOTE_Y} size={46}>
				la plus petite unité vivante
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 2 · LE TISSU ═══════════════════════════════ */

const only = (draw: (g: Px, f: number) => void) => (g: Px, f: number) => draw(g, f);
export const Tissu: React.FC = () => {
	const t = (w: string) => at('tissu', w);
	const fib0 = B.CONJ_P.fiber;
	const beats: ShotBeat<B.TissuePart>[] = [
		{t: 0, shot: 0},
		{t: t('semblables'), shot: 0, lit: null},
		{t: t("l'epithelial"), shot: 1, labels: [{t: t("l'epithelial"), text: 'ÉPITHÉLIAL\nRECOUVRE', a: B.EPI_P.surface, b: [92, 40]}]},
		{t: t('peau'), shot: 1, labels: [{t: t("l'epithelial"), text: 'ÉPITHÉLIAL\nRECOUVRE', a: B.EPI_P.surface, b: [92, 40]}, {t: t('peau'), text: 'CELLULES\nSERRÉES', a: B.EPI_P.basal, b: [10, 238]}]},
		{t: t('conjonctif'), shot: 2, labels: [{t: t('conjonctif'), text: 'CONJONCTIF\nSOUTIENT', a: B.CONJ_P.fat, b: [24, 178]}]},
		{t: t('fibres'), shot: 2, labels: [{t: t('fibres'), text: 'FIBRES DE\nCOLLAGÈNE', a: fib0, b: [92, 170]}]},
		{t: t('musculaire'), shot: 3, labels: [{t: t('musculaire'), text: 'MUSCULAIRE\nSE CONTRACTE', a: B.MUSC_P.fiber, b: [76, 196]}]},
		{t: t('nerveux'), shot: 4, labels: [{t: t('nerveux'), text: 'NEURONE', a: B.NERV_P.soma, b: [96, 102]}]},
		{t: t('messages'), shot: 4, labels: [{t: t('nerveux'), text: 'NEURONE', a: B.NERV_P.soma, b: [96, 102]}, {t: t('messages'), text: 'INFLUX', a: B.NERV_P.axon, b: [24, 176]}]},
	];
	return (
		<ShotScene
			n={2}
			total={TOTAL}
			tag="2 TISSU"
			shots={[{draw: B.drawTissueGrid}, {tag: 'ÉPITHÉLIAL', draw: only(B.drawEpithelium)}, {tag: 'CONJONCTIF', draw: only(B.drawConnective)}, {tag: 'MUSCULAIRE', draw: only(B.drawMuscle)}, {tag: 'NERVEUX', draw: only(B.drawNeuron)}]}
			beats={beats}
		>
			<Note at={t('semblables') - 4} to={t("l'epithelial") - 6} y={NOTE_Y} size={46}>
				des cellules qui se ressemblent
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · L'ORGANE ═══════════════════════════════ */

export const Organe: React.FC = () => {
	const t = (w: string) => at('organe', w);
	const H = B.HEART_P;
	const W = B.WALL_P;
	const beats: ShotBeat<B.WallPart>[] = [
		{t: 0, shot: 0},
		{t: t("l'organe"), shot: 0, labels: [{t: t("l'organe"), text: 'LE CŒUR =\nUN ORGANE', a: H.heart, b: [10, 236]}]},
		{t: t('paroi'), shot: 0, labels: [{t: t('paroi'), text: 'SA PAROI', a: H.wall, b: [110, 242]}]},
		{t: t('dehors'), shot: 1, iris: H.wall},
		{t: t('pericarde'), shot: 1, lit: ['peri'], labels: [{t: t('pericarde'), text: 'PÉRICARDE\n(CONJONCTIF)', a: W.peri, b: [64, 112]}]},
		{t: t('myocarde'), shot: 1, lit: ['myo'], labels: [{t: t('myocarde'), text: 'MYOCARDE\n(MUSCLE)', a: W.myo, b: [96, 40]}]},
		{t: t("l'endocarde"), shot: 1, lit: ['endo'], labels: [{t: t("l'endocarde"), text: 'ENDOCARDE\n(ÉPITHÉLIUM)', a: W.endo, b: [74, 150]}]},
		{t: t('nerfs'), shot: 1, lit: ['nerf'], labels: [{t: t('nerfs'), text: 'NERFS', a: W.nerf, b: [14, 150]}]},
	];
	return (
		<ShotScene n={3} total={TOTAL} tag="3 ORGANE" shots={[{draw: (g, f) => B.drawHeart(g, f)}, {tag: 'LA PAROI', draw: B.drawWall}]} beats={beats}>
			<Note at={t('plusieurs') - 4} to={t('paroi') - 6} y={NOTE_Y} size={46}>
				plusieurs tissus réunis
			</Note>
			<Note at={t('rythme') - 4} y={NOTE_Y} size={46}>
				ils règlent son rythme
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 4 · L'APPAREIL ═══════════════════════════════ */

type AP = B.CardioPart | B.VesselPart;
export const Appareil: React.FC = () => {
	const t = (w: string) => at('appareil', w);
	const C = B.CARDIO_P;
	const beats: ShotBeat<AP>[] = [
		{t: 0, shot: 0},
		{t: t('cœur'), shot: 1, iris: C.coeur, labels: [{t: t('cœur'), text: 'LE CŒUR\nPOMPE', a: B.HEART_P.heart, b: [10, 236]}]},
		{t: t('arteres'), shot: 0, lit: ['art', 'coeur'], labels: [{t: t('arteres'), text: 'ARTÈRES', a: C.art, b: [8, 232]}]},
		{t: t('epaisse'), shot: 2, iris: [48, 120], lit: ['art'], labels: [{t: t('epaisse'), text: 'PAROI\nÉPAISSE', a: [48, 150], b: [10, 172]}]},
		{t: t('veines'), shot: 2, lit: ['vein'], labels: [{t: t('veines'), text: 'VEINE\nPAROI FINE', a: [134, 152], b: [100, 164]}]},
		{t: t('ramenent'), shot: 2, lit: ['valve'], labels: [{t: t('ramenent'), text: 'VALVULE\nVERS LE CŒUR', a: B.VES_P.valve, b: [80, 152]}]},
		{t: t('ensemble'), shot: 0, labels: [{t: t("c'est"), text: 'APPAREIL\nCARDIOVASCULAIRE', a: C.coeur, b: [24, 236]}]},
	];
	return (
		<ShotScene n={4} total={TOTAL} tag="4 APPAREIL" shots={[{draw: (g, f, l: AP[] | null) => B.drawCardio(g, f, l as B.CardioPart[] | null)}, {tag: 'LE CŒUR', draw: (g, f) => B.drawHeart(g, f)}, {tag: 'EN COUPE', draw: (g, f, l: AP[] | null) => B.drawVesselCuts(g, f, l as B.VesselPart[] | null)}]} beats={beats}>
			<Note at={t('systeme') - 4} to={t('cœur') - 6} y={NOTE_Y} size={46}>
				appareil = système
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 5 · L'ORGANISME ═══════════════════════════════ */

export const Organisme: React.FC = () => {
	const t = (w: string) => at('organisme', w);
	const N = B.NERVOUS_P;
	const R = B.RESP_P;
	const D = B.DIG_P;
	const U = B.URI_P;
	const cerv = {t: t('cerveau'), text: 'CERVEAU', a: N.cerveau, b: [18, 150] as [number, number]};
	const trach = {t: t('respiratoire'), text: 'TRACHÉE', a: R.trachee, b: [108, 52] as [number, number]};
	const foie = {t: t('digestif') + 6, text: 'FOIE', a: D.foie, b: [14, 48] as [number, number]};
	const est = {t: t("l'estomac"), text: 'ESTOMAC', a: D.estomac, b: [114, 48] as [number, number]};
	const rein = {t: t('reins'), text: 'REINS', a: U.reins, b: [8, 48] as [number, number]};
	const beats: ShotBeat<B.BodyPart>[] = [
		{t: 0, shot: 0},
		{t: t('systeme'), shot: 1, iris: B.BODY_P.nerveux},
		{t: t('cerveau'), shot: 1, labels: [cerv]},
		{t: t('moelle'), shot: 1, labels: [cerv, {t: t('moelle'), text: 'MOELLE\nÉPINIÈRE', a: N.moelle, b: [16, 236]}]},
		{t: t('respiratoire') - 6, shot: 2, labels: [trach]},
		{t: t('poumons'), shot: 2, labels: [trach, {t: t('poumons'), text: 'POUMONS', a: R.poumons, b: [6, 256]}]},
		{t: t('digestif') - 6, shot: 3, labels: [foie]},
		{t: t("l'estomac"), shot: 3, labels: [foie, est]},
		{t: t("l'intestin"), shot: 3, labels: [foie, est, {t: t("l'intestin"), text: 'INTESTIN', a: D.intestin, b: [104, 266]}]},
		{t: t("l'urinaire") - 6, shot: 4},
		{t: t('reins'), shot: 4, labels: [rein]},
		{t: t('vessie'), shot: 4, labels: [rein, {t: t('vessie'), text: 'VESSIE', a: U.vessie, b: [124, 206]}]},
		{t: at('organisme', "l'organisme", 2) - 6, shot: 0},
		{t: t('toi') - 4, shot: 0, banner: 'C’EST TOI !'},
	];
	return (
		<ShotScene
			n={5}
			total={TOTAL}
			tag="5 ORGANISME"
			shots={[{draw: B.drawOrganism}, {tag: 'NERVEUX', draw: only(B.drawNervous)}, {tag: 'RESPIRATOIRE', draw: only(B.drawRespiratory)}, {tag: 'DIGESTIF', draw: only(B.drawDigestive)}, {tag: 'URINAIRE', draw: only(B.drawUrinary)}]}
			beats={beats}
		>
			<Note at={t('tous') - 4} to={t('systeme') - 6} y={NOTE_Y} size={46}>
				tous les appareils réunis
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const ts = ['cellule', 'tissu', 'organe', 'appareil', 'organisme'].map((w) => at('fin', w));
	const COMPLET = at('fin', 'voila');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				draw={(g, f) => swarm(g, f, 30)}
				hud={(g, f) => {
					pxTag(g, 'COMPLET');
					pxCounter(g, 5, TOTAL);
					const named = ts.filter((t) => f >= t - 3).length;
					g.rect(0, 100, 180, 160, PX.bg);
					funnel(g, f, 5, named, 104);
					if (f >= COMPLET && f < PROCH - 2) banner(g, 'BRAVO !', 262);
				}}
			/>
			<PixelNext t0={PROCH}>La cellule</PixelNext>
		</AbsoluteFill>
	);
};


// « L'organisation du corps humain » (n° 102, v2 au format pixel plein cadre, demandée : « refais la 102 avec ce format
// là », comme la n° 104 : dessin vivant, au mot la caméra va sur la structure, elle seule reste en couleur (masque),
// une légende bien visible à la fois). Accroche : image 0 = des cellules qui se multiplient + « 37 000 MILLIARDS » qui
// roule + bulle « 5 NIVEAUX / TU LES CONNAIS ? », puis l'entonnoir des 5 niveaux encore « ? ». 1 · la cellule
// (membrane, cytoplasme, mitochondries, noyau, ADN : la cellule pixel de la n° 104) ; 2 · le tissu (4 vignettes
// vivantes : épithélial qui recouvre (cils), conjonctif qui soutient (fibres), musculaire qui se contracte, nerveux qui
// transmet (influx)) ; 3 · l'organe = le cœur qui bat + sa paroi en coupe (péricarde, myocarde, endocarde, nerfs) ;
// 4 · l'appareil cardiovasculaire (silhouette, cœur, artères, veines où le sang circule) ; 5 · l'organisme (cerveau +
// moelle, poumons qui respirent, cœur, estomac + intestins, reins + vessie ; « c'est toi ! ») ; fin = l'entonnoir rempli
// au mot, puis la dernière image rejoint la première (boucle).
// Sources : Bianconi E. et al., Ann Hum Biol 2013 (≈ 3,7 × 10¹³ cellules) ; Marieb & Hoehn, Anatomie et physiologie
// humaines (niveaux d'organisation, 4 tissus fondamentaux, paroi du cœur : péricarde, myocarde, endocarde).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {AnatLab, AnatStep, dimHex} from '../../brand/pixelanat';
import {CELL_P, CellPart, drawCell} from '../../brand/pixelcell';
import {banner, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 5;
const SKIN = '#F2C6A0';
const SKIN_D = '#B9805C';
const RED = '#D7263D';
const BLUE = '#3E6FD8';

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

type CLab = AnatLab<CellPart>;
export const Cellule: React.FC = () => {
	const PETITE = at('cellule', 'petite');
	const labels: CLab[] = [
		{t: at('cellule', 'membrane'), text: 'MEMBRANE', parts: ['membrane'], s: 2},
		{t: at('cellule', 'cytoplasme'), text: 'CYTOPLASME', parts: ['cyto'], s: 1.3},
		{t: at('cellule', 'mitochondries'), text: 'MITOCHONDRIE\nFAIT L’ÉNERGIE', parts: ['mito'], s: 2.6},
		{t: at('cellule', 'noyau'), text: 'NOYAU', parts: ['noyau', 'chromatine', 'nucleole', 'pore'], s: 2.2},
		{t: at('cellule', "l'adn"), text: 'ADN', parts: ['chromatine'], s: 3},
	];
	return (
		<AnatStep n={1} total={TOTAL} tag="1 CELLULE" anchors={CELL_P} draw={drawCell} group={null} wide={{s: 1.05, x: 90, y: 172}} labels={labels}>
			<Note at={PETITE - 4} y={NOTE_Y} size={46}>
				la plus petite unité vivante
			</Note>
		</AnatStep>
	);
};

/* ═══════════════════════════════ 2 · LE TISSU ═══════════════════════════════ */

type TPart = 'epi' | 'conj' | 'musc' | 'nerv';
const TILE: Record<TPart, [number, number]> = {epi: [6, 92], conj: [94, 92], musc: [6, 178], nerv: [94, 178]};
const TW = 80;
const TH = 80;
const T_P: Record<TPart, [number, number]> = {epi: [46, 132], conj: [134, 132], musc: [46, 218], nerv: [134, 218]};

const drawTissues = (g: Px, f: number, lit: TPart[] | null) => {
	const on = (k: TPart) => !lit || lit.includes(k);
	const c = (k: TPart, col: string) => (on(k) ? col : dimHex(col));
	(Object.keys(TILE) as TPart[]).forEach((k) => {
		const [x, y] = TILE[k];
		g.rect(x, y, TW, TH, c(k, '#2E3B5E'));
		g.box(x, y, TW, TH, c(k, on(k) && lit ? PX.pink : PX.line));
	});
	// épithélial : cellules serrées en couche sur la membrane basale, cils qui ondulent dessus
	{
		const [x, y] = TILE.epi;
		g.rect(x + 6, y + 62, 68, 3, c('epi', '#F5DE8A'));
		for (let i = 0; i < 6; i++) {
			const cx = x + 6 + i * 11;
			g.rect(cx, y + 26, 10, 36, c('epi', '#F4B9C6'));
			g.box(cx, y + 26, 10, 36, c('epi', '#B8486E'));
			g.disk(cx + 5, y + 50, 3, c('epi', '#8E6BB8'));
			for (let k = 0; k < 3; k++) g.line(cx + 2 + k * 3, y + 25, cx + 2 + k * 3 + Math.round(Math.sin(f / 3 + i + k) * 2), y + 19, c('epi', '#F4B9C6'));
		}
	}
	// conjonctif : matrice jaune, fibres roses ondulées qui bougent, cellules en fuseau
	{
		const [x, y] = TILE.conj;
		g.rect(x + 3, y + 14, 74, 62, c('conj', '#F6E3B4'));
		for (let k = 0; k < 5; k++)
			for (let i = 0; i < 72; i++) g.set(x + 4 + i, y + 22 + k * 11 + Math.round(Math.sin(i / 7 + k + f / 10) * 3), c('conj', k % 2 ? '#D9534F' : '#E89AA6'));
		for (const [dx, dy] of [
			[18, 30],
			[50, 46],
			[30, 62],
		]) {
			g.rect(x + dx - 6, y + dy, 13, 3, c('conj', '#FFFFFF'));
			g.rect(x + dx - 1, y + dy, 3, 3, c('conj', '#8E6BB8'));
		}
	}
	// musculaire : fibres striées qui se contractent
	{
		const [x, y] = TILE.musc;
		const sq = Math.round(Math.max(0, Math.sin(f / 4)) * 5);
		for (let r = 0; r < 3; r++) {
			const fy = y + 20 + r * 18;
			g.rect(x + 6 + sq, fy, 68 - 2 * sq, 13, c('musc', '#C9545F'));
			for (let i = x + 9 + sq; i < x + 72 - sq; i += 4) g.rect(i, fy + 1, 1, 11, c('musc', '#8E2A35'));
			g.rect(x + 30 + r * 8, fy + 4, 6, 4, c('musc', '#8E6BB8'));
		}
	}
	// nerveux : neurone (corps, dendrites, axone gainé) ; l'influx rose court le long de l'axone
	{
		const [x, y] = TILE.nerv;
		const cx = x + 18;
		const cy = y + 42;
		for (const [ex, ey] of [
			[x + 4, y + 22],
			[x + 4, y + 60],
			[x + 10, y + 16],
			[x + 14, y + 70],
		])
			g.line(cx, cy, ex, ey, c('nerv', '#C5D8F4'));
		g.line(cx, cy, x + 76, cy, c('nerv', '#C5D8F4'));
		for (let i = 0; i < 4; i++) g.rect(x + 30 + i * 12, cy - 2, 9, 5, c('nerv', '#F5DE8A'));
		g.disk(cx, cy, 8, c('nerv', LPI.blue));
		g.disk(cx, cy, 3, c('nerv', '#2D3A5A'));
		const p = (f / 25) % 1;
		g.disk(x + 26 + p * 48, cy, 2, c('nerv', PX.pink));
	}
};

export const Tissu: React.FC = () => {
	const SEMB = at('tissu', 'semblables');
	const labels: AnatLab<TPart>[] = [
		{t: at('tissu', "l'epithelial"), text: 'ÉPITHÉLIAL\nIL RECOUVRE', parts: ['epi'], s: 1.8},
		{t: at('tissu', 'conjonctif'), text: 'CONJONCTIF\nIL SOUTIENT', parts: ['conj'], s: 1.8},
		{t: at('tissu', 'musculaire'), text: 'MUSCULAIRE\nIL SE CONTRACTE', parts: ['musc'], s: 1.8},
		{t: at('tissu', 'nerveux'), text: 'NERVEUX\nIL TRANSMET', parts: ['nerv'], s: 1.8},
	];
	return (
		<AnatStep n={2} total={TOTAL} tag="2 TISSU" anchors={T_P} draw={drawTissues} group={null} wide={{s: 1, x: 90, y: 170}} labels={labels}>
			<Note at={SEMB - 4} y={NOTE_Y} size={46}>
				des cellules semblables, ensemble
			</Note>
		</AnatStep>
	);
};

/* ═══════════════════════════════ 3 · L'ORGANE : LE CŒUR ═══════════════════════════════ */

type HPart = 'coeur' | 'peri' | 'myo' | 'endo' | 'nerf';
const H_P: Record<HPart, [number, number]> = {coeur: [90, 112], peri: [90, 186], myo: [90, 206], endo: [90, 228], nerf: [104, 104]};
const beatOf = (f: number) => Math.max(0, Math.sin(f / 4.5)) ** 3;
/** Cœur de face : 2 lobes + pointe, aorte et artère pulmonaire ; il bat. */
const inHeart = (x: number, y: number, k: number) => {
	const dx = (x - 90) / k;
	const dy = (y - 116) / k;
	const lobe = (dx + 11) ** 2 + (dy + 6) ** 2 <= 16 ** 2 || (dx - 11) ** 2 + (dy + 6) ** 2 <= 16 ** 2;
	const tip = dy >= -6 && dy <= 34 && Math.abs(dx) <= 27 * (1 - (dy + 6) / 40);
	return lobe || tip;
};
const drawHeart = (g: Px, f: number, lit: HPart[] | null) => {
	const on = (k: HPart) => !lit || lit.includes(k);
	const c = (k: HPart, col: string) => (on(k) ? col : dimHex(col));
	const k = 1 + 0.06 * beatOf(f);
	// gros vaisseaux
	g.rect(84, 72, 8, 22, c('coeur', RED));
	g.rect(84, 70, 22, 6, c('coeur', RED));
	g.rect(70, 74, 7, 18, c('coeur', BLUE));
	for (let y = 70; y < 160; y++)
		for (let x = 50; x < 130; x++) {
			if (!inHeart(x, y, k)) continue;
			const edge = !inHeart(x + 1, y, k) || !inHeart(x - 1, y, k) || !inHeart(x, y + 1, k) || !inHeart(x, y - 1, k);
			const shade = x < 84 && y < 112 ? '#D9636D' : '#B5444B';
			g.set(x, y, c('coeur', edge ? '#6E1F28' : shade));
		}
	// coronaires
	g.line(92, 100, 96, 140, c('coeur', '#E8505E'));
	// nerfs à la surface (jaunes) : l'influx les parcourt
	const nerves: [number, number, number, number][] = [
		[100, 92, 108, 128],
		[78, 96, 74, 126],
	];
	for (const [x0, y0, x1, y1] of nerves) {
		g.line(x0, y0, x1, y1, c('nerf', '#F2D04B'));
		g.line(x0 + 1, y0, x1 + 1, y1, c('nerf', '#F2D04B'));
		const p = (f / 20) % 1;
		g.rect(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, 2, 2, c('nerf', PX.pink));
	}
	// loupe sur la paroi + paroi en coupe
	g.ring(108, 140, 7, c('coeur', PX.text));
	g.line(102, 146, 20, 178, c('coeur', PX.line), true);
	g.line(114, 146, 160, 178, c('coeur', PX.line), true);
	g.rect(20, 180, 140, 12, c('peri', '#F5DE8A'));
	for (let x = 22; x < 158; x += 6) g.set(x, 185 + ((x / 6) % 2), c('peri', '#C9A43A'));
	g.rect(20, 192, 140, 30, c('myo', '#C9545F'));
	for (let x = 22; x < 160; x += 3) g.rect(x, 193 + ((x / 3) % 2), 1, 28, c('myo', '#8E2A35'));
	g.rect(20, 222, 140, 8, c('endo', '#F6C9CF'));
	for (let x = 24; x < 158; x += 10) g.rect(x, 224, 6, 2, c('endo', '#B79BD8'));
	g.rect(20, 230, 140, 16, c('endo', '#8E1D2A'));
	for (let i = 0; i < 6; i++) {
		const x = 20 + ((i * 29 + f * 2) % 136);
		g.rect(x, 234 + (i % 3) * 3, 5, 3, c('endo', '#E0525E'));
	}
	g.box(20, 180, 140, 66, c('coeur', PX.line));
};

export const Organe: React.FC = () => {
	const PLUS = at('organe', 'plusieurs');
	const labels: AnatLab<HPart>[] = [
		{t: at('organe', 'pericarde'), text: 'PÉRICARDE\nCONJONCTIF', parts: ['peri'], s: 1.8},
		{t: at('organe', 'myocarde'), text: 'MYOCARDE\nMUSCULAIRE', parts: ['myo'], s: 1.8},
		{t: at('organe', "l'endocarde"), text: 'ENDOCARDE\nÉPITHÉLIAL', parts: ['endo'], s: 1.8},
		{t: at('organe', 'nerfs'), text: 'NERFS\nNERVEUX', parts: ['nerf'], s: 2.2},
	];
	return (
		<AnatStep n={3} total={TOTAL} tag="3 ORGANE" anchors={H_P} draw={drawHeart} group={null} wide={{s: 1, x: 90, y: 170}} labels={labels}>
			<Note at={PLUS - 4} y={NOTE_Y} size={46}>
				plusieurs tissus réunis : le cœur
			</Note>
		</AnatStep>
	);
};

/* ═══════════════════════════════ 4 · 5 : LA SILHOUETTE ═══════════════════════════════ */

type BPart = 'coeur' | 'art' | 'vein' | 'cerveau' | 'poumons' | 'digestif' | 'urinaire' | 'corps';
const B_P: Record<BPart, [number, number]> = {coeur: [94, 128], art: [64, 180], vein: [114, 250], cerveau: [90, 66], poumons: [74, 126], digestif: [96, 170], urinaire: [104, 194], corps: [90, 160]};

/** Capsule : distance d'un point à un segment ≤ r. */
const capsule = (x: number, y: number, ax: number, ay: number, bx: number, by: number, r: number) => {
	const vx = bx - ax;
	const vy = by - ay;
	const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
	return (x - ax - vx * t) ** 2 + (y - ay - vy * t) ** 2 <= r * r;
};
const inBody = (x: number, y: number) =>
	(x - 90) ** 2 + (y - 66) ** 2 <= 17 ** 2 ||
	capsule(x, y, 90, 80, 90, 92, 7) ||
	capsule(x, y, 76, 104, 104, 104, 16) ||
	capsule(x, y, 80, 110, 80, 186, 14) ||
	capsule(x, y, 100, 110, 100, 186, 14) ||
	capsule(x, y, 62, 100, 50, 186, 7) ||
	capsule(x, y, 118, 100, 130, 186, 7) ||
	capsule(x, y, 80, 186, 76, 296, 10) ||
	capsule(x, y, 100, 186, 104, 296, 10);

const ARTS: [number, number][][] = [
	[
		[94, 126],
		[92, 100],
		[90, 76],
	],
	[
		[92, 102],
		[66, 104],
		[56, 150],
		[50, 182],
	],
	[
		[94, 102],
		[114, 104],
		[124, 150],
		[130, 182],
	],
	[
		[94, 130],
		[92, 186],
		[80, 196],
		[78, 290],
	],
	[
		[92, 186],
		[100, 196],
		[102, 290],
	],
];
const VEINS: [number, number][][] = ARTS.map((p) => p.map(([x, y]) => [x + (x < 90 ? 4 : x > 90 ? -4 : 4), y]));
/** Un trajet de vaisseau, avec des globules qui avancent (sens = `dir`). */
const vessel = (g: Px, pts: [number, number][], col: string, f: number, dir: 1 | -1) => {
	for (let i = 0; i < pts.length - 1; i++) {
		g.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col);
		g.line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], col);
	}
	const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	const len = segs.reduce((a, b) => a + b, 0);
	for (let k = 0; k < len; k += 14) {
		let d = (((k + (dir * f * 1.6)) % len) + len) % len;
		for (let i = 0; i < segs.length; i++) {
			if (d <= segs[i]) {
				const t = d / segs[i];
				g.rect(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, 2, 2, PX.text);
				break;
			}
			d -= segs[i];
		}
	}
};

const drawBody = (mode: 'cardio' | 'organs') => (g: Px, f: number, lit: BPart[] | null) => {
	const on = (k: BPart) => !lit || lit.includes(k);
	const c = (k: BPart, col: string) => (on(k) ? col : dimHex(col));
	// silhouette (peau) avec contour
	for (let y = 46; y < 300; y++)
		for (let x = 30; x < 150; x++) {
			if (!inBody(x, y)) continue;
			const edge = !inBody(x + 1, y) || !inBody(x - 1, y) || !inBody(x, y + 1) || !inBody(x, y - 1);
			g.set(x, y, c('corps', edge ? SKIN_D : SKIN));
		}
	const b = beatOf(f);
	const heart = (col: string) => {
		const r = 7 + Math.round(b);
		g.disk(91, 126, r, col);
		g.disk(97, 126, r, col);
		for (let i = 0; i < 9; i++) g.rect(86 + i * 0.5, 128 + i, 16 - i, 1, col);
	};
	if (mode === 'cardio') {
		for (const p of VEINS) vessel(g, p, c('vein', BLUE), f, -1);
		for (const p of ARTS) vessel(g, p, c('art', RED), f, 1);
		heart(c('coeur', '#B5444B'));
		return;
	}
	// organisme : cerveau + moelle (nerveux), poumons qui respirent, cœur, estomac + intestins, reins + vessie
	g.disk(90, 64, 13, c('cerveau', '#F2A7B5'));
	for (let i = 0; i < 4; i++) g.line(80, 58 + i * 4, 100, 58 + i * 4 + Math.round(Math.sin(i + f / 8)), c('cerveau', '#C26A7C'));
	g.rect(89, 78, 3, 110, c('cerveau', '#F2D04B'));
	const br = Math.round(Math.max(0, Math.sin(f / 10)) * 2);
	g.disk(78, 126, 12 + br, c('poumons', '#F4A3A3'));
	g.disk(104, 126, 12 + br, c('poumons', '#F4A3A3'));
	g.rect(89, 98, 4, 18, c('poumons', '#F4C4C4'));
	heart(c('coeur', '#B5444B'));
	g.disk(100, 160, 8, c('digestif', '#F7B27A'));
	for (let j = 0; j < 3; j++)
		for (let i = 0; i < 26; i++) g.rect(78 + i, 172 + j * 6 + Math.round(Math.sin(i / 3 + j + f / 6) * 2), 1, 3, c('digestif', '#E79A63'));
	g.disk(72, 176, 5, c('urinaire', '#B5544D'));
	g.disk(110, 176, 5, c('urinaire', '#B5544D'));
	g.line(72, 180, 88, 198, c('urinaire', '#F2D04B'));
	g.line(110, 180, 94, 198, c('urinaire', '#F2D04B'));
	g.disk(91, 200, 5, c('urinaire', '#F2D04B'));
};

export const Appareil: React.FC = () => {
	const SYST = at('appareil', 'systeme');
	const CARDIO = at('appareil', 'cardiovasculaire');
	const labels: AnatLab<BPart>[] = [
		{t: at('appareil', 'cœur'), text: 'CŒUR\nLA POMPE', parts: ['coeur'], s: 2.4},
		{t: at('appareil', 'arteres'), text: 'ARTÈRES\nLE SANG PART', parts: ['art'], s: 1.8},
		{t: at('appareil', 'veines'), text: 'VEINES\nIL REVIENT', parts: ['vein'], s: 1.8},
		{t: CARDIO, text: 'CARDIOVASCULAIRE', parts: ['coeur', 'art', 'vein'], at: 'corps', s: 1},
	];
	return (
		<AnatStep n={4} total={TOTAL} tag="4 APPAREIL" anchors={B_P} draw={drawBody('cardio')} group={null} wide={{s: 1, x: 90, y: 170}} labels={labels}>
			<Note at={SYST - 4} y={NOTE_Y} size={46}>
				appareil = système
			</Note>
		</AnatStep>
	);
};

export const Organisme: React.FC = () => {
	const TOUS = at('organisme', 'tous');
	const TOI = at('organisme', 'toi');
	const labels: AnatLab<BPart>[] = [
		{t: at('organisme', 'nerveux'), text: 'NERVEUX', parts: ['cerveau'], s: 2.2},
		{t: at('organisme', 'respiratoire'), text: 'RESPIRATOIRE', parts: ['poumons'], s: 2.2},
		{t: at('organisme', 'digestif'), text: 'DIGESTIF', parts: ['digestif'], s: 2.2},
		{t: at('organisme', 'urinaire'), text: 'URINAIRE', parts: ['urinaire'], s: 2.2},
		{t: TOI - 4, text: 'C’EST TOI !', parts: ['corps', 'cerveau', 'poumons', 'coeur', 'digestif', 'urinaire'], at: 'cerveau', s: 1},
	];
	return (
		<AnatStep n={5} total={TOTAL} tag="5 ORGANISME" anchors={B_P} draw={drawBody('organs')} group={null} wide={{s: 1, x: 90, y: 170}} labels={labels}>
			<Note at={TOUS - 4} y={NOTE_Y} size={46}>
				tous les appareils réunis
			</Note>
		</AnatStep>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const ts = ['cellule', 'tissu', 'organe', 'appareil', 'organisme'].map((w) => at('fin', w));
	const COMPLET = at('fin', 'complet');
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


// Planches d'anatomie au pixel, détaillées comme dans un manuel (n° 102 v3, demandé : « tous les éléments doivent
// ressembler à ce qui existe en vrai chez nous, détaille plus ») : chaque gros plan est dessiné à sa taille, dans la toile
// 180 × 320 (zone utile y 34 → 284), vraies couleurs de manuel (coloration des coupes : noyaux violets, cytoplasme rose).
// Tissus : épithélium pavimenteux stratifié (peau), conjonctif lâche, muscle strié squelettique, neurone myélinisé.
// Cœur de face, paroi du cœur en coupe, artère / veine en coupe + valvule, silhouette avec les vaisseaux, organisme
// (organes en place), systèmes nerveux, respiratoire, digestif, urinaire.
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines ; Netter, Atlas d'anatomie humaine ; Young, Wheater's
// Functional Histology (épithélium stratifié, conjonctif lâche, muscle strié, paroi cardiaque, artère / veine).
import {Px, PX} from './pixel';
import {along, dimHex, ell, inPoly, mixHex, organ, organPoly, path, Pt, rnd, spline, thick, Tone} from './pixelanat';

/** Teinte normale ou éteinte (masque). */
const lit = <K extends string>(on: K[] | null) => (k: K, c: string) => (!on || on.includes(k) ? c : dimHex(c));
const tone = (t: Tone, c: (s: string) => string): Tone => ({base: c(t.base), edge: c(t.edge), hi: t.hi && c(t.hi), sh: t.sh && c(t.sh)});

/* ═══════════════════════════════ COULEURS DE MANUEL ═══════════════════════════════ */

export const AC = {
	nucleus: '#5B3A86',
	nucleusL: '#7E5AA8',
	cyto: '#F2C9D2',
	cytoD: '#D99AAB',
	keratin: '#F3E6CC',
	keratinD: '#C9B58E',
	dermis: '#F3C3B8',
	collagen: '#E58C9E',
	collagenD: '#B85A70',
	elastic: '#3E2A55',
	ground: '#F6E7DE',
	fat: '#FBF4DA',
	fatEdge: '#D8C48E',
	rbc: '#D7263D',
	rbcL: '#F06070',
	muscle: '#C9505C',
	muscleD: '#93303D',
	muscleL: '#E27C86',
	myelin: '#F6EEDA',
	myelinD: '#B9A77E',
	neuron: '#C9A2D8',
	neuronD: '#7D5A93',
	art: '#D7263D',
	artD: '#8E1525',
	vein: '#3E6FD8',
	veinD: '#1F3F8E',
	nerve: '#F2D04B',
	nerveD: '#A88B1E',
	skin: '#F2C6A0',
	skinD: '#B9805C',
};

/* ═══════════════════════════════ TISSU ÉPITHÉLIAL (peau) ═══════════════════════════════ */

const EP_TOP = 82;
const epBase = (x: number) => 196 + Math.round(Math.sin(x / 15 + 0.6) * 9);
const EP_ROWS = [
	{v0: 0, v1: 0.13, n: 4, w: 30, kind: 'corne'},
	{v0: 0.13, v1: 0.24, n: 2, w: 20, kind: 'granu'},
	{v0: 0.24, v1: 0.85, n: 5, w: 14, kind: 'spin'},
	{v0: 0.85, v1: 1, n: 1, w: 6, kind: 'basal'},
] as const;

/** Épithélium pavimenteux stratifié kératinisé (épiderme) sur sa membrane basale + derme avec anses capillaires. */
export const drawEpithelium = (g: Px, f: number) => {
	// derme (conjonctif dessous) : fibres de collagène ondulées, noyaux de fibroblastes
	for (let y = 150; y < 286; y++)
		for (let x = 0; x < 180; x++) {
			if (y <= epBase(x)) continue;
			const wave = Math.sin(x / 6 + Math.sin(y / 9) * 2 + y / 4);
			g.set(x, y, wave > 0.82 ? AC.collagen : (x * 3 + y * 7) % 41 === 0 ? AC.nucleus : AC.dermis);
		}
	// anses capillaires dans les papilles (sommets du derme) + vaisseau profond, globules qui avancent
	for (let i = 0; i < 6; i++) {
		const px = Math.round(((i * 2 * Math.PI - 0.6 * 15 * 0) / 1) * 0 + 15 * (Math.PI * (2 * i + 0.5) - 0.6));
		if (px < 6 || px > 174) continue;
		const top = epBase(px) + 6;
		const loop: Pt[] = [
			[px - 4, 262],
			[px - 4, top + 6],
			[px - 2, top],
			[px + 2, top],
			[px + 4, top + 6],
			[px + 4, 262],
		];
		path(g, loop, 1.2, AC.artD);
		path(g, loop, 0.5, AC.art);
		const [rx, ry] = along(loop, (f / 30 + i * 0.37) % 1);
		g.rect(rx - 1, ry - 1, 2, 2, AC.rbcL);
	}
	thick(g, 0, 266, 180, 266, 4, AC.artD);
	thick(g, 0, 266, 180, 266, 3, AC.art);
	for (let i = 0; i < 12; i++) {
		const x = (i * 15 + f * 1.2) % 190 - 5;
		ell(g, x, 266, 2.5, 1.6, AC.rbcL);
		g.set(x, 266, AC.artD);
	}
	// épiderme : une couche après l'autre, cellules en briques (basales hautes, épineuses polygonales, granuleuses aplaties, cornées sans noyau)
	for (let x = 0; x < 180; x++) {
		const B = epBase(x);
		for (let y = EP_TOP; y <= B; y++) {
			const v = (y - EP_TOP) / (B - EP_TOP);
			const row = EP_ROWS.find((r) => v <= r.v1) ?? EP_ROWS[3];
			const rv = (v - row.v0) / (row.v1 - row.v0);
			const ri = Math.min(row.n - 1, Math.floor(rv * row.n));
			const vy = rv * row.n - ri;
			const hpx = ((row.v1 - row.v0) * (B - EP_TOP)) / row.n;
			const off = ((ri * 7 + row.n * 3) % row.w) + (row.kind === 'basal' ? 0 : 0);
			const cx = Math.floor((x + off) / row.w);
			const ux = ((x + off) % row.w) / row.w;
			const border = ux * row.w < 1 || vy * hpx < 1;
			let c: string = row.kind === 'corne' ? AC.keratin : row.kind === 'granu' ? '#E9B7C4' : row.kind === 'basal' ? '#D98FA6' : AC.cyto;
			if (border) c = row.kind === 'corne' ? AC.keratinD : AC.cytoD;
			if (row.kind === 'spin' && border && (y + x) % 3 === 0) c = '#B96F86'; // « épines » (desmosomes)
			const nx = (ux - 0.5) * row.w;
			const ny = (vy - 0.5) * hpx;
			if (row.kind !== 'corne' && !border) {
				const rn = row.kind === 'basal' ? [2, 3] : row.kind === 'granu' ? [3, 1.3] : [3, 2.6];
				if ((nx / rn[0]) ** 2 + (ny / rn[1]) ** 2 <= 1) c = (nx + ny) < -1 ? AC.nucleusL : AC.nucleus;
				else if (row.kind === 'granu' && rnd(cx * 31 + ri * 7 + x * 3 + y) > 0.78) c = '#4A2B5E'; // grains de kératohyaline
			}
			g.set(x, y, c);
		}
		// membrane basale : liseré net sous les cellules basales
		g.set(x, B + 1, '#8E3F5E');
	}
	// une cellule basale qui se divise (renouvellement)
	const mx = 92;
	const mb = epBase(mx);
	if (Math.floor(f / 30) % 2) {
		g.rect(mx - 2, mb - 13, 2, 4, '#3B2A55');
		g.rect(mx + 1, mb - 13, 2, 4, '#3B2A55');
	}
	// squames qui se détachent de la surface et s'envolent
	for (let i = 0; i < 5; i++) {
		const p = ((f / 60 + i * 0.21) % 1);
		const x = 18 + i * 34 + Math.sin(p * 6 + i) * 4;
		const y = EP_TOP - 2 - p * 34;
		g.rect(x, y, 10, 2, mixHex(AC.keratin, PX.bg, p * 0.8));
		g.rect(x, y + 2, 10, 1, mixHex(AC.keratinD, PX.bg, p * 0.8));
	}
};
export const EPI_P = {surface: [96, EP_TOP + 3] as Pt, basal: [60, epBase(60) - 4] as Pt};

/* ═══════════════════════════════ TISSU CONJONCTIF (lâche) ═══════════════════════════════ */

const FIBERS: Pt[][] = [
	[[-4, 60], [40, 82], [90, 70], [140, 96], [186, 84]],
	[[-4, 150], [50, 126], [100, 150], [150, 132], [186, 150]],
	[[20, 286], [40, 220], [70, 170], [60, 110], [86, 36]],
	[[110, 286], [130, 230], [120, 180], [150, 120], [140, 36]],
	[[-4, 236], [60, 250], [120, 222], [186, 244]],
];
const ELASTIC: Pt[][] = [
	[[-4, 110], [60, 100], [120, 118], [186, 104]],
	[[30, 36], [44, 120], [30, 200], [52, 286]],
	[[160, 36], [150, 130], [170, 210], [150, 286]],
	[[-4, 190], [80, 200], [186, 176]],
];
export const FIBRO: Pt[] = [
	[64, 92],
	[118, 140],
	[40, 168],
	[96, 206],
	[150, 70],
];
export const CONJ_P = {fiber: along(spline(FIBERS[1], 6, false), 0.42), fat: [138, 232] as Pt};

/** Conjonctif lâche : substance fondamentale, fibres de collagène (roses, épaisses), fibres élastiques (fines, sombres), fibroblastes, adipocytes, capillaire, macrophage. */
export const drawConnective = (g: Px, f: number) => {
	g.rect(0, 34, 180, 252, AC.ground);
	for (let y = 34; y < 286; y++) for (let x = 0; x < 180; x++) if ((x * 5 + y * 11) % 37 === 0) g.set(x, y, '#EBD2C6');
	// capillaire en diagonale avec ses globules
	const cap: Pt[] = spline([[-6, 270], [60, 236], [110, 250], [186, 200]], 8, false);
	path(g, cap, 3.5, '#E8A9A4');
	path(g, cap, 2.5, '#F7D9D2');
	for (let i = 0; i < 8; i++) {
		const [x, y] = along(cap, (f / 70 + i / 8) % 1);
		ell(g, x, y, 2, 1.6, AC.rbc);
	}
	// fibres de collagène : bandes épaisses ondulées, striées
	FIBERS.forEach((ctrl, j) => {
		const pts = spline(ctrl.map(([x, y], i) => [x, y + Math.sin(f / 12 + i + j) * 1.2] as Pt), 10, false);
		path(g, pts, 2.6, AC.collagenD);
		path(g, pts, 1.8, AC.collagen);
		pts.forEach(([x, y], i) => i % 5 === 0 && g.set(x, y, AC.collagenD));
	});
	// fibres élastiques : fines, sombres, qui se ramifient
	ELASTIC.forEach((ctrl) => path(g, spline(ctrl, 10, false), 0.5, AC.elastic));
	// fibroblastes : cellules en fuseau, noyau allongé
	FIBRO.forEach(([x, y], i) => {
		const a = rnd(i) * Math.PI;
		const dx = Math.cos(a);
		const dy = Math.sin(a);
		for (let s = -11; s <= 11; s++) {
			const w = Math.max(0, 2.4 * (1 - (s / 11) ** 2));
			g.disk(x + dx * s, y + dy * s, w, '#D8A3BC');
		}
		for (let s = -4; s <= 4; s++) g.disk(x + dx * s, y + dy * s, 1.3, AC.nucleus);
	});
	// adipocytes (grappe en bas à droite) : grosses gouttes de graisse, noyau aplati au bord
	const AD: Pt[] = [
		[130, 222],
		[154, 214],
		[146, 244],
		[170, 238],
		[122, 252],
		[176, 262],
		[150, 270],
	];
	AD.forEach(([x, y], i) => {
		g.disk(x, y, 12.5, AC.fatEdge);
		g.disk(x, y, 11.5, AC.fat);
		ell(g, x - 9, y - 2 + (i % 3), 1.5, 3, AC.nucleus);
	});
	// macrophage : cellule irrégulière, noyau en haricot
	const mx = 84 + Math.round(Math.sin(f / 16) * 3);
	const my = 60;
	for (let a = 0; a < 6.28; a += 0.05) {
		const r = 9 + Math.sin(a * 3 + f / 8) * 2;
		thick(g, mx, my, mx + Math.cos(a) * r, my + Math.sin(a) * r, 0, '#C9A3C9');
	}
	ell(g, mx, my, 4, 3, AC.nucleus);
	ell(g, mx + 2, my - 1, 2, 1.5, '#C9A3C9');
	// mastocyte : granules sombres
	for (let i = 0; i < 26; i++) g.set(58 + rnd(i) * 12, 132 + rnd(i + 50) * 12, '#3B2A55');
};

/* ═══════════════════════════════ TISSU MUSCULAIRE (strié squelettique) ═══════════════════════════════ */

const MF_Y = [52, 92, 132, 172, 212, 252];
export const MUSC_P = {fiber: [90, 150] as Pt, nucleus: [40, 133] as Pt};
/** Contraction (0 relâché → 1 contracté). */
export const muscleSquash = (f: number) => Math.max(0, Math.sin(f / 9)) ** 2;

/** Fibres musculaires striées : bandes sombres (A) et claires (I) avec stries Z, noyaux en périphérie, capillaires entre les fibres ; elles se contractent (les stries se resserrent vers le centre). */
export const drawMuscle = (g: Px, f: number) => {
	g.rect(0, 34, 180, 252, '#F1D6CF'); // endomysium (conjonctif entre les fibres)
	const sq = muscleSquash(f);
	const per = 8 - 2.2 * sq;
	MF_Y.forEach((y0, j) => {
		const h = 30;
		const half = 90 + 84 * (1 - 0.12 * sq);
		const x0 = 90 - half;
		const x1 = 90 + half;
		for (let y = y0; y < y0 + h; y++) {
			const ey = (y - y0) / h;
			const curve = Math.round(Math.sin(ey * Math.PI) * 1.5);
			for (let x = Math.round(x0) - curve; x < Math.round(x1) + curve; x++) {
				const u = (((x - 90) / per) % 1 + 1) % 1; // phase de la strie, centrée sur le milieu
				let c = u < 0.55 ? AC.muscleD : AC.muscleL;
				if (Math.abs(u - 0.775) < 0.06) c = '#5E1A26'; // strie Z au milieu de la bande claire
				if (u > 0.2 && u < 0.35) c = mixHex(AC.muscleD, AC.muscle, 0.6); // zone H
				if (ey < 0.07 || ey > 0.93) c = '#8A2C38'; // sarcolemme
				g.set(x, y, c);
			}
		}
		// noyaux à la périphérie, sous la membrane (aplatis)
		for (let i = 0; i < 4; i++) {
			const nx = 90 + (14 + i * 44 - 90 + (j % 2) * 18) * (1 - 0.12 * sq);
			const ny = i % 2 ? y0 + 3 : y0 + h - 4;
			ell(g, nx, ny, 5, 1.5, AC.nucleus);
		}
		// capillaire dans l'espace entre deux fibres
		if (j < MF_Y.length - 1) {
			const cy = y0 + h + 5;
			for (let i = 0; i < 6; i++) {
				const cx = ((i * 34 + f * (j % 2 ? 1.1 : -1.1)) % 200 + 200) % 200 - 10;
				ell(g, cx, cy, 2, 1.3, AC.rbc);
			}
		}
	});
	// flèches de contraction (les extrémités se rapprochent)
	if (sq > 0.4) {
		for (const y of [44, 286 - 6]) {
			g.textS('>', 4, y - 4, PX.pink);
			g.textS('<', 168, y - 4, PX.pink);
		}
	}
};

/* ═══════════════════════════════ TISSU NERVEUX (neurone) ═══════════════════════════════ */

const SOMA: Pt = [62, 96];
const DENDR: Pt[][] = [
	[SOMA, [40, 70], [24, 52], [10, 46]],
	[[36, 74], [30, 92], [12, 100]],
	[SOMA, [62, 64], [70, 44], [66, 36]],
	[[63, 62], [80, 52], [98, 46]],
	[SOMA, [92, 82], [116, 70], [140, 66]],
	[[110, 73], [118, 54], [126, 40]],
	[SOMA, [36, 112], [20, 136], [6, 150]],
	[[28, 124], [10, 120]],
];
/** Axone : du cône d'émergence jusqu'aux terminaisons. */
const AXON: Pt[] = spline(
	[
		[72, 112],
		[90, 134],
		[110, 152],
		[118, 182],
		[108, 214],
		[112, 244],
		[124, 262],
	],
	10,
	false,
);
export const NERV_P = {soma: SOMA, axon: along(AXON, 0.42), end: [126, 266] as Pt};

/** Neurone : corps cellulaire (noyau clair, nucléole, corps de Nissl), dendrites ramifiées, axone gainé de myéline (nœuds de Ranvier), terminaisons synaptiques ; l'influx (rose) saute d'un nœud à l'autre. */
export const drawNeuron = (g: Px, f: number) => {
	g.rect(0, 34, 180, 252, '#2B3352'); // neuropile sombre
	for (let y = 34; y < 286; y++) for (let x = 0; x < 180; x++) if ((x * 7 + y * 3) % 53 === 0) g.set(x, y, '#3A4468');
	// cellules gliales (astrocytes en étoile)
	for (const [x, y] of [
		[150, 120],
		[40, 220],
		[156, 230],
	] as Pt[]) {
		for (let a = 0; a < 6.28; a += 0.9) thick(g, x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 0, '#6C7FB0');
		g.disk(x, y, 3, '#8FA3D6');
		g.disk(x, y, 1.5, '#3E4F86');
	}
	// dendrites
	DENDR.forEach((d, i) => {
		const pts = spline(d, 6, false);
		pts.forEach(([x, y], k) => {
			const r = Math.max(0.5, 2.6 * (1 - k / pts.length) + (i % 2 ? 0 : 0.4));
			g.disk(x, y, r, AC.neuronD);
		});
		pts.forEach(([x, y], k) => g.disk(x, y, Math.max(0, 1.8 * (1 - k / pts.length) - 0.2), AC.neuron));
	});
	// axone (fin, violet) puis gaine de myéline par segments (cellules de Schwann) avec nœuds de Ranvier
	path(g, AXON, 1.2, AC.neuronD);
	path(g, AXON, 0.5, AC.neuron);
	const SEG = 7;
	for (let s = 0; s < SEG; s++) {
		const a = 0.1 + (s / SEG) * 0.82;
		const b = a + 0.82 / SEG - 0.022;
		const pts: Pt[] = [];
		for (let t = a; t <= b; t += 0.005) pts.push(along(AXON, t));
		path(g, pts, 3.6, AC.myelinD);
		path(g, pts, 2.8, AC.myelin);
		const [nx, ny] = along(AXON, (a + b) / 2);
		ell(g, nx + 3, ny, 1.2, 2, AC.nucleus); // noyau de la cellule de Schwann
	}
	// corps cellulaire : polygone, corps de Nissl, noyau clair et nucléole
	const body = spline(
		[
			[44, 92],
			[52, 78],
			[64, 76],
			[80, 84],
			[84, 100],
			[76, 112],
			[66, 116],
			[50, 110],
		],
		8,
	);
	organPoly(g, body, {base: AC.neuron, edge: AC.neuronD, hi: '#DDBFE8'}, (x, y) => (rnd(x * 13 + y * 7) > 0.86 ? '#6E4A8E' : null));
	g.disk(64, 96, 6.5, '#7D5A93');
	g.disk(64, 96, 5.8, '#F0E2F5');
	g.disk(65, 95, 1.8, AC.nucleus);
	// terminaisons synaptiques sur une fibre musculaire (plaque motrice)
	g.rect(96, 270, 84, 14, AC.muscle);
	for (let x = 96; x < 180; x += 4) g.rect(x, 270, 2, 14, AC.muscleD);
	for (const [dx, dy] of [
		[-8, 4],
		[0, 6],
		[8, 4],
	] as Pt[]) {
		thick(g, 124, 262, 124 + dx, 262 + dy, 0.5, AC.neuronD);
		g.disk(124 + dx, 263 + dy, 2, AC.neuron);
	}
	// influx : il part des dendrites, traverse le corps et saute d'un nœud de Ranvier à l'autre
	const p = (f / 36) % 1;
	if (p < 0.25) {
		const [x, y] = along(spline(DENDR[4], 6, false).reverse(), p / 0.25);
		g.disk(x, y, 2.5, PX.pink);
	} else {
		const node = Math.min(SEG, Math.floor(((p - 0.25) / 0.75) * (SEG + 1)));
		const [x, y] = along(AXON, node === 0 ? 0.05 : 0.1 + (node / SEG) * 0.82 - 0.011);
		g.disk(x, y, 3, PX.pink);
		g.disk(x, y, 1.5, PX.text);
	}
};

/* ═══════════════════════════════ LES 4 TISSUS EN VIGNETTES ═══════════════════════════════ */

export type TissuePart = 'epi' | 'conj' | 'musc' | 'nerv';
export const TISSUE_DRAW: Record<TissuePart, (g: Px, f: number) => void> = {epi: drawEpithelium, conj: drawConnective, musc: drawMuscle, nerv: drawNeuron};
const TILE: Record<TissuePart, Pt> = {epi: [3, 44], conj: [92, 44], musc: [3, 166], nerv: [92, 166]};
const TILE_NAME: Record<TissuePart, string> = {epi: 'ÉPITHÉLIAL', conj: 'CONJONCTIF', musc: 'MUSCULAIRE', nerv: 'NERVEUX'};

/** Les 4 tissus côte à côte (chaque planche réduite de moitié), nom sous chacune. */
export const drawTissueGrid = (g: Px, f: number, on: TissuePart[] | null, named = true, oy = 0) => {
	(Object.keys(TILE) as TissuePart[]).forEach((k) => {
		const o = new Px(180, 320);
		o.fill(PX.bg);
		TISSUE_DRAW[k](o, f);
		const [x, y0] = TILE[k];
		const y = y0 + oy;
		const dim = on && !on.includes(k);
		g.rect(x - 1, y - 1, 87, 108, dim ? PX.line : PX.text);
		const t = new Px(180, 320);
		for (let j = 0; j < 106; j++)
			for (let i = 0; i < 85; i++) {
				const s = (Math.floor(60 + j * 2) * 180 + Math.floor(4 + i * 2)) * 4;
				const c = `#${[0, 1, 2].map((q) => o.data[s + q].toString(16).padStart(2, '0')).join('')}`;
				g.set(x + i, y + j, dim ? dimHex(c) : c);
			}
		void t;
		g.rect(x, y + 96, 85, 11, PX.panel);
		const nm = named ? TILE_NAME[k] : '?';
		g.textS(nm, x + Math.round((85 - nm.length * 8) / 2), y + 98, dim ? PX.line : named ? PX.text : PX.pink);
	});
};

/* ═══════════════════════════════ LE CŒUR DE FACE ═══════════════════════════════ */

export type Tf = {x: number; y: number; k: number};
const T1: Tf = {x: 0, y: 0, k: 1};
const tp = (T: Tf, [x, y]: Pt): Pt => [T.x + x * T.k, T.y + y * T.k];
const tpts = (T: Tf, pts: Pt[]) => pts.map((p) => tp(T, p));

// repère du cœur : planche plein cadre (centre ≈ 92, 160)
const VENTR = spline([
	[62, 132],
	[80, 120],
	[108, 116],
	[132, 124],
	[146, 146],
	[144, 176],
	[132, 204],
	[118, 230],
	[106, 228],
	[82, 212],
	[62, 190],
	[54, 160],
]);
const RA = spline([
	[44, 132],
	[60, 124],
	[70, 140],
	[68, 176],
	[58, 192],
	[44, 184],
	[38, 158],
]);
const R_AURICLE = spline([
	[58, 122],
	[70, 112],
	[82, 116],
	[74, 126],
]);
const L_AURICLE = spline([
	[128, 118],
	[142, 114],
	[148, 126],
	[138, 132],
]);
const AORTA: Pt[] = [
	[92, 122],
	[90, 100],
	[90, 82],
	[96, 68],
	[110, 64],
	[124, 70],
	[130, 84],
	[132, 100],
];
const PULM: Pt[] = [
	[106, 124],
	[110, 106],
	[116, 92],
];
const SVC: Pt[] = [
	[72, 42],
	[72, 100],
	[66, 130],
];
const IVC: Pt[] = [
	[52, 188],
	[54, 214],
];
const LAD: Pt[] = spline(
	[
		[106, 120],
		[104, 146],
		[106, 176],
		[110, 204],
		[114, 226],
	],
	6,
	false,
);
const RCA: Pt[] = spline(
	[
		[88, 122],
		[72, 132],
		[64, 160],
		[66, 190],
		[84, 212],
	],
	6,
	false,
);
export const HEART_P = {heart: [112, 176] as Pt, wall: [134, 176] as Pt, aorta: [104, 64] as Pt, ra: [50, 160] as Pt};
/** Battement (0 → 1, systole brève). */
export const beat = (f: number) => Math.max(0, Math.sin(f / 4.5)) ** 3;

/**
 * Cœur vu de face, comme dans un atlas : ventricules (droit devant, gauche à droite), oreillette droite et auricules,
 * sillon interventriculaire avec l'artère coronaire et sa graisse, aorte et ses 3 branches, tronc pulmonaire, veines
 * caves ; il bat. `T` = position et taille (planche plein cadre par défaut).
 */
export const drawHeart = (g: Px, f: number, T: Tf = T1, dim = false) => {
	const c = (s: string) => (dim ? dimHex(s) : s);
	const b = beat(f);
	const sq = (pts: Pt[]) => pts.map(([x, y]) => [96 + (x - 96) * (1 - 0.04 * b), 150 + (y - 150) * (1 - 0.05 * b)] as Pt);
	const r = Math.max(1, T.k);
	// vaisseaux de la base (derrière)
	path(g, tpts(T, SVC), 5 * T.k, c(AC.veinD));
	path(g, tpts(T, SVC), 4 * T.k, c(AC.vein));
	path(g, tpts(T, IVC), 5 * T.k, c(AC.veinD));
	path(g, tpts(T, IVC), 4 * T.k, c(AC.vein));
	for (const [a, e] of [
		[
			[96, 68],
			[88, 40],
		],
		[
			[108, 64],
			[108, 38],
		],
		[
			[120, 68],
			[132, 42],
		],
	] as Pt[][]) {
		thick(g, ...tp(T, a), ...tp(T, e), 2.6 * T.k, c(AC.artD));
		thick(g, ...tp(T, a), ...tp(T, e), 1.8 * T.k, c(AC.art));
	}
	path(g, tpts(T, AORTA), 8 * T.k, c(AC.artD));
	path(g, tpts(T, AORTA), 7 * T.k, c(AC.art));
	path(g, tpts(T, AORTA.slice(0, 4)), 2.5 * T.k, c('#EC5A6A')); // reflet
	// veines pulmonaires (rouges, à droite, derrière)
	for (const y of [128, 140]) {
		thick(g, ...tp(T, [140, y]), ...tp(T, [162, y - 4]), 2.4 * T.k, c(AC.artD));
		thick(g, ...tp(T, [140, y]), ...tp(T, [162, y - 4]), 1.6 * T.k, c(AC.art));
	}
	// oreillette droite + auricules
	organPoly(g, tpts(T, sq(RA)), tone({base: '#A63E48', edge: '#4E1A22', hi: '#C65A63', sh: '#7E2A33'}, c), undefined, Math.round(3 * r));
	organPoly(g, tpts(T, L_AURICLE), tone({base: '#9A3843', edge: '#4E1A22', sh: '#6E2430'}, c), undefined, Math.round(2 * r));
	// ventricules
	const V = tpts(T, sq(VENTR));
	const lad = tpts(T, sq(LAD));
	organPoly(
		g,
		V,
		tone({base: '#B5444B', edge: '#4E1A22', hi: '#D06A70', sh: '#7E2A33'}, c),
		(x, y) => {
			// ventricule droit (devant, à gauche du sillon) un peu plus clair ; fines stries du muscle
			const [lx] = along(lad, Math.max(0, Math.min(1, (y - lad[0][1]) / (lad[lad.length - 1][1] - lad[0][1]))));
			const base = x < lx ? '#BD4F56' : '#AA3D45';
			return (x * 2 + y * 3) % 11 === 0 ? c('#9C3640') : c(base);
		},
		Math.round(4 * r),
	);
	// tronc pulmonaire (devant l'aorte)
	path(g, tpts(T, PULM), 6.5 * T.k, c(AC.veinD));
	path(g, tpts(T, PULM), 5.5 * T.k, c(AC.vein));
	thick(g, ...tp(T, [116, 92]), ...tp(T, [136, 86]), 3.2 * T.k, c(AC.vein));
	thick(g, ...tp(T, [114, 92]), ...tp(T, [100, 86]), 3 * T.k, c(AC.vein));
	organPoly(g, tpts(T, R_AURICLE), tone({base: '#A63E48', edge: '#4E1A22', hi: '#C65A63'}, c), undefined, Math.round(2 * r));
	// graisse jaune et artères coronaires dans les sillons
	path(g, lad, 3.2 * T.k, c('#F2D04B'));
	path(g, lad, 1.2 * T.k, c(AC.art));
	const rca = tpts(T, sq(RCA));
	path(g, rca, 2.6 * T.k, c('#F2D04B'));
	path(g, rca, 1 * T.k, c(AC.art));
	// petites branches de la coronaire gauche
	for (const t of [0.3, 0.55, 0.78]) {
		const [x, y] = along(lad, t);
		thick(g, x, y, x + 14 * T.k, y + 6 * T.k, 0.4 * T.k, c(AC.art));
	}
	// sang qui sort par l'aorte et le tronc pulmonaire au moment du battement
	if (T.k >= 0.8) {
		const p = (f / 18) % 1;
		const [ax, ay] = along(tpts(T, AORTA), p);
		g.disk(ax, ay, 1.6, c(AC.rbcL));
	}
};

/* ═══════════════════════════════ LA PAROI DU CŒUR EN COUPE ═══════════════════════════════ */

export type WallPart = 'peri' | 'myo' | 'endo' | 'nerf' | 'sang';
export const WALL_Y = {fib: 36, par: 60, cav: 63, visc: 71, epi: 74, myo: 98, endo: 236, lum: 248};
export const WALL_P: Record<WallPart, Pt> = {peri: [40, 52], myo: [76, 160], endo: [60, 242], nerf: [136, 88], sang: [90, 266]};

/**
 * Paroi du cœur en coupe (de dehors en dedans) : péricarde fibreux, feuillet pariétal, cavité péricardique (liquide),
 * feuillet viscéral (épicarde) avec graisse, artère et veine coronaires et un nerf, myocarde (cellules ramifiées,
 * stries, noyau central, disques intercalaires, capillaires), endocarde (endothélium lisse), sang dans la cavité.
 */
export const drawWall = (g: Px, f: number, on: WallPart[] | null) => {
	const c = lit(on);
	const W = WALL_Y;
	const b = beat(f);
	// péricarde fibreux : conjonctif dense, fibres parallèles ondulées
	for (let y = W.fib; y < W.par; y++)
		for (let x = 0; x < 180; x++) {
			const w = Math.sin(x / 7 + y / 2.2 + Math.sin(x / 19) * 2);
			g.set(x, y, c('peri', w > 0.55 ? '#D9B3AE' : (x * 7 + y * 3) % 47 === 0 ? AC.nucleus : '#EED9D2'));
		}
	// feuillet pariétal (mésothélium) + cavité avec un peu de liquide + feuillet viscéral
	g.rect(0, W.par, 180, 3, c('peri', '#C98E9E'));
	g.rect(0, W.cav, 180, W.visc - W.cav, c('peri', '#2C4A7A'));
	for (let i = 0; i < 14; i++) g.set((i * 13 + f * 0.8) % 180, W.cav + 2 + (i % 4), c('peri', '#8FB4E6'));
	g.rect(0, W.visc, 180, 3, c('peri', '#C98E9E'));
	for (let x = 4; x < 180; x += 12) {
		g.rect(x, W.par + 1, 4, 1, c('peri', AC.nucleus));
		g.rect(x + 6, W.visc + 1, 4, 1, c('peri', AC.nucleus));
	}
	// épicarde : graisse (adipocytes) + vaisseaux coronaires + nerf
	for (let y = W.epi; y < W.myo; y++) for (let x = 0; x < 180; x++) g.set(x, y, c('peri', AC.fatEdge));
	for (let i = 0; i < 16; i++) {
		const x = 6 + i * 11 + ((i * 5) % 4);
		const y = W.epi + 6 + ((i * 7) % 12);
		g.disk(x, y, 5.5, c('peri', AC.fat));
	}
	// artère coronaire (paroi épaisse) et veine (paroi fine) en coupe
	g.disk(36, 86, 9, c('peri', '#E7B4A6'));
	g.disk(36, 86, 7.5, c('peri', '#C9545E'));
	g.disk(36, 86, 4.5, c('peri', AC.art));
	g.disk(60, 88, 7, c('peri', '#9FB4E0'));
	ell(g, 60, 88, 6, 4.5, c('peri', AC.veinD));
	// nerf (faisceau jaune) qui entre dans le myocarde
	g.disk(136, 86, 8, c('nerf', AC.nerveD));
	g.disk(136, 86, 7, c('nerf', AC.nerve));
	for (const [dx, dy] of [
		[-3, -2],
		[2, -3],
		[3, 2],
		[-2, 3],
		[0, 0],
	] as Pt[])
		g.disk(136 + dx, 86 + dy, 1.5, c('nerf', '#E8B92A'));
	// myocarde : cellules cardiaques ramifiées (bandes ondulées de longueur variable), stries, noyau central, disques
	// intercalaires en marche d'escalier, branches obliques qui relient deux bandes, capillaires entre les bandes
	const per = 5 - 0.8 * b;
	const BH = 14;
	for (let y = W.myo; y < W.endo; y++)
		for (let x = 0; x < 180; x++) {
			const yy = y - W.myo + Math.round(Math.sin(x / 26 + Math.floor((y - W.myo) / BH)) * 2);
			const band = Math.floor(yy / BH);
			const vy = (yy - band * BH) / BH;
			// bornes des cellules de cette bande : longueurs 28 à 50 px, décalées d'une bande à l'autre
			let x0 = -rnd(band * 7) * 40;
			let cell = 0;
			while (x0 + 28 + rnd(band * 13 + cell) * 22 <= x) {
				x0 += 28 + rnd(band * 13 + cell) * 22;
				cell++;
			}
			const len = 28 + rnd(band * 13 + cell) * 22;
			const ux = (x - x0) / len;
			const gap = vy > 0.84;
			let col = (((x - 90) / per) % 1 + 1) % 1 < 0.5 ? '#B5444B' : '#CF6670';
			if (gap) {
				// branche oblique d'une bande à la suivante, sinon le conjonctif et son capillaire
				const br = rnd(band * 5 + cell) > 0.45 && Math.abs(ux - 0.6 - (vy - 0.84) * 1.5) < 0.06;
				col = br ? '#B5444B' : '#F1D6CF';
			}
			const step = vy < 0.5 ? 0 : 3; // disque en marche d'escalier
			if (!gap && x - x0 >= step && x - x0 < step + 1.4) col = '#4E1A22';
			if (!gap && ((ux - 0.5) * len) ** 2 / 16 + ((vy - 0.42) * BH) ** 2 / 4 <= 1) col = AC.nucleus; // noyau central
			g.set(x, y, c('myo', col));
		}
	for (let band = 0; band < 10; band++) {
		const y = W.myo + band * BH + 13;
		if (y >= W.endo - 2) break;
		for (let i = 0; i < 4; i++) g.disk(((i * 47 + band * 23 + f * (band % 2 ? 1 : -1)) % 200 + 200) % 200 - 10, y + Math.round(Math.sin(i + band) * 1), 1.2, c('myo', AC.rbc));
	}
	// fibres nerveuses : du nerf de l'épicarde vers le myocarde, l'influx descend
	const NF: Pt[][] = [
		[
			[136, 92],
			[130, 120],
			[140, 150],
			[132, 190],
		],
		[
			[134, 92],
			[116, 116],
			[104, 150],
			[110, 176],
		],
		[
			[138, 92],
			[156, 124],
			[150, 160],
			[164, 200],
		],
	];
	NF.forEach((n, i) => {
		const pts = spline(n, 8, false);
		path(g, pts, 0.6, c('nerf', AC.nerve));
		if (!on || on.includes('nerf')) {
			const [x, y] = along(pts, (f / 24 + i * 0.33) % 1);
			g.disk(x, y, 1.8, PX.pink);
		}
	});
	// endocarde : conjonctif fin sous l'endothélium + endothélium tout lisse (cellules plates, noyaux allongés)
	g.rect(0, W.endo, 180, W.lum - W.endo - 3, c('endo', '#F3D7D3'));
	for (let x = 0; x < 180; x++) if ((x * 7) % 9 === 0) g.set(x, W.endo + 4, c('endo', '#E2A9B3'));
	g.rect(0, W.lum - 3, 180, 3, c('endo', '#F6B6C8'));
	for (let x = 2; x < 180; x += 14) g.rect(x, W.lum - 2, 6, 1, c('endo', AC.nucleus));
	// sang dans la cavité : globules rouges (disques biconcaves) qui passent, un globule blanc
	g.rect(0, W.lum, 180, 286 - W.lum, c('sang', '#5A1822'));
	for (let i = 0; i < 22; i++) {
		const x = ((i * 29 + f * (1.4 + (i % 3) * 0.3)) % 200) - 10;
		const y = W.lum + 6 + ((i * 11) % 30);
		ell(g, x, y, 3.2, 2.4, c('sang', AC.rbc));
		g.set(x, y, c('sang', '#A01A2C'));
	}
	g.disk((f * 0.9 + 60) % 200 - 10, 270, 3.5, c('sang', '#E8E2F2'));
	g.disk((f * 0.9 + 60) % 200 - 10, 270, 1.8, c('sang', AC.nucleus));
};

/* ═══════════════════════════════ ARTÈRE ET VEINE EN COUPE ═══════════════════════════════ */

export type VesselPart = 'art' | 'vein' | 'valve';
export const VES_P: Record<VesselPart, Pt> = {art: [48, 96], vein: [134, 116], valve: [90, 228]};

/** Artère (paroi épaisse : intima, limitante élastique ondulée, média musculaire, adventice) et veine (paroi fine, lumière large et aplatie) en coupe ; dessous, une veine ouverte en long avec sa valvule qui laisse remonter le sang vers le cœur. */
export const drawVesselCuts = (g: Px, f: number, on: VesselPart[] | null) => {
	const c = lit(on);
	g.rect(0, 34, 180, 252, c('art', '#2B3352'));
	const pulse = beat(f) * 1.2;
	// artère : 4 couches concentriques
	const [ax, ay] = [48, 120];
	for (let y = ay - 42; y <= ay + 42; y++)
		for (let x = ax - 42; x <= ax + 42; x++) {
			const d = Math.hypot(x - ax, y - ay);
			const a = Math.atan2(y - ay, x - ax);
			let col: string | null = null;
			if (d <= 40) col = (x * 3 + y * 5) % 13 === 0 ? '#D8A890' : '#EBC6B7'; // adventice (conjonctif)
			if (d <= 33) col = Math.abs(Math.sin(d * 1.6)) < 0.25 ? '#8E2C38' : (Math.round(a * 9 + d) % 7 === 0 ? AC.nucleus : '#C9545E'); // média : couches de muscle lisse
			if (d <= 19 + pulse + Math.sin(a * 14) * 0.8) col = '#F7E9A8'; // limitante élastique interne (ondulée)
			if (d <= 18 + pulse - 0.5) col = '#F4D3C4'; // intima (endothélium)
			if (d <= 16.5 + pulse) col = '#5A1822'; // lumière
			if (col) g.set(x, y, c('art', col));
		}
	for (let i = 0; i < 6; i++) {
		const a = i + f / 20;
		ell(g, ax + Math.cos(a) * 8, ay + Math.sin(a) * 8, 2.6, 2, c('art', AC.rbc));
	}
	// petits vaisseaux de la paroi (vasa vasorum)
	for (const a of [0.6, 2.4, 4.1]) g.disk(ax + Math.cos(a) * 37, ay + Math.sin(a) * 37, 1.2, c('art', AC.art));
	// veine : lumière large, aplatie, paroi fine
	const [vx, vy] = [134, 124];
	for (let y = vy - 36; y <= vy + 36; y++)
		for (let x = vx - 46; x <= vx + 46; x++) {
			const e = Math.hypot((x - vx) / 40, (y - vy) / 30 + Math.sin((x - vx) / 14) * 0.08);
			let col: string | null = null;
			if (e <= 1) col = (x * 5 + y * 3) % 17 === 0 ? '#C7B3D8' : '#DCCDE6'; // adventice
			if (e <= 0.9) col = '#9C7FB0'; // média fine
			if (e <= 0.84) col = '#E6D9F0'; // intima
			if (e <= 0.8) col = '#3A1830'; // lumière
			if (col) g.set(x, y, c('vein', col));
		}
	for (let i = 0; i < 9; i++) ell(g, vx - 24 + (i % 5) * 12, vy - 8 + Math.floor(i / 5) * 14 + Math.sin(f / 15 + i), 2.8, 2, c('vein', '#A42A3E'));
	// veine en long avec sa valvule (deux replis en nid de pigeon) : le sang remonte, la valvule s'ouvre puis se ferme
	const [lx0, lx1] = [50, 130];
	g.rect(lx0 - 4, 180, lx1 - lx0 + 8, 104, c('valve', '#9C7FB0'));
	g.rect(lx0, 180, lx1 - lx0, 104, c('valve', '#3A1830'));
	const open = 0.5 + 0.5 * Math.sin(f / 10);
	for (const s of [-1, 1]) {
		const xw = s < 0 ? lx0 : lx1;
		for (let i = 0; i <= 24; i++) {
			const t = i / 24;
			const x = xw - s * t * (34 - 12 * open);
			const y = 214 + t * (16 - 10 * open) - Math.sin(t * Math.PI) * 4;
			thick(g, xw, 238, x, y, 0.6, c('valve', '#E6D9F0'));
		}
	}
	for (let i = 0; i < 8; i++) {
		const y = 280 - ((f * (0.6 + open) + i * 13) % 100);
		const x = 90 + Math.sin(i * 2) * 20 * (y < 238 && y > 212 ? 0.4 : 1);
		ell(g, x, y, 2.6, 2, c('valve', '#A42A3E'));
	}
	// flèche : vers le cœur (en haut)
	if (!on || on.includes('valve')) for (let i = 0; i < 4; i++) g.rect(149 + i, 196 - i, 9 - 2 * i, 1, PX.pink), g.rect(152, 196, 3, 12, PX.pink);
};

/* ═══════════════════════════════ LA SILHOUETTE ═══════════════════════════════ */

const caps = (x: number, y: number, ax: number, ay: number, bx: number, by: number, r0: number, r1 = r0) => {
	const dx = bx - ax;
	const dy = by - ay;
	const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
	return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= r0 + (r1 - r0) * t;
};
const TORSO = spline([
	[60, 82],
	[90, 76],
	[120, 82],
	[124, 96],
	[118, 126],
	[112, 150],
	[118, 170],
	[112, 184],
	[90, 188],
	[68, 184],
	[62, 170],
	[68, 150],
	[62, 126],
	[56, 96],
]);
/** Silhouette du corps de face (proportions réelles : 8 têtes). */
export const inBody = (x: number, y: number) =>
	((x - 90) / 12.5) ** 2 + ((y - 50) / 15.5) ** 2 <= 1 ||
	caps(x, y, 90, 62, 90, 80, 7) ||
	inPoly(TORSO, x + 0.5, y + 0.5) ||
	caps(x, y, 62, 88, 52, 138, 7, 5.5) ||
	caps(x, y, 52, 138, 46, 182, 5.5, 4) ||
	((x - 45) / 4.5) ** 2 + ((y - 192) / 9) ** 2 <= 1 ||
	caps(x, y, 118, 88, 128, 138, 7, 5.5) ||
	caps(x, y, 128, 138, 134, 182, 5.5, 4) ||
	((x - 135) / 4.5) ** 2 + ((y - 192) / 9) ** 2 <= 1 ||
	caps(x, y, 78, 178, 78, 230, 11, 7) ||
	caps(x, y, 78, 230, 78, 274, 7, 4.5) ||
	caps(x, y, 78, 276, 72, 282, 3.5) ||
	caps(x, y, 102, 178, 102, 230, 11, 7) ||
	caps(x, y, 102, 230, 102, 274, 7, 4.5) ||
	caps(x, y, 102, 276, 108, 282, 3.5);
/** Silhouette en transparence (peau éteinte, contour net). */
export const drawSilhouette = (g: Px, dim = 0.62) => {
	const base = mixHex(AC.skin, PX.bg, dim);
	organ(g, inBody, [30, 30, 150, 286], {base, edge: mixHex(AC.skin, PX.bg, 0.15), hi: mixHex(AC.skin, PX.bg, dim - 0.1)}, undefined, 2);
	// nombril, clavicules discrètes
	g.set(90, 150, mixHex(AC.skin, PX.bg, 0.3));
};

/* ═══════════════════════════════ L'APPAREIL CARDIOVASCULAIRE ═══════════════════════════════ */

export type CardioPart = 'coeur' | 'art' | 'vein';
const ARTERIES: Pt[][] = [
	// aorte : crosse puis aorte descendante
	[[92, 108], [92, 92], [98, 88], [102, 94], [100, 112], [96, 150], [92, 168]],
	// carotides
	[[94, 90], [86, 82], [86, 50]],
	[[97, 89], [96, 50]],
	// sous-clavières → humérales → radiales / ulnaires
	[[86, 82], [70, 84], [60, 92], [54, 120], [52, 138], [48, 160], [46, 184]],
	[[52, 138], [52, 160], [50, 184]],
	[[100, 90], [112, 84], [120, 92], [126, 120], [128, 138], [132, 160], [134, 184]],
	[[128, 138], [128, 160], [130, 184]],
	// rénales
	[[96, 140], [80, 140]],
	[[96, 140], [110, 138]],
	// iliaques → fémorales → poplitées → tibiales
	[[92, 168], [80, 180], [78, 200], [78, 230], [78, 252], [76, 276]],
	[[92, 168], [102, 180], [102, 200], [102, 230], [102, 252], [104, 276]],
];
const VEINS: Pt[][] = [
	// veine cave supérieure, jugulaires, sous-clavières → bras
	[[88, 112], [88, 88]],
	[[88, 88], [81, 80], [81, 50]],
	[[88, 88], [100, 82], [101, 50]],
	[[81, 80], [66, 82], [57, 92], [50, 120], [48, 138], [43, 160], [42, 184]],
	[[100, 82], [114, 82], [123, 92], [130, 120], [132, 138], [137, 160], [138, 184]],
	// veine cave inférieure, rénales, iliaques → fémorales → grandes saphènes
	[[90, 118], [90, 150], [88, 170]],
	[[90, 142], [78, 144]],
	[[90, 140], [108, 142]],
	[[88, 170], [83, 180], [82, 200], [83, 230], [84, 252], [82, 276]],
	[[88, 170], [97, 180], [97, 200], [97, 230], [96, 252], [98, 276]],
];
export const CARDIO_P: Record<CardioPart, Pt> = {coeur: [92, 108], art: [78, 214], vein: [97, 214]};
const HEART_SMALL: Tf = {x: 92 - 96 * 0.2, y: 112 - 160 * 0.2, k: 0.2};

const vesselTree = (g: Px, f: number, trees: Pt[][], col: string, dark: string, dir: 1 | -1, show: boolean) =>
	trees.forEach((p, i) => {
		const pts = spline(p, 4, false);
		path(g, pts, 1.2, dark);
		path(g, pts, 0.5, col);
		if (!show) return;
		// le sang avance : du cœur vers le corps (artères), du corps vers le cœur (veines)
		for (let k = 0; k < 3; k++) {
			const t = (((f / 40 + k / 3 + i * 0.13) % 1) + 1) % 1;
			const [x, y] = along(pts, dir > 0 ? t : 1 - t);
			g.rect(x - 1, y - 1, 2, 2, mixHex(col, '#FFFFFF', 0.45));
		}
	});

/** Silhouette en transparence : cœur, artères (rouges) et veines (bleues) aux vrais trajets ; le sang circule. */
export const drawCardio = (g: Px, f: number, on: CardioPart[] | null) => {
	const c = lit(on);
	drawSilhouette(g);
	const show = (k: CardioPart) => !on || on.includes(k);
	vesselTree(g, f, VEINS, c('vein', AC.vein), c('vein', AC.veinD), -1, show('vein'));
	vesselTree(g, f, ARTERIES, c('art', AC.art), c('art', AC.artD), 1, show('art'));
	drawHeart(g, f, HEART_SMALL, !show('coeur'));
};

/* ═══════════════════════════════ L'ORGANISME (organes en place) ═══════════════════════════════ */

export type BodyPart = 'nerveux' | 'respi' | 'coeur' | 'digestif' | 'urinaire';
export const BODY_P: Record<BodyPart, Pt> = {nerveux: [90, 46], respi: [76, 112], coeur: [94, 116], digestif: [102, 150], urinaire: [90, 176]};

const sulci = (x: number, y: number, s = 1) => Math.abs(Math.sin(x / (3.2 * s) + Math.sin(y / (4.1 * s)) * 2.1) * Math.cos(y / (3.6 * s) + Math.sin(x / (5 * s)) * 1.7)) < 0.13;
const LUNG_R = spline([
	[86, 96],
	[78, 94],
	[68, 104],
	[64, 124],
	[64, 140],
	[74, 136],
	[86, 140],
]);
const LUNG_L = spline([
	[94, 96],
	[102, 94],
	[112, 104],
	[116, 124],
	[116, 140],
	[106, 136],
	[98, 138],
	[100, 124],
	[96, 118],
]);
const LIVER_S = spline([
	[64, 140],
	[90, 138],
	[100, 142],
	[92, 152],
	[70, 156],
	[64, 150],
]);
const STOM_S = spline([
	[98, 140],
	[110, 138],
	[116, 148],
	[110, 160],
	[100, 162],
	[94, 156],
	[100, 150],
]);

/** Le corps entier avec ses organes en place, chacun à la bonne forme ; `on` = systèmes en couleur. */
export const drawOrganism = (g: Px, f: number, on: BodyPart[] | null) => {
	const c = lit(on);
	const ct = (k: BodyPart, t: Tone) => tone(t, (s) => c(k, s));
	drawSilhouette(g);
	const br = Math.max(0, Math.sin(f / 10));
	// système nerveux : cerveau (circonvolutions), cervelet, moelle, nerfs
	organ(g, (x, y) => ((x - 90) / 11) ** 2 + ((y - 46) / 9.5) ** 2 <= 1 && y < 54 + (x - 90) / 4, [76, 34, 104, 58], ct('nerveux', {base: '#F2A7B5', edge: '#9C4A5E', hi: '#F8C6D0'}), (x, y) => (sulci(x, y, 0.6) ? c('nerveux', '#C26A7C') : null), 2);
	ell(g, 95, 56, 4, 2.5, c('nerveux', '#E58FA2'));
	thick(g, 90, 56, 90, 168, 1, c('nerveux', '#F2E3B0'));
	for (let y = 84; y < 166; y += 10) {
		thick(g, 90, y, 82, y + 6, 0, c('nerveux', AC.nerve));
		thick(g, 90, y, 98, y + 6, 0, c('nerveux', AC.nerve));
	}
	path(g, [[90, 168], [80, 200], [78, 270]], 0, c('nerveux', AC.nerve));
	path(g, [[90, 168], [100, 200], [102, 270]], 0, c('nerveux', AC.nerve));
	path(g, [[90, 86], [62, 92], [52, 140], [46, 186]], 0, c('nerveux', AC.nerve));
	path(g, [[90, 86], [118, 92], [128, 140], [134, 186]], 0, c('nerveux', AC.nerve));
	// respiratoire : trachée, bronches, poumons qui respirent
	thick(g, 90, 64, 90, 96, 1.6, c('respi', '#E8C7C0'));
	for (let y = 66; y < 96; y += 3) g.rect(89, y, 3, 1, c('respi', '#B98F88'));
	const lung = (pts: Pt[]) => pts.map(([x, y]) => [90 + (x - 90) * (1 + 0.04 * br), 96 + (y - 96) * (1 + 0.06 * br)] as Pt);
	for (const L of [LUNG_R, LUNG_L]) organPoly(g, lung(L), ct('respi', {base: '#F09A9E', edge: '#A2424C', hi: '#F7C0C2', sh: '#D4727A'}), (x, y) => ((x * 5 + y * 3) % 7 === 0 ? c('respi', '#E07F86') : null), 2);
	// cœur (entre les poumons)
	drawHeart(g, f, {x: 94 - 96 * 0.17, y: 118 - 160 * 0.17, k: 0.17}, !(!on || on.includes('coeur')));
	// diaphragme
	path(g, spline([[62, 142], [76, 134], [90, 138], [104, 134], [118, 142]], 4, false), 0.6, c('respi', '#C9545E'));
	// digestif : foie, estomac, intestin grêle, côlon qui l'encadre
	organPoly(g, LIVER_S, ct('digestif', {base: '#9E3B2E', edge: '#5A1E16', hi: '#BF5A48'}), undefined, 2);
	g.disk(80, 155, 2, c('digestif', '#5E8C3A'));
	organPoly(g, STOM_S, ct('digestif', {base: '#E89A8C', edge: '#9C4A3E', hi: '#F4BFB3'}), (x, y) => ((x + y) % 5 === 0 ? c('digestif', '#D07A6C') : null), 2);
	// côlon (cadre) puis grêle au milieu
	path(g, [[70, 186], [68, 164], [72, 160], [108, 160], [112, 164], [112, 182], [100, 188], [94, 190]], 3, c('digestif', '#B9664A'));
	path(g, [[70, 186], [68, 164], [72, 160], [108, 160], [112, 164], [112, 182], [100, 188], [94, 190]], 2, c('digestif', '#D98C6A'));
	for (let j = 0; j < 4; j++)
		for (let x = 76; x < 106; x++) {
			const y = 166 + j * 5 + Math.round(Math.sin(x / 2.6 + j * 1.7 + f / 6) * 1.6);
			g.rect(x, y, 1, 3, c('digestif', j % 2 ? '#F2A6A0' : '#E88E88'));
		}
	// urinaire : reins (derrière), uretères, vessie
	for (const [x, y, s] of [
		[78, 148, -1],
		[102, 146, 1],
	] as [number, number, number][]) {
		organ(g, (px, py) => ((px - x) / 4.5) ** 2 + ((py - y) / 7) ** 2 <= 1 && !(((px - x + s * 4.5) / 2) ** 2 + ((py - y) / 2.5) ** 2 <= 1), [x - 6, y - 8, x + 6, y + 8], ct('urinaire', {base: '#A0453B', edge: '#5A1E16', hi: '#C0665A'}), undefined, 1);
	}
	path(g, [[82, 150], [84, 176], [88, 192]], 0, c('urinaire', '#F2D04B'));
	path(g, [[98, 148], [96, 176], [92, 192]], 0, c('urinaire', '#F2D04B'));
	organ(g, (x, y) => ((x - 90) / 6) ** 2 + ((y - 194) / 4.5) ** 2 <= 1, [83, 189, 97, 199], ct('urinaire', {base: '#E8A86E', edge: '#9C6A2E', hi: '#F4C894'}), undefined, 1);
};

/* ═══════════════════════════════ SYSTÈME NERVEUX (gros plan) ═══════════════════════════════ */

const BRAIN = spline([
	[30, 104],
	[28, 80],
	[40, 58],
	[64, 44],
	[96, 40],
	[124, 46],
	[146, 62],
	[156, 86],
	[152, 108],
	[136, 118],
	[112, 118],
	[96, 124],
	[76, 126],
	[54, 124],
	[38, 118],
]);
const CEREB = spline([
	[112, 120],
	[132, 116],
	[150, 112],
	[154, 128],
	[140, 142],
	[120, 142],
	[110, 134],
]);
export const NERVOUS_P = {cerveau: [76, 76] as Pt, moelle: [114, 212] as Pt, cervelet: [136, 130] as Pt};

/** Encéphale de profil (lobes, circonvolutions, scissures latérale et centrale, cervelet, tronc cérébral), moelle épinière dans les vertèbres, nerfs rachidiens ; un influx descend. */
export const drawNervous = (g: Px, f: number) => {
	// tête de profil (en transparence) et colonne
	organ(
		g,
		(x, y) => ((x - 92) / 72) ** 2 + ((y - 92) / 64) ** 2 <= 1 || caps(x, y, 112, 140, 116, 168, 22, 18),
		[16, 26, 168, 190],
		{base: mixHex(AC.skin, PX.bg, 0.72), edge: mixHex(AC.skin, PX.bg, 0.3)},
		undefined,
		2,
	);
	for (let y = 160; y < 290; y += 14) {
		organ(g, (x, yy) => Math.abs(x - 114) <= 9 && yy >= y && yy <= y + 10, [104, y, 124, y + 10], {base: '#E8E2D0', edge: '#9C9480', hi: '#F6F2E6'}, undefined, 1);
		g.rect(104, y + 11, 21, 3, '#C9B9A8'); // disque
	}
	// cerveau : circonvolutions, lobes nuancés
	organPoly(
		g,
		BRAIN,
		{base: '#F2A7B5', edge: '#8E3F52', hi: '#F8C6D0', sh: '#D98597'},
		(x, y) => {
			if (sulci(x, y)) return '#B4606F';
			return x < 70 ? '#F2A7B5' : x < 112 && y < 88 ? '#F0A0B0' : '#EEA0AE';
		},
		3,
	);
	// scissure latérale (de Sylvius) et sillon central (de Rolando), plus marqués
	path(g, spline([[56, 108], [82, 98], [104, 92], [118, 88]], 6, false), 0.8, '#7A2E40');
	path(g, spline([[98, 42], [94, 62], [88, 80], [84, 96]], 6, false), 0.8, '#7A2E40');
	// cervelet (fines lamelles) et tronc cérébral
	organPoly(g, CEREB, {base: '#E58FA2', edge: '#8E3F52', hi: '#F2B3C0'}, (x, y) => (Math.sin(y / 1.6 + x / 12) > 0.6 ? '#B4606F' : null), 2);
	organPoly(g, spline([[100, 118], [114, 116], [120, 138], [118, 160], [110, 160], [104, 138]], 6), {base: '#F0C4B0', edge: '#9C6A5A', hi: '#F8DCCD'}, undefined, 2);
	// moelle épinière (dans le canal) + nerfs rachidiens par paires
	thick(g, 114, 158, 114, 288, 3, '#C9B074');
	thick(g, 114, 158, 114, 288, 2.2, '#F2E3B0');
	for (let y = 172; y < 286; y += 14) {
		for (const s of [-1, 1]) {
			path(g, [[114, y], [114 + s * 14, y + 4], [114 + s * 30, y + 12], [114 + s * 46, y + 14]], 0.6, AC.nerve);
			g.disk(114 + s * 14, y + 4, 2, AC.nerveD); // ganglion
		}
	}
	// influx : du cerveau vers la moelle, puis dans un nerf
	const p = (f / 40) % 1;
	const trail: Pt[] = [[70, 76], [96, 96], [110, 130], [114, 170], [114, 240], [140, 250], [160, 254]];
	const [x, y] = along(trail, p);
	g.disk(x, y, 2.6, PX.pink);
	g.disk(x, y, 1.2, PX.text);
};

/* ═══════════════════════════════ SYSTÈME RESPIRATOIRE (gros plan) ═══════════════════════════════ */

const LR = spline([
	[78, 92],
	[60, 88],
	[40, 108],
	[28, 150],
	[24, 200],
	[28, 238],
	[46, 236],
	[66, 226],
	[82, 230],
	[84, 180],
	[80, 130],
]);
const LL = spline([
	[102, 92],
	[120, 88],
	[140, 108],
	[152, 150],
	[156, 200],
	[152, 238],
	[134, 236],
	[118, 226],
	[104, 214],
	[112, 196],
	[106, 176],
	[98, 150],
	[100, 120],
]);
const BRONCHI: Pt[][] = [
	[[90, 116], [74, 128], [62, 150], [50, 178], [42, 210]],
	[[62, 150], [44, 140], [34, 130]],
	[[74, 128], [60, 112], [52, 104]],
	[[50, 178], [62, 200], [66, 220]],
	[[90, 116], [108, 128], [120, 150], [132, 180], [140, 212]],
	[[120, 150], [138, 138], [146, 128]],
	[[132, 180], [120, 200], [118, 216]],
];
export const RESP_P = {trachee: [90, 80] as Pt, poumons: [44, 176] as Pt, diaphragme: [90, 250] as Pt};

/** Larynx, trachée (anneaux de cartilage), bronches, poumons (3 lobes à droite, 2 à gauche avec l'encoche du cœur), plèvre, côtes, diaphragme ; on inspire, on expire. */
export const drawRespiratory = (g: Px, f: number) => {
	const br = Math.max(0, Math.sin(f / 14));
	const S = (pts: Pt[]) => pts.map(([x, y]) => [90 + (x - 90) * (1 + 0.035 * br), 92 + (y - 92) * (1 + 0.05 * br)] as Pt);
	// côtes (derrière, discrètes)
	for (let i = 0; i < 7; i++) {
		const y = 96 + i * 22;
		for (const s of [-1, 1]) path(g, spline([[90 + s * 8, y - 4], [90 + s * 40, y - 8], [90 + s * 66, y + 6], [90 + s * 72, y + 26]], 6, false), 1.2, '#4A5578');
	}
	// poumons : lobes et scissures, plèvre brillante, tissu tacheté
	for (const L of [LR, LL])
		organPoly(g, S(L), {base: '#F09A9E', edge: '#A2424C', hi: '#F9C9CB', sh: '#D4727A'}, (x, y) => (rnd(x * 17 + y * 31) > 0.9 ? '#E07F86' : rnd(x * 7 + y * 13) > 0.95 ? '#F7B8BB' : null), 4);
	// scissures : 2 à droite (horizontale + oblique), 1 à gauche (oblique)
	path(g, S(spline([[30, 168], [52, 160], [80, 158]], 6, false)), 0.5, '#A2424C');
	path(g, S(spline([[34, 120], [50, 170], [70, 226]], 6, false)), 0.5, '#A2424C');
	path(g, S(spline([[146, 116], [130, 170], [118, 224]], 6, false)), 0.5, '#A2424C');
	// arbre bronchique visible en transparence
	BRONCHI.forEach((b) => path(g, S(spline(b, 5, false)), 0.9, '#E3C4BE'));
	// larynx, trachée à anneaux, carène
	organ(g, (x, y) => Math.abs(x - 90) <= 9 - (y - 40) / 6 && y >= 40 && y <= 58, [80, 40, 100, 58], {base: '#E8D4C0', edge: '#9C8470', hi: '#F6EADB'}, undefined, 1);
	g.rect(87, 44, 7, 2, '#C9B39C');
	organ(g, (x, y) => Math.abs(x - 90) <= 5 && y >= 58 && y <= 114, [84, 58, 96, 114], {base: '#E3C4BE', edge: '#9C746E'}, (x, y) => ((y - 58) % 4 === 0 ? '#F6E6E1' : null), 1);
	thick(g, 90, 114, 76, 126, 3, '#E3C4BE');
	thick(g, 90, 114, 104, 126, 3, '#E3C4BE');
	// diaphragme : dôme musculaire qui descend à l'inspiration
	const dy = br * 8;
	path(g, spline([[20, 248 + dy], [50, 228 + dy], [90, 236 + dy], [130, 228 + dy], [160, 248 + dy]], 8, false), 2.6, '#C9545E');
	path(g, spline([[20, 250 + dy], [50, 230 + dy], [90, 238 + dy], [130, 230 + dy], [160, 250 + dy]], 8, false), 0.5, '#8E2C38');
	// air qui entre (inspiration) ou sort
	const up = Math.cos(f / 14) < 0;
	for (let i = 0; i < 4; i++) {
		const t = ((f / 20 + i / 4) % 1) * 0.9;
		const [x, y] = along(up ? [[90, 40], [90, 114], [70, 132], [52, 170]] : [[90, 40], [90, 114], [110, 132], [128, 170]], up ? t : 1 - t);
		g.rect(x - 1, y - 1, 2, 2, '#BFE3FF');
	}
};

/* ═══════════════════════════════ SYSTÈME DIGESTIF (gros plan) ═══════════════════════════════ */

const LIVER = spline([
	[22, 104],
	[60, 90],
	[100, 92],
	[118, 100],
	[110, 112],
	[86, 126],
	[58, 138],
	[32, 136],
	[20, 122],
]);
const STOMACH = spline([
	[100, 92],
	[126, 82],
	[150, 96],
	[156, 124],
	[146, 150],
	[122, 160],
	[100, 156],
	[92, 146],
	[108, 140],
	[124, 128],
	[122, 110],
	[108, 104],
]);
const COLON: Pt[] = [
	[48, 252],
	[38, 230],
	[36, 190],
	[40, 168],
	[70, 162],
	[110, 166],
	[140, 160],
	[150, 176],
	[150, 226],
	[140, 246],
	[116, 254],
	[100, 262],
	[92, 284],
];
export const DIG_P = {foie: [44, 112] as Pt, estomac: [138, 110] as Pt, intestin: [92, 208] as Pt, colon: [38, 206] as Pt};

/** Œsophage, foie (lobes) et vésicule biliaire, estomac (plis de la muqueuse), duodénum, intestin grêle en anses, côlon en cadre (bosselures), rectum ; les aliments descendent, l'intestin ondule. */
export const drawDigestive = (g: Px, f: number) => {
	// œsophage (derrière le foie)
	thick(g, 98, 34, 106, 92, 4, '#B9664A');
	thick(g, 98, 34, 106, 92, 3, '#E8A08C');
	const p = (f / 40) % 1;
	const [bx, by] = along([[98, 36], [106, 90], [130, 110], [124, 146]], p);
	g.disk(bx, by, 2.4, '#C9A23B'); // bouchée qui descend
	// côlon : cadre bosselé (haustrations)
	const col = spline(COLON, 6, false);
	path(g, col, 9, '#9C5238');
	path(g, col, 8, '#D98C6A');
	col.forEach(([x, y], i) => i % 6 === 0 && g.disk(x, y, 2.2, '#C07656'));
	// intestin grêle : anses qui ondulent au milieu du cadre
	for (let j = 0; j < 7; j++) {
		const loop: Pt[] = [];
		for (let x = 52; x <= 136; x += 2) loop.push([x, 178 + j * 10 + Math.sin(x / 7 + j * 1.9 + f / 7) * 4]);
		path(g, loop, 4, '#B85A5E');
		path(g, loop, 3, j % 2 ? '#F2A6A0' : '#EE9A96');
	}
	// duodénum en C
	path(g, spline([[100, 154], [110, 166], [96, 176], [82, 168]], 6, false), 3.5, '#E89A8C');
	// estomac : plis de la muqueuse (rugosités), en J
	organPoly(g, STOMACH, {base: '#E89A8C', edge: '#9C4A3E', hi: '#F4BFB3', sh: '#C97666'}, (x, y) => (Math.sin(x / 3 + y / 9 + Math.sin(y / 5)) > 0.75 ? '#D07A6C' : null), 3);
	// foie : 2 lobes, ligament, vésicule biliaire verte en dessous
	organPoly(g, LIVER, {base: '#9E3B2E', edge: '#5A1E16', hi: '#C05A48', sh: '#7A2A20'}, (x, y) => (rnd(x * 11 + y * 23) > 0.93 ? '#8A3226' : null), 4);
	path(g, spline([[76, 92], [72, 110], [64, 134]], 4, false), 0.5, '#5A1E16');
	organ(g, (x, y) => ((x - 66) / 5) ** 2 + ((y - 138) / 8) ** 2 <= 1, [60, 129, 72, 147], {base: '#5E8C3A', edge: '#2F4E1C', hi: '#86B35A'}, undefined, 1);
	// rectum
	thick(g, 92, 270, 92, 286, 4, '#B9664A');
};

/* ═══════════════════════════════ SYSTÈME URINAIRE (gros plan) ═══════════════════════════════ */

export const URI_P = {reins: [44, 116] as Pt, vessie: [90, 238] as Pt, uretere: [64, 180] as Pt};
const kidney = (g: Px, x: number, y: number, s: 1 | -1) => {
	// rein en haricot (hile vers le milieu) : cortex, pyramides de la médullaire, bassinet
	const inside = (px: number, py: number) => ((px - x) / 19) ** 2 + ((py - y) / 30) ** 2 <= 1 && !(((px - x - s * 17) / 7) ** 2 + ((py - y) / 9) ** 2 <= 1);
	organ(g, inside, [x - 22, y - 32, x + 22, y + 32], {base: '#A0453B', edge: '#4E1A16', hi: '#C0665A', sh: '#7A2E28'}, (px, py) => {
		const dx = px - x;
		const dy = py - y;
		const r = Math.hypot(dx / 19, dy / 30);
		if (r < 0.8) {
			const a = Math.atan2(dy, dx * s);
			return Math.cos(a * 4) > 0.2 ? '#7A2E28' : '#B85A4E'; // pyramides
		}
		return null;
	});
	ell(g, x + s * 9, y, 5, 8, '#F2E3B0'); // bassinet
	// glande surrénale (au-dessus)
	organ(g, (px, py) => py >= y - 38 && py <= y - 28 && Math.abs(px - x + s * 2) <= (py - (y - 38)) * 1.2, [x - 14, y - 39, x + 14, y - 27], {base: '#E8B92A', edge: '#8A6A12'}, undefined, 1);
};

/** Reins (cortex, pyramides, bassinet, surrénales), artères et veines rénales sur l'aorte et la veine cave, uretères, vessie (paroi, urine), urètre ; l'urine descend goutte à goutte. */
export const drawUrinary = (g: Px, f: number) => {
	// aorte et veine cave inférieure au milieu, vaisseaux rénaux
	thick(g, 94, 34, 94, 210, 4.5, AC.artD);
	thick(g, 94, 34, 94, 210, 3.5, AC.art);
	thick(g, 84, 34, 84, 210, 5, AC.veinD);
	thick(g, 84, 34, 84, 210, 4, AC.vein);
	thick(g, 94, 116, 132, 112, 2, AC.art);
	thick(g, 94, 122, 56, 124, 2, AC.art);
	thick(g, 84, 108, 132, 104, 2, AC.vein);
	thick(g, 84, 116, 56, 116, 2, AC.vein);
	// iliaques
	path(g, [[94, 208], [118, 240], [130, 286]], 2.4, AC.art);
	path(g, [[84, 208], [60, 240], [50, 286]], 2.8, AC.vein);
	kidney(g, 44, 120, 1);
	kidney(g, 136, 112, -1);
	// uretères jusqu'à la vessie
	const UL: Pt[] = spline([[54, 124], [60, 160], [66, 200], [80, 230]], 6, false);
	const UR: Pt[] = spline([[126, 116], [118, 160], [112, 200], [100, 230]], 6, false);
	for (const u of [UL, UR]) {
		path(g, u, 1.6, '#C9A23B');
		path(g, u, 0.9, '#F2E3B0');
		const [x, y] = along(u, (f / 45) % 1);
		g.disk(x, y, 1.6, '#F2D04B');
	}
	// vessie : paroi épaisse (muscle), urine dedans qui se remplit doucement, urètre
	const fill = 0.5 + 0.2 * Math.sin(f / 40);
	organ(g, (x, y) => ((x - 90) / 26) ** 2 + ((y - 240) / 20) ** 2 <= 1 && y >= 222 - 0 || (Math.abs(x - 90) <= 26 - (y - 240) && y > 240 && y < 262), [62, 218, 118, 262], {base: '#E8A86E', edge: '#8E5A2E', hi: '#F4C894'}, (x, y) => {
		const inner = ((x - 90) / 21) ** 2 + ((y - 241) / 15) ** 2 <= 1;
		if (!inner) return null;
		return y > 256 - 30 * fill ? '#F2D04B' : '#F7E6A8';
	}, 2);
	thick(g, 90, 262, 90, 286, 2, '#E8A86E');
	thick(g, 90, 262, 90, 286, 1, '#F2D04B');
};

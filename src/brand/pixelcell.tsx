// Cellule animale au pixel, vivante, d'après un schéma de manuel (n° 104) : `drawCell(g, f, lit)` dessine la cellule dans
// la toile 180 × 320 (centre 90, 172) ; `lit` = structures montrées en couleur, tout le reste presque éteint (masque).
import {Px, PX} from './pixel';
import {mixHex as mix} from './pixelanat';

export type CellPart = 'membrane' | 'cyto' | 'mt' | 'mf' | 'fi' | 'noyau' | 'pore' | 'chromatine' | 'nucleole' | 'ribo' | 'rer' | 'rel' | 'golgi' | 'vsec' | 'mito' | 'lyso' | 'perox' | 'centro';

/** Couleurs de manuel (vraies couleurs du schéma de référence). */
export const CELL_C = {
	cyto: '#F6E3B4',
	cytoDark: '#EDD39A',
	memb: '#D9A85B',
	membDark: '#9C6A2E',
	nuc: '#8E6BB8',
	nucLight: '#A98AD0',
	nucDark: '#4B2F7A',
	rer: '#6C6FD0',
	rerDark: '#2D2A6A',
	rel: '#5C8FD6',
	golgi: '#F29BB5',
	golgiDark: '#B8486E',
	mito: '#F39C3D',
	mitoDark: '#A4561A',
	lyso: '#EE7FA6',
	lysoDark: '#8E2F57',
	perox: '#7FB77E',
	peroxDark: '#3F7A44',
	centro: '#9A7A4E',
	mt: '#8F96A3',
	mf: '#6E8B6E',
	fi: '#9A84B6',
	ribo: '#3B2A55',
	vesicle: '#F7C6D3',
};



const CX = 90;
const CY = 172;
const RX = 80;
const RY = 68;
const NX = 66;
const NY = 178;
const NR = 26;

/** Repères des structures (point d'ancrage des légendes et des numéros), en pixels logiques. */
export const CELL_P: Record<CellPart, [number, number]> = {
	membrane: [21, 138],
	cyto: [44, 214],
	mt: [140, 142],
	mf: [161, 196],
	fi: [44, 124],
	noyau: [88, 192],
	pore: [NX, NY - NR],
	chromatine: [74, 186],
	nucleole: [61, 175],
	ribo: [118, 138],
	rer: [32, 160],
	rel: [110, 202],
	golgi: [58, 214],
	vsec: [126, 228],
	mito: [112, 122],
	lyso: [154, 184],
	perox: [90, 230],
	centro: [128, 168],
};

const inCell = (x: number, y: number, k = 1) => ((x - CX) / (RX * k)) ** 2 + ((y - CY) / (RY * k)) ** 2 <= 1;

/** Ribosomes libres : points sombres semés dans le cytoplasme (positions fixes). */
const FREE_RIBO: [number, number][] = [];
for (let i = 0; i < 90; i++) {
	const x = 18 + ((i * 53) % 146);
	const y = 110 + ((i * 37) % 128);
	const dn = Math.hypot(x - NX, y - NY);
	if (inCell(x, y, 0.9) && dn > NR + 18) FREE_RIBO.push([x, y]);
}

/**
 * Dessine la cellule, vivante (membrane qui ondule, cytoplasme qui s'écoule, noyau qui respire, organites qui bougent).
 * `lit` : structures montrées en couleur ; toutes les autres sont presque éteintes dans le noir (effet masque).
 * null = tout en couleur (accroche, fin).
 */
export const drawCell = (g: Px, f: number, lit: CellPart[] | null = null) => {
	const on = (k: CellPart) => !lit || lit.includes(k);
	// projecteur : autour d'un ribosome montré, le cytoplasme reste éclairé (sinon un point sombre sur du noir ne se voit pas)
	const spot = lit?.includes('ribo') ? CELL_P.ribo : null;
	const inSpot = (x: number, y: number) => !!spot && (x - spot[0]) ** 2 + (y - spot[1]) ** 2 <= 14 * 14;
	const col = (k: CellPart, c: string) => (on(k) ? c : mix(c, PX.bg, 0.84));
	/** petit mouvement vivant (en pixels entiers) */
	const w = (seed: number, amp = 1, speed = 9) => Math.round(Math.sin(f / speed + seed) * amp);
	const breathe = Math.sin(f / 14);
	const rx = RX + breathe;
	const ry = RY - breathe * 0.6;
	// cytoplasme : fond + grains qui s'écoulent lentement
	for (let y = CY - RY - 4; y <= CY + RY + 4; y++)
		for (let x = CX - RX - 4; x <= CX + RX + 4; x++) {
			const a = Math.atan2(y - CY, x - CX);
			const wob = 1 + 0.018 * Math.sin(a * 5 + f / 7);
			const d = ((x - CX) / (rx * wob)) ** 2 + ((y - CY) / (ry * wob)) ** 2;
			if (d > 1) continue;
			const grain = (x * 7 + y * 13 + Math.floor(f / 3)) % 29 === 0;
			g.set(x, y, inSpot(x, y) ? (grain ? CELL_C.cytoDark : CELL_C.cyto) : col('cyto', grain ? CELL_C.cytoDark : CELL_C.cyto));
		}
	// membrane : double trait qui ondule
	for (let a = 0; a < Math.PI * 2; a += 0.004) {
		const wob = 1 + 0.018 * Math.sin(a * 5 + f / 7);
		const ex = (k: number) => CX + Math.cos(a) * (rx + k) * wob;
		const ey = (k: number) => CY + Math.sin(a) * (ry + k) * wob;
		g.set(ex(1), ey(1), col('membrane', CELL_C.membDark));
		g.set(ex(0), ey(0), col('membrane', CELL_C.memb));
		g.set(ex(-1), ey(-1), col('membrane', CELL_C.memb));
		if (lit?.includes('membrane')) g.set(ex(2), ey(2), CELL_C.membDark);
	}
	// filaments intermédiaires (haut gauche, ondulés, qui vibrent)
	for (let i = 0; i <= 40; i++) {
		const t = i / 40;
		g.set(30 + 30 * t + Math.sin(t * 14 + f / 8) * 2, 142 - 26 * t, col('fi', CELL_C.fi));
		g.set(26 + 26 * t + Math.sin(t * 12 + 1 + f / 8) * 2, 152 - 20 * t, col('fi', CELL_C.fi));
	}
	// microfilaments (le long de la membrane à droite)
	for (let a = -0.7; a < 0.9; a += 0.02) g.set(CX + Math.cos(a) * (rx - 6) + w(a * 9, 1, 6), CY + Math.sin(a) * (ry - 6), col('mf', CELL_C.mf));
	// microtubules : doubles traits gris qui partent du centrosome ; un petit point avance dessus (transport)
	const tubes: [number, number][] = [
		[146, 134],
		[104, 140],
		[158, 172],
		[142, 206],
	];
	tubes.forEach(([ex, ey], i) => {
		g.line(128, 168, ex, ey, col('mt', CELL_C.mt));
		g.line(129, 169, ex + 1, ey + 1, col('mt', CELL_C.mt));
		const t = (f / 40 + i / 4) % 1;
		g.rect(128 + (ex - 128) * t, 168 + (ey - 168) * t, 2, 2, col('mt', CELL_C.vesicle));
	});
	// réticulum endoplasmique rugueux : 3 bandes autour du noyau, piquées de ribosomes, qui ondulent
	for (const [j, r] of [32, 37, 42].entries()) {
		for (let a = 2.8; a < 6.6; a += 0.012) {
			const rr = r + Math.sin(a * 6 + f / 6 + j) * 0.8;
			const x = NX + Math.cos(a) * rr;
			const y = NY + Math.sin(a) * rr;
			if (!inCell(x, y, 0.95)) continue;
			g.set(x, y, col('rer', CELL_C.rer));
			g.set(x, y + 1, col('rer', CELL_C.rer));
			if (Math.round(a * 100) % 9 === 0) g.set(x + Math.cos(a) * 2, y + Math.sin(a) * 2, col('ribo', CELL_C.ribo));
		}
	}
	// ribosomes libres (ils frémissent)
	FREE_RIBO.forEach(([x, y], i) => (on('ribo') && lit ? g.rect(x + w(i, 1, 4), y + w(i + 2, 1, 5), 2, 2, CELL_C.ribo) : g.set(x + w(i, 1, 4), y + w(i + 2, 1, 5), col('ribo', CELL_C.ribo))));
	for (const [dx, dy] of [[0, 0], [5, 3], [-4, 4], [3, -5], [-6, -2]]) g.rect(117 + dx + w(dx, 1, 4), 137 + dy, 2, 2, col('ribo', CELL_C.ribo));
	// réticulum lisse : tubes bleus sans ribosomes, qui serpentent
	for (let i = 0; i <= 26; i++) {
		const x = 98 + i;
		g.set(x, 200 + Math.sin(i / 2 + f / 6) * 2, col('rel', CELL_C.rel));
		g.set(x, 201 + Math.sin(i / 2 + f / 6) * 2, col('rel', CELL_C.rel));
		g.set(x, 206 + Math.sin(i / 2 + 1 + f / 6) * 2, col('rel', CELL_C.rel));
	}
	// appareil de Golgi : saccules roses empilés en arc, qui respirent
	for (let k = 0; k < 4; k++)
		for (let i = 0; i <= 22; i++) {
			const x = 46 + i;
			const y = 206 + k * 4 + Math.round(((i - 11) / 11) ** 2 * -3) + 3 + (k % 2 ? w(k, 1, 10) : 0);
			g.set(x, y, col('golgi', CELL_C.golgiDark));
			g.set(x, y + 1, col('golgi', CELL_C.golgi));
			g.set(x, y + 2, col('golgi', CELL_C.golgi));
		}
	// vésicules : elles partent du Golgi, voyagent et fusionnent avec la membrane (sécrétion)
	for (let i = 0; i < 3; i++) {
		const t = (f / 50 + i / 3) % 1;
		g.disk(70 + 56 * t, 214 + 14 * t, 2, col('vsec', CELL_C.vesicle));
	}
	const burst = (f / 50) % 1;
	g.ring(126, 228, 4 + (burst > 0.85 ? 1 : 0), col('vsec', CELL_C.golgiDark));
	g.disk(126, 228, 3, col('vsec', CELL_C.vesicle));
	// mitochondries (crêtes en zigzag), qui dérivent doucement
	const mito = (x: number, y: number, len: number, vert: boolean, seed: number) => {
		x += w(seed, 1, 11);
		y += w(seed + 2, 1, 13);
		for (let i = -len; i <= len; i++)
			for (let j = -4; j <= 4; j++) {
				const e = (i / len) ** 2 + (j / 4) ** 2;
				if (e > 1) continue;
				const [px, py] = vert ? [x + j, y + i] : [x + i, y + j];
				g.set(px, py, col('mito', e > 0.7 ? CELL_C.mitoDark : CELL_C.mito));
			}
		for (let i = -len + 2; i <= len - 2; i++) {
			const z = (Math.abs(i + Math.floor(f / 5)) % 4) - 2;
			const [px, py] = vert ? [x + z, y + i] : [x + i, y + z];
			g.set(px, py, col('mito', CELL_C.mitoDark));
		}
	};
	mito(112, 122, 10, false, 0);
	mito(152, 152, 9, true, 3);
	mito(84, 146, 7, false, 5);
	// lysosomes (roses, points sombres) et peroxysomes (verts), qui flottent
	[
		[154, 184, 5],
		[146, 214, 4],
	].forEach(([x0, y0, r], i) => {
		const x = x0 + w(i * 4, 1, 12);
		const y = y0 + w(i * 4 + 1, 1, 10);
		g.disk(x, y, r, col('lyso', CELL_C.lyso));
		g.ring(x, y, r, col('lyso', CELL_C.lysoDark));
		g.set(x - 1, y - 1, col('lyso', CELL_C.lysoDark));
		g.set(x + 1, y + 1, col('lyso', CELL_C.lysoDark));
	});
	[
		[90, 230, 5],
		[104, 226, 4],
	].forEach(([x0, y0, r], i) => {
		const x = x0 + w(i * 3 + 7, 1, 11);
		const y = y0 + w(i * 3 + 8, 1, 12);
		g.disk(x, y, r, col('perox', CELL_C.perox));
		g.ring(x, y, r, col('perox', CELL_C.peroxDark));
	});
	// centrosome : deux centrioles perpendiculaires, striés
	g.rect(124, 166, 9, 4, col('centro', CELL_C.centro));
	g.rect(130, 160, 4, 9, col('centro', CELL_C.centro));
	for (let i = 0; i < 9; i += 2) g.set(124 + i, 167, col('centro', CELL_C.membDark));
	// noyau : double enveloppe percée de pores, chromatine qui tourne lentement, nucléole ; il respire
	const nr = NR + Math.round(breathe * 0.8);
	g.disk(NX, NY, nr, col('noyau', CELL_C.nuc));
	g.disk(NX - 6, NY - 7, 10, col('noyau', CELL_C.nucLight));
	g.ring(NX, NY, nr, col('noyau', CELL_C.nucDark));
	g.ring(NX, NY, nr - 2, col('noyau', CELL_C.nucDark));
	for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
		const pc = col('pore', lit?.includes('pore') ? '#FFFFFF' : CELL_C.cyto);
		for (const k of [0, 1, 2]) g.set(NX + Math.cos(a) * (nr - k), NY + Math.sin(a) * (nr - k), pc);
	}
	for (let i = 0; i < 60; i++) {
		const a = i * 0.71 + f / 90;
		const r = 6 + ((i * 13) % 15);
		const cc = lit?.includes('chromatine') ? '#E4D2FF' : col('chromatine', CELL_C.nucDark);
		g.set(NX + Math.cos(a) * r, NY + Math.sin(a) * r, cc);
		g.set(NX + Math.cos(a + 0.12) * r, NY + Math.sin(a + 0.12) * r, cc);
	}
	const nl = lit?.includes('nucleole');
	g.disk(61, 175, 7, nl ? '#B58CE6' : col('nucleole', CELL_C.nucDark));
	if (nl) g.ring(61, 175, 7, '#F0E4FF');
	g.disk(59, 173, 2, nl ? '#E4D2FF' : col('nucleole', CELL_C.nuc));
};


// Planches d'histologie au pixel pour la vidéo « Les tissus » (n° 119), dans la toile 180 × 320 (zone utile y 34 → 284),
// couleurs des coupes colorées (noyaux violets, cytoplasme rose), comme `pixelbody.tsx`.
// - épithélium prismatique simple d'une muqueuse (intestin) : microvillosités, cellules caliciformes qui sécrètent du
//   mucus, une glande (crypte) qui s'enfonce dans le conjonctif ; les capillaires s'arrêtent sous la membrane basale ;
// - les variétés de conjonctif : tissu adipeux, cartilage hyalin, os compact (ostéon), sang ;
// - les 3 tissus musculaires : strié squelettique, strié cardiaque (cellules ramifiées, noyau central, disques
//   intercalaires, il bat), lisse (cellules en fuseau, sans stries).
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines ; Young, Wheater's Functional Histology.
import {Px, PX} from './pixel';
import {AC, beat, muscleSquash} from './pixelbody';
import {dimHex, ell, mixHex, path, Pt, rnd, spline} from './pixelanat';

const hexAt = (g: Px, x: number, y: number) => {
	const p = (y * g.w + x) * 4;
	return `#${[0, 1, 2].map((q) => g.data[p + q].toString(16).padStart(2, '0')).join('')}`;
};
/** Éteint un rectangle déjà dessiné (masque). */
const dimRect = (g: Px, x0: number, y0: number, w: number, h: number) => {
	for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.set(x, y, dimHex(hexAt(g, x, y)));
};
/** Bandeau de nom d'une vignette. */
const nameBar = (g: Px, x: number, y: number, w: number, name: string, dim: boolean) => {
	g.rect(x, y, w, 11, PX.panel);
	g.textS(name, x + Math.round((w - name.length * 8) / 2), y + 2, dim ? PX.line : PX.text);
};

/* ═══════════════════════════════ ÉPITHÉLIUM PRISMATIQUE + GLANDE ═══════════════════════════════ */

export type ColPart = 'cells' | 'micro' | 'calici' | 'glande';
const SURF = 112; // surface de la muqueuse (la lumière est au-dessus)
const GX = 125; // axe de la glande
const GW = 9; // demi-largeur de sa lumière
const GB = 236; // fond de la glande
const T = 34; // hauteur des cellules
const CW = 8; // largeur d'une cellule
export const COL_P: Record<ColPart, Pt> = {cells: [44, 146], micro: [60, SURF + 1], calici: [76, 124], glande: [GX - GW - 10, 200]};

/** Épithélium prismatique simple (muqueuse de l'intestin), une glande en tube, chorion (conjonctif) en dessous. */
export const drawColumnar = (g: Px, f: number, on: ColPart[] | null) => {
	const L = (k: ColPart | 'fond', c: string) => (!on || on.includes(k as ColPart) ? c : dimHex(c));
	for (let y = 34; y < 286; y++)
		for (let x = 0; x < 180; x++) {
			const dFlat = y - SURF;
			const dSlot = y <= GB ? Math.abs(x - GX) - GW : Math.hypot(x - GX, y - GB) - GW;
			const d = Math.min(dFlat, dSlot);
			if (d < 0) {
				// lumière : vide clair, quelques filaments de mucus
				const strand = Math.abs(Math.sin(x / 9 + y / 13 + Math.sin(y / 7) + f / 20)) < 0.05 && y < SURF - 4;
				g.set(x, y, L('fond', strand ? '#C9D3E8' : '#EEEAF3'));
				continue;
			}
			if (d > T) {
				// chorion : conjonctif lâche (fibres, noyaux de fibroblastes)
				const wave = Math.sin(x / 6 + Math.sin(y / 9) * 2 + y / 4);
				g.set(x, y, L('fond', wave > 0.86 ? AC.collagen : (x * 3 + y * 7) % 43 === 0 ? AC.nucleus : AC.ground));
				continue;
			}
			const inGland = dSlot < dFlat;
			let u = x;
			if (inGland) {
				if (y <= GB) u = x < GX ? 1000 + y : 1264 + (GB - y);
				else u = 1236 + (Math.PI - Math.atan2(y - GB, x - GX)) * GW;
			}
			const ci = Math.floor(u / CW);
			const du = (((u % CW) + CW) % CW) - CW / 2;
			const goblet = ci % 4 === 1;
			const part: ColPart = inGland ? 'glande' : goblet ? 'calici' : d < 3 ? 'micro' : 'cells';
			let c: string = AC.cyto;
			if (Math.abs(du) > CW / 2 - 1) c = AC.cytoD; // bord de la cellule
			if (d > T - 1) c = '#8E3F5E'; // membrane basale
			else if (goblet && d < T - 10 && Math.abs(du) < 3.4 * (1 - (d / (T - 10)) ** 1.6) + 0.8) {
				// cellule caliciforme : coupe pleine de mucus (pâle, granuleux)
				c = rnd(x * 17 + y * 5) > 0.8 ? '#C9D3E8' : '#F4F5FB';
				if (d < 1) c = '#C9D3E8';
			} else if (goblet && ((du / 2.6) ** 2 + ((d - (T - 6)) / 2.4) ** 2 <= 1)) c = AC.nucleus;
			else if (!goblet && d < 3) c = Math.floor(u) % 2 ? '#E9B7C4' : '#B96F86'; // plateau strié (microvillosités)
			else if (!goblet && (du / 2.3) ** 2 + ((d - (T - 10)) / 5.5) ** 2 <= 1) c = du + d - (T - 10) < -1 ? AC.nucleusL : AC.nucleus;
			g.set(x, y, L(part, c));
		}
	// capillaires du chorion : ils restent sous la membrane basale (l'épithélium n'a pas de vaisseaux)
	const cap: Pt[] = spline([[-6, 264], [40, 252], [90, 272], [GX - GW - T - 4, 250], [GX, GB + GW + T + 6], [186, 262]], 8, false);
	path(g, cap, 2.4, L('fond', AC.artD));
	path(g, cap, 1.4, L('fond', '#F7D9D2'));
	for (let i = 0; i < 9; i++) {
		const t = (f / 80 + i / 9) % 1;
		const n = cap.length - 1;
		const [x, y] = cap[Math.floor(t * n)];
		ell(g, x, y, 1.8, 1.4, L('fond', AC.rbc));
	}
	// gouttes de mucus qui sortent des cellules caliciformes et montent dans la lumière
	for (let ci = 1; ci * CW < 180; ci += 4) {
		const cx = ci * CW + CW / 2;
		if (Math.abs(cx - GX) < GW + 4) continue;
		const p = (f / 50 + rnd(ci) ) % 1;
		const y = SURF - 2 - p * 34;
		g.disk(cx + Math.sin(p * 6 + ci) * 1.5, y, 2.2 - p, L('calici', mixHex('#C9D3E8', '#EEEAF3', p)));
	}
	// sécrétion qui descend dans la lumière de la glande puis remonte vers la surface
	for (let i = 0; i < 4; i++) {
		const p = (f / 60 + i / 4) % 1;
		g.disk(GX + Math.sin(p * 9 + i) * 2, GB - p * (GB - SURF + 10), 1.8, L('glande', '#C9D3E8'));
	}
};

/* ═══════════════════════════════ LES VARIÉTÉS DE CONJONCTIF ═══════════════════════════════ */

export type ConjPart = 'graisse' | 'cartilage' | 'os' | 'sang';
const TW = 86;
const TH = 118;
const CT: Record<ConjPart, Pt> = {graisse: [2, 42], cartilage: [92, 42], os: [2, 166], sang: [92, 166]};
const CT_NAME: Record<ConjPart, string> = {graisse: 'GRAISSE', cartilage: 'CARTILAGE', os: 'OS', sang: 'SANG'};
export const CONJV_P: Record<ConjPart, Pt> = {graisse: [45, 90], cartilage: [135, 90], os: [45, 214], sang: [135, 214]};

const fat = (g: Px, x0: number, y0: number, f: number) => {
	const S: Pt[] = [];
	for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) S.push([x0 + i * 22 - 4 + (rnd(i * 7 + j) - 0.5) * 10 + (j % 2) * 11, y0 + j * 22 - 4 + (rnd(i + j * 13) - 0.5) * 10]);
	for (let y = y0; y < y0 + TH - 11; y++)
		for (let x = x0; x < x0 + TW; x++) {
			let d1 = 1e9;
			let d2 = 1e9;
			let k = 0;
			S.forEach(([sx, sy], i) => {
				const d = Math.hypot(x - sx, y - sy);
				if (d < d1) {
					d2 = d1;
					d1 = d;
					k = i;
				} else if (d < d2) d2 = d;
			});
			const gap = d2 - d1;
			const a = Math.atan2(y - S[k][1], x - S[k][0]);
			let c = gap < 1.4 ? '#D8A3BC' : gap < 2.4 ? AC.fatEdge : AC.fat;
			if (k % 3 === 0 && gap < 3.4 && Math.abs(Math.sin((a - rnd(k) * 6.28) / 2)) < 0.16) c = AC.nucleus; // noyau aplati au bord
			g.set(x, y, c);
		}
	// capillaire entre les adipocytes
	const cap = spline([[x0, y0 + 70], [x0 + 30, y0 + 56], [x0 + 60, y0 + 76], [x0 + TW, y0 + 60]], 6, false);
	path(g, cap, 1.4, AC.artD);
	for (let i = 0; i < 4; i++) {
		const [x, y] = cap[Math.floor(((f / 40 + i / 4) % 1) * (cap.length - 1))];
		g.disk(x, y, 1.2, AC.rbcL);
	}
};

const cartilage = (g: Px, x0: number, y0: number, f: number) => {
	for (let y = y0; y < y0 + TH - 11; y++)
		for (let x = x0; x < x0 + TW; x++) {
			const yy = y - y0;
			if (yy < 10) {
				// périchondre : conjonctif dense, noyaux aplatis
				g.set(x, y, (x + yy * 3) % 9 < 2 ? AC.collagenD : (x * 7 + yy * 13) % 23 === 0 ? AC.nucleus : AC.collagen);
				continue;
			}
			g.set(x, y, rnd(x * 31 + y * 7) > 0.92 ? '#A9B9DE' : '#BCCAE8');
		}
	// groupes isogéniques : 2 chondrocytes par groupe, chacun dans sa lacune ; matrice plus foncée autour
	for (let j = 0; j < 4; j++)
		for (let i = 0; i < 3; i++) {
			const cx = x0 + 16 + i * 28 + (j % 2) * 8 + (rnd(i + j * 5) - 0.5) * 6;
			const cy = y0 + 26 + j * 22 + (rnd(i * 3 + j) - 0.5) * 4;
			const vert = rnd(i * 11 + j) > 0.5;
			ell(g, cx, cy, vert ? 7 : 10, vert ? 10 : 7, '#8EA3D2');
			for (const s of [-1, 1]) {
				const lx = cx + (vert ? 0 : s * 4.2);
				const ly = cy + (vert ? s * 4.2 : 0);
				ell(g, lx, ly, 3.6, 3.2, '#EEF2FA');
				const sh = Math.sin(f / 18 + i + j) * 0.3;
				ell(g, lx, ly, 2.6 + sh, 2.3, '#D7B6D9');
				g.disk(lx, ly, 1.2, AC.nucleus);
			}
		}
};

const bone = (g: Px, x0: number, y0: number, f: number) => {
	const O: [number, number, number][] = [
		[x0 + 32, y0 + 44, 36],
		[x0 + 70, y0 + 86, 26],
	];
	for (let y = y0; y < y0 + TH - 11; y++)
		for (let x = x0; x < x0 + TW; x++) {
			let c = (x + y) % 7 < 3 ? '#D9C7A4' : '#E3D4B5'; // lamelles interstitielles
			for (const [ox, oy, R] of O) {
				const d = Math.hypot(x - ox, y - oy);
				if (d > R) continue;
				c = Math.floor(d / 3.2) % 2 ? '#E8DABD' : '#D6C29C';
				if (d > R - 1) c = '#9C845A'; // ligne cémentante
				if (d < 5) c = '#F3E2E2'; // canal de Havers
			}
			g.set(x, y, c);
		}
	// ostéocytes dans leurs lacunes, avec leurs canalicules, sur les anneaux
	for (const [ox, oy, R] of O) {
		for (let r = 9; r < R - 3; r += 7)
			for (let a = 0; a < 6.28; a += 9.5 / r) {
				const x = ox + Math.cos(a + r) * r;
				const y = oy + Math.sin(a + r) * r;
				for (const da of [-0.6, 0.6, 2.5, 3.8]) g.set(x + Math.cos(a + r + da) * 3, y + Math.sin(a + r + da) * 3, '#8C7650');
				ell(g, x, y, 2, 1.2, '#5E4A2E');
			}
		// vaisseau dans le canal de Havers : le sang passe
		g.disk(ox, oy, 2.6, AC.art);
		if (Math.floor(f / 6) % 2) g.disk(ox, oy, 1.2, AC.rbcL);
	}
};

const blood = (g: Px, x0: number, y0: number, f: number) => {
	g.rect(x0, y0, TW, TH - 11, '#F3DFA2'); // plasma
	for (let j = 0; j < 7; j++)
		for (let i = 0; i < 6; i++) {
			const x = x0 + ((i * 17 + j * 7 + f * (0.8 + (j % 3) * 0.2)) % (TW + 12)) - 6;
			const y = y0 + 8 + j * 14 + Math.sin(f / 9 + i) * 1.5;
			if (y > y0 + TH - 16) continue;
			g.disk(x, y, 4.5, AC.rbc);
			g.disk(x, y, 2, AC.rbcL); // biconcave : centre plus clair
		}
	// globule blanc (polynucléaire neutrophile : noyau en 3 lobes) et lymphocyte, plaquettes
	const wx = x0 + 30 + Math.sin(f / 20) * 4;
	const wy = y0 + 52;
	g.disk(wx, wy, 7.5, '#B9A1C6');
	g.disk(wx, wy, 7, '#E9D6EC');
	for (const [dx, dy] of [[-3, -2], [2, -3], [1, 3]] as Pt[]) g.disk(wx + dx, wy + dy, 2.3, AC.nucleus);
	const lx = x0 + 64;
	const ly = y0 + 80 + Math.sin(f / 15) * 2;
	g.disk(lx, ly, 5.5, '#B9C6E8');
	g.disk(lx - 0.5, ly, 4.4, '#46307A');
	for (let i = 0; i < 6; i++) g.rect(x0 + 8 + ((i * 31 + f) % (TW - 12)), y0 + 20 + ((i * 37) % 80), 2, 1, '#6E4A8E');
};

const CT_DRAW: Record<ConjPart, (g: Px, x0: number, y0: number, f: number) => void> = {graisse: fat, cartilage, os: bone, sang: blood};

/** Les 4 variétés de conjonctif en vignettes : graisse, cartilage, os, sang. */
export const drawConjVarieties = (g: Px, f: number, on: ConjPart[] | null) => {
	(Object.keys(CT) as ConjPart[]).forEach((k) => {
		const [x, y] = CT[k];
		const dim = !!on && !on.includes(k);
		g.rect(x - 1, y - 1, TW + 2, TH + 2, dim ? PX.line : on ? PX.pink : PX.text);
		CT_DRAW[k](g, x, y, f);
		if (dim) dimRect(g, x, y, TW, TH - 11);
		nameBar(g, x, y + TH - 11, TW, CT_NAME[k], dim);
	});
};

/* ═══════════════════════════════ LES 3 TISSUS MUSCULAIRES ═══════════════════════════════ */

export type MuscPart = 'squel' | 'card' | 'lisse';
const MB: Record<MuscPart, number> = {squel: 40, card: 122, lisse: 204};
const MB_NAME: Record<MuscPart, string> = {squel: 'SQUELETTIQUE', card: 'CARDIAQUE', lisse: 'LISSE'};
const MH = 78;
export const MUSCT_P: Record<MuscPart, Pt> = {squel: [90, 76], card: [90, 160], lisse: [90, 246]};

const skeletal = (g: Px, y0: number, f: number) => {
	const sq = muscleSquash(f);
	const per = 5 - 1.2 * sq;
	for (const fy of [y0 + 13, y0 + 46]) {
		const h = 28;
		for (let y = fy; y < fy + h; y++)
			for (let x = 2; x < 178; x++) {
				const ey = (y - fy) / h;
				const u = ((((x - 90) / per) % 1) + 1) % 1;
				let c = u < 0.5 ? AC.muscleD : AC.muscleL;
				if (Math.abs(u - 0.75) < 0.1) c = '#5E1A26';
				if (ey < 0.07 || ey > 0.93) c = '#8A2C38';
				g.set(x, y, c);
			}
		// noyaux nombreux, aplatis, sous la membrane (en périphérie)
		for (let i = 0; i < 5; i++) ell(g, 14 + i * 36 + (fy % 2) * 12, i % 2 ? fy + 2 : fy + h - 3, 5, 1.4, AC.nucleus);
	}
};

const cardiac = (g: Px, y0: number, f: number) => {
	const b = beat(f);
	const k = 1 - 0.07 * b;
	const rows = [y0 + 14, y0 + 36, y0 + 58];
	const H = 17;
	const inCell = (x: number, y: number) => {
		for (const [r, ry] of rows.entries()) if (y >= ry && y < ry + H) return {r, ey: (y - ry) / H};
		// ramifications : ponts en diagonale entre deux rangées
		for (const [r, bx] of [[0, 40], [0, 128], [1, 82], [1, 160]] as Pt[]) {
			const top = rows[r] + H;
			const bot = rows[r + 1];
			if (y >= top && y < bot) {
				const cx = bx + ((y - top) / (bot - top)) * 10;
				if (Math.abs(x - cx) < 5) return {r: r + 0.5, ey: 0.5};
			}
		}
		return null;
	};
	for (let y = y0 + 11; y < y0 + MH; y++)
		for (let x = 2; x < 178; x++) {
			const xs = 90 + (x - 90) / k; // contraction : on échantillonne plus loin du centre
			const c0 = inCell(xs, y);
			if (!c0) continue;
			const u = ((xs / 4) % 1 + 1) % 1;
			let c = u < 0.5 ? AC.muscle : AC.muscleL;
			if (c0.ey < 0.08 || c0.ey > 0.92) c = '#8A2C38';
			// disques intercalaires : traits sombres en escalier entre deux cellules
			const r = Math.round(c0.r);
			const off = (r * 23) % 40;
			const dx = (((xs + off) % 40) + 40) % 40;
			const step = c0.ey < 0.5 ? 0 : 2;
			if (Math.abs(dx - 2 - step) < 1 && Number.isInteger(c0.r)) c = '#3E1A26';
			// noyau central, ovale, avec un halo clair
			const ncx = Math.floor((xs + off) / 40) * 40 - off + 21;
			if (Number.isInteger(c0.r)) {
				const ny = rows[r] + H / 2;
				const e = ((xs - ncx) / 4.5) ** 2 + ((y - ny) / 3) ** 2;
				if (e <= 1) c = '#F0B9C0';
				if (((xs - ncx) / 3.2) ** 2 + ((y - ny) / 2) ** 2 <= 1) c = AC.nucleus;
			}
			g.set(x, y, c);
		}
	if (b > 0.5) {
		g.textS('>', 4, y0 + 40, PX.pink);
		g.textS('<', 168, y0 + 40, PX.pink);
	}
};

const smooth = (g: Px, y0: number, f: number) => {
	const sq = (Math.sin(f / 22) + 1) / 2;
	const k = 1 - 0.06 * sq;
	for (let j = 0; j < 9; j++) {
		const cy = y0 + 16 + j * 7;
		for (let i = -1; i < 5; i++) {
			const cx = 90 + (i * 46 + (j % 2) * 23 - 70) * k;
			const L = 26 * k;
			for (let x = Math.floor(cx - L); x <= cx + L; x++) {
				const t = (x - cx) / L;
				const hh = 4.2 * (1 - t * t) * (1 + 0.08 * sq);
				for (let y = Math.floor(cy - hh); y <= cy + hh; y++) {
					if (x < 2 || x > 177 || y < y0 + 12 || y >= y0 + MH) continue;
					const edge = Math.abs(y - cy) > hh - 1;
					let c = edge ? '#A8424E' : '#D97B86';
					if (((x - cx) / (8 * k)) ** 2 + ((y - cy) / 1.3) ** 2 <= 1) c = AC.nucleus; // noyau en cigare, au centre
					g.set(x, y, c);
				}
			}
		}
	}
};

const MT_DRAW: Record<MuscPart, (g: Px, y0: number, f: number) => void> = {squel: skeletal, card: cardiac, lisse: smooth};

/** Les 3 tissus musculaires en bandes : strié squelettique, strié cardiaque, lisse. */
export const drawMuscleTypes = (g: Px, f: number, on: MuscPart[] | null) => {
	(Object.keys(MB) as MuscPart[]).forEach((k) => {
		const y = MB[k];
		const dim = !!on && !on.includes(k);
		g.rect(0, y, 180, MH, '#F1D6CF'); // endomysium
		MT_DRAW[k](g, y, f);
		if (dim) dimRect(g, 0, y + 11, 180, MH - 11);
		g.rect(0, y, 180, 11, PX.panel);
		g.textS(MB_NAME[k], 4, y + 2, dim ? PX.line : on ? PX.pink : PX.text);
	});
};

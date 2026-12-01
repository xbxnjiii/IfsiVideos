// Caméra « vrai zoom » pour les vidéos pixel (série « Les plaies », n° 109 et 110, v2) : la scène n'est plus dessinée
// à l'écran mais DANS UN MONDE (coordonnées libres), puis filmée par une caméra {x, y, s} (s = pixels écran par unité
// du monde). Chaque pixel de la toile 180 × 320 demande sa couleur au monde (`shade`) : plus on zoome, plus on voit de
// détails (lobules de graisse, travées de l'os, globules rouges un par un…), comme dans le reel « 8bit » de référence,
// au lieu de grossir des pixels. Outils : chemins de caméra au mot, géométrie (polygones lissés, capsules, chemins avec
// abscisse), bruit et cellules de Voronoï, tons tramés (Bayer), sang qui circule dans un vaisseau.
import {interpolate} from 'remotion';
import {dither, Px} from './pixel';

export const W = 180;
export const H = 320;

/* ═══════════════════════════════ caméra ═══════════════════════════════ */
export type Cam = {x: number; y: number; s: number};
/** Clé de caméra : à l'image `at`, la caméra part de la clé précédente et arrive en `dur` images (12 par défaut). */
export type CamK = {at: number; x: number; y: number; s: number; dur?: number};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Position de la caméra à l'image `f` (zoom interpolé en échelle logarithmique : la poussée paraît régulière). */
export const camAt = (keys: CamK[], f: number): Cam => {
	let c: Cam = {x: keys[0].x, y: keys[0].y, s: keys[0].s};
	for (let i = 1; i < keys.length; i++) {
		const k = keys[i];
		if (f <= k.at) break;
		const t = ease(Math.min(1, (f - k.at) / (k.dur ?? 12)));
		c = {x: c.x + (k.x - c.x) * t, y: c.y + (k.y - c.y) * t, s: Math.exp(Math.log(c.s) + (Math.log(k.s) - Math.log(c.s)) * t)};
	}
	return c;
};

/** Point du monde → pixel de l'écran. */
export const toScreen = (c: Cam, x: number, y: number): [number, number] => [Math.round(W / 2 + (x - c.x) * c.s), Math.round(H / 2 + (y - c.y) * c.s)];

/** Le monde demande une couleur pour le point (x, y) ; (sx, sy) = pixel écran (pour la trame). */
export type Shade = (x: number, y: number, sx: number, sy: number) => string;

/** Remplit la toile : un échantillon au centre de chaque pixel. `only(sx, sy)` limite à une zone (écran partagé…). */
export const shadeInto = (g: Px, c: Cam, shade: Shade, only?: (sx: number, sy: number) => boolean) => {
	const inv = 1 / c.s;
	for (let sy = 0; sy < g.h; sy++) {
		const y = c.y + (sy + 0.5 - H / 2) * inv;
		for (let sx = 0; sx < g.w; sx++) {
			if (only && !only(sx, sy)) continue;
			g.set(sx, sy, shade(c.x + (sx + 0.5 - W / 2) * inv, y, sx, sy));
		}
	}
};

/**
 * Passage « scanner » : le monde extérieur, puis un cercle qui s'ouvre depuis (cx, cy) (pixels écran) et montre
 * l'intérieur du corps à la même place. k 0 → 1.
 */
export const shadeReveal = (g: Px, c: Cam, outside: Shade, inside: Shade, k: number, cx: number, cy: number, ring = '#EAA7C1', paper = '#F8F9FC') => {
	const R = k * 380;
	shadeInto(g, c, (x, y, sx, sy) => {
		const d = Math.hypot(sx - cx, sy - cy);
		if (d < R - 5 || (d < R && dither(sx, sy, (R - d) / 5))) return inside(x, y, sx, sy);
		if (k > 0 && k < 1 && d < R + 2) return d < R + 1 ? ring : paper;
		return outside(x, y, sx, sy);
	});
};

/**
 * Passage « scan » : une ligne de scanner descend du haut vers le bas de l'écran (k 0 → 1) ; au-dessus, l'intérieur du
 * corps, en dessous, l'extérieur. La ligne : un trait rose avec de petits repères blancs, un halo clair qui la suit
 * (côté extérieur) et un léger reflet rose côté intérieur, pour un passage net et fini.
 */
export const shadeScan = (g: Px, c: Cam, outside: Shade, inside: Shade, k: number, line = '#EAA7C1', glow = '#C5D8F4') => {
	if (k <= 0) return shadeInto(g, c, outside);
	if (k >= 1) return shadeInto(g, c, inside);
	const Y = k * (H + 16) - 8;
	shadeInto(g, c, (x, y, sx, sy) => {
		const d = sy - Y;
		if (d < -1.5) {
			const col = inside(x, y, sx, sy);
			return d > -7 && dither(sx, sy, 0.35 * (1 + d / 7)) ? mix(col, line, 0.45) : col;
		}
		if (d <= 1.5) return sx % 12 === 0 ? '#FFFFFF' : line;
		const col = outside(x, y, sx, sy);
		return d < 10 && dither(sx, sy, 0.75 * (1 - d / 10)) ? mix(col, glow, 0.6) : col;
	});
};

/* ═══════════════════════════════ tons ═══════════════════════════════ */
/** Choisit un ton dans une rampe (du plus sombre au plus clair) avec une trame : v 0 → 1. */
export const tone = (ramp: readonly string[], v: number, sx: number, sy: number) => {
	const n = ramp.length - 1;
	const t = Math.max(0, Math.min(n, v * n));
	const i = Math.floor(t);
	if (i >= n) return ramp[n];
	return dither(sx, sy, t - i) ? ramp[i + 1] : ramp[i];
};

/** Mélange de deux couleurs #rrggbb (k 0 → a, 1 → b), mis en cache. */
const MIX = new Map<string, string>();
export const mix = (a: string, b: string, k: number) => {
	const q = Math.round(Math.max(0, Math.min(1, k)) * 16);
	const key = a + b + q;
	let r = MIX.get(key);
	if (!r) {
		const pa = parseInt(a.slice(1), 16);
		const pb = parseInt(b.slice(1), 16);
		r = `#${[16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - q / 16) + ((pb >> s) & 255) * (q / 16)).toString(16).padStart(2, '0')).join('')}`;
		MIX.set(key, r);
	}
	return r;
};

/** 0 → 1 entre a et b, adouci. */
export const smoothstep = (a: number, b: number, x: number) => {
	const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/* ═══════════════════════════════ bruit ═══════════════════════════════ */
/** Hachage entier → [0, 1). */
export const hash = (x: number, y: number, s = 0) => {
	let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0;
	h = Math.imul(h ^ (h >>> 13), 1274126177);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Bruit de valeur lissé (0 → 1). */
export const noise = (x: number, y: number, s = 0) => {
	const ix = Math.floor(x);
	const iy = Math.floor(y);
	const fx = x - ix;
	const fy = y - iy;
	const u = fx * fx * (3 - 2 * fx);
	const v = fy * fy * (3 - 2 * fy);
	const a = hash(ix, iy, s);
	const b = hash(ix + 1, iy, s);
	const c = hash(ix, iy + 1, s);
	const d = hash(ix + 1, iy + 1, s);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

/** Cellules de Voronoï de taille `size` : distance au 1er et au 2e germe, identifiant de la cellule. */
export const voronoi = (x: number, y: number, size: number, seed = 0) => {
	const gx = x / size;
	const gy = y / size;
	const ix = Math.floor(gx);
	const iy = Math.floor(gy);
	let d1 = 9;
	let d2 = 9;
	let id = 0;
	for (let j = -1; j <= 1; j++)
		for (let i = -1; i <= 1; i++) {
			const cx = ix + i;
			const cy = iy + j;
			const px = cx + 0.15 + 0.7 * hash(cx, cy, seed);
			const py = cy + 0.15 + 0.7 * hash(cx, cy, seed + 7);
			const d = Math.hypot(gx - px, gy - py);
			if (d < d1) {
				d2 = d1;
				d1 = d;
				id = hash(cx, cy, seed + 13);
			} else if (d < d2) d2 = d;
		}
	return {d1: d1 * size, d2: d2 * size, id};
};

/* ═══════════════════════════════ géométrie ═══════════════════════════════ */
export type P = [number, number];

/** Courbe de Catmull-Rom passant par les points (fermée ou non), `n` sous-points par segment. */
export const spline = (pts: P[], closed = true, n = 6): P[] => {
	const out: P[] = [];
	const m = pts.length;
	const get = (i: number) => (closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
	const segs = closed ? m : m - 1;
	for (let i = 0; i < segs; i++) {
		const p0 = get(i - 1);
		const p1 = get(i);
		const p2 = get(i + 1);
		const p3 = get(i + 2);
		for (let k = 0; k < n; k++) {
			const t = k / n;
			const t2 = t * t;
			const t3 = t2 * t;
			out.push([
				0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
				0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
			]);
		}
	}
	if (!closed) out.push(pts[m - 1]);
	return out;
};

const segDist = (x: number, y: number, ax: number, ay: number, bx: number, by: number) => {
	const dx = bx - ax;
	const dy = by - ay;
	const l = dx * dx + dy * dy;
	const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
	return Math.hypot(x - ax - dx * t, y - ay - dy * t);
};

/** Distance d'un point à un segment (capsule de rayon r : dist < r). */
export const capsule = (x: number, y: number, a: P, b: P) => segDist(x, y, a[0], a[1], b[0], b[1]);

/** Polygone (contour lissé) : dedans / distance au bord. */
export class Poly {
	readonly pts: P[];
	readonly x0: number;
	readonly y0: number;
	readonly x1: number;
	readonly y1: number;
	constructor(pts: P[], smooth = 6) {
		this.pts = smooth ? spline(pts, true, smooth) : pts;
		this.x0 = Math.min(...this.pts.map((p) => p[0]));
		this.x1 = Math.max(...this.pts.map((p) => p[0]));
		this.y0 = Math.min(...this.pts.map((p) => p[1]));
		this.y1 = Math.max(...this.pts.map((p) => p[1]));
	}
	near(x: number, y: number, m = 0) {
		return x >= this.x0 - m && x <= this.x1 + m && y >= this.y0 - m && y <= this.y1 + m;
	}
	inside(x: number, y: number) {
		if (!this.near(x, y)) return false;
		let c = false;
		const p = this.pts;
		for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
			if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
		}
		return c;
	}
	/** distance au contour */
	edge(x: number, y: number) {
		let d = 1e9;
		const p = this.pts;
		for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
			const e = segDist(x, y, p[j][0], p[j][1], p[i][0], p[i][1]);
			if (e < d) d = e;
		}
		return d;
	}
	/** distance signée : < 0 dedans */
	sd(x: number, y: number) {
		const e = this.edge(x, y);
		return this.inside(x, y) ? -e : e;
	}
}

/** Chemin (vaisseau, nerf, tendon) : distance à l'axe, abscisse curviligne `u` et côté (signe). */
export class Path {
	readonly pts: P[];
	readonly cum: number[];
	readonly len: number;
	readonly x0: number;
	readonly y0: number;
	readonly x1: number;
	readonly y1: number;
	constructor(pts: P[], smooth = 6) {
		this.pts = smooth ? spline(pts, false, smooth) : pts;
		this.cum = [0];
		for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(this.pts[i][0] - this.pts[i - 1][0], this.pts[i][1] - this.pts[i - 1][1]));
		this.len = this.cum[this.cum.length - 1];
		this.x0 = Math.min(...this.pts.map((p) => p[0]));
		this.x1 = Math.max(...this.pts.map((p) => p[0]));
		this.y0 = Math.min(...this.pts.map((p) => p[1]));
		this.y1 = Math.max(...this.pts.map((p) => p[1]));
	}
	/** {d distance, u abscisse, side signe de la normale}, ou null si plus loin que `m` de la boîte */
	near(x: number, y: number, m: number) {
		if (x < this.x0 - m || x > this.x1 + m || y < this.y0 - m || y > this.y1 + m) return null;
		let best = 1e9;
		let u = 0;
		let side = 1;
		const p = this.pts;
		for (let i = 1; i < p.length; i++) {
			const ax = p[i - 1][0];
			const ay = p[i - 1][1];
			const dx = p[i][0] - ax;
			const dy = p[i][1] - ay;
			const l = dx * dx + dy * dy;
			const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
			const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
			if (d < best) {
				best = d;
				u = this.cum[i - 1] + t * Math.sqrt(l);
				side = dx * (y - ay) - dy * (x - ax) >= 0 ? 1 : -1;
			}
		}
		return best <= m ? {d: best, u, side} : null;
	}
	/** point à l'abscisse u */
	at(u: number): P {
		const k = Math.max(0, Math.min(this.len, u));
		let i = 1;
		while (i < this.cum.length - 1 && this.cum[i] < k) i++;
		const t = (k - this.cum[i - 1]) / Math.max(1e-6, this.cum[i] - this.cum[i - 1]);
		return [this.pts[i - 1][0] + (this.pts[i][0] - this.pts[i - 1][0]) * t, this.pts[i - 1][1] + (this.pts[i][1] - this.pts[i - 1][1]) * t];
	}
}

/* ═══════════════════════════════ sang qui circule ═══════════════════════════════ */
export type Blood = {
	/** rayon intérieur (lumière) et épaisseur de la paroi */
	r: number;
	wall: number;
	/** décalage des globules le long du vaisseau (avance avec le temps) */
	flow: number;
	/** espacement des globules (plus grand = moins de sang) */
	gap?: number;
	/** couleurs : paroi, plasma, globule, centre du globule */
	cWall: string;
	cWall2?: string;
	cPlasma: string;
	cCell: string;
	cCore: string;
	/** sucre en trop : petits cubes blancs entre les globules (0 → 1) */
	sugar?: number;
};

/**
 * Couleur d'un point dans un vaisseau, à la distance `d` de l'axe, à l'abscisse `u`, côté `side` ;
 * `rHere` = rayon de la lumière à cet endroit (plaque, compression). null = hors du vaisseau.
 */
export const bloodAt = (b: Blood, d: number, u: number, side: number, sx: number, sy: number, rHere = b.r) => {
	if (d > rHere + b.wall) return null;
	if (d > rHere) return b.cWall2 && d > rHere + b.wall * 0.5 ? b.cWall2 : b.cWall;
	const lat = d * side;
	const gap = b.gap ?? 2.6;
	const v = u - b.flow;
	const k0 = Math.round(v / gap);
	for (let k = k0 - 1; k <= k0 + 1; k++) {
		const cu = k * gap + (hash(k, 3) - 0.5) * gap * 0.35;
		const cl = (hash(k, 5) - 0.5) * 1.3 * Math.max(0, rHere - 0.9);
		const e = Math.hypot((v - cu) * 1.25, lat - cl);
		if (e < 1.0 && Math.abs(lat) < rHere) return e < 0.45 ? b.cCore : b.cCell;
		if (b.sugar && hash(k, 9) < b.sugar) {
			const su = cu + gap * 0.5;
			const sl = -cl * 0.8;
			if (Math.abs(v - su) < 0.38 && Math.abs(lat - sl) < 0.38) return '#FFFFFF';
		}
	}
	return b.cPlasma;
};

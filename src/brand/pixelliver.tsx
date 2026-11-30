// Le foie dans le monde de la caméra pixel (`pixelcam.tsx`), pour l'accroche v2 de « Le tube jaune : le foie » (n° 80).
// Demandé : « avec le nouveau style, un gros zoom sur le foie avec les enzymes ». Trois échelles dans un même monde
// (unité ≈ 1 mm, sauf l'histologie, agrandie pour être lisible) :
//  · dehors : le torse de face (vraies couleurs), réticule sous les côtes à droite (à gauche de l'écran) ;
//  · dedans : le foie (lobe droit, lobe gauche, vésicule biliaire), l'estomac, le diaphragme, les côtes en transparence ;
//  · de près : les lobules hexagonaux (veine centrale, espaces portes : artère, veine porte, canal biliaire), puis les
//    travées d'hépatocytes (noyau violet, canalicule biliaire vert) entre les capillaires où circulent les globules ;
//    dans les cellules, les enzymes en points de couleur (ASAT rose, ALAT bleu ; gamma-GT vert et PAL orange le long
//    des canalicules) ; cellules abîmées (pâles, membrane rompue) qui laissent filer les enzymes dans le sang.
import {Poly, tone, mix, hash, noise, smoothstep} from './pixelcam';
import {dither} from './pixel';
import {LPI} from './theme';

export const ENZ = {asat: LPI.pink, alat: LPI.blue, ggt: '#7CC24A', pal: '#F5A623'} as const;

const TORSO = new Poly([
	[-70, -300], [70, -300], [78, -250], [150, -232], [190, -200], [196, -120], [176, -40], [168, 60], [172, 160], [184, 260],
	[188, 330], [-188, 330], [-184, 260], [-172, 160], [-168, 60], [-176, -40], [-196, -120], [-190, -200], [-150, -232], [-78, -250],
]);
const LIVER = new Poly([
	[-160, -8], [-120, -40], [-60, -46], [0, -40], [50, -30], [96, -16], [118, 0], [96, 14], [40, 30], [-20, 56], [-70, 92],
	[-110, 112], [-146, 104], [-168, 70], [-172, 30],
]);
const GALL = new Poly([[-62, 74], [-44, 80], [-38, 100], [-46, 118], [-60, 120], [-68, 104]]);
const STOMACH = new Poly([[70, 8], [110, -6], [150, 10], [162, 50], [150, 92], [116, 112], [80, 106], [60, 80], [74, 50]]);
/** le lobule qu'on vise (centre exact d'un hexagone) et le point du foie sous le réticule */
export const LIVER_PT = {spot: [-60, 30] as [number, number]};

const R = 9; // rayon d'un lobule (du centre au coin)
const SQ3 = Math.sqrt(3);
/** centre de l'hexagone qui contient (x, y) */
const hexCenter = (x: number, y: number): [number, number] => {
	const q = ((SQ3 / 3) * x - y / 3) / R;
	const r = ((2 / 3) * y) / R;
	let cx = q;
	let cz = r;
	let cy = -q - r;
	let rx = Math.round(cx);
	let ry = Math.round(cy);
	let rz = Math.round(cz);
	const dx = Math.abs(rx - cx);
	const dy = Math.abs(ry - cy);
	const dz = Math.abs(rz - cz);
	if (dx > dy && dx > dz) rx = -ry - rz;
	else if (dy > dz) ry = -rx - rz;
	else rz = -rx - ry;
	cx = rx;
	cz = rz;
	return [R * SQ3 * (cx + cz / 2), R * 1.5 * cz];
};
/** le lobule visé : celui qui contient le point du réticule */
export const LOBULE = hexCenter(LIVER_PT.spot[0], LIVER_PT.spot[1]);
/** une travée de cellules à droite de la veine centrale du lobule visé (point du très gros plan) */
export const CORD_PT: [number, number] = [LOBULE[0] + 0.45 * R, LOBULE[1] + 0.04 * R];

export type LiverState = {
	f: number;
	/** zoom de la caméra (pour faire apparaître les détails) */
	s: number;
	/** sang qui avance vers la veine centrale */
	flow: number;
	/** cellules abîmées autour du lobule visé 0 → 1 */
	damage?: number;
	/** enzymes visibles dans les cellules 0 → 1 */
	enzymes?: number;
};

const ORGAN = ['#6E2723', '#8A3330', '#A6433A', '#C25A4A', '#DB7A64'];
const CELL = ['#C9786E', '#DE9486', '#EDB0A1'];
const CELL_SICK = ['#D9B3A8', '#E9CFC6', '#F5E4DE'];

/** Dedans : le foie et ses voisins sur fond sombre, avec l'histologie qui apparaît au zoom. */
export const liverInside = (st: LiverState) => {
	const micro = smoothstep(1.6, 4, st.s); // lobules visibles
	const cells = smoothstep(9, 20, st.s); // cellules visibles
	const dmg = st.damage ?? 0;
	const enz = st.enzymes ?? 0;
	return (x: number, y: number, sx: number, sy: number): string => {
		// côtes en transparence (arcs blancs)
		const rib = (() => {
			if (st.s > 3) return false;
			for (let k = 0; k < 6; k++) {
				const yy = -120 + k * 34 + 0.0022 * x * x;
				if (Math.abs(y - yy) < 3 && Math.abs(x) > 24 && Math.abs(x) < 185) return true;
			}
			return false;
		})();
		if (!LIVER.inside(x, y)) {
			if (GALL.inside(x, y)) return tone(['#3F6B2A', '#5E8E3A', '#86B456'], 0.4 + 0.4 * Math.min(1, GALL.edge(x, y) / 6), sx, sy);
			if (STOMACH.inside(x, y)) return rib ? '#C9A3AA' : tone(['#B86A78', '#D18A95', '#E3A7AF'], 0.35 + 0.5 * Math.min(1, STOMACH.edge(x, y) / 14), sx, sy);
			if (Math.abs(y - (-60 + 0.0016 * x * x)) < 2.5 && Math.abs(x) < 190) return '#8E5560'; // diaphragme
			if (rib) return '#5E5A66';
			return '#1E2638';
		}
		// surface de l'organe (vue de loin) : coussin + reflet
		const e = st.s < 8 ? LIVER.edge(x, y) : 99;
		let v = 0.2 + 0.75 * Math.min(1, e / 22) ** 0.6 - 0.1 * (y / 120);
		if (Math.hypot(x + 90, y + 10) < 26 && st.s < 3) v += 0.12;
		// ligament falciforme : sépare le lobe droit (à gauche de l'écran) du lobe gauche
		if (st.s < 4 && Math.abs(x - (22 - (y + 40) * 0.18)) < 1.4 && y < 30) return '#5E1F1C';
		const macro = rib ? mix(tone(ORGAN, v, sx, sy), '#E7DDD0', 0.35) : tone(ORGAN, v + 0.05 * (noise(x * 0.15, y * 0.15, 2) - 0.5), sx, sy);
		if (micro <= 0) return macro;
		// ─── lobules ───
		const [cx, cy] = hexCenter(x, y);
		const lx = x - cx;
		const ly = y - cy;
		const rr = Math.hypot(lx, ly);
		const th = Math.atan2(ly, lx);
		const near = Math.hypot(cx - LOBULE[0], cy - LOBULE[1]) < 1;
		const sick = near ? dmg : 0;
		// coins (espaces portes)
		let corner = 99;
		let ca = 0;
		for (let k = 0; k < 6; k++) {
			const a = Math.PI / 6 + (k * Math.PI) / 3;
			const d = Math.hypot(lx - R * Math.cos(a), ly - R * Math.sin(a));
			if (d < corner) (corner = d), (ca = a);
		}
		let c: string;
		if (rr < 0.13 * R) c = rr > 0.1 * R ? '#7E2238' : cells > 0.3 && sinCell(lx, ly, st.flow) ? '#C81E3A' : '#5A1A2A';
		else if (corner < 0.17 * R) {
			const px = lx - R * Math.cos(ca);
			const py = ly - R * Math.sin(ca);
			const at = (ox: number, oy: number, r: number) => Math.hypot(px - ox * R, py - oy * R) < r * R;
			c = at(0.03, -0.05, 0.045) ? '#C8283C' : at(-0.06, 0.04, 0.06) ? '#6A3A7A' : at(0.06, 0.06, 0.035) ? '#5E8E3A' : '#F2E2D8';
		} else {
			// travées : secteurs autour de la veine centrale
			const N = 22;
			const sec = ((th / (2 * Math.PI)) * N + N) % N;
			const si = Math.floor(sec);
			const w = sec - si - 0.5;
			const ring = 0.11 * R;
			if (Math.abs(w) > 0.36) {
				// capillaire (sinusoïde) : globules qui avancent vers la veine centrale, enzymes qui fuient
				const u = (rr - st.flow * 0.25) / 0.42;
				const fu = u - Math.floor(u);
				const leak = sick * (hash(si, Math.floor(u), 7) < 0.55 ? 1 : 0);
				if (leak && fu > 0.55 && fu < 0.75 && enz > 0) {
					const kk = hash(si, Math.floor(u), 3);
					c = kk < 0.4 ? ENZ.asat : kk < 0.8 ? ENZ.alat : kk < 0.9 ? ENZ.ggt : ENZ.pal;
				} else c = fu > 0.12 && fu < 0.4 && Math.abs(w) > 0.4 && hash(si, Math.floor(u), 1) < 0.45 ? (Math.abs(fu - 0.26) < 0.06 ? '#E8455A' : '#C81E3A') : '#F0C4BC';
			} else {
				// hépatocyte
				const k = Math.floor(rr / ring);
				const fr = rr / ring - k;
				const id = hash(si, k, 11);
				const broken = sick > 0 && id < sick * 0.8;
				const border = fr < 0.09 || Math.abs(w) > 0.31;
				if (border && !(broken && hash(si, k + 5, 2) < 0.6)) c = broken ? '#C7A89E' : '#A65A52';
				else {
					const nx = (fr - 0.5) * ring;
					const ny = w * (2 * Math.PI * rr) / N;
					const nuc = Math.hypot(nx, ny) < 0.028 * R;
					if (nuc) c = broken ? '#9E8AAE' : '#5B3A7A';
					else if (Math.abs(w) < 0.035) c = broken ? '#B7C9A6' : '#4E8A3A'; // canalicule biliaire
					else {
						c = tone(broken ? CELL_SICK : CELL, 0.4 + 0.35 * id + 0.15 * (0.5 - Math.abs(w)), sx, sy);
						// enzymes dans la cellule (points de couleur), moins nombreuses si elle s'est vidée
						if (enz > 0 && cells > 0.5) {
							const gx = Math.floor(nx / (0.02 * R));
							const gy = Math.floor(ny / (0.02 * R));
							const hh = hash(gx + si * 31, gy + k * 17, 5);
							if (hh < 0.07 * enz * (broken ? 0.2 : 1)) c = hh < 0.035 * enz ? ENZ.asat : ENZ.alat;
						}
					}
					// gamma-GT et PAL : le long des canalicules
					if (enz > 0 && cells > 0.5 && Math.abs(w) < 0.07 && Math.abs(w) > 0.035 && hash(Math.floor(rr / (0.03 * R)), si, 9) < 0.12 * enz)
						c = hash(Math.floor(rr / (0.03 * R)), si, 4) < 0.5 ? ENZ.ggt : ENZ.pal;
				}
			}
		}
		// bordure des lobules (fine cloison)
		const hd = Math.max(Math.abs(lx), Math.abs(lx * 0.5 + ly * (SQ3 / 2)), Math.abs(lx * 0.5 - ly * (SQ3 / 2)));
		const inR = (R * SQ3) / 2;
		if (Math.abs(hd - inR) < 0.03 * R + 0.6 / st.s) c = '#F2E2D8';
		if (cells < 1 && micro > 0) {
			// de loin : texture des lobules, couleur de l'organe
			if (corner < 0.17 * R) return dither(sx, sy, micro) ? c : macro;
			const far = Math.abs(hd - inR) < 0.06 * R + 0.8 / st.s ? mix(macro, '#E8B4A0', 0.45) : rr < 0.15 * R ? mix(macro, '#4A1418', 0.5) : macro;
			if (cells <= 0) return dither(sx, sy, micro) ? far : macro;
			return dither(sx, sy, cells) ? c : far;
		}
		return c;
	};
};

/** globules dans la veine centrale (qui tournent un peu) */
const sinCell = (lx: number, ly: number, flow: number) => {
	const a = Math.atan2(ly, lx) + flow * 0.05;
	return Math.sin(a * 5) > 0.6;
};

const SKIN = ['#B97858', '#D49372', '#E8AE8A', '#F3C6A4', '#F9DCC2'];
/** Dehors : le torse de face, fond clair. */
export const torsoOutside = () => (x: number, y: number, sx: number, sy: number): string => {
	if (!TORSO.inside(x, y)) {
		if (y > 300) return tone(['#3E4A6E', '#4E5C86'], 0.5, sx, sy);
		return tone([LPI.sky, '#DCE7F8', LPI.paper], 0.55 + 0.3 * (Math.floor((x + 1000) / 90) % 2) * 0.3 - y * 0.0004, sx, sy);
	}
	// pantalon
	if (y > 236) return tone(['#2D3A5A', '#3E4A6E', '#4E5C86'], 0.4 + 0.4 * Math.min(1, TORSO.edge(x, y) / 30), sx, sy);
	const e = TORSO.edge(x, y);
	let v = 0.18 + 0.8 * Math.min(1, e / 34) ** 0.6;
	// creux des muscles : ligne médiane, bas des pectoraux, côtes devinées, nombril
	if (Math.abs(x) < 1.5 && y > -170 && y < 150) v -= 0.12;
	if (Math.abs(y - (-130 + 0.004 * (Math.abs(x) - 70) ** 2)) < 2 && Math.abs(x) > 12 && Math.abs(x) < 120) v -= 0.14;
	if (Math.hypot(x, y - 150) < 5) v -= 0.3;
	if (Math.abs(y - (-40 - 0.25 * Math.abs(x))) < 1.6 && Math.abs(x) > 30 && Math.abs(x) < 130) v -= 0.08;
	return tone(SKIN, v, sx, sy);
};

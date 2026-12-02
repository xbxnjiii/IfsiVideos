// Le bras et le muscle dans le monde de la caméra pixel (`pixelcam.tsx`), pour l'accroche v2 de « Le tube jaune : les
// enzymes » (n° 82). Dehors : le bras de face (vraies couleurs), manche de t-shirt, poing serré sur un haltère, fond clair.
// Dedans : coupe du bras (peau, graisse, biceps et brachial en faisceaux, humérus avec moelle, artère et veine
// brachiales) ; de près, les fibres du muscle côte à côte : stries (sarcomères), noyaux en bordure, cloisons fines, et des
// capillaires entre les fibres où circulent les globules ; des fibres qui meurent (pâles, stries effacées, membrane
// rompue) lâchent leurs enzymes dans le sang (CPK rose, LDH bleu).
import {hash, mix, noise, Path, Poly, smoothstep, tone} from './pixelcam';
import {dither} from './pixel';
import {LPI} from './theme';

export const ENZ3 = {cpk: LPI.pink, ldh: LPI.blue, lipase: '#F5A623'} as const;

/* Le bras en flexion (curl) : le bras vertical (épaule en haut, coude en bas), l'avant-bras qui remonte vers l'avant
   (à droite), le poing et l'haltère. Formes en « capsules » à rayon variable : la même forme sert dehors et dedans. */
const SH: [number, number] = [0, -280];
const EL: [number, number] = [6, 40];
const WR: [number, number] = [118, -92];
const FD = (() => {
	const dx = WR[0] - EL[0];
	const dy = WR[1] - EL[1];
	const l = Math.hypot(dx, dy);
	return {x: dx / l, y: dy / l, l};
})();
const g = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
/** distance au bord (> 0 dedans), partie (bras / avant-bras) et coordonnées le long du membre (u) et en travers (v) */
const limb = (x: number, y: number) => {
	const tu = Math.max(0, Math.min(1, (y - SH[1]) / (EL[1] - SH[1])));
	const cu = 6 * g(tu, 0.5, 0.2);
	const ru = 46 + 10 * g(tu, 0.5, 0.2) - 10 * tu;
	const du = Math.hypot(x - cu, y - (SH[1] + tu * (EL[1] - SH[1])));
	const tf = Math.max(0, Math.min(FD.l, (x - EL[0]) * FD.x + (y - EL[1]) * FD.y)) / FD.l;
	const rf = 34 - 12 * tf + 5 * g(tf, 0.25, 0.15);
	const px = EL[0] + FD.x * tf * FD.l;
	const py = EL[1] + FD.y * tf * FD.l;
	const df = Math.hypot(x - px, y - py);
	const eu = ru - du;
	const ef = rf - df;
	if (eu >= ef) return {e: eu, part: 'upper' as const, u: y, v: x - cu, t: tu};
	const side = (x - px) * -FD.y + (y - py) * FD.x;
	return {e: ef, part: 'fore' as const, u: tf * FD.l, v: side, t: tf};
};
const ARTERY = new Path([[-34, -300], [-36, -160], [-32, -20], [-14, 50], [30, 20], [80, -40], [112, -84]]);
const VEIN = new Path([[-40, -300], [-42, -160], [-38, -20], [-20, 54], [26, 28], [76, -32], [108, -78]]);
/** point du biceps qu'on vise */
export const MUSCLE_PT: [number, number] = [18, -100];
export const ARM_PT: [number, number] = [10, -100];
export const ARM_VIEW: [number, number] = [52, -96];

export type MuscleState = {
	f: number;
	s: number;
	/** sang qui descend dans les capillaires */
	flow: number;
	/** fibres qui meurent autour du point visé 0 → 1 */
	damage?: number;
	/** enzymes qui fuient dans le sang 0 → 1 */
	leak?: number;
};

const MUSC = ['#7E2630', '#9A3340', '#B5444F', '#CC5E66'];
const FAT = ['#D9A441', '#EBC25D', '#F6DC85'];
const SKIN = ['#B97858', '#D49372', '#E8AE8A', '#F3C6A4', '#F9DCC2'];

/** Dedans : la coupe du bras, puis les fibres du muscle de près. */
export const muscleInside = (st: MuscleState) => {
	const fibers = smoothstep(4, 9, st.s);
	const stria = smoothstep(10, 18, st.s);
	const dmg = st.damage ?? 0;
	const leak = st.leak ?? 0;
	return (x0: number, y0: number, sx: number, sy: number): string => {
		let x = x0;
		let y = y0;
		const L = limb(x, y);
		if (L.e <= 0) return '#1E2638';
		const de = L.e;
		if (de < 1.6) return tone(['#E9B596', '#F4CDB0'], 0.6, sx, sy); // peau
		if (de < 3.2) return tone(['#C4605E', '#D9787A'], 0.5, sx, sy); // derme
		if (de < 8 + 2 * noise(L.u * 0.05, 1, 3)) return tone(FAT, 0.5 + 0.3 * noise(x * 0.3, y * 0.3, 4), sx, sy); // graisse
		// os : humérus dans le bras, radius et ulna dans l'avant-bras
		const bone = (d: number, r: number) => (d < r ? (d > r - 2.4 ? tone(['#D9CFB6', '#F1EADA', '#FFFFFF'], 0.5 + 0.2 * ((r - d) / 2.4), sx, sy) : tone(['#E2B86A', '#EFCB85'], 0.4 + 0.4 * noise(x * 0.4, y * 0.4, 5), sx, sy)) : null);
		const bn = L.part === 'upper' ? bone(Math.abs(L.v + 8), 10 - 2 * L.t) : bone(Math.min(Math.abs(L.v - 9), Math.abs(L.v + 9)), 6.5 - 1.5 * L.t);
		if (bn && !(L.part === 'upper' && L.t > 0.97)) return bn;
		// artère et veine brachiales
		const a = ARTERY.near(x, y, 4);
		if (a && a.d < 3) return a.d > 2.2 ? '#9E1B32' : '#D7263D';
		const v = VEIN.near(x, y, 4);
		if (v && v.d < 3.2) return v.d > 2.4 ? '#2E4F9E' : '#6A3A6A';
		// muscle : fibres verticales (le long du bras)
		const W = 5.2;
		// fibres le long du membre : on travaille dans le repère du bras (u le long, v en travers)
		x = L.v + (L.part === 'fore' ? 300 : 0);
		y = L.u;
		const bend = 1.5 * Math.sin(y * 0.02) + 0.6 * noise(y * 0.05, 7, 2);
		const fx = (x + bend) / W;
		const fi = Math.floor(fx);
		const lx = (fx - fi) * W;
		const fasc = Math.floor(fi / 6);
		const dTgt = L.part === 'upper' ? Math.hypot(L.v - (MUSCLE_PT[0] - 6 * g((MUSCLE_PT[1] - SH[1]) / (EL[1] - SH[1]), 0.5, 0.2)), (L.u - MUSCLE_PT[1]) * 0.5) : 99;
		const dead = dmg > 0 && dTgt < 26 && hash(fi, 3) < dmg * 0.55 * (1 - dTgt / 26) + dmg * 0.2;
		// de loin : faisceaux devinés
		if (fibers <= 0 || (fibers < 1 && !dither(sx, sy, fibers))) {
			const sep = fi % 6 === 0 && lx < 0.9;
			return tone(MUSC, sep ? 0.85 : 0.35 + 0.15 * hash(fasc, 1) + 0.1 * noise(x * 0.1, y * 0.1, 2), sx, sy);
		}
		// cloison entre faisceaux (périmysium)
		if (fi % 6 === 0 && lx < 1.1) return '#F1C9C2';
		// entre deux fibres : capillaire (une fois sur deux) ou fine cloison
		if (lx < 0.5 || lx > W - 0.5) return '#E7A9A2';
		if (lx < 1.4 && fi % 2 === 0) {
			// capillaire : globules qui descendent, enzymes qui fuient des fibres mortes voisines
			const u = (y - st.flow) / 1.6;
			const k = Math.floor(u);
			const fr = u - k;
			const nearDead = dmg > 0 && (hash(fi - 1, 3) < dmg * 0.75 || hash(fi, 3) < dmg * 0.75) && dTgt < 30;
			if (leak > 0 && nearDead && hash(k, fi, 7) < 0.6 * leak && fr > 0.55 && fr < 0.8 && Math.abs(lx - 0.95) < 0.35)
				return hash(k, fi, 9) < 0.55 ? ENZ3.cpk : ENZ3.ldh;
			if (fr < 0.42 && hash(k, fi, 1) < 0.75 && Math.abs(lx - 0.95) < 0.42) return Math.abs(fr - 0.21) < 0.08 ? '#E8455A' : '#C81E3A';
			return '#F0C4BC';
		}
		// la fibre
		const cx = lx - (fi % 2 === 0 ? 1.4 : 0.5);
		const fw = W - (fi % 2 === 0 ? 1.4 : 0.5) - 0.5;
		// noyaux allongés, collés à la membrane
		for (const side of [0.55, fw - 0.55]) {
			const ky = Math.floor((y + hash(fi, 5) * 10) / 9);
			const ny = ky * 9 - hash(fi, 5) * 10 + 4.5;
			if (hash(fi, ky + (side > 1 ? 50 : 0)) < 0.45 && Math.hypot((cx - side) * 2.2, (y - ny) * 0.55) < 1) return dead ? '#B5A2C4' : '#5B3A7A';
		}
		if (dead) {
			// fibre qui meurt : pâle, stries effacées, membrane trouée ; ses enzymes partent
			if ((cx < 0.25 || cx > fw - 0.25) && hash(Math.floor(y / 1.3), fi, 4) < 0.5) return '#F6E2DC';
			const n = noise(x * 0.8, y * 0.8, 9);
			const c = tone(['#D9A2A0', '#E9C0BC', '#F5DAD6'], 0.4 + 0.5 * n, sx, sy);
			if (leak > 0 && hash(Math.floor(x * 1.4), Math.floor(y * 1.4), 6) < 0.05 * (1 - leak)) return ENZ3.cpk;
			return c;
		}
		// stries : bandes sombres (A) et claires (I), ligne Z
		let c = tone(MUSC, 0.45 + 0.2 * Math.sin((cx / fw) * Math.PI), sx, sy);
		if (stria > 0) {
			const ph = ((y / 0.75) % 1 + 1) % 1;
			if (ph < 0.08) c = '#6E1E28';
			else if (ph > 0.5) c = mix(c, '#E59A9C', 0.45 * stria);
		}
		return c;
	};
};

/** Dehors : le bras de face, manche, poing sur un haltère, fond clair. */
export const armOutside = () => (x: number, y: number, sx: number, sy: number): string => {
	// poing au bout de l'avant-bras, haltère en travers
	const fx0 = WR[0] + FD.x * 16;
	const fy0 = WR[1] + FD.y * 16;
	const ax = (x - fx0) * FD.x + (y - fy0) * FD.y; // le long de l'avant-bras
	const ay = (x - fx0) * -FD.y + (y - fy0) * FD.x; // en travers (le long de la barre)
	if (Math.hypot(ax / 20, ay / 24) < 1) {
		let v = 0.7 - ax * 0.008 - Math.abs(ay) * 0.006;
		if (ax > 4 && Math.abs(((ay + 24) % 12)) < 1.1) v -= 0.3;
		return tone(SKIN, v, sx, sy);
	}
	if (Math.abs(ax) < 7 && Math.abs(ay) < 74) return tone(['#5F6470', '#8A909C', '#B9BECB'], 0.7 - Math.abs(ax) / 10, sx, sy);
	if (Math.abs(ax) < 28 && Math.abs(ay) > 74 && Math.abs(ay) < 100) return tone(['#2B3142', '#3E4556', '#5F6470'], 0.6 - Math.abs(ax) / 50 - (Math.abs(ay) > 96 ? 0.3 : 0), sx, sy);
	const L = limb(x, y);
	if (L.e <= 0) return tone([LPI.sky, '#DCE7F8', LPI.paper], 0.5 + 0.25 * (Math.floor((x + 1000) / 90) % 2) * 0.4 - y * 0.0003, sx, sy);
	const e = L.e;
	if (e < 1) return '#B97858';
	// manche de t-shirt
	if (y < -200 + 6 * Math.sin(x * 0.08)) return tone(['#2D3A5A', '#3E4A6E', '#55658C'], 0.3 + 0.5 * Math.min(1, e / 30), sx, sy);
	let v = 0.15 + 0.85 * Math.min(1, e / 34) ** 0.6 - (L.v < 0 ? 0.08 : 0);
	// biceps contracté (bosse claire), pli du coude
	const bic = 1 - Math.hypot((x - 16) / 34, (y + 100) / 70);
	if (bic > 0) v += 0.2 * bic;
	if (L.part === 'fore' && L.u < 10 && L.v < 0) v -= 0.15;
	return tone(SKIN, v + 0.03 * (noise(x * 0.2, y * 0.2, 1) - 0.5), sx, sy);
};

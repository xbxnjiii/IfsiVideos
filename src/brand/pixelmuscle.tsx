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
const limb = (x: number, y: number, knot = 0) => {
	const tu = Math.max(0, Math.min(1, (y - SH[1]) / (EL[1] - SH[1])));
	// biceps : ventre bombé vers l'avant (côté de l'avant-bras), triceps un peu en arrière ; crampe = boule qui gonfle
	const cu = 9 * g(tu, 0.52, 0.22) + 3 * knot * g(tu, 0.55, 0.1);
	const ru = 44 + 13 * g(tu, 0.5, 0.22) + 4 * g(tu, 0.12, 0.08) - 9 * tu + 6 * knot * g(tu, 0.55, 0.09);
	const du = Math.hypot(x - cu, y - (SH[1] + tu * (EL[1] - SH[1])));
	const tf = Math.max(0, Math.min(FD.l, (x - EL[0]) * FD.x + (y - EL[1]) * FD.y)) / FD.l;
	// avant-bras : charnu près du coude (brachio-radial), fin au poignet
	const rf = 33 - 13 * tf + 7 * g(tf, 0.22, 0.16);
	const px = EL[0] + FD.x * tf * FD.l;
	const py = EL[1] + FD.y * tf * FD.l;
	const df = Math.hypot(x - px, y - py);
	const eu = ru - du;
	const ef = rf - df;
	if (eu >= ef) return {e: eu, part: 'upper' as const, u: y, v: x - cu, t: tu, r: ru};
	const side = (x - px) * -FD.y + (y - py) * FD.x;
	return {e: ef, part: 'fore' as const, u: tf * FD.l, v: side, t: tf, r: rf};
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
	/** ions visibles entre les fibres 0 → 1 (calcium, phosphore, magnésium, bicarbonates) */
	ions?: number;
	/** ion qui manque (il s'efface) : clé de ION4 */
	missing?: keyof typeof ION4;
	/** 0 → 1 : la part de cet ion qui s'est effacée */
	gone?: number;
	/** crampe 0 → 1 : les fibres se serrent (stries rapprochées, plus sombres, elles tremblent) */
	cramp?: number;
};

/** Couleurs des ions de la n° 84 */
export const ION4 = {ca: '#4E7AC7', p: '#F5A623', mg: '#7CC24A', hco3: '#FFFFFF'} as const;
const ION4_KEYS = ['ca', 'p', 'mg', 'hco3'] as const;

const MUSC = ['#7E2630', '#9A3340', '#B5444F', '#CC5E66'];
const FAT = ['#D9A441', '#EBC25D', '#F6DC85'];
const SKIN = ['#B97858', '#D49372', '#E8AE8A', '#F3C6A4', '#F9DCC2'];

/** Dedans : la coupe du bras, puis les fibres du muscle de près. */
export const muscleInside = (st: MuscleState) => {
	const fibers = smoothstep(4, 9, st.s);
	const stria = smoothstep(10, 18, st.s);
	const dmg = st.damage ?? 0;
	const leak = st.leak ?? 0;
	const ions = st.ions ?? 0;
	const cramp = st.cramp ?? 0;
	// ion entre les fibres : petite grille le long des cloisons et des capillaires
	const ionAt = (fi: number, lx: number, y: number, side: number): string | null => {
		if (ions <= 0) return null;
		const q = Math.floor(y / 1.15);
		const h = hash(q, fi, 11 + side);
		if (h > 0.42 * ions) return null;
		const cy = (q + 0.5) * 1.15 + 0.25 * Math.sin(st.f * 0.12 + h * 40);
		if (Math.hypot(lx, y - cy) > 0.34) return null;
		const key = ION4_KEYS[Math.floor(hash(q, fi, 21 + side) * 4)];
		if (st.missing === key && hash(q, fi, 31) < (st.gone ?? 0)) return null;
		return ION4[key];
	};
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
		if (lx < 0.5 || lx > W - 0.5) {
			const io = ionAt(fi, lx < 0.5 ? lx - 0.25 : lx - W + 0.25, y, lx < 0.5 ? 0 : 1);
			return io ?? '#E7A9A2';
		}
		if (lx < 1.4 && fi % 2 === 0) {
			// capillaire : globules qui descendent, enzymes qui fuient des fibres mortes voisines
			const u = (y - st.flow) / 1.6;
			const k = Math.floor(u);
			const fr = u - k;
			const nearDead = dmg > 0 && (hash(fi - 1, 3) < dmg * 0.75 || hash(fi, 3) < dmg * 0.75) && dTgt < 30;
			if (leak > 0 && nearDead && hash(k, fi, 7) < 0.6 * leak && fr > 0.55 && fr < 0.8 && Math.abs(lx - 0.95) < 0.35)
				return hash(k, fi, 9) < 0.55 ? ENZ3.cpk : ENZ3.ldh;
			if (fr < 0.42 && hash(k, fi, 1) < 0.75 && Math.abs(lx - 0.95) < 0.42) return Math.abs(fr - 0.21) < 0.08 ? '#E8455A' : '#C81E3A';
			return ionAt(fi, lx - 0.95, y + 0.5, 2) ?? '#F0C4BC';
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
		let c = tone(MUSC, 0.45 + 0.2 * Math.sin((cx / fw) * Math.PI) - 0.25 * cramp, sx, sy);
		if (stria > 0) {
			const yy = y + cramp * 0.18 * Math.sin(st.f * 2.1 + fi * 1.7);
			const ph = ((yy / (0.75 * (1 - 0.4 * cramp))) % 1 + 1) % 1;
			if (ph < 0.08) c = '#6E1E28';
			else if (ph > 0.5) c = mix(c, '#E59A9C', 0.45 * stria);
		}
		return c;
	};
};

/** Dehors : le bras de face, manche, poing sur un haltère, fond clair. */
export type ArmOut = {
	f?: number;
	/** crampe 0 → 1 : le biceps se noue (boule), rougit, tremble ; le poing se serre */
	cramp?: number;
	/** l'haltère glisse et tombe 0 → 1 */
	drop?: number;
};

/** Dehors : le bras de face, vraies couleurs (peau, t-shirt, haltère), lumière en haut à gauche. */
export const armOutside = (st: ArmOut = {}) => {
	const f = st.f ?? 0;
	const cr = st.cramp ?? 0;
	const drop = st.drop ?? 0;
	// tremblement de la crampe (petits soubresauts)
	const tw = cr * (0.6 + 0.4 * Math.sin(f * 1.9)) * Math.max(0, Math.sin(f * 0.83) * Math.sin(f * 1.31));
	const knot = cr * (0.75 + 0.25 * tw);
	const SK = ['#9C5A40', '#B97858', '#D49372', '#E8AE8A', '#F3C6A4', '#FBE0C8'];
	return (x: number, y: number, sx: number, sy: number): string => {
		// poing au bout de l'avant-bras, haltère en travers
		const fx0 = WR[0] + FD.x * 16;
		const fy0 = WR[1] + FD.y * 16;
		const ax = (x - fx0) * FD.x + (y - fy0) * FD.y; // le long de l'avant-bras
		const ay = (x - fx0) * -FD.y + (y - fy0) * FD.x; // en travers (le long de la barre)
		// haltère (il tombe : décalé vers le bas, il pivote un peu)
		{
			const dy = drop * drop * 420;
			const rot = drop * 0.9;
			const hx = x - fx0;
			const hy = y - fy0 - dy;
			const bx = (hx * Math.cos(rot) - hy * Math.sin(rot)) * FD.x + (hx * Math.sin(rot) + hy * Math.cos(rot)) * FD.y;
			const by = (hx * Math.cos(rot) - hy * Math.sin(rot)) * -FD.y + (hx * Math.sin(rot) + hy * Math.cos(rot)) * FD.x;
			const inFist = drop < 0.05 && Math.hypot(ax / 21, ay / 25) < 1;
			if (!inFist) {
				// disques : 2 épaisseurs, bord biseauté clair, écrou
				const ab = Math.abs(by);
				if (Math.abs(bx) < 29 && ab > 72 && ab < 100 && (ab > 78 || Math.abs(bx) < 20)) {
					const edge = Math.abs(bx) > 25 || ab > 97 || ab < 75;
					const v = 0.55 - Math.abs(bx) / 60 + (bx < -18 ? 0.25 : 0) - (ab > 94 ? 0.25 : 0);
					return edge ? '#1C2130' : tone(['#232838', '#2F3546', '#454D62', '#69738A'], v, sx, sy);
				}
				if (Math.abs(bx) < 9 && ab < 72 && ab > 58) return tone(['#3E4556', '#69738A', '#9AA1AE'], 0.7 - Math.abs(bx) / 14, sx, sy);
				if (Math.abs(bx) < 6 && ab <= 58) {
					// barre moletée
					const kn = ab < 26 && (Math.floor(ab / 2.2) + Math.floor((bx + 9) / 2.2)) % 2 === 0;
					return tone(['#5F6470', '#8A909C', '#B9BECB', '#E3E6EC'], 0.75 - Math.abs(bx + 2) / 9 - (kn ? 0.18 : 0), sx, sy);
				}
			}
		}
		// poing : quatre doigts repliés face à nous (phalanges, articulations, ongles), pouce par-dessus
		// contour du poing : quatre bosses de doigts côté extérieur
		const bump = ax > 0 ? 3 * Math.abs(Math.sin((Math.PI * (ay + 25)) / 12.5)) : 0;
		const fr = Math.hypot(ax / (22 + bump - 1.5 * cr), ay / (26 - 1.5 * cr));
		if (fr < 1) {
			if (fr > 0.93) return '#9C5A40';
			const row = Math.floor((ay + 25) / 12.5); // 4 doigts
			const ly = ((ay + 25) % 12.5 + 12.5) % 12.5;
			if (ax < -8 && ay < -6) {
				// pouce replié en travers
				const th = Math.abs(ax + 13) < 6;
				if (th) return tone(SK, 0.75 - Math.abs(ax + 13) / 12 + (ay > -14 && ay < -8 ? 0.15 : 0), sx, sy);
			}
			if (ly < 1.1 && ax > -6) return '#B97858'; // séparation entre les doigts
			let v = 0.82 - ax * 0.01 - Math.abs(ay) * 0.004 - (ly > 10 ? 0.12 : 0) - 0.15 * cr;
			if (ax > 6 && ax < 9) v -= 0.18; // pli entre phalanges
			if (ax < -2 && ax > -6 && ly > 3 && ly < 9) v += 0.12; // articulation
			if (ax > 11 && ax < 17 && ly > 2.5 && ly < 10 && row >= 0) return tone(['#E7A9A2', '#F3C9C2', '#FBE4DE'], 0.6 - (ax - 11) * 0.05, sx, sy); // ongle
			return tone(SK, v, sx, sy);
		}
		const L = limb(x, y, knot);
		if (L.e <= 0) {
			// fond : salle de sport claire, ombre portée douce du bras
			const sh = limb(x - 8, y - 10, knot).e > -6 ? 0.18 : 0;
			return tone([LPI.sky, '#DCE7F8', LPI.paper], 0.55 + 0.1 * (Math.floor((x + 1000) / 90) % 2) - y * 0.0003 - sh, sx, sy);
		}
		const e = L.e;
		if (e < 1.2) return '#8E4E36';
		// manche de t-shirt : plis, ourlet surpiqué, ombre sur la peau
		const hem = -200 + 6 * Math.sin(x * 0.08);
		if (y < hem) {
			const fold = 0.12 * Math.sin((x + y * 0.6) * 0.09) + 0.08 * Math.sin((x - y) * 0.05);
			const cyl = 1 - Math.abs(L.v / L.r + 0.25);
			let v = 0.2 + 0.55 * cyl + fold;
			if (y > hem - 9) v += 0.12;
			if (Math.abs(y - (hem - 6)) < 0.9 && Math.floor(x / 3) % 2 === 0) return '#8FA3CC';
			return tone(['#1F2A44', '#2D3A5A', '#3E4A6E', '#55658C', '#6F80A8'], v, sx, sy);
		}
		// éclairage cylindrique (lumière en haut à gauche), bord sombre, reflet
		const n = Math.max(-1, Math.min(1, L.v / L.r));
		let v = 0.12 + 0.78 * Math.max(0, Math.cos((n + 0.3) * 1.3)) ** 1.1;
		v -= 0.25 * Math.max(0, 1 - e / 5);
		v += 0.08 * Math.exp(-(((n + 0.32) / 0.12) ** 2)); // reflet doux
		if (y < hem + 14) v -= 0.18 * (1 - (y - hem) / 14); // ombre sous la manche
		if (L.part === 'upper') {
			// sillon biceps / triceps, ventre du biceps, tendon vers le coude
			const sil = Math.abs(n + 0.42 - 0.08 * Math.sin(L.t * 3));
			if (L.t > 0.18 && L.t < 0.82 && sil < 0.06) v -= 0.16 * (1 - sil / 0.06);
			const bic = 1 - Math.hypot((x - 22) / 30, (y + 96) / 66);
			if (bic > 0) v += 0.16 * bic;
			if (L.t > 0.8 && Math.abs(n - 0.25) < 0.08) v += 0.08;
			// veine du biceps (céphalique)
			const vx = 34 + 3 * Math.sin(y * 0.05);
			if (L.t > 0.35 && L.t < 0.95 && Math.abs(x - vx) < 1.6) v -= 0.09;
			// crampe : boule dure, rougeur, crispation
			if (knot > 0) {
				// la boule : relief (haut éclairé, bas dans l'ombre), peau tendue qui rougit
				const kx = (x - 26) / 24;
				const ky = (y + 84) / 30;
				const k = 1 - Math.hypot(kx, ky);
				if (k > -0.35) {
					const kk = Math.max(0, k);
					v += knot * (0.22 * kk * (-ky - kx * 0.5) + 0.1 * kk);
					if (k < 0 && k > -0.25 && ky > 0) v -= 0.2 * knot * (1 + k / 0.25);
					const red = knot * Math.max(0, Math.min(1, (k + 0.35) / 0.6)) * 0.75;
					if (red > 0 && dither(sx, sy, red)) return tone(['#B4584E', '#CF7363', '#E39380', '#F2B3A0'], v + 0.1, sx, sy);
				}
			}
			// pointe du coude et plis
			if (L.t > 0.9 && n < -0.2) v -= 0.06 * Math.abs(Math.sin(y * 0.7));
		} else {
			// pli du coude, brachio-radial bombé, veines de l'avant-bras, poignet
			if (L.u < 12 && L.v < 0) v -= 0.18 * (1 - L.u / 12);
			const br = 1 - Math.hypot((L.u - 28) / 30, (L.v - 12) / 14);
			if (br > 0) v += 0.12 * br;
			if (Math.abs(L.v - (-4 + 5 * Math.sin(L.u * 0.045))) < 1.4 && L.u > 20 && L.u < FD.l - 6) v -= 0.1;
			if (Math.abs(L.v - (10 + 3 * Math.sin(L.u * 0.07 + 1))) < 1.1 && L.u > 60 && L.u < FD.l - 10) v -= 0.08;
			if (L.u > FD.l - 8 && L.u < FD.l - 6) v -= 0.12; // pli du poignet
			if (cr > 0 && L.u > FD.l - 40) v -= 0.08 * cr; // tendons qui saillent
		}
		v += 0.04 * (noise(x * 0.35, y * 0.35, 1) - 0.5) + 0.03 * (hash(Math.floor(x), Math.floor(y), 8) - 0.5);
		return tone(SK, v, sx, sy);
	};
};

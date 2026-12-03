// Le cœur et une artère coronaire dans le monde de la caméra pixel (`pixelcam.tsx`), pour l'accroche v2 de « Le tube
// jaune : le cholestérol » (n° 81). Dehors : le torse (`torsoOutside` de `pixelliver.tsx`). Dedans : le cœur de face
// (ventricules, oreillette, aorte, tronc pulmonaire, graisse dans les sillons), les poumons en arrière-plan, les côtes en
// transparence, les coronaires (droite et interventriculaire antérieure) ; de près, l'artère en coupe longitudinale :
// paroi (intima, média, adventice), globules qui circulent, plaque d'athérome (cœur jaune de graisse, cellules
// spumeuses, chape fibreuse) qui grossit et rétrécit le passage ; les lipides du sang en couleur : LDL (orange), HDL
// (bleu, plus petit), triglycérides (gouttes jaune pâle).
import {bloodAt, Blood, mix, noise, Path, Poly, smoothstep, tone, voronoi, hash} from './pixelcam';
import {dither} from './pixel';
import {LPI} from './theme';

export const LIPID = {total: LPI.pink, ldl: '#F5A623', hdl: LPI.blue, tg: '#F3D98A'} as const;

const HEART = new Poly([
	[-36, -150], [-22, -172], [4, -176], [30, -168], [60, -178], [88, -162], [102, -128], [106, -92], [98, -56], [82, -26],
	[64, -6], [40, -18], [10, -40], [-14, -70], [-30, -104], [-40, -130],
]);
const AORTA = new Path([[8, -166], [10, -204], [24, -230], [52, -234], [74, -220]], 6);
const PULM = new Path([[44, -168], [50, -200], [70, -212]], 6);
const LUNG_R = new Poly([[-150, -220], [-60, -230], [-30, -160], [-34, -40], [-80, 10], [-160, 0], [-176, -100]]);
const LUNG_L = new Poly([[150, -220], [70, -232], [104, -170], [120, -60], [100, 10], [160, 0], [176, -100]]);
/** coronaire interventriculaire antérieure (on y plonge) et coronaire droite */
export const LAD = new Path([[30, -168], [34, -140], [42, -110], [50, -80], [58, -45], [63, -14]]);
const RCA = new Path([[8, -166], [-12, -140], [-20, -105], [-10, -70], [14, -44]]);
/** abscisse de la plaque le long de la coronaire, et le point où elle est */
export const PLAQUE_U = LAD.len * 0.48;
export const PLAQUE_PT = LAD.at(PLAQUE_U);
export const HEART_PT: [number, number] = [40, -96];

export type HeartState = {
	f: number;
	s: number;
	/** sang qui avance dans la coronaire */
	flow: number;
	/** plaque 0 → 1 (le passage se rétrécit) */
	plaque?: number;
	/** lipides visibles dans le sang 0 → 1 */
	lipids?: number;
	/** espacement des globules (plus grand = moins de sang) */
	gap?: number;
	/** battement du cœur 0 → 1 (le cœur se serre un peu) */
	beat?: number;
	/** ions visibles entre et dans les cellules du muscle cardiaque 0 → 1 */
	ions?: number;
};

/** ions de l'ionogramme : sodium bleu (dehors), potassium rose (dedans), chlore vert (dehors) */
export const ION_C = {na: LPI.blue, k: LPI.pink, cl: '#7CC24A'} as const;
/** un point du myocarde loin des coronaires, pour la plongée */
export const MYO_PT: [number, number] = [76, -78];

/** Cellules du muscle cardiaque de près : fibres ramifiées striées, disques intercalaires, noyau central, ions. */
const myocyte = (x: number, y: number, sx: number, sy: number, f: number, ions: number) => {
	// repère tourné : fibres obliques
	const u = x * 0.94 + y * 0.34;
	const w = -x * 0.34 + y * 0.94 + 0.8 * Math.sin(u * 0.25);
	const H = 4.2;
	const row = Math.floor(w / H);
	const lw = w / H - row; // 0 → 1 en travers de la fibre
	const seg = 9 + 3 * hash(row, 2);
	const su = u + hash(row, 4) * 20;
	const cell = Math.floor(su / seg);
	const lu = su / seg - cell;
	const inGap = lw < 0.1 || lw > 0.9;
	if (inGap) {
		// espace entre les cellules : sodium et chlore (dehors)
		if (ions > 0) {
			const k = Math.floor((u + f * 0.08) / 1.1);
			const h = hash(k, row, 3);
			if (h < 0.4 * ions && Math.abs(((u + f * 0.08) / 1.1 - k) - 0.5) < 0.3 && lw > 0.92) return h < 0.26 * ions ? ION_C.na : ION_C.cl;
		}
		return '#E9B7AE';
	}
	// disque intercalaire (en escalier) entre deux cellules
	if (lu < 0.035 + 0.02 * Math.sign(Math.sin(lw * 18))) return '#5E1A22';
	// noyau central
	if (Math.hypot((lu - 0.5) * seg * 0.55, (lw - 0.5) * H) < 0.7) return '#5B3A7A';
	// potassium (dedans)
	if (ions > 0) {
		const gx = Math.floor(u / 0.9);
		const gy = Math.floor(w / 0.9);
		if (hash(gx, gy, 7) < 0.06 * ions && lw > 0.2 && lw < 0.8) return ION_C.k;
	}
	// stries
	const ph = ((u / 0.7) % 1 + 1) % 1;
	const base = tone(MUSCLE, 0.45 + 0.25 * Math.sin(lw * Math.PI), sx, sy);
	return ph < 0.12 ? '#6E1E28' : ph > 0.55 ? mix(base, '#E59A9C', 0.35) : base;
};

const MUSCLE = ['#6E2420', '#8E2F2B', '#A83E36', '#C45A4C', '#DE7B66'];
const FAT = ['#C99A3A', '#E2B851', '#F2D27A'];
const ART: Omit<Blood, 'r' | 'wall' | 'flow'> = {cWall: '#B3203A', cWall2: '#D9576A', cPlasma: '#E9727A', cCell: '#C81E3A', cCore: '#E8455A'};

/** Lipides du sang le long du vaisseau (u, distance latérale signée) : couleur ou null. */
const lipidAt = (v: number, lat: number, r: number, k: number) => {
	if (k <= 0) return null;
	const kinds: [number, number, number, string][] = [
		// espacement, rayon, graine, couleur
		[5.2, 0.42, 21, LIPID.ldl],
		[6.4, 0.28, 31, LIPID.hdl],
		[7.6, 0.34, 41, LIPID.tg],
	];
	for (const [gap, rad, seed, col] of kinds) {
		const k0 = Math.round(v / gap);
		for (let j = k0 - 1; j <= k0 + 1; j++) {
			if (hash(j, seed) > k) continue;
			const cu = j * gap + (hash(j, seed + 1) - 0.5) * gap * 0.5;
			const cl = (hash(j, seed + 2) - 0.5) * 1.4 * Math.max(0, r - rad - 0.2);
			const e = Math.hypot(v - cu, lat - cl);
			if (e < rad) return e < rad * 0.45 && v - cu < 0 ? '#FFFFFF' : e > rad * 0.8 ? mix(col, '#2D3A5A', 0.35) : col;
		}
	}
	return null;
};

/** Dedans : cœur, poumons, côtes ; de près, la coronaire et sa plaque. */
export const heartInside = (st: HeartState) => {
	const pq = st.plaque ?? 0;
	const lip = st.lipids ?? 0;
	const near = smoothstep(4, 9, st.s); // détails de la paroi
	const blood: Blood = {...ART, r: 1.7, wall: 1.0, flow: st.flow, gap: st.gap ?? 2.6};
	const beat = st.beat ?? 0;
	const kb = 1 / (1 - 0.035 * beat);
	const cells = smoothstep(8, 16, st.s);
	return (x0: number, y0: number, sx: number, sy: number): string => {
		// battement : le cœur se serre autour de son centre
		const x = HEART_PT[0] + (x0 - HEART_PT[0]) * kb;
		const y = HEART_PT[1] + (y0 - HEART_PT[1]) * kb;
		const rib = (() => {
			if (st.s > 1.2) return false;
			for (let k = 0; k < 6; k++) {
				const yy = -230 + k * 34 + 0.0022 * x * x;
				if (Math.abs(y - yy) < 3 && Math.abs(x) > 18 && Math.abs(x) < 185) return true;
			}
			return false;
		})();
		// ─── la coronaire (par-dessus le muscle) ───
		const a = LAD.near(x, y, 4);
		if (a) {
			const bump = Math.max(0, 1 - ((a.u - PLAQUE_U) / 9) ** 2);
			const k = pq * bump;
			const rTop = blood.r * (1 - 0.82 * k);
			const lat = a.d * a.side;
			// plaque d'athérome (d'un côté)
			if (a.side > 0 && k > 0.02 && a.d >= rTop && a.d < blood.r + 0.3 * k) {
				if (a.d - rTop < 0.16) return '#F4E3DA'; // chape fibreuse
				const vo = voronoi(a.u * 2, a.d * 2, 0.45, 7);
				return vo.d2 - vo.d1 < 0.08 ? '#C9962E' : tone(['#E0A93A', '#F2C75A', '#FBE29A'], 0.3 + 0.6 * vo.id, sx, sy);
			}
			const rHere = a.side > 0 ? rTop : blood.r;
			if (a.d < rHere) {
				const lp = lipidAt(a.u - st.flow, lat, blood.r, lip);
				if (lp && near > 0.3) return lp;
				const c = bloodAt(blood, a.d, a.u, a.side, sx, sy, rHere);
				if (c) return near > 0.5 || dither(sx, sy, near) ? c : '#C8283C';
			}
			const wallOut = blood.r + blood.wall + (a.side > 0 ? 0.3 * k : 0);
			if (a.d < wallOut) {
				if (near <= 0) return '#9E1B32';
				const t = (a.d - (a.side > 0 ? Math.max(rHere, blood.r) : blood.r)) / blood.wall;
				if (t < 0.15) return '#F2C4C4'; // intima
				if (t < 0.7) return Math.sin(a.u * 3) > 0 ? '#C23A48' : '#A82E3C'; // média (fibres)
				return '#E7A3A3'; // adventice
			}
		}
		const rc = RCA.near(x, y, 3);
		if (rc && rc.d < 2.4) return rc.d < 1.6 ? '#C8283C' : '#9E1B32';
		// ─── cœur ───
		if (HEART.inside(x, y)) {
			const e = st.s < 10 ? HEART.edge(x, y) : 99;
			let v = 0.2 + 0.75 * Math.min(1, e / 26) ** 0.6 - 0.08 * ((y + 100) / 80);
			if (Math.hypot(x - 20, y + 130) < 20 && st.s < 3) v += 0.12;
			// graisse dans les sillons (le long des coronaires)
			const g1 = a ? a.d : LAD.near(x, y, 9)?.d ?? 99;
			const g2 = RCA.near(x, y, 8)?.d ?? 99;
			const fat = Math.min(g1, g2);
			if (fat < 6 + 2 * noise(x * 0.3, y * 0.3, 3)) return mix(tone(FAT, 0.5 + 0.3 * noise(x * 0.6, y * 0.6, 4), sx, sy), '#E7DDD0', rib ? 0.35 : 0);
			// de très près : les cellules du muscle cardiaque et les ions
			if (cells > 0 && (cells >= 1 || dither(sx, sy, cells))) return myocyte(x, y, sx, sy, st.f, st.ions ?? 0);
			// fibres du muscle visibles de près
			const fib = near > 0 ? 0.08 * Math.sin((x * 0.8 - y * 0.5) * 2.2) : 0;
			const c = tone(MUSCLE, v + fib + 0.04 * (noise(x * 0.12, y * 0.12, 2) - 0.5), sx, sy);
			return rib ? mix(c, '#E7DDD0', 0.35) : c;
		}
		// aorte et tronc pulmonaire
		const ao = AORTA.near(x, y, 10);
		if (ao && ao.d < 9) return tone(['#B23A44', '#D4596A', '#E98A92'], 0.8 - ao.d / 12, sx, sy);
		const pu = PULM.near(x, y, 9);
		if (pu && pu.d < 8) return tone(['#5A6BA8', '#7B8CC6', '#A4B2E0'], 0.8 - pu.d / 10, sx, sy);
		// poumons (en arrière-plan)
		if (LUNG_R.inside(x, y) || LUNG_L.inside(x, y)) {
			const c = tone(['#B88A97', '#CFA2AE', '#E2BEC7'], 0.4 + 0.4 * noise(x * 0.08, y * 0.08, 5), sx, sy);
			return rib ? mix(c, '#E7DDD0', 0.4) : c;
		}
		if (rib) return '#5E5A66';
		return '#1E2638';
	};
};

// Le pied en coupe, dans le monde de la caméra (`pixelcam.tsx`), pour « Pied diabétique » (n° 109, v2).
// Coupe de profil côté intérieur, le long du gros orteil (orteils à droite, plante en bas) : tibia, talus, calcanéus,
// naviculaire, cunéiforme, 1er métatarsien, sésamoïde, phalanges (os : corticale + travées), cartilage des
// articulations, tendon d'Achille, tendons fléchisseur et extenseur, muscles de la plante et du mollet, coussinets de
// graisse en lobules, peau (épiderme épais sous la plante, derme), ongle ; paquet vasculo-nerveux (artère, veine, nerf
// tibial puis plantaire) avec terminaisons nerveuses sous la tête du métatarsien. Dans la chaussure : semelle de
// propreté, semelle, caillou sous la tête du 1er métatarsien. États : corne, bleu sous la corne, plaie qui se creuse,
// microbes, nerf abîmé (influx qui s'éteignent), sucre dans le sang, plaque dans l'artère, débit.
// Unité du monde ≈ 1 mm. Le même pied « dehors » : chaussure de sport de profil, chaussette, jambe (vraies couleurs).
import {bloodAt, Blood, P, Path, Poly, voronoi, hash, noise, tone, mix} from './pixelcam';
import {dither} from './pixel';
import {LPI} from './theme';

/* ─────────────────────────── géométrie ─────────────────────────── */
const SKIN = new Poly([
	[2, -420], [100, -420], [101, -200], [102, -40], [104, 30], [112, 60], [140, 78], [175, 95], [210, 112], [236, 121], [255, 127],
	[264, 136], [262, 149], [250, 156], [232, 156], [222, 152], [208, 158], [190, 161], [172, 158], [150, 150], [120, 148],
	[95, 154], [70, 160], [42, 162], [22, 156], [12, 140], [14, 115], [22, 80], [26, 30], [22, -10], [10, -70], [-8, -140], [-18, -210], [-12, -300],
]);

const BONES: {p: Poly; name: string}[] = [
	{name: 'tibia', p: new Poly([[44, -420], [92, -420], [94, -20], [100, 25], [102, 42], [86, 47], [66, 46], [46, 43], [42, 25], [46, -20]])},
	{name: 'talus', p: new Poly([[50, 51], [64, 49], [84, 50], [100, 53], [112, 60], [122, 66], [124, 77], [112, 81], [98, 80], [80, 85], [60, 83], [48, 72]])},
	{name: 'calc', p: new Poly([[22, 100], [28, 86], [48, 86], [70, 90], [92, 91], [104, 97], [102, 112], [84, 122], [60, 136], [36, 144], [20, 138], [14, 120]])},
	{name: 'navi', p: new Poly([[127, 68], [138, 71], [143, 84], [135, 94], [125, 90], [121, 78]])},
	{name: 'cune', p: new Poly([[146, 76], [160, 83], [164, 100], [156, 110], [147, 104], [144, 89]])},
	{name: 'met', p: new Poly([[167, 87], [178, 93], [195, 118], [204, 123], [209, 133], [205, 146], [195, 150], [185, 146], [177, 134], [171, 114], [165, 103]])},
	{name: 'pp', p: new Poly([[213, 124], [223, 126], [234, 130], [236, 140], [226, 144], [214, 142], [211, 133]])},
	{name: 'dp', p: new Poly([[240, 132], [251, 135], [257, 140], [254, 147], [244, 147], [239, 140]])},
];
const SESAMOID: P = [186, 152.5];
const MUSCLES = [
	new Poly([[-6, -420], [44, -420], [46, -20], [43, 18], [33, 6], [22, -50], [6, -140], [-6, -230]]),
	new Poly([[70, 141], [100, 125], [140, 118], [168, 122], [180, 136], [172, 144], [148, 143], [120, 141], [94, 147]]),
];
const ACHILLES = new Path([[-4, -230], [14, -150], [19, -60], [28, 0], [30, 30], [26, 80], [22, 102]]);
const FLEXOR = new Path([[46, 40], [60, 90], [104, 121], [150, 130], [178, 142], [206, 148], [228, 148], [248, 150]]);
const EXTENSOR = new Path([[97, -420], [97, -40], [104, 40], [123, 64], [150, 75], [180, 99], [210, 117], [232, 126], [248, 131]]);
const ART_PTS: P[] = [[46, -420], [46, -30], [41, 30], [43, 72], [58, 104], [90, 126], [130, 133], [166, 140], [180, 146]];
/** artère tibiale postérieure puis plantaire */
export const ARTERY = new Path(ART_PTS);
export const VEIN = new Path(ART_PTS.map(([x, y], i) => [x - (i < 3 ? 4 : 1), y + (i < 3 ? 0 : 4)]));
/** nerf tibial puis plantaire, vers la tête du métatarsien */
export const NERVE = new Path([[50, -420], [50, -30], [45, 30], [47, 70], [62, 100], [92, 121], [130, 128], [166, 134], [178, 141]]);
/** branches digitales (artère / nerf) jusqu'au bout de l'orteil */
const ART_TOE = new Path([[212, 151], [228, 151], [252, 150]]);
const NERVE_TOE = new Path([[212, 148], [228, 148.5], [250, 147.5]]);
/** terminaisons nerveuses sous la tête du métatarsien (vers le caillou) */
export const ENDINGS = [
	new Path([[178, 141], [182, 150], [184, 158]], 4),
	new Path([[178, 141], [188, 151], [192, 158.5]], 4),
	new Path([[178, 141], [194, 150], [201, 158]], 4),
];
/** points utiles */
export const FOOT = {pebble: [192, 162.6] as P, ulcer: [193, 160] as P, metHead: [198, 138] as P, toe: [250, 140] as P, ankle: [70, 45] as P, legArtery: [44, 0] as P};
const PEBBLE_R = 4.3;

// dessous de la plante (pour la semelle) : y du bas de la peau, colonne par colonne
const BOTTOM: number[] = [];
for (let x = 0; x <= 280; x++) {
	let y = 175;
	while (y > 80 && !SKIN.inside(x, y)) y -= 0.5;
	BOTTOM.push(y > 80 ? y : 175);
}
const bottomAt = (x: number) => BOTTOM[Math.max(0, Math.min(280, Math.round(x)))];

/* ─────────────────────────── couleurs ─────────────────────────── */
const C = {
	epi: ['#E9B596', '#F4CDB0', '#FBE2CC'],
	derm: ['#C4605E', '#D9787A', '#E8999A'],
	fat: ['#D9A441', '#EBC25D', '#F6DC85'],
	fatSeptum: '#C98F4A',
	muscle: ['#8E2E3A', '#A83C46', '#C25560'],
	tendon: ['#D7CDBD', '#EDE6DA', '#F7F3EC'],
	cortex: ['#CFC6B4', '#ECE6DA', '#FFFFFF'],
	trab: '#FBF7EE',
	marrow: ['#E9D6A6', '#F1E3BD'],
	cart: '#BFDCEB',
	nail: ['#E8BFB3', '#F5D9D0'],
	art: {cWall: '#9E1B32', cWall2: '#C3324A', cPlasma: '#E25A64', cCell: '#C81E3A', cCore: '#E8455A'},
	vein: {cWall: '#2E4F9E', cWall2: '#4A6FC0', cPlasma: '#7A3A5E', cCell: '#7E1B3E', cCore: '#9E2F55'},
	nerve: ['#C9A227', '#E6C443', '#F7E27A'],
	nerveDead: ['#7A6A48', '#948260', '#A8987A'],
	pulse: LPI.pink,
	plaque: ['#D8B04A', '#F0D27A'],
	stone: ['#5E6066', '#7E8088', '#A3A5AC'],
	insole: ['#CBB894', '#E4D4B2'],
	mid: ['#D9DCE3', '#F2F3F6'],
	outsole: '#3E4556',
	callus: ['#D2BC82', '#E6D3A0', '#F2E4BC'],
	bruise: ['#5E1A2C', '#7E2238'],
	fibrin: ['#C9A22E', '#E8C547'],
	granu: ['#B83A48', '#E0525C'],
	cavity: '#2A1820',
	microbe: ['#4E7A1E', '#86B83A', '#B7E06A'],
	bg: '#1E2638',
};

/* ─────────────────────────── état ─────────────────────────── */
export type FootState = {
	/** image courante (12 i/s) pour les animations */
	f: number;
	/** décalage du sang (avance avec le temps) */
	flow: number;
	/** espacement des globules : 2,6 normal, plus grand = moins de sang */
	gap?: number;
	/** sucre en trop dans le sang 0 → 1 */
	sugar?: number;
	/** santé du nerf 1 → 0 (gaine qui s'éteint) */
	nerve?: number;
	/** influx : liste {t0 (image de départ), stop (abscisse où il meurt, depuis le bout)} ; ils remontent vers la jambe */
	pulses?: {t0: number; from?: 'sole' | 'toe'; dieAfter?: number}[];
	/** plaque dans l'artère de la jambe 0 → 1 */
	plaque?: number;
	/** corne 0 → 1, bleu sous la corne, plaie qui se creuse, microbes */
	callus?: number;
	bruise?: number;
	crater?: number;
	pale?: number;
	infect?: number;
	/** le caillou (0 = absent) et son appui (pas : 0 → 1) */
	pebble?: number;
	press?: number;
	/** met en valeur une structure (les autres pâlissent) */
	focus?: 'nerve' | 'artery' | null;
};

const smooth = (a: number, b: number, x: number) => {
	const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Le bord du cratère (plaie) : rayon horizontal / profondeur, bord irrégulier. */
const craterSd = (x: number, y: number, k: number) => {
	if (k <= 0) return 9;
	const [cx, cy] = FOOT.ulcer;
	const rx = 4 + 5 * k;
	const ry = 2 + 15 * k;
	const wob = 1 + 0.18 * (noise(x * 0.5, y * 0.5, 4) - 0.5);
	return (Math.hypot((x - cx) / rx, (y - cy) / ry) - wob) * Math.min(rx, ry);
};

/* ─────────────────────────── la coupe ─────────────────────────── */
export const footInside = (st: FootState) => {
	const flow = st.flow;
	const gap = st.gap ?? 2.6;
	const nerve = st.nerve ?? 1;
	const callus = st.callus ?? 0;
	const crater = st.crater ?? 0;
	const pebble = st.pebble ?? 1;
	const press = st.press ?? 0;
	const dim = (c: string, on: boolean) => (st.focus && !on ? mix(c, C.bg, 0.45) : c);
	const artB: Blood = {...C.art, r: 1.7, wall: 0.7, flow, gap, sugar: st.sugar};
	const veinB: Blood = {...C.vein, r: 2.0, wall: 0.55, flow: -flow * 0.6, gap: 2.4};
	const artToe: Blood = {...C.art, r: 0.9, wall: 0.45, flow: flow * 0.7, gap: gap * 1.1};
	// influx nerveux : abscisses le long du nerf (depuis la jambe), qui remontent
	const pulses = (st.pulses ?? []).map((p) => {
		const age = st.f - p.t0;
		const speed = 9;
		const u = NERVE.len - age * speed;
		const die = p.dieAfter ?? 1e9;
		return {u, alive: age >= 0 && age * speed < die, fade: age * speed > die - 25 ? (die - age * speed) / 25 : 1};
	});
	return (x: number, y: number, sx: number, sy: number): string => {
		const drop = pebble * press * 1.2;
		// ─── caillou, semelle (sous le pied) ───
		const pr = Math.hypot(x - FOOT.pebble[0], y - FOOT.pebble[1] + drop);
		if (pebble > 0 && pr < PEBBLE_R) {
			const v = 0.35 + 0.5 * (1 - pr / PEBBLE_R) + 0.25 * (noise(x * 1.3, y * 1.3, 2) - 0.5) - (y - FOOT.pebble[1]) * 0.06;
			return tone(C.stone, v, sx, sy);
		}
		const inSkin = SKIN.inside(x, y);
		if (!inSkin) {
			if (x > 4 && x < 276) {
				const b = bottomAt(x);
				if (y > b && y < b + 3.5) return tone(C.insole, 0.5 + 0.4 * noise(x * 0.4, y, 3), sx, sy);
				if (y >= b + 3.5 && y < 182) return y < b + 4.3 ? '#B9BDC8' : tone(C.mid, 0.6 - (y - b) * 0.01 + 0.2 * Math.sin(x * 0.5), sx, sy);
				if (y >= 182 && y < 186) return C.outsole;
			}
			return C.bg;
		}
		// ─── plaie ───
		const cs = craterSd(x, y, crater);
		if (cs < 0) {
			if (cs > -1.2) {
				const pale = st.pale ?? 0;
				const n = noise(x * 0.8, y * 0.8, 6);
				const c = n < 0.45 + 0.4 * pale ? tone(C.fibrin, 0.6, sx, sy) : tone(C.granu, 0.6 + 0.3 * n, sx, sy);
				return microbe(x, y, sx, sy, st, c);
			}
			return microbe(x, y, sx, sy, st, C.cavity);
		}
		// distance au bord de la peau (le caillou enfonce la peau)
		let de = SKIN.edge(x, y);
		if (pebble > 0) de = Math.min(de, Math.max(0, pr - PEBBLE_R));
		// ongle
		if (x > 238 && y < 134 && de < 2.4) return tone(C.nail, 0.3 + 0.5 * (de / 2.4), sx, sy);
		// épiderme (épais sous la plante) + corne
		const sole = smooth(126, 152, y) * (x < 258 ? 1 : 0.5);
		const bump = Math.max(0, 1 - ((x - 194) / 17) ** 2) * (y > 140 ? 1 : 0);
		const epi = 0.8 + 1.3 * sole + 3.4 * callus * bump;
		if (de < epi) {
			if (callus * bump > 0.05 && de > 0.8 + 1.3 * sole - 0.3) return tone(C.callus, 0.3 + 0.6 * noise(x * 1.5, y * 3, 9), sx, sy);
			return tone(C.epi, de < 0.45 ? 0.2 : 0.75, sx, sy);
		}
		// bleu sous la corne
		const br = (st.bruise ?? 0) * bump;
		if (br > 0 && de < epi + 4 * br && voronoi(x, y, 1.6, 21).id < 0.75) return tone(C.bruise, noise(x, y, 8), sx, sy);
		// derme (papilles)
		const dermis = 2.4 + 0.6 * Math.sin(x * 1.4 + y * 0.3);
		if (de < epi + dermis) return microbe(x, y, sx, sy, st, tone(C.derm, 0.45 + 0.35 * noise(x * 0.9, y * 0.9, 1) - (de - epi) * 0.08, sx, sy));

		// ─── nerf + vaisseaux (par-dessus le reste) ───
		const nv = NERVE.near(x, y, 2.2) ?? NERVE_TOE.near(x, y, 1.6);
		if (nv) {
			const r = NERVE.near(x, y, 2.2) ? 1.5 : 0.9;
			if (nv.d < r) return dim(nerveColor(nv.d / r, nv.u, nerve, pulses, sx, sy, NERVE.near(x, y, 2.2) != null), st.focus === 'nerve');
		}
		for (const e of ENDINGS) {
			const n = e.near(x, y, 0.8);
			if (n && n.d < 0.5) {
				const lit = pulses.some((p) => p.alive && st.f - 0 >= 0 && p.u > NERVE.len - 30 && nerve > 0.5);
				return dim(lit ? C.pulse : tone(nerve > 0.5 ? C.nerve : C.nerveDead, 0.6, sx, sy), st.focus === 'nerve');
			}
		}
		const a = ARTERY.near(x, y, 2.6);
		if (a) {
			let r = artB.r;
			const pq = st.plaque ?? 0;
			if (pq > 0) {
				const pu = 140; // abscisse de la plaque (dans la jambe)
				const k = Math.max(0, 1 - ((a.u - pu) / 16) ** 2) * pq;
				if (a.side > 0) {
					r = artB.r * (1 - 0.85 * k);
					if (a.d < artB.r && a.d > r) return dim(tone(C.plaque, noise(x * 3, y * 3, 5), sx, sy), st.focus === 'artery');
				}
			}
			const end = smooth(ARTERY.len, ARTERY.len - 8, a.u);
			const c = bloodAt(artB, a.d, a.u, a.side, sx, sy, r * end + 0.01);
			if (c && end > 0.05) return dim(c, st.focus === 'artery');
		}
		const at2 = ART_TOE.near(x, y, 1.6);
		if (at2) {
			const c = bloodAt(artToe, at2.d, at2.u, at2.side, sx, sy);
			if (c) return dim(c, st.focus === 'artery');
		}
		const v = VEIN.near(x, y, 2.8);
		if (v) {
			const end = smooth(VEIN.len, VEIN.len - 8, v.u);
			const c = bloodAt(veinB, v.d, v.u, v.side, sx, sy, veinB.r * end + 0.01);
			if (c && end > 0.05) return dim(c, false);
		}
		// ─── os ───
		for (const b of BONES) {
			if (!b.p.near(x, y, 1.5)) continue;
			const sd = b.p.sd(x, y);
			if (sd < 0) return dim(boneColor(-sd, x, y, sx, sy), false);
			if (sd < 1.6 && BONES.some((o) => o !== b && o.p.near(x, y, 2) && o.p.sd(x, y) < 2.2)) return dim(C.cart, false);
		}
		const ses = Math.hypot(x - SESAMOID[0], y - SESAMOID[1]);
		if (ses < 3.2) return dim(boneColor(3.2 - ses, x, y, sx, sy), false);
		// ─── tendons ───
		for (const [t, r] of [[ACHILLES, 3.2], [FLEXOR, 1.2], [EXTENSOR, 1.1]] as const) {
			const n = t.near(x, y, r);
			if (n && n.d < r) return dim(tone(C.tendon, 0.45 + 0.4 * Math.sin(n.u * 2.2 + n.side * n.d) * 0.5 + 0.2 * (1 - n.d / r), sx, sy), false);
		}
		// ─── muscles ───
		for (const m of MUSCLES) {
			if (m.inside(x, y)) {
				const fib = Math.sin((x * 0.9 + y * 0.35) * 2.1 + noise(x * 0.3, y * 0.3, 2) * 3);
				return dim(tone(C.muscle, 0.5 + 0.35 * fib, sx, sy), false);
			}
		}
		// ─── graisse en lobules ───
		return microbe(x, y, sx, sy, st, dim(fatColor(x, y, sx, sy), false));
	};
};

/** Graisse : lobules jaunes cernés de cloisons (visibles de près). */
const fatColor = (x: number, y: number, sx: number, sy: number) => {
	const vo = voronoi(x, y, 3.4, 11);
	if (vo.d2 - vo.d1 < 0.35) return C.fatSeptum;
	return tone(C.fat, 0.35 + 0.5 * (1 - vo.d1 / 3) + 0.15 * vo.id, sx, sy);
};

/** Os : corticale lisse au bord, travées et moelle dedans. */
const boneColor = (inDepth: number, x: number, y: number, sx: number, sy: number) => {
	if (inDepth < 0.5) return C.cortex[0];
	if (inDepth < 2) return tone(C.cortex, 0.55 + 0.4 * (inDepth / 2), sx, sy);
	const vo = voronoi(x, y, 2.2, 31);
	if (vo.d2 - vo.d1 < 0.6) return C.trab;
	return tone(C.marrow, 0.3 + 0.6 * vo.id, sx, sy);
};

/** Nerf : gaine jaune, faisceaux ; abîmé = terne ; influx roses qui remontent. */
const nerveColor = (t: number, u: number, health: number, pulses: {u: number; alive: boolean; fade: number}[], sx: number, sy: number, main: boolean) => {
	if (main) for (const p of pulses) if (p.alive && Math.abs(u - p.u) < 3.5 && p.fade > 0 && (p.fade > 0.5 || dither(sx, sy, p.fade * 2))) return t < 0.8 ? C.pulse : '#FFFFFF';
	const bead = Math.sin(u * 1.3) > -0.55 ? 1 : 0; // gaine en perles (myéline) séparées par les nœuds
	const ramp = health > 0.5 ? C.nerve : C.nerveDead;
	if (t > 0.78) return tone(ramp, 0.15, sx, sy);
	if (!bead) return tone(ramp, 0.1, sx, sy);
	const k = health > 0.5 ? 0.55 + 0.4 * (1 - t) : 0.3 + 0.4 * health * (1 - t);
	return tone(ramp, k, sx, sy);
};

/** Microbes qui envahissent la plaie puis les tissus autour. */
const microbe = (x: number, y: number, sx: number, sy: number, st: FootState, base: string) => {
	const inf = st.infect ?? 0;
	if (inf <= 0) return base;
	const [cx, cy] = FOOT.ulcer;
	const reach = 3 + 22 * inf;
	const d = Math.hypot(x - cx, (y - cy) * 0.8 + 6);
	if (d > reach) return base;
	const vo = voronoi(x + st.f * 0.03, y, 1.5, 41);
	const dens = 0.25 + 0.55 * (1 - d / reach);
	if (vo.id < dens && vo.d1 < 0.55) return vo.d1 < 0.25 ? C.microbe[2] : C.microbe[1];
	if (vo.id < dens && vo.d1 < 0.7) return C.microbe[0];
	return base;
};

/* ─────────────────────────── dehors : la chaussure ─────────────────────────── */
const SHOE_TOP = 50; // haut de la tige (col)
const SKIN_OUT = ['#C98466', '#E3A985', '#F2C6A0', '#F8D8BA'];
const SHOE = ['#B9BECB', '#D9DCE3', '#EEF0F4', '#FAFBFC'];
export const footOutside = (st: {f: number; xray?: number; stepRays?: number}) => (x: number, y: number, sx: number, sy: number): string => {
	// sol + mur
	const floor = 186;
	if (y > floor) {
		const k = (y - floor) / 60;
		const tile = Math.floor(x / 48) + Math.floor((y - floor) / 22);
		return tone([LPI.sky, '#D6E3F6', LPI.paper], 0.75 - 0.4 * k + (tile % 2) * 0.12, sx, sy);
	}
	// semelle extérieure
	if (y > 167 && x > 6 && x < 273) {
		const ex = Math.min(x - 6, 273 - x);
		if (ex > 2 || y < 184 - (2 - ex) * 3) {
			if (y > 180) return y > 185 ? '#2B3142' : '#3E4556';
			if (y < 168.5 || ex < 1.2) return '#9EA5B5';
			if (Math.abs(y - 175) < 0.5 && Math.floor(x / 3) % 2) return '#B9BECB';
			return tone(['#D5D9E1', '#ECEEF2', '#FFFFFF'], 0.55 + 0.15 * Math.sin(x * 0.35) - (y - 168) * 0.02, sx, sy);
		}
	}
	// ombre portée sur le sol
	if (y > 186 && y < 190 && x > 2 && x < 280) return '#B8C7E2';
	// tige de la chaussure = la peau du pied, un peu gonflée
	const de = SKIN.edge(x, y);
	const inS = SKIN.inside(x, y);
	if (y > SHOE_TOP && y <= 170 && (inS || de < 3.5) && x > 4) {
		if (!inS && de > 2.8) return '#8E95A6';
		// col rembourré
		if (y < SHOE_TOP + 6 && x < 112) return tone([LPI.navy, '#3B4A6E'], 0.5, sx, sy);
		const bandHeel = x < 40 + (y - 60) * 0.12 && y > 64;
		const sh = (inS ? 0.55 + Math.min(0.35, de * 0.02) : 0.4 - (3.5 - de) * 0.05) - (y - 100) * 0.003;
		// lacets le long du cou-de-pied
		if (x > 116 && x < 206 && inS && de < 4.5 && de > 1.5 && Math.sin((x - 116) * 0.55) > 0.4) return '#5B6680';
		// œillets / bande décorative rose et bleue sur le côté
		const stripe = Math.abs(y - (152 - (x - 60) * 0.22)) < 2.2 && x > 70 && x < 200;
		if (stripe) return LPI.pink;
		if (Math.abs(y - (146 - (x - 60) * 0.22)) < 1.2 && x > 76 && x < 194) return LPI.blue;
		if (bandHeel) return tone([LPI.navy, '#3B4A6E', '#55658C'], 0.4 + 0.3 * (de / 10), sx, sy);
		if (x > 232) return tone(SHOE, sh - 0.12, sx, sy);
		return tone(SHOE, sh, sx, sy);
	}
	// chaussette puis jambe
	if (inS || de < 0.6) {
		if (y > 28) return tone(['#C9CED8', '#E6E9EF', '#FFFFFF'], 0.4 + Math.min(0.5, de * 0.04), sx, sy);
		const mid = Math.min(1, de / 18);
		return tone(SKIN_OUT, 0.25 + 0.6 * mid + 0.08 * noise(x * 0.2, y * 0.2, 1), sx, sy);
	}
	// mur
	return tone([LPI.paper, '#FFFFFF'], 0.4 + 0.2 * Math.floor((x + 400) / 60 % 2), sx, sy);
};

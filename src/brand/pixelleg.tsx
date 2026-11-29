// La jambe vue de côté (côté intérieur), dans le monde de la caméra (`pixelcam.tsx`), pour « Ulcère veineux ou
// artériel » (n° 110, v2). Retour du propriétaire sur la v1 : « des jambes de meilleure qualité ; les deux jambes côte à
// côte, on ne comprend pas (même toi tu t'es trompé de côté) » → une seule jambe à l'écran à la fois, grande, en vraies
// couleurs (peau ombrée comme un cylindre, mollet, malléole interne, pied, orteils, ongles), et deux jambes dans le
// monde : A (ulcère veineux) à x = 0, B (ulcère artériel) à x = LEG_B ; la caméra passe de l'une à l'autre.
// Dedans (rayons X) : la veine saphène et ses valvules (qui fuient : le sang retombe ; qui se ferment sous la bande),
// l'artère tibiale postérieure (plaque qui la rétrécit ; pincée sous la bande). Dehors : œdème, dermite ocre, varices,
// ulcère veineux large et peu profond au-dessus de la malléole interne ; jambe artérielle maigre, pâle, froide, ulcère
// petit et creusé sur l'orteil, pied qui blanchit puis violit ; bande de compression qui s'enroule ; brassard à la
// cheville (IPS). Unité ≈ 1 mm, genou en haut (y 0), plante en bas (y ≈ 430), orteils à droite.
import {Blood, bloodAt, mix, noise, P, Path, Poly, tone, voronoi} from './pixelcam';
import {dither} from './pixel';
import {LPI} from './theme';

export const LEG_B = 400;

const OUTLINE = new Poly([
	[10, -80], [120, -80], [126, 0], [118, 40], [112, 120], [108, 220], [105, 300], [106, 345], [114, 366], [132, 378],
	[160, 388], [195, 397], [226, 403], [246, 405], [258, 409], [265, 416], [263, 425], [252, 429], [236, 428], [222, 430],
	[200, 433], [165, 429], [135, 421], [105, 426], [78, 433], [52, 433], [34, 424], [28, 408], [34, 388], [44, 360],
	[44, 300], [30, 230], [12, 150], [6, 80], [8, 20],
]);
/** largeur de la jambe, ligne par ligne */
const ROW: {l: number; r: number}[] = [];
for (let y = -80; y <= 440; y++) {
	let l = 1e9;
	let r = -1e9;
	for (let x = 0; x <= 270; x += 0.5) if (OUTLINE.inside(x, y)) (l = Math.min(l, x)), (r = Math.max(r, x));
	ROW.push({l, r});
}
const row = (y: number) => ROW[Math.max(0, Math.min(ROW.length - 1, Math.round(y) + 80))];

/** points utiles (repère d'une jambe) */
export const LEG = {
	knee: [62, 0] as P,
	malleolus: [78, 352] as P,
	venUlcer: [72, 324] as P,
	toeUlcer: [246, 411] as P,
	foot: [170, 405] as P,
	calf: [60, 180] as P,
	cuffY: 318,
	pulse: [150, 392] as P,
};
/** veine grande saphène (u = 0 au pied, vers le genou) */
export const SAPH = new Path([[176, 396], [130, 380], [102, 360], [96, 330], [93, 280], [89, 200], [85, 120], [81, 40], [78, -80]]);
/** artère tibiale postérieure (u = 0 au genou, vers les orteils) */
export const ART = new Path([[46, -80], [44, 60], [42, 180], [48, 290], [56, 345], [62, 372], [100, 414], [160, 420], [220, 419], [254, 417]]);
/** valvules de la saphène (abscisses) */
export const VALVES = [70, 120, 170, 225, 280, 335, 390];

export type LegState = {
	f: number;
	/** veineux : gonflement, dermite ocre, varices, ulcère (0 → 1) */
	swell?: number;
	ochre?: number;
	varix?: number;
	venUlcer?: number;
	/** artériel : jambe maigre et pâle, pied froid, ulcère de l'orteil, pied qui blanchit / violit (ischémie) */
	thin?: number;
	pale?: number;
	cold?: number;
	toeUlcer?: number;
	ischemia?: number;
	/** rayons X : 0 → 1 */
	xray?: number;
	/** bande de compression enroulée 0 → 1 (du pied vers le genou) */
	wrap?: number;
	/** sang : décalage dans la veine (le reflux oscille) et dans l'artère */
	vFlow?: number;
	aFlow?: number;
	/** espacement des globules dans l'artère (2,6 normal) */
	aGap?: number;
	/** valvules qui fuient (1) ou se ferment (0) */
	leak?: number;
	/** veine dilatée (sang qui stagne) */
	pool?: number;
	/** plaque dans l'artère 0 → 1 */
	plaque?: number;
	/** jambe levée (rotation autour du genou) 0 → 1 */
	lift?: number;
	/** brassard à la cheville */
	cuff?: number;
	/** met en valeur la malléole interne */
	mall?: number;
};

const SKIN = ['#B97858', '#D49372', '#E8AE8A', '#F3C6A4', '#F9DCC2'];
const SKIN_PALE = ['#B98A76', '#D3A792', '#E4BFAA', '#EFD3C2', '#F7E6DA'];
const OCHRE = ['#8A5233', '#A8673F', '#BE8056'];
const BANDAGE = ['#CDBE9C', '#E2D6BB', '#EFE7D4', '#F8F3E8'];
const ART_B = {cWall: '#9E1B32', cWall2: '#C3324A', cPlasma: '#E25A64', cCell: '#C81E3A', cCore: '#E8455A'};
const VEIN_B = {cWall: '#2E4F9E', cWall2: '#4A6FC0', cPlasma: '#6A3A6A', cCell: '#7E1B3E', cCore: '#9E2F55'};
const INSIDE = ['#E7B7A6', '#F0C9BA', '#F7DCD0'];

const smooth = (a: number, b: number, x: number) => {
	const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** Une jambe (repère local). Renvoie null hors de la jambe. */
export const legShade = (st: LegState) => {
	const swell = st.swell ?? 0;
	const thin = st.thin ?? 0;
	const lift = (st.lift ?? 0) * -0.3; // radians
	const cosL = Math.cos(lift);
	const sinL = Math.sin(lift);
	const xray = st.xray ?? 0;
	const wrap = st.wrap ?? 0;
	const wrapTop = 418 - 400 * wrap; // haut de la bande
	const leak = st.leak ?? 0;
	const pool = st.pool ?? 0;
	const vein: Blood = {...VEIN_B, r: 2.6 + 1.6 * pool - 0.9 * wrap * (1 - leak), wall: 0.7, flow: st.vFlow ?? 0, gap: 2.5};
	const art: Blood = {...ART_B, r: 2.0, wall: 0.7, flow: st.aFlow ?? 0, gap: st.aGap ?? 2.6};
	return (x0: number, y0: number, sx: number, sy: number): string | null => {
		// jambe levée : on tourne le point autour du genou
		let x = x0;
		let y = y0;
		if (lift) {
			const dx = x0 - LEG.knee[0];
			const dy = y0 - LEG.knee[1];
			x = LEG.knee[0] + dx * cosL + dy * sinL;
			y = LEG.knee[1] - dx * sinL + dy * cosL;
		}
		// œdème (élargit le bas de jambe) / maigreur
		const rw = row(y);
		const mid = (rw.l + rw.r) / 2;
		const k = 1 + 0.3 * swell * smooth(150, 320, y) * (1 - smooth(345, 362, y)) - 0.14 * thin * smooth(40, 200, y) * (1 - smooth(330, 350, y));
		const xs = mid + (x - mid) / k;
		if (!OUTLINE.inside(xs, y)) return null;
		// ombrage « coussin » : clair au centre, sombre au bord (sans couture), un peu plus sombre côté mollet
		const de = OUTLINE.edge(xs, y);
		const back = y < 370 ? ((rw.r - xs) / Math.max(1, rw.r - rw.l)) * (1 - smooth(340, 370, y)) : 0;
		let v = 0.18 + 0.8 * Math.min(1, de / 16) ** 0.55 - 0.2 * back + 0.06 * (1 - smooth(380, 420, y));
		if (de < 0.8) v -= 0.25;
		const t = 1 - back;

		// ─── bande de compression ───
		const bandX = y > 380 ? xs < 214 : true;
		if (wrap > 0 && y > wrapTop && bandX && y < 431) {
			const turn = (y + xs * 0.45) / 14;
			const fr = turn - Math.floor(turn);
			const xrayHere = xray > 0 && dither(sx, sy, xray);
			if (xrayHere) {
				// bande en transparence : on ne garde que ses bords et sa ligne bleue
				if (fr < 0.06) return mix(BANDAGE[1], INSIDE[1], 0.3);
				if (Math.abs(fr - 0.5) < 0.04) return mix(LPI.blue, INSIDE[1], 0.4);
			} else {
				if (fr < 0.08) return tone(BANDAGE, v * 0.5, sx, sy);
				if (Math.abs(fr - 0.5) < 0.05) return LPI.blue;
				const weave = (Math.floor(xs * 1.2) + Math.floor(y * 1.2)) % 2 ? 0.04 : 0;
				return tone(BANDAGE, v * 0.85 + 0.1 + weave, sx, sy);
			}
		}
		// ─── brassard à la cheville ───
		if ((st.cuff ?? 0) > 0 && y > LEG.cuffY - 12 * (st.cuff ?? 0) && y < LEG.cuffY + 12 * (st.cuff ?? 0)) {
			if (Math.abs(y - LEG.cuffY) > 10.5 * (st.cuff ?? 0)) return LPI.navy;
			return tone([LPI.blue, '#7FA0DA', LPI.sky], v, sx, sy);
		}

		// ─── rayons X : les vaisseaux en transparence ───
		if (xray > 0 && dither(sx, sy, xray)) {
			const s = SAPH.near(xs, y, 6);
			if (s) {
				let rHere = vein.r * (s.u > 300 ? 1 + 0.4 * pool : 1);
				if (y > wrapTop && wrap > 0) rHere *= 0.65;
				const c = valve(s.d, s.u, s.side, rHere, leak, wrap > 0 && y > wrapTop) ?? bloodAt(vein, s.d, s.u, s.side, sx, sy, rHere);
				if (c) return c;
			}
			const a = ART.near(xs, y, 4);
			if (a) {
				let rHere = art.r;
				const pq = st.plaque ?? 0;
				if (pq > 0 && a.side > 0) {
					const kk = Math.max(0, 1 - ((a.u - 180) / 30) ** 2) * pq;
					rHere = art.r * (1 - 0.8 * kk);
					if (a.d < art.r && a.d > rHere) return tone(['#D8B04A', '#F0D27A'], noise(xs * 3, y * 3, 5), sx, sy);
				}
				if (wrap > 0 && y > wrapTop && a.u > 300) rHere *= 0.25;
				const c = bloodAt(art, a.d, a.u, a.side, sx, sy, rHere);
				if (c) return c;
			}
			// tissus devinés : muscle du mollet, os du tibia
			const tib = Math.abs(xs - (rw.r - 22)) < 9 && y < 360 && y > -60;
			if (tib) return tone(['#E3DACB', '#F3EEE4'], 0.5 + 0.3 * v, sx, sy);
			return tone(INSIDE, v, sx, sy);
		}

		// ─── peau ───
		const pale = Math.max(st.pale ?? 0, 0.6 * thin);
		let c = tone(pale > 0.5 ? SKIN_PALE : SKIN, v + 0.04 * (noise(xs * 0.3, y * 0.3, 1) - 0.5), sx, sy);
		if (pale > 0 && pale <= 0.5 && dither(sx, sy, pale * 2)) c = tone(SKIN_PALE, v, sx, sy);
		// pied qui blanchit puis violit (ischémie) / froid (teinte bleutée)
		const foot = smooth(360, 392, y);
		const isch = (st.ischemia ?? 0) * foot;
		if (isch > 0) c = mix(c, isch < 0.5 ? '#F4ECEA' : '#9A7BB0', isch < 0.5 ? isch * 1.6 : 0.4 + (isch - 0.5));
		const cold = (st.cold ?? 0) * foot;
		if (cold > 0 && dither(sx, sy, cold * 0.5)) c = mix(c, '#B9C8EC', 0.5);
		// orteils un peu violacés si artériel
		if (thin > 0 && xs > 232 && y > 400 && dither(sx, sy, thin * 0.5)) c = mix(c, '#A57BA0', 0.35);
		// peau qui brille (artériel)
		if (thin > 0 && Math.abs(t - 0.6) < 0.06 && y < 340 && y > 60 && dither(sx, sy, 0.5 * thin * (1 - Math.abs(t - 0.6) / 0.06))) c = mix(c, '#FFFFFF', 0.35);
		// malléole interne (bosse)
		const m = Math.hypot(xs - LEG.malleolus[0], (y - LEG.malleolus[1]) * 1.1);
		if (m < 10) c = mix(c, '#FFFFFF', 0.14 * (1 - m / 10));
		else if (m < 13 && y > LEG.malleolus[1] + 4) c = mix(c, '#8A5A44', 0.12);
		if ((st.mall ?? 0) > 0 && Math.abs(m - 11) < 0.9) c = LPI.pink;
		// dermite ocre (bas de jambe) : taches brunes irrégulières
		const oc = (st.ochre ?? 0) * Math.exp(-(((y - 322) / 34) ** 2));
		if (oc > 0.05) {
			const n = noise(xs * 0.1, y * 0.1, 3) * 0.6 + noise(xs * 0.35, y * 0.35, 4) * 0.4;
			if (n < oc * 0.8) c = tone(OCHRE, v + 0.25 - (oc * 0.8 - n), sx, sy);
			else if (n < oc * 0.95) c = mix(c, OCHRE[2], 0.4);
		}
		// varices : veines bleues tortueuses et bosselées sur le mollet
		const vx = st.varix ?? 0;
		if (vx > 0 && y > 110 && y < 300) {
			for (const [x0, ph] of [[62, 0], [84, 2.1]] as const) {
				const wig = x0 + 7 * Math.sin(y * 0.045 + ph) + 3 * Math.sin(y * 0.13 + ph * 3) + 4 * noise(y * 0.05, ph, 6);
				const w = (1.6 + 1.6 * noise(y * 0.05, ph + 5, 2)) * vx * (x0 === 84 ? 0.7 : 1) * smooth(110, 140, y) * (1 - smooth(270, 300, y));
				const dd = Math.abs(xs - wig);
				if (dd < w) c = tone(['#3E4C8C', '#5E6FB0', '#8E9BD0'], 0.8 - dd / w, sx, sy);
			}
		}
		// ongles
		if (xs > 250 && y > 407 && y < 415 && de < 5) c = tone(['#E9C2B6', '#F6DDD5', '#FFFFFF'], 0.5 + 0.3 * (1 - de / 5), sx, sy);
		// ulcère veineux : grand, peu profond, irrégulier
		const vu = st.venUlcer ?? 0;
		if (vu > 0) {
			const [ux, uy] = LEG.venUlcer;
			const wob = 1 + 0.25 * (noise(xs * 0.25, y * 0.25, 7) - 0.5);
			const e = Math.hypot((xs - ux) / (21 * vu), (y - uy) / (13 * vu)) / wob;
			if (e < 1) {
				if (e > 0.86) return tone(['#C9707C', '#EAA7C1'], 0.6, sx, sy);
				const n = voronoi(xs, y, 2.2, 15);
				if (noise(xs * 0.2, y * 0.2, 9) < 0.35) return tone(['#C9A22E', '#E8C547'], 0.5 + 0.3 * n.id, sx, sy);
				return n.d1 < 0.7 ? '#E25A64' : tone(['#A8323F', '#C8434F'], 0.5 + 0.4 * n.id, sx, sy);
			}
			if (e < 1.35) c = mix(c, '#C8665E', 0.5 * (1.35 - e) / 0.35);
		}
		// ulcère artériel : petit, rond, creusé (bord net, fond pâle, nécrose)
		const tu = st.toeUlcer ?? 0;
		if (tu > 0) {
			const e = Math.hypot(xs - LEG.toeUlcer[0], (y - LEG.toeUlcer[1]) * 1.2) / (5 * tu);
			if (e < 1) {
				if (e > 0.78) return '#2B2118';
				if (e > 0.6) return '#5A3A30';
				return tone(['#6E5A3E', '#B99A62', '#DCC48E'], 0.9 - e, sx, sy);
			}
			if (e < 1.3) c = mix(c, '#7E5470', 0.35);
		}
		return c;
	};
};

/** Valvule de la veine : deux clapets qui montent vers le cœur ; ils se rejoignent (ferment) ou laissent un trou (fuite). */
const valve = (d: number, u: number, side: number, r: number, leak: number, closed: boolean) => {
	for (const vu of VALVES) {
		const t = (u - vu) / 7;
		if (t < 0 || t > 1) continue;
		const reach = closed ? 1 : 1 - 0.55 * leak; // jusqu'où le clapet avance vers le centre
		const target = r * (1 - reach * t);
		if (Math.abs(d - target) < 0.6 && d <= r) return side > 0 ? '#D4DEF5' : '#B7C6EC';
	}
	return null;
};

/** Le monde des deux jambes : fond clair, sol, jambe A (x 0) et jambe B (x LEG_B). */
export const legsWorld = (a: LegState, b: LegState) => {
	const A = legShade(a);
	const B = legShade(b);
	return (x: number, y: number, sx: number, sy: number) => {
		const c = x < LEG_B - 70 ? A(x, y, sx, sy) : B(x - LEG_B, y, sx, sy);
		if (c) return c;
		// coussin sous la jambe levée
		for (const [st, ox] of [[a, 0], [b, LEG_B]] as const) {
			const k = st.lift ?? 0;
			if (k <= 0) continue;
			const e = Math.hypot((x - ox - 190) / 62, (y - 412) / (26 * k));
			if (e < 1 && y < 436) return e > 0.9 ? '#7FA0DA' : tone([LPI.blue, '#7FA0DA', LPI.sky, '#E3ECFA'], 1 - e * 0.8 - (y - 400) * 0.01, sx, sy);
		}
		if (y > 436) {
			const tile = Math.floor((x + 1000) / 60) + Math.floor((y - 436) / 30);
			return tone([LPI.sky, '#D6E3F6', LPI.paper], 0.7 - (y - 436) * 0.004 + (tile % 2) * 0.14, sx, sy);
		}
		if (y > 432 && y <= 436) return '#C9D6EE';
		return tone([LPI.paper, '#FFFFFF'], 0.35 + 0.25 * (Math.floor((x + 1000) / 80) % 2), sx, sy);
	};
};

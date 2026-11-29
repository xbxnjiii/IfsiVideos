// « Pied diabétique : il ne sent rien » (n° 109, série « Les plaies » en pixel 8-bit, 5/10) — v2 « vrai zoom ».
// Retour du propriétaire sur la v1 : « c'est tout le temps le même schéma sous la peau, il n'y a pas vraiment de zoom ».
// Le pied existe maintenant dans un monde (`pixelfoot.tsx`) filmé par une caméra (`pixelcam.tsx`) : dehors, la
// chaussure de sport de profil ; dedans, la vraie coupe du pied le long du gros orteil (os, graisse, nerf, artère,
// veine, tendons, peau épaisse de la plante), où la caméra plonge au mot près : le caillou sous la tête du 1er
// métatarsien, le sucre dans l'artère, le nerf qui s'abîme, les influx qui s'éteignent avant d'arriver, la corne et la
// plaie qui se creuse, la plaque qui rétrécit l'artère de la jambe, les microbes.
// Accroche : image 0 = la chaussure, bulle « PIED DIABÉTIQUE · IL NE SENT RIEN ? » ; « caillou » : une petite loupe de
// scanner montre le caillou sous le pied ; « trois jours » : JOUR 1 → 3 ; « ici » : la caméra plonge, le scanner
// ouvre la coupe ; « amputation » : la plaie, la ligne d'amputation des orteils.
// Sources : HAS 2007 et IWGDF 2023 (prévention du pied diabétique : neuropathie, artériopathie, appui ; inspection
// quotidienne des pieds avec un miroir, inspection des chaussures, ne pas marcher pieds nus, consulter à la moindre
// plaie) ; le pied diabétique est la première cause d'amputation non traumatique (HAS).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Stamp} from '../../brand/kit';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxGauge, pxTag} from '../../brand/pixel';
import {Cam, camAt, CamK, shadeInto, shadeReveal, toScreen} from '../../brand/pixelcam';
import {ARTERY, FOOT, footInside, footOutside, FootState, NERVE} from '../../brand/pixelfoot';
import {banner, label, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
/** cadrage de la chaussure entière (image 0 et dernière image) */
const WIDE: CamK = {at: 0, x: 140, y: 62, s: 0.66};

/** Jauge « DOULEUR » en haut à droite. */
const pain = (g: Px, f: number, v: number, y = 32) => {
	g.rect(120, y - 3, 58, 27, PX.panel);
	pxGauge(g, 'DOULEUR', 123, y, 52, v, 'low', f);
};
/** Étiquette accrochée à un point du monde (suit la caméra). */
const wlabel = (g: Px, f: number, c: Cam, t0: number, t1: number, text: string, tx: number, ty: number, w: [number, number], tone?: string) => {
	const [ax, ay] = toScreen(c, w[0], w[1]);
	label(g, f, t0, t1, text, tx, ty, ax, ay, tone);
};
/** Pas : le pied appuie (0 → 1 → 0) toutes les `period` images. */
const step = (f: number, period = 12) => Math.max(0, Math.sin((f / period) * Math.PI * 2));

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const CAILLOU = at('intro', 'caillou');
	const TROIS = at('intro', 'trois');
	const SENT = at('intro', 'sent');
	const UNE = at('intro', 'une');
	const ICI = at('intro', 'ici');
	const AMPUT = at('intro', "l'amputation");
	const keys: CamK[] = [WIDE, {at: UNE - 4, x: 194, y: 156, s: 3.4, dur: 26}, {at: AMPUT - 6, x: 206, y: 138, s: 1.5, dur: 14}];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					if (f < ICI) pxBubble(g, 'PIED DIABÉTIQUE', 'IL NE SENT RIEN ?', Infinity, 30, 13);
					else pxTag(g, 'SOUS LE PIED', true);
					pxCounter(g, 0, TOTAL);
					if (f >= SENT) pain(g, f, 0.02, f < ICI ? 92 : 32);
					if (f >= TROIS && f < UNE - 4) banner(g, `JOUR ${f < TROIS + 8 ? 1 : f < TROIS + 16 ? 2 : 3}`, 64, PX.text);
					if (f < UNE) wlabel(g, f, c, CAILLOU, UNE, 'UN CAILLOU', 96, 262, FOOT.pebble);
					if (f >= ICI + 4) wlabel(g, f, c, ICI + 4, AMPUT, 'LA PLAIE', 112, 250, FOOT.ulcer, PX.pink);
					if (f >= AMPUT) {
						// ligne d'amputation à la base des orteils
						const [x0, y0] = toScreen(c, 211, 108);
						const [, y1] = toScreen(c, 211, 168);
						for (let y = y0; y < y1; y += 4) g.rect(x0, y, 2, 2, PX.pink);
						label(g, f, AMPUT, 1e9, 'AMPUTATION', 96, 70, x0, y0 + 4, PX.pink);
					}
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					const press = f < UNE ? step(f) : 0;
					const inside = footInside({f, flow: f * 0.5, callus: 0.8, bruise: 0.4, crater: f >= AMPUT ? 0.45 + 0.25 * ramp(f, AMPUT, AMPUT + 20) : 0.45, infect: f >= AMPUT ? 0.4 * ramp(f, AMPUT, AMPUT + 24) : 0, nerve: 0.3, press});
					const outside = footOutside({f});
					const [px, py] = toScreen(c, FOOT.pebble[0], FOOT.pebble[1] - 4);
					if (f >= ICI) {
						shadeReveal(g, c, outside, inside, ramp(f, ICI, ICI + 12), px, py);
						return;
					}
					// petite loupe de scanner sur le caillou (« caillou ») qui grandit pendant la plongée
					const r = f >= CAILLOU ? 8 + 10 * ramp(f, CAILLOU, CAILLOU + 6) + 14 * ramp(f, UNE, ICI) : 0;
					shadeInto(g, c, (x, y, sx, sy) => {
						const d = Math.hypot(sx - px, sy - py);
						if (d < r) return inside(x, y, sx, sy);
						if (r > 0 && d < r + 1.5) return LPI.pink;
						return outside(x, y, sx, sy);
					});
					// le pied appuie : petits traits roses autour du caillou
					if (f >= CAILLOU && press > 0.6) for (const [dx, dy] of [[-r - 4, 2], [r + 3, 2], [0, r + 3]]) g.rect(px + dx, py + dy, 2, 2, PX.pink);
				}}
			/>
			<Note at={SENT - 2} to={UNE - 4} y={NOTE_Y} size={48}>
				trois jours… et il ne sent rien
			</Note>
			<Note at={UNE - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				une petite plaie… jusqu'à l'amputation
			</Note>
			<Sfx name="whoosh" at={UNE} volume={0.2} />
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · LES NERFS ═══════════════════════════════ */
export const Nerfs: React.FC = () => {
	const SUCRE = at('nerfs', 'sucre');
	const ABIME = at('nerfs', 'abime');
	const PIED = at('nerfs', 'pied');
	const DOULEUR = at('nerfs', 'douleur');
	const CAILLOU = at('nerfs', 'caillou');
	const BRULURE = at('nerfs', 'brulure');
	const PLAIE = at('nerfs', 'plaie');
	const NV: [number, number] = [150, 131.5];
	const keys: CamK[] = [
		{at: 0, x: 150, y: 100, s: 1.05},
		{at: SUCRE - 8, x: 150, y: 136, s: 7.5, dur: 18},
		{at: ABIME, x: NV[0] + 2, y: NV[1], s: 9, dur: 12},
		{at: PIED - 6, x: 168, y: 112, s: 1.35, dur: 16},
	];
	const DIE = 70; // les influx s'éteignent avant d'atteindre la jambe
	const pulses: FootState['pulses'] = [{t0: 0}, {t0: 14}, {t0: DOULEUR, dieAfter: DIE}, {t0: CAILLOU, dieAfter: DIE}, {t0: BRULURE, dieAfter: DIE}, {t0: PLAIE, dieAfter: DIE}];
	const health = (f: number) => 1 - 0.85 * ramp(f, ABIME, ABIME + 46);
	const deathAt = NERVE.at(NERVE.len - DIE);
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'LES NERFS');
					pxCounter(g, 1, TOTAL, f < 6);
					if (f >= DOULEUR - 8) pain(g, f, 0.6 * (1 - ramp(f, DOULEUR, DOULEUR + 14)));
					wlabel(g, f, c, SUCRE, ABIME, 'TROP DE\nSUCRE', 96, 70, [150, 137.5]);
					wlabel(g, f, c, ABIME + 4, PIED - 6, 'LE NERF\nS’ABÎME', 96, 230, NV, PX.pink);
					wlabel(g, f, c, PIED + 10, CAILLOU - 2, 'LE NERF', 110, 96, NERVE.at(200));
					// les influx (signaux) : points roses qui remontent le nerf vers la jambe
					for (const p of pulses) {
						const age = f - p.t0;
						const d = age * 9;
						if (age < 0 || d > (p.dieAfter ?? 1e9) || d > NERVE.len) continue;
						const [qx, qy] = toScreen(c, ...NERVE.at(NERVE.len - d));
						if (c.s < 3) {
							g.disk(qx, qy, 3, PX.text);
							g.disk(qx, qy, 2, PX.pink);
						}
					}
					// chaque signal s'éteint en route : croix rose là où il meurt
					for (const [t0, name, w] of [[CAILLOU, 'CAILLOU', FOOT.pebble], [BRULURE, 'BRÛLURE', [172, 164] as [number, number]], [PLAIE, 'PLAIE', FOOT.ulcer]] as const) {
						if (f < t0) continue;
						const [dx, dy] = toScreen(c, deathAt[0], deathAt[1]);
						if (f > t0 + 8) pxCross(g, dx - 5, dy - 5, dx + 5, dy + 5, ramp(f, t0 + 8, t0 + 12));
						label(g, f, t0, t0 + 26, name, 112, 270, ...toScreen(c, w[0], w[1]), PX.pink);
					}
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					const st: FootState = {f, flow: f * 0.5, sugar: 0.7 * ramp(f, SUCRE - 4, SUCRE + 6), nerve: health(f), pulses, callus: 0.2, press: f >= CAILLOU && f < CAILLOU + 20 ? step(f - CAILLOU, 10) : 0, crater: f >= PLAIE ? 0.25 * ramp(f, PLAIE - 2, PLAIE + 6) : 0};
					shadeInto(g, c, footInside(st));
					// la brûlure : chaleur orange sous la plante
					if (f >= BRULURE && f < BRULURE + 30) {
						const [hx, hy] = toScreen(c, 172, 168);
						for (let i = 0; i < 3; i++) for (let k = 0; k < 12; k++) g.rect(hx - 12 + i * 10 + Math.round(2 * Math.sin((k + f) * 0.8)), hy + 6 - k, 2, 1, i === 1 ? '#F5A623' : '#E8622C');
					}
				}}
			/>
			<Note at={ABIME - 2} to={DOULEUR - 4} y={NOTE_Y} size={46}>
				le sucre abîme les petits nerfs
			</Note>
			<Note at={DOULEUR - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				le signal n'arrive plus : 0 douleur
			</Note>
			<Sfx name="whoosh" at={SUCRE - 8} volume={0.18} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · LA PLAIE SANS DOULEUR ═══════════════════════════════ */
export const Plaie: React.FC = () => {
	const APPUIE = at('plaie', 'appuie');
	const CORNE = at('plaie', 'corne');
	const ABIME = at('plaie', "s'abime");
	const CREUSE = at('plaie', 'creuse');
	const MAL = at('plaie', 'mal');
	const keys: CamK[] = [
		{at: 0, x: 196, y: 146, s: 2.7},
		{at: CORNE - 6, x: 194, y: 158, s: 5.5, dur: 14},
		{at: CREUSE - 14, x: 196, y: 148, s: 3, dur: 16},
	];
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'LA PLAIE');
					pxCounter(g, 2, TOTAL, f < 6);
					pain(g, f, 0.02);
					// l'os appuie d'en haut, le caillou d'en bas, à chaque pas
					if (f >= APPUIE && f < CORNE - 6 && step(f) > 0.3) {
						const [ax, ay] = toScreen(c, FOOT.metHead[0] - 4, FOOT.metHead[1] - 14);
						const [bx, by] = toScreen(c, FOOT.pebble[0], FOOT.pebble[1] + 9);
						for (let i = 0; i < 6; i++) g.rect(ax - i, ay + 6 + i, 2 * i + 2, 2, PX.pink), g.rect(bx - i, by - 6 - i, 2 * i + 2, 2, PX.pink);
						g.rect(ax - 1, ay - 6, 4, 12, PX.pink);
						g.rect(bx - 1, by - 6, 4, 12, PX.pink);
					}
					wlabel(g, f, c, APPUIE, CORNE - 6, 'TOUJOURS\nLE MÊME\nENDROIT', 106, 236, FOOT.pebble);
					wlabel(g, f, c, CORNE, ABIME, 'LA CORNE', 104, 250, [196, 158]);
					wlabel(g, f, c, ABIME, CREUSE - 8, 'LA PEAU\nS’ABÎME', 104, 236, [194, 153], PX.pink);
					wlabel(g, f, c, CREUSE, 1e9, 'UNE PLAIE\nSE CREUSE', 98, 236, [192, 150], PX.pink);
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					shadeInto(g, c, footInside({f, flow: f * 0.5, nerve: 0.2, press: f < CORNE ? step(f) : 0, callus: 0.15 + 0.85 * ramp(f, CORNE - 4, CORNE + 14), bruise: ramp(f, ABIME - 4, ABIME + 14), crater: 0.75 * ramp(f, CREUSE - 10, CREUSE + 22)}));
				}}
			/>
			<Note at={APPUIE - 2} to={CREUSE - 4} y={NOTE_Y} size={46}>
				ça appuie toujours au même endroit
			</Note>
			<Note at={CREUSE - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				une plaie… qui ne fait pas mal
			</Note>
			<Stamp at={MAL + 2} x={600} y={560} text="0 DOULEUR" size={60} />
			<Sfx name="stamp" at={MAL + 2} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · MOINS DE SANG ═══════════════════════════════ */
export const Sang: React.FC = () => {
	const ARTERES = at('sang', 'arteres');
	const MOINS = at('sang', 'moins');
	const PLAIE = at('sang', 'plaie');
	const INFECTE = at('sang', "s'infecte");
	const P = ARTERY.at(140); // la plaque, dans l'artère de la jambe
	const keys: CamK[] = [
		{at: 0, x: 196, y: 148, s: 3},
		{at: 2, x: 110, y: 40, s: 0.8, dur: 12},
		{at: ARTERES + 4, x: P[0], y: P[1], s: 8, dur: 16},
		{at: PLAIE - 6, x: 196, y: 148, s: 3.2, dur: 14},
	];
	const flow = (f: number) => 1 - 0.75 * ramp(f, MOINS - 4, MOINS + 14);
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'LE SANG');
					pxCounter(g, 3, TOTAL, f < 6);
					if (f >= MOINS - 4) {
						g.rect(120, 29, 58, 27, PX.panel);
						pxGauge(g, 'SANG', 123, 32, 52, flow(f), 'low', f, true);
					}
					wlabel(g, f, c, 4, ARTERES, 'L’ARTÈRE', 110, 150, ARTERY.at(260));
					wlabel(g, f, c, ARTERES + 14, PLAIE - 6, 'ARTÈRE\nABÎMÉE', 104, 230, [P[0] + 1, P[1]], PX.pink);
					wlabel(g, f, c, PLAIE, INFECTE, 'GUÉRIT MAL', 96, 250, [193, 152]);
					wlabel(g, f, c, INFECTE, 1e9, 'ELLE\nS’INFECTE', 106, 236, [196, 146], PX.pink);
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					// le sang ralentit : les globules avancent moins et s'espacent
					let ph = 0;
					for (let k = 0; k < f; k += 2.5) ph += 1.25 * flow(k);
					shadeInto(g, c, footInside({f, flow: ph, gap: 2.6 / Math.max(0.3, flow(f)), plaque: ramp(f, ARTERES + 4, ARTERES + 26), nerve: 0.2, callus: 1, bruise: 0.6, crater: 0.75, pale: ramp(f, PLAIE, PLAIE + 12), infect: ramp(f, INFECTE - 2, INFECTE + 40), focus: f < PLAIE - 6 ? 'artery' : null}));
				}}
			/>
			<Note at={MOINS - 2} to={INFECTE - 4} y={NOTE_Y} size={46}>
				moins de sang : elle guérit mal
			</Note>
			<Note at={INFECTE - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				et elle s'infecte vite
			</Note>
			<Sfx name="whoosh" at={2} volume={0.15} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ LE BON RÉFLEXE ═══════════════════════════════ */
/** Miroir à main, chaussure retournée d'où tombe un caillou, pied nu barré (dehors, clair). */
const drawReflexes = (g: Px, f: number, a: number, b: number, c: number) => {
	g.rect(0, 0, 180, 320, LPI.paper);
	for (let y = 0; y < 320; y += 22) g.rect(0, y, 180, 1, LPI.sky);
	const card = (y: number, k: number, title: string) => {
		if (k <= 0) return false;
		g.rect(8, y, 164, 74, LPI.sky);
		g.box(8, y, 164, 74, LPI.navy);
		g.textS(title, 84, y + 8, LPI.navy);
		return true;
	};
	if (card(28, a, 'TOUS LES')) {
		g.textS('JOURS', 84, 46, LPI.navy);
		g.textS('+ MIROIR', 84, 64, PX.granu);
		g.disk(42, 62, 24, LPI.navy);
		g.disk(42, 62, 21, LPI.paper);
		g.disk(44, 64, 15, PX.epi);
		g.rect(38, 84, 8, 18, LPI.navy);
	}
	if (card(116, b, 'VÉRIFIER')) {
		g.textS('LA', 84, 134, LPI.navy);
		g.textS('CHAUSSURE', 84, 152, PX.granu);
		g.rect(16, 144, 54, 18, LPI.blue);
		g.box(16, 144, 54, 18, LPI.navy);
		g.rect(14, 162, 58, 6, LPI.paper);
		g.box(14, 162, 58, 6, LPI.navy);
		for (let i = 0; i < 3; i++) g.rect(40 + i * 8, 148, 6, 2, LPI.pink);
		const py = 172 + ((Math.floor(f / 2.5) * 2) % 16);
		g.disk(40, py, 4, LPI.navy);
	}
	if (card(204, c, 'JAMAIS')) {
		g.textS('PIEDS', 84, 222, LPI.navy);
		g.textS('NUS', 84, 240, PX.granu);
		for (let x = 18; x < 66; x++) g.rect(x, 236 - Math.round((x - 18) * 0.25), 1, 18 + Math.round((x - 18) * 0.25), PX.epi);
		for (let i = 0; i < 5; i++) g.disk(64 + (i % 2), 232 + i * 5, 3, PX.epi);
		pxCross(g, 14, 214, 74, 270, c);
	}
};

export const Geste: React.FC = () => {
	const REGARDER = at('geste', 'regarder');
	const MIROIR = at('geste', 'miroir');
	const CHAUSSURES = at('geste', 'chaussures');
	const NUS = at('geste', 'nus');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g) => {
					pxTag(g, 'BON RÉFLEXE');
					pxCounter(g, 3, TOTAL);
				}}
				draw={(g, f) => drawReflexes(g, f, ramp(f, REGARDER - 4, REGARDER + 2), ramp(f, CHAUSSURES - 6, CHAUSSURES), ramp(f, NUS - 8, NUS + 2))}
			/>
			<Note at={MIROIR - 2} y={NOTE_Y} size={44}>
				regarder ses pieds, même dessous
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const PLAIE = at('fin', 'plaie');
	const CONSULTE = at('fin', 'consulte');
	const PROCH = at('fin', 'prochaine');
	const keys: CamK[] = [{at: 0, x: 194, y: 158, s: 3.2}, {...WIDE, at: CONSULTE - 6, dur: 24}];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'LA MOINDRE PLAIE');
					pxCounter(g, 3, TOTAL);
					wlabel(g, f, c, PLAIE, CONSULTE - 6, 'LA MOINDRE\nPLAIE ?', 92, 236, FOOT.ulcer, PX.pink);
					if (f >= CONSULTE && f < PROCH - 4) banner(g, 'ON CONSULTE', 36);
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					const inside = footInside({f, flow: f * 0.5, callus: 0.5, crater: 0.25, nerve: 0.3});
					const [px, py] = toScreen(c, FOOT.pebble[0], FOOT.pebble[1] - 4);
					// la coupe se referme (cercle qui rétrécit) et on recule sur la chaussure
					shadeReveal(g, c, footOutside({f}), inside, 1 - ramp(f, CONSULTE - 10, CONSULTE + 2), px, py);
				}}
			/>
			<PixelNext t0={PROCH}>Ulcère veineux ou artériel ?</PixelNext>
		</AbsoluteFill>
	);
};

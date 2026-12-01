// « Bien mesurer la taille » (n° 117, format pixel plein cadre, ≈ 45 s, voix gratuite d'abord). Accroche « le matin /
// le soir » (choisie par Claude, même style que le poids) : image 0 = le patient de profil sous la toise, écran « 175 CM »,
// bulle « LA TAILLE · -1 CM LE SOIR ? » ; le soir (lumière bleutée) il descend d'un cran, « 174 » ; la loupe sur la colonne
// montre les disques qui se tassent. 1 · la toise murale, pieds nus, rien sur la tête (casquette et chaussures s'en
// vont) ; 2 · la position (talons joints, fesses, omoplates, arrière de la tête contre le mur ; regard droit devant) ;
// 3 · le curseur descendu jusqu'au sommet du crâne en écrasant un peu les cheveux, lecture les yeux à sa hauteur ;
// 4 · le patient qui ne peut pas se lever (mesuré allongé, ou estimé par la hauteur talon-genou) ; fin : « une taille
// juste, c'est un IMC juste », prochaine vidéo l'IMC ; la dernière image rejoint la première (boucle).
// Sources : HAS 2019 / 2021 (dénutrition : mesure de la taille sous toise, estimation par la hauteur talon-genou chez la
// personne alitée, formule de Chumlea) ; fiches de soins IFSI (toise, pieds nus, talons / fesses / omoplates / tête au
// contact, regard horizontal) ; variation dans la journée ≈ 1 cm (tassement des disques intervertébraux, Tyrrell 1985).
import React from 'react';
import {Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {dither, Px, PX, pxBubble} from '../../brand/pixel';
import {inPoly, mixHex, Pt, ShotBeat, ShotScene, spline} from '../../brand/pixelanat';
import {AC} from '../../brand/pixelbody';
import {banner, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {display, room} from '../poids/Scenes';
import {at} from './timeline';

const TOTAL = 4;

/* ═══════════════════════════════ LE PATIENT DE PROFIL ═══════════════════════════════ */

/** Silhouette de profil (dos au mur à x = 0, sol à y = 0, sommet du crâne à y = −222), tournée vers la droite. */
const PROFILE: Pt[] = spline(
	[
		[3, -200],
		[14, -222],
		[28, -214],
		[32, -206],
		[36, -198],
		[31, -192],
		[30, -185],
		[24, -182],
		[24, -174],
		[28, -166],
		[38, -150],
		[36, -118],
		[34, -104],
		[34, -84],
		[32, -52],
		[30, -16],
		[32, -6],
		[48, -2],
		[48, 0],
		[1, 0],
		[5, -8],
		[12, -34],
		[10, -52],
		[6, -80],
		[1, -102],
		[8, -122],
		[1, -158],
		[4, -172],
		[10, -180],
		[4, -192],
	],
	6,
);
const ARM: Pt[] = spline(
	[
		[12, -164],
		[22, -164],
		[24, -126],
		[26, -98],
		[20, -96],
		[16, -126],
	],
	6,
);
type Pose = {gown?: boolean; cap?: number; shoes?: number; squash?: number};
/**
 * Le patient de profil (dos contre le mur en `ox`, pieds au sol en `oy`, taille `s`) : chemise d'hôpital, casquette et
 * baskets qui s'en vont (`cap` / `shoes` = 1 portées, 0 parties), `squash` = il se tasse un peu (le soir).
 */
const profile = (g: Px, ox: number, oy: number, s: number, p: Pose = {}) => {
	const sq = 1 - (p.squash ?? 0) * 0.008;
	const inB = (x: number, y: number) => inPoly(PROFILE, x, y);
	const inA = (x: number, y: number) => inPoly(ARM, x, y);
	for (let py = Math.floor(oy - 230 * s); py <= oy; py++)
		for (let px = Math.floor(ox - 2); px <= ox + 52 * s; px++) {
			const x = (px - ox) / s;
			const y = (py - oy) / (s * sq);
			const body = inB(x, y);
			const arm = inA(x, y);
			if (!body && !arm) continue;
			const edge = !inB(x - 1 / s, y) || !inB(x + 1 / s, y) || !inB(x, y - 1 / s) || !inB(x, y + 1 / s);
			let c = AC.skin;
			if (y < -206 && x < 27) c = '#5A3A22';
			else if (y < -186 && x < 11) c = '#5A3A22';
			else if (Math.abs(x - 28) < 1.6 && Math.abs(y + 204) < 1.6) c = '#2D3A5A';
			else if (Math.abs(x - 14) < 2.5 && Math.abs(y + 198) < 4) c = '#D9A47F';
			else if (p.gown !== false && y > -172 && y < -62 && (!arm || y < -146)) c = (Math.round(px) * 3 + Math.round(py) * 5) % 23 === 0 ? '#8FB6DE' : '#BFD8EE';
			if (arm && !body) c = y < -146 && p.gown !== false ? '#BFD8EE' : AC.skin;
			g.set(px, py, (edge && body) || (arm && !inA(x + 1 / s, y)) ? mixHex(c, '#2D3A5A', 0.5) : c);
		}
	// casquette qui s'envole, baskets qui partent
	const cap = p.cap ?? 0;
	if (cap > 0) {
		const dy = (1 - cap) * -30;
		const dx = (1 - cap) * 30;
		g.rect(ox + 6 * s + dx, oy - 228 * s + dy, 26 * s, 7 * s, '#3B5B9A');
		g.rect(ox + 28 * s + dx, oy - 223 * s + dy, 14 * s, 2 * s, '#2F4A80');
	}
	const sh = p.shoes ?? 0;
	if (sh > 0) {
		const dx = (1 - sh) * 60;
		g.rect(ox + dx, oy - 9 * s, 52 * s, 9 * s, '#F4F6F8');
		g.rect(ox + dx, oy - 2 * s, 52 * s, 2 * s, '#B9BEC6');
	}
};

/* ═══════════════════════════════ LA TOISE ═══════════════════════════════ */

const OX = 40; // le mur
const OY = 276; // le sol
const S = 1; // taille du patient
const CM = (222 * S) / 175; // pixels par centimètre
const yCm = (cm: number) => OY - cm * CM;
/** Toise murale (vraies couleurs) : planche graduée au mur, curseur horizontal en `cursorCm` (null = rangé en haut). */
const toise = (g: Px, cursorY: number | null, hl = false) => {
	g.rect(OX - 12, 24, 10, OY - 24, '#E8E2D0');
	g.rect(OX - 12, 24, 1, OY - 24, '#B9AF94');
	for (let cm = 20; cm <= 200; cm += 2) {
		const y = Math.round(yCm(cm));
		if (y < 26) continue;
		g.rect(OX - 7 - (cm % 10 === 0 ? 4 : 0), y, cm % 10 === 0 ? 7 : 3, 1, '#5F6672');
	}
	g.rect(OX - 2, 24, 2, OY - 24, '#AEB5C0');
	const cy = cursorY ?? 30;
	g.rect(OX - 4, cy - 2, 44, 4, hl ? PX.pink : '#7D8592');
	g.rect(OX - 4, cy - 2, 44, 1, '#D9DDE3');
	g.rect(OX - 6, cy - 5, 6, 10, '#5F6672');
};

/** Loupe sur la colonne : 3 vertèbres et leurs disques (épais le matin, tassés le soir `k`). */
const spine = (g: Px, x: number, y: number, k: number) => {
	g.disk(x, y, 34, '#2D3A5A');
	g.ring(x, y, 34, PX.pink);
	g.ring(x, y, 35, PX.text);
	const disc = 8 - 4 * k;
	let yy = y - 30;
	for (let i = 0; i < 3; i++) {
		g.rect(x - 16, yy, 32, 14, '#E8E2D0');
		g.box(x - 16, yy, 32, 14, '#9C9480');
		yy += 14;
		if (i < 2) {
			g.rect(x - 14, yy, 28, disc, '#9FC3EA');
			yy += disc;
		}
	}
	for (let i = 0; i < 3; i++) g.rect(x - 2, y - 32 + i, 4, 1, '#9C9480');
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

export const Hook: React.FC = () => {
	const SOIR = at('intro', 'soir');
	const DISQ = at('intro', 'disques');
	const TASSE = at('intro', 'tassent');
	return (
		<ShotScene
			n={0}
			total={TOTAL}
			tag="LA TAILLE"
			shots={[
				{
					draw: (g, f) => {
						const night = ramp(f, SOIR - 4, SOIR + 8);
						room(g, 276);
						for (let y = 0; y < 276; y++) for (let x = 0; x < 180; x++) if (dither(x, y, 0.3 * night)) g.set(x, y, '#9FB0C6');
						const sq = night;
						profile(g, OX, OY, S, {squash: sq});
						toise(g, Math.round(yCm(175 - sq)) - 1);
						if (f >= DISQ - 4) spine(g, 136, 190, ramp(f, TASSE - 4, TASSE + 12));
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
			hud={(g, f) => {
				const sq = ramp(f, SOIR - 4, SOIR + 8);
				pxBubble(g, 'LA TAILLE', '-1 CM LE SOIR ?', Infinity, 24, 13);
				display(g, 92, 62, sq > 0.5 ? '174' : '175', sq > 0.5, false);
				g.textS('CM', 154, 72, sq > 0.5 ? PX.pink : '#B8F2C2');
				g.rect(92, 90, 76, 12, '#2D3A5A');
				g.textS(sq > 0.5 ? 'LE SOIR' : 'LE MATIN', 96, 92, PX.text);
			}}
		/>
	);
};

/** Dernière image = image 0 de l'accroche (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · LA TOISE ═══════════════════════════════ */

export const Toise: React.FC = () => {
	const t = (w: string) => at('toise', w);
	const PIEDS = t('pieds');
	const SANS = t('sans');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: t('toise'), shot: 0, labels: [{t: t('toise'), text: 'TOISE\nAU MUR', a: [OX - 7, 150], b: [96, 120]}]},
		{t: PIEDS, shot: 0, labels: [{t: PIEDS, text: 'PIEDS NUS', a: [OX + 30, 272], b: [96, 236]}]},
		{t: SANS, shot: 0, labels: [{t: SANS, text: 'RIEN SUR\nLA TÊTE', a: [OX + 18, 56], b: [96, 40]}]},
	];
	return (
		<ShotScene
			n={1}
			total={TOTAL}
			tag="1 TOISE"
			shots={[
				{
					draw: (g, f) => {
						room(g, 276);
						profile(g, OX, OY, S, {cap: 1 - ramp(f, SANS, SANS + 8), shoes: 1 - ramp(f, PIEDS, PIEDS + 8)});
						toise(g, null, f >= t('toise') - 3 && f < PIEDS - 3);
					},
				},
			]}
			beats={beats}
		/>
	);
};

/* ═══════════════════════════════ 2 · LA POSITION ═══════════════════════════════ */

export const Position: React.FC = () => {
	const t = (w: string) => at('position', w);
	const pts: {t: number; text: string; a: Pt; y: number}[] = [
		{t: t('talons'), text: 'TALONS', a: [OX + 2, 270], y: 250},
		{t: t('fesses'), text: 'FESSES', a: [OX + 1, 174], y: 184},
		{t: t('omoplates'), text: 'OMOPLATES', a: [OX + 1, 118], y: 124},
		{t: t('tete'), text: 'TÊTE', a: [OX + 3, 76], y: 64},
	];
	const beats: ShotBeat<string>[] = [{t: 0, shot: 0}, ...pts.map((p, i) => ({t: p.t, shot: 0, labels: pts.slice(0, i + 1).map((q) => ({t: q.t, text: q.text, a: q.a, b: [100, q.y] as Pt}))}))];
	const REG = t('regarde');
	return (
		<ShotScene
			n={2}
			total={TOTAL}
			tag="2 POSITION"
			shots={[
				{
					draw: (g, f) => {
						room(g, 276);
						profile(g, OX, OY, S);
						toise(g, null);
						// regard droit devant : ligne horizontale depuis l'œil
						if (f >= REG - 3) for (let x = OX + 30; x < OX + 30 + Math.round(100 * ramp(f, REG - 3, REG + 8)); x += 3) g.rect(x, OY - 204, 2, 1, PX.blue);
					},
				},
			]}
			beats={beats}
			hud={(g, f) => {
				if (f >= REG - 3) {
					g.rect(80, 36, 100, 12, PX.blue);
					g.textS('REGARD DROIT', 82, 38, '#FFFFFF');
				}
			}}
		>
			<Note at={t('talons') - 4} y={NOTE_Y} size={46}>
				4 points contre le mur
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · LE CURSEUR ═══════════════════════════════ */

export const Curseur: React.FC = () => {
	const t = (w: string) => at('curseur', w);
	const DESC = t('descends');
	const CRANE = t('crane');
	const LIS = t('lis');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: CRANE, shot: 0, labels: [{t: CRANE, text: 'SOMMET\nDU CRÂNE', a: [OX + 14, Math.round(yCm(175))], b: [98, 112]}]},
		{t: t('yeux'), shot: 0, labels: [{t: t('yeux'), text: 'YEUX À SA\nHAUTEUR', a: [OX + 30, Math.round(yCm(175))], b: [92, 112]}]},
	];
	return (
		<ShotScene
			n={3}
			total={TOTAL}
			tag="3 CURSEUR"
			shots={[
				{
					draw: (g, f) => {
						room(g, 276);
						profile(g, OX, OY, S);
						const top = Math.round(yCm(175)) - 1;
						toise(g, Math.round(30 + (top - 30) * ramp(f, DESC, CRANE + 2)), f >= CRANE - 2);
					},
				},
			]}
			beats={beats}
			hud={(g, f) => {
				if (f >= LIS - 3) {
					display(g, 92, 62, '175', false, false);
					g.textS('CM', 154, 72, '#B8F2C2');
				}
			}}
		/>
	);
};

/* ═══════════════════════════════ 4 · LE PATIENT ALITÉ ═══════════════════════════════ */

/** Patient allongé sur le dos (profil couché, tête à droite) sur un lit, ruban de la tête aux talons. */
const lying = (g: Px, f: number, tape: number) => {
	g.rect(0, 0, 180, 320, '#EAF0F7');
	g.rect(0, 210, 180, 110, '#CBD5E1');
	// lit
	g.rect(8, 168, 166, 14, '#F4F6F8');
	g.rect(8, 182, 166, 6, '#9FB0C6');
	g.rect(14, 188, 4, 30, '#7D8592');
	g.rect(166, 188, 4, 30, '#7D8592');
	g.rect(170, 140, 4, 50, '#7D8592');
	// le patient couché : on fait tourner la silhouette de profil (tête à droite)
	const s = 0.66;
	const ox = 20;
	const oy = 166;
	for (let py = 110; py <= 168; py++)
		for (let px = ox; px <= ox + 150; px++) {
			const x = (oy - py) / s;
			const y = -(px - ox) / s;
			if (!inPoly(PROFILE, x, y) && !inPoly(ARM, x, y)) continue;
			let c = AC.skin;
			if (y < -206 && x < 27) c = '#5A3A22';
			else if (y > -172 && y < -62) c = '#BFD8EE';
			g.set(px, py, c);
		}
	// drap
	g.rect(30, 152, 92, 16, '#D9E4F2');
	// ruban : des talons au sommet du crâne
	if (tape > 0) {
		const x1 = ox + Math.round(222 * s * tape);
		g.rect(ox, 192, x1 - ox, 6, '#F2D04B');
		for (let x = ox; x < x1; x += 6) g.rect(x, 192, 1, 3, '#8A6A12');
	}
};
/** Loupe : jambe pliée à angle droit (cuisse, genou, jambe, pied), toise à coulisse du dessous du talon au-dessus du genou. */
const KX = 78;
const KY = 254;
const knee = (g: Px, k: number) => {
	g.disk(KX, KY, 40, '#2D3A5A');
	g.ring(KX, KY, 40, PX.pink);
	g.ring(KX, KY, 41, PX.text);
	const limb = (x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) => {
		for (let i = 0; i <= 40; i++) {
			const t = i / 40;
			g.disk(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t + 1, '#B9805C');
		}
		for (let i = 0; i <= 40; i++) {
			const t = i / 40;
			g.disk(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t, AC.skin);
		}
	};
	limb(KX - 34, KY - 18, KX + 2, KY - 18, 8, 7); // cuisse
	limb(KX + 2, KY - 18, KX + 1, KY + 22, 6, 4); // jambe
	limb(KX + 1, KY + 26, KX + 16, KY + 27, 3, 3); // pied
	g.rect(KX - 38, KY - 12, 30, 12, '#BFD8EE'); // chemise sur la cuisse
	if (k > 0) {
		const top = Math.round(KY + 30 - 58 * k);
		g.rect(KX + 14, top, 3, KY + 31 - top, '#E8E2D0');
		g.rect(KX - 4, KY + 30, 22, 2, '#7D8592');
		g.rect(KX - 6, top, 24, 2, PX.pink);
	}
};

export const Alite: React.FC = () => {
	const t = (w: string) => at('alite', w);
	const ALL = t('allonge');
	const TAL = t('talon');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: ALL, shot: 0, labels: [{t: ALL, text: 'MESURÉ\nALLONGÉ', a: [80, 195], b: [30, 230]}]},
		{t: TAL, shot: 0, labels: [{t: TAL, text: 'TALON-GENOU', a: [KX + 15, KY - 26], b: [96, 210]}]},
	];
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="4 ALITÉ"
			shots={[
				{
					draw: (g, f) => {
						lying(g, f, ramp(f, ALL - 4, ALL + 14));
						if (f >= TAL - 6) knee(g, ramp(f, TAL - 4, t('genou') + 4));
					},
				},
			]}
			beats={beats}
		>
			<Note at={t('lever') - 4} to={TAL - 8} y={NOTE_Y} size={46}>
				il ne peut pas se lever ?
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const t = (w: string) => at('fin', w);
	const PROCH = t('prochaine');
	return (
		<>
			<ShotScene
				n={4}
				total={TOTAL}
				tag="À RETENIR"
				shots={[
					{
						draw: (g) => {
							room(g, 276);
							profile(g, OX, OY, S);
							toise(g, Math.round(yCm(175)) - 1, true);
						},
					},
				]}
				beats={[{t: 0, shot: 0}]}
				hud={(g, f) => {
					display(g, 92, 62, '175', false, false);
					g.textS('CM', 154, 72, '#B8F2C2');
					if (f >= at('fin', 'juste', 2) - 3) banner(g, 'IMC JUSTE', 120);
				}}
			/>
			<PixelNext t0={PROCH}>L’IMC</PixelNext>
		</>
	);
};

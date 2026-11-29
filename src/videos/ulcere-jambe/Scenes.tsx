// « Ulcère veineux ou artériel » (n° 110, série « Les plaies » en pixel 8-bit, 6/10) — v2.
// Retour du propriétaire sur la v1 : « des jambes de meilleure qualité ; avec les deux jambes côte à côte on ne comprend
// pas (même toi tu t'es trompé : tu parles de l'artère et c'est du côté droit que ça change) ; pas vraiment de zoom ».
// → `pixelleg.tsx` : UNE jambe à l'écran à la fois, grande, en vraies couleurs, filmée par la caméra (`pixelcam.tsx`) ;
// la jambe A (veineuse) et la jambe B (artérielle) sont côte à côte dans le monde, la caméra passe de l'une à l'autre.
// Rayons X au mot : la saphène et ses valvules qui fuient (le sang retombe) ou se ferment sous la bande, l'artère et sa
// plaque, l'artère pincée sous la bande. L'écran partagé ne sert qu'à la question de l'accroche (titres en haut).
// Accroche : image 0 = la jambe veineuse et son ulcère, bulle « ULCÈRE DE JAMBE · UNE MÊME BANDE ? » ; « bande » : la
// bande s'enroule, coche bleue ; « aggraver » : la caméra file vers l'autre jambe, la bande s'enroule, le pied blanchit
// puis violit, croix rose ; « veineux ou artériel » : les deux ulcères en gros plan, côte à côte, titrés.
// Sources : HAS 2006, « Prise en charge de l'ulcère de jambe à prédominance veineuse hors pansement » (compression =
// traitement de base ; mesure de l'IPS avant la compression, écho-Doppler) ; cours IFSI / SFD (ulcère artériel : douleur
// majorée jambe surélevée et la nuit, soulagée jambe pendante ; pied froid, pâle, pouls absents).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxTag} from '../../brand/pixel';
import {Cam, camAt, CamK, shadeInto, toScreen} from '../../brand/pixelcam';
import {ART, LEG, LEG_B, LegState, legsWorld, SAPH, VALVES} from '../../brand/pixelleg';
import {banner, label, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
/** jambe A entière, jambe B entière */
const WIDE_A: CamK = {at: 0, x: 124, y: 196, s: 0.68};
const WIDE_B: CamK = {at: 0, x: LEG_B + 124, y: 196, s: 0.68};
/** état de la jambe veineuse malade / de la jambe artérielle malade */
const VEN: Partial<LegState> = {swell: 1, ochre: 1, varix: 1, venUlcer: 1, leak: 1};
const ART_SICK: Partial<LegState> = {thin: 1, pale: 0.6, cold: 0.4, toeUlcer: 1, plaque: 1, aGap: 5};
const B = (p: [number, number]): [number, number] => [p[0] + LEG_B, p[1]];

/** Coche bleue (pixels écran). */
const check = (g: Px, x: number, y: number, k = 1) => {
	const n = Math.round(18 * k);
	for (let i = 0; i < Math.min(n, 6); i++) g.rect(x + i, y + i, 3, 3, PX.blue);
	for (let i = 0; i < n - 6; i++) g.rect(x + 6 + i, y + 6 - i, 3, 3, PX.blue);
};
/** Éclairs de douleur roses autour d'un point (pixels écran), épais, qui clignotent. */
const pain = (g: Px, f: number, x: number, y: number, big = 1) => {
	if (Math.floor(f / 5) % 2) return;
	const bolt = (bx: number, by: number) => {
		const k = 3 * big;
		const pts = [[0, 0], [k, -k], [0, -k], [k, -2 * k]];
		for (let i = 1; i < pts.length; i++)
			for (const o of [0, 1]) g.line(bx + pts[i - 1][0] + o, by + pts[i - 1][1], bx + pts[i][0] + o, by + pts[i][1], PX.pink);
	};
	for (const [dx, dy] of [[-12, -6], [10, -8], [-2, -14], [-16, 8], [16, 6]].slice(0, big > 1.5 ? 5 : 3)) bolt(x + dx * big, y + dy * big);
};
/** Étiquette accrochée à un point du monde. */
const wlabel = (g: Px, f: number, c: Cam, t0: number, t1: number, text: string, tx: number, ty: number, w: [number, number], tone?: string) => {
	const [ax, ay] = toScreen(c, w[0], w[1]);
	label(g, f, t0, t1, text, tx, ty, ax, ay, tone);
};
/** Rendu d'une scène : monde des deux jambes, caméra. */
const draw = (keys: CamK[], a: (f: number) => Partial<LegState>, b: (f: number) => Partial<LegState>) => (g: Px, f: number) => shadeInto(g, camAt(keys, f), legsWorld({f, ...a(f)}, {f, ...b(f)}));

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const BANDE = at('intro', 'bande');
	const SOIGNER = at('intro', 'soigner');
	const AGGRAVER = at('intro', 'aggraver');
	const VEINEUX = at('intro', 'veineux');
	const keys: CamK[] = [WIDE_A, {...WIDE_B, at: AGGRAVER - 10, dur: 8}];
	// écran partagé (question) : gros plan sur chaque ulcère
	const camL: Cam = {x: LEG.venUlcer[0] + 45 / 2.2, y: LEG.venUlcer[1] + 6, s: 2.2};
	const camR: Cam = {x: B(LEG.toeUlcer)[0] - 70 / 2.2, y: LEG.toeUlcer[1] - 30, s: 2.2};
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					if (f < VEINEUX - 4) {
						pxBubble(g, 'ULCÈRE DE JAMBE', 'UNE MÊME BANDE ?', Infinity, 30, 13);
						if (f >= SOIGNER) check(g, ...toScreen(c, 140, 120), ramp(f, SOIGNER, SOIGNER + 6));
						if (f >= AGGRAVER + 4) {
							const [x, y] = toScreen(c, LEG_B + 140, 110);
							pxCross(g, x - 16, y - 16, x + 16, y + 16, ramp(f, AGGRAVER + 4, AGGRAVER + 10));
						}
					} else {
						// titres de l'écran partagé
						g.rect(0, 0, 180, 30, PX.panel);
						g.textS('VEINEUX', 18, 11, LPI.sky);
						g.textS('ARTÉRIEL', 98, 11, PX.pink);
						g.rect(89, 0, 2, 320, PX.panel);
						g.textS('?', 85, 150, PX.text, 16);
					}
					pxCounter(g, 0, TOTAL, false, 176, f < VEINEUX - 4 ? 4 : 34);
				}}
				draw={(g, f) => {
					const a = legsWorld({f, ...VEN, wrap: ramp(f, BANDE - 2, BANDE + 18)}, {f, ...ART_SICK, wrap: ramp(f, AGGRAVER - 4, AGGRAVER + 10), ischemia: ramp(f, AGGRAVER + 2, AGGRAVER + 22)});
					if (f < VEINEUX - 4) return shadeInto(g, camAt(keys, f), a);
					const split = legsWorld({f, ...VEN}, {f, ...ART_SICK});
					shadeInto(g, camL, split, (sx) => sx < 89);
					shadeInto(g, camR, split, (sx) => sx > 90);
				}}
			/>
			<Note at={SOIGNER - 2} to={VEINEUX - 6} y={NOTE_Y} size={48}>
				elle soigne l'un… et aggrave l'autre
			</Note>
			<Note at={VEINEUX - 2} y={NOTE_Y} size={48}>
				tu sais les reconnaître ?
			</Note>
			<Sfx name="whoosh" at={AGGRAVER - 12} volume={0.18} />
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · VEINEUX ═══════════════════════════════ */
export const Veineux: React.FC = () => {
	const SANG = at('veineux', 'sang');
	const COEUR = at('veineux', 'cœur');
	const STAGNE = at('veineux', 'stagne');
	const GONFLE = at('veineux', 'gonfle');
	const PLAIE = at('veineux', 'plaie');
	const GRANDE = at('veineux', 'grande');
	const CHEVILLE = at('veineux', 'cheville');
	const V = SAPH.at(VALVES[3] + 2); // une valvule du mollet
	const keys: CamK[] = [
		WIDE_A,
		{at: SANG + 2, x: V[0], y: V[1] - 2, s: 7, dur: 16},
		{at: STAGNE - 6, x: 110, y: 300, s: 1.15, dur: 16},
		{at: PLAIE - 8, x: LEG.venUlcer[0] - 2, y: LEG.venUlcer[1] + 10, s: 2.5, dur: 14},
		{at: CHEVILLE - 10, x: 120, y: 330, s: 1.5, dur: 14},
	];
	// le sang monte un peu… puis retombe à chaque valvule qui fuit
	const vFlow = (f: number) => 0.18 * f + 7 * Math.sin(f * 0.22);
	const xray = (f: number) => ramp(f, SANG - 4, SANG + 6) * (1 - ramp(f, GONFLE + 6, GONFLE + 18));
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'VEINEUX');
					pxCounter(g, 1, TOTAL, f < 6);
					wlabel(g, f, c, SANG + 18, COEUR, 'LA VALVULE\nFUIT', 96, 236, [V[0] + 1, V[1] + 2]);
					if (f >= COEUR && f < STAGNE - 6) {
						banner(g, 'VERS LE CŒUR', 36, PX.text);
						// flèche vers le haut… barrée de rose (le sang retombe)
						for (let i = 0; i < 8; i++) g.rect(140 - i, 104 + i, 2 * i + 2, 2, LPI.sky);
						g.rect(138, 112, 6, 18, LPI.sky);
						pxCross(g, 128, 102, 154, 132, ramp(f, COEUR + 6, COEUR + 10));
					}
					wlabel(g, f, c, STAGNE, GONFLE, 'ÇA STAGNE', 96, 120, [90, 300], LPI.sky);
					wlabel(g, f, c, GONFLE, PLAIE - 8, 'LA JAMBE\nGONFLE', 112, 150, [120, 320]);
					wlabel(g, f, c, GRANDE, CHEVILLE - 10, 'GRANDE,\nPEU PROFONDE', 74, 236, [LEG.venUlcer[0] + 12, LEG.venUlcer[1] + 6], PX.pink);
					wlabel(g, f, c, CHEVILLE, 1e9, 'CHEVILLE,\nCÔTÉ\nINTÉRIEUR', 102, 214, [LEG.malleolus[0] + 8, LEG.malleolus[1] + 6]);
				}}
				draw={draw(
					keys,
					(f) => ({xray: xray(f), leak: 1, vFlow: vFlow(f), pool: ramp(f, STAGNE - 4, STAGNE + 16), swell: ramp(f, GONFLE - 14, GONFLE + 8), ochre: ramp(f, GONFLE, PLAIE), varix: ramp(f, STAGNE, GONFLE), venUlcer: ramp(f, PLAIE - 4, PLAIE + 12), mall: f >= CHEVILLE ? ramp(f, CHEVILLE, CHEVILLE + 4) : 0}),
					() => ART_SICK,
				)}
			/>
			<Note at={SANG - 2} to={GRANDE - 4} y={NOTE_Y} size={48}>
				le sang remonte mal, ça stagne
			</Note>
			<Note at={GRANDE - 2} y={NOTE_Y} size={46} tone={LPI.blue}>
				grande, peu profonde, à la cheville
			</Note>
			<Sfx name="whoosh" at={SANG + 2} volume={0.15} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · ARTÉRIEL ═══════════════════════════════ */
export const Arteriel: React.FC = () => {
	const INVERSE = at('arteriel', "l'inverse");
	const ARRIVE = at('arteriel', 'arrive');
	const PIED = at('arteriel', 'pied');
	const FROID = at('arteriel', 'froid');
	const PLAIE = at('arteriel', 'plaie');
	const PETITE = at('arteriel', 'petite');
	const ORTEILS = at('arteriel', 'orteils');
	const MAL = at('arteriel', 'mal', 2);
	const LEVEE = at('arteriel', 'levee');
	const AP = B(ART.at(180)); // la plaque, dans le mollet
	const keys: CamK[] = [
		WIDE_B,
		{at: INVERSE + 14, x: AP[0], y: AP[1], s: 7, dur: 16},
		{at: PIED - 8, x: LEG_B + 150, y: 370, s: 1.15, dur: 14},
		{at: PLAIE - 6, x: B(LEG.toeUlcer)[0] - 10, y: LEG.toeUlcer[1] - 8, s: 4.2, dur: 14},
		{at: ORTEILS - 14, x: LEG_B + 160, y: 380, s: 1.3, dur: 12},
		{at: MAL - 8, x: LEG_B + 215, y: 200, s: 0.55, dur: 16},
	];
	const lift = (f: number) => ramp(f, LEVEE - 8, LEVEE + 8);
	/** point de l'ulcère de l'orteil, jambe levée comprise */
	const toe = (f: number): [number, number] => {
		const a = lift(f) * -0.3;
		const dx = LEG.toeUlcer[0] - LEG.knee[0];
		const dy = LEG.toeUlcer[1] - LEG.knee[1];
		return [LEG_B + LEG.knee[0] + dx * Math.cos(a) - dy * Math.sin(a), LEG.knee[1] + dx * Math.sin(a) + dy * Math.cos(a)];
	};
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'ARTÉRIEL');
					pxCounter(g, 2, TOTAL, f < 6);
					wlabel(g, f, c, ARRIVE, PIED - 8, 'LA PLAQUE\nBOUCHE', 98, 236, [AP[0] + 1, AP[1]], PX.pink);
					if (f >= FROID && f < PLAIE - 6) {
						banner(g, 'FROID', 36, LPI.sky);
						// flocon
						for (const [dx, dy] of [[0, -6], [0, 6], [-6, 0], [6, 0], [-4, -4], [4, 4], [-4, 4], [4, -4]]) g.line(150, 120, 150 + dx, 120 + dy, LPI.sky);
					}
					wlabel(g, f, c, FROID + 8, PLAIE - 6, 'PÂLE', 120, 236, [LEG_B + 180, 405]);
					wlabel(g, f, c, PETITE, ORTEILS - 14, 'PETITE,\nCREUSÉE', 96, 236, toe(f), PX.pink);
					wlabel(g, f, c, ORTEILS, MAL - 8, 'PIED,\nORTEILS', 110, 236, toe(f));
					if (f >= MAL - 4) {
						const [x, y] = toScreen(c, ...toe(f));
						pain(g, f, x, y, f >= LEVEE ? 2.2 : 1.3);
					}
					wlabel(g, f, c, LEVEE + 4, 1e9, 'JAMBE LEVÉE\n= PLUS MAL', 76, 250, [LEG_B + 120, 150], PX.pink);
				}}
				draw={draw(
					keys,
					() => VEN,
					(f) => ({thin: 1, xray: ramp(f, INVERSE + 4, INVERSE + 14) * (1 - ramp(f, PIED - 10, PIED - 2)), plaque: ramp(f, INVERSE + 24, ARRIVE + 10), aFlow: f * 0.5, aGap: 2.6 + 4 * ramp(f, ARRIVE - 4, ARRIVE + 10), pale: 0.25 + 0.45 * ramp(f, FROID - 4, FROID + 14), cold: 0.6 * ramp(f, FROID - 4, FROID + 14), toeUlcer: ramp(f, PLAIE - 2, PLAIE + 12), lift: lift(f)}),
				)}
			/>
			<Note at={ARRIVE - 2} to={PETITE - 4} y={NOTE_Y} size={48}>
				le sang arrive mal : pied froid
			</Note>
			<Note at={PETITE - 2} to={LEVEE - 4} y={NOTE_Y} size={46} tone={LPI.pink}>
				petite, creusée, très douloureuse
			</Note>
			<Note at={LEVEE - 2} y={NOTE_Y} size={48}>
				surtout jambe levée
			</Note>
			<Sfx name="whoosh" at={INVERSE + 14} volume={0.15} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · LA BANDE ═══════════════════════════════ */
export const Bande: React.FC = () => {
	const COMPRESSION = at('bande', 'compression');
	const BANDE = at('bande', 'bande');
	const REMONTER = at('bande', 'remonter');
	const MAIS = at('bande', 'mais');
	const BOUCHEES = at('bande', 'bouchees');
	const COUPERAIT = at('bande', 'couperait');
	const V = SAPH.at(VALVES[3] + 2);
	const AP = B(ART.at(360)); // l'artère sous la bande, au-dessus de la cheville
	const keys: CamK[] = [
		{at: 0, x: 120, y: 260, s: 0.9},
		{at: BANDE - 4, x: V[0], y: V[1] - 2, s: 7, dur: 14},
		{at: MAIS - 6, x: LEG_B + 120, y: 260, s: 0.9, dur: 8},
		{at: BOUCHEES + 2, x: AP[0], y: AP[1], s: 6, dur: 14},
		{at: COUPERAIT + 18, x: LEG_B + 160, y: 370, s: 1.4, dur: 12},
	];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'LA BANDE');
					pxCounter(g, 3, TOTAL, f < 6);
					if (f >= COMPRESSION + 10 && f < MAIS - 8) banner(g, 'VEINEUX', 36, LPI.sky);
					wlabel(g, f, c, BANDE + 10, MAIS - 8, 'LA VALVULE\nSE FERME', 96, 236, [V[0] + 1, V[1] + 2], LPI.sky);
					if (f >= REMONTER && f < MAIS - 8) check(g, 140, 100, ramp(f, REMONTER, REMONTER + 6));
					if (f >= MAIS && f < COUPERAIT + 18) banner(g, 'ARTÉRIEL', 36, PX.pink);
					wlabel(g, f, c, BOUCHEES + 14, COUPERAIT + 18, 'L’ARTÈRE\nÉCRASÉE', 98, 236, [AP[0] + 1, AP[1]], PX.pink);
					if (f >= COUPERAIT + 24) {
						pxCross(g, 120, 96, 156, 132, ramp(f, COUPERAIT + 24, COUPERAIT + 30));
						wlabel(g, f, c, COUPERAIT + 26, 1e9, 'PLUS ASSEZ\nDE SANG', 86, 250, [LEG_B + 190, 404], PX.pink);
					}
				}}
				draw={draw(
					keys,
					(f) => ({...VEN, wrap: ramp(f, COMPRESSION - 6, COMPRESSION + 22), xray: ramp(f, BANDE - 4, BANDE + 6) * (1 - ramp(f, MAIS - 12, MAIS - 6)), leak: 1 - ramp(f, BANDE + 4, BANDE + 16), vFlow: f * 0.6, swell: 1 - 0.6 * ramp(f, REMONTER, REMONTER + 20)}),
					(f) => ({thin: 1, pale: 0.6, wrap: ramp(f, MAIS - 2, BOUCHEES), xray: ramp(f, BOUCHEES, BOUCHEES + 8) * (1 - ramp(f, COUPERAIT + 18, COUPERAIT + 24)), plaque: 1, aFlow: f < COUPERAIT ? f * 0.4 : COUPERAIT * 0.4, aGap: 6, ischemia: ramp(f, COUPERAIT + 6, COUPERAIT + 36), toeUlcer: 1}),
				)}
			/>
			<Note at={COMPRESSION - 2} to={MAIS - 4} y={NOTE_Y} size={46} tone={LPI.blue}>
				veineux : la bande aide le sang à remonter
			</Note>
			<Note at={MAIS - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				artères bouchées : elle coupe le sang
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ L'IPS ═══════════════════════════════ */
/** Petit bras avec son brassard (pixels écran). */
const arm = (g: Px, x: number, y: number) => {
	for (let i = 0; i < 56; i++) g.rect(x + i, y + 2 - Math.round(i * 0.06), 1, 12, i < 46 ? '#E8AE8A' : '#F3C6A4');
	g.rect(x, y + 2, 56, 1, '#D49372');
	g.rect(x + 14, y - 1, 16, 18, LPI.blue);
	g.box(x + 14, y - 1, 16, 18, LPI.navy);
	g.line(x + 22, y - 1, x + 22, y - 9, LPI.navy);
};

export const Ips: React.FC = () => {
	const VERIFIE = at('ips', 'verifie');
	const IPS = at('ips', "l'ips");
	const CHEVILLE = at('ips', 'cheville');
	const BRAS = at('ips', 'bras');
	const keys: CamK[] = [{at: 0, x: LEG_B + 130, y: 350, s: 1.05}];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					const c = camAt(keys, f);
					pxTag(g, 'AVANT');
					pxCounter(g, 3, TOTAL);
					if (f >= IPS) banner(g, 'IPS', 40, PX.text);
					if (f >= CHEVILLE) {
						g.rect(14, 72, 152, 74, PX.panel);
						g.box(14, 72, 152, 74, PX.text);
						g.textS('PRESSION', 58, 80, PX.text);
						g.textS('À LA CHEVILLE', 38, 92, PX.pink);
						if (f >= BRAS) {
							g.rect(26, 106, 128, 2, PX.text);
							g.textS('AU BRAS', 90, 118, LPI.sky);
							arm(g, 24, 116);
						}
					}
					// sonde Doppler sur le pied : ondes
					if (f >= VERIFIE + 6) {
						const [x, y] = toScreen(c, LEG_B + LEG.pulse[0], LEG.pulse[1] - 4);
						g.rect(x - 2, y - 16, 5, 14, LPI.navy);
						g.rect(x - 1, y - 30, 3, 14, '#5B6680');
						for (let k = 0; k < 3; k++) if ((Math.floor(f / 4) + k) % 3 === 0) g.ring(x, y - 22, 6 + k * 4, LPI.sky);
					}
				}}
				draw={draw(
					keys,
					() => VEN,
					(f) => ({thin: 1, pale: 0.4, toeUlcer: 1, cuff: ramp(f, VERIFIE - 2, VERIFIE + 6)}),
				)}
			/>
			<Note at={VERIFIE - 2} y={NOTE_Y} size={46}>
				avant de comprimer, on vérifie
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const COMPRIME = at('fin', 'comprime');
	const ARTERIEL = at('fin', "l'arteriel");
	const AVIS = at('fin', 'avis');
	const PROCH = at('fin', 'prochaine');
	const keys: CamK[] = [WIDE_A, {...WIDE_B, at: ARTERIEL - 8, dur: 8}];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'À RETENIR');
					pxCounter(g, 3, TOTAL);
					if (f >= 18 && f < ARTERIEL - 8) {
						banner(g, 'ON COMPRIME', 36, LPI.sky);
						check(g, 140, 100, ramp(f, COMPRIME, COMPRIME + 6));
					}
					if (f >= ARTERIEL && f < PROCH - 4) banner(g, f >= AVIS - 2 ? 'AVIS MÉDICAL' : 'JAMAIS', 36, PX.pink);
				}}
				draw={draw(
					keys,
					(f) => ({...VEN, swell: 0.5, wrap: ramp(f, 0, COMPRIME + 4)}),
					() => ({thin: 1, pale: 0.6, toeUlcer: 1, cold: 0.4}),
				)}
			/>
			<PixelNext t0={PROCH}>Le tétanos et le clou rouillé</PixelNext>
		</AbsoluteFill>
	);
};

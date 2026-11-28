// « Ulcère veineux ou artériel » (n° 110, série « Les plaies » en pixel 8-bit, 6/10). Accroche : image 0 = deux jambes
// avec chacune son ulcère ; la même bande s'enroule sur les deux, l'une est cochée, l'autre barrée. Puis 1 l'ulcère
// veineux (le sang remonte mal, la jambe gonfle, plaie grande et peu profonde près de la cheville, côté intérieur),
// 2 l'ulcère artériel (le sang arrive mal, pied froid et pâle, plaie petite et creusée sur le pied, très douloureuse
// surtout jambe levée), 3 la compression (aide le veineux ; sur des artères bouchées elle coupe le peu de sang), l'IPS,
// fin. Vaisseaux montrés « en transparence » dans les jambes (artère rouge qui descend, veine bleue qui remonte).
// Sources : HAS 2006, « Prise en charge de l'ulcère de jambe à prédominance veineuse hors pansement » (compression =
// traitement de base ; mesure de l'IPS avant la compression, écho-Doppler) ; cours IFSI / SFD (ulcère artériel : douleur
// majorée jambe surélevée et la nuit, soulagée jambe pendante ; pied froid, pâle, pouls absents).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxTag} from '../../brand/pixel';
import {pxLegs, LegsState} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
const BASE: Omit<LegsState, 'f' | 'phase'> = {venous: 1, arterial: 1, ulcers: 1, xray: 0, wrapL: 0, wrapR: 0};
const legs = (g: Px, f: number, more: Partial<LegsState> = {}) => pxLegs(g, {...BASE, f, phase: f / 2.5, ...more});

/** Petite coche bleue au-dessus d'une jambe. */
const check = (g: Px, x: number, y: number) => {
	for (let i = 0; i < 6; i++) g.rect(x + i, y + i, 3, 3, PX.blue);
	for (let i = 0; i < 12; i++) g.rect(x + 6 + i, y + 6 - i, 3, 3, PX.blue);
};
/** Éclairs de douleur roses autour d'un point. */
const pain = (g: Px, f: number, x: number, y: number) => {
	if (Math.floor(f / 5) % 2) return;
	for (const [dx, dy] of [[-12, -8], [12, -10], [0, -16]]) {
		g.line(x + dx, y + dy, x + dx + 3, y + dy - 4, PX.pink);
		g.line(x + dx + 3, y + dy - 4, x + dx, y + dy - 8, PX.pink);
	}
};
/** Noms des deux jambes, en bas. */
const names = (g: Px, hiL = true, hiR = true) => {
	g.textS('VEINEUX', 24, 284, hiL ? PX.vein : PX.line);
	g.textS('ARTÉRIEL', 96, 284, hiR ? PX.artery : PX.line);
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const BANDE = at('intro', 'bande');
	const SOIGNER = at('intro', 'soigner');
	const AGGRAVER = at('intro', 'aggraver');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxBubble(g, 'ULCÈRE DE JAMBE', 'UNE MÊME BANDE ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
				}}
				draw={(g, f) => {
					const w = ramp(f, BANDE - 2, BANDE + 18);
					legs(g, f, {wrapL: w, wrapR: w});
					names(g);
					if (f >= SOIGNER) check(g, 44, 64);
					if (f >= AGGRAVER) pxCross(g, 108, 62, 148, 102, ramp(f, AGGRAVER, AGGRAVER + 6));
				}}
			/>
			<Note at={SOIGNER - 2} y={NOTE_Y} size={48}>
				elle soigne l'un… et aggrave l'autre
			</Note>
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
	const REMONTE = at('veineux', 'remonte');
	const GONFLE = at('veineux', 'gonfle');
	const GRANDE = at('veineux', 'grande');
	const CHEVILLE = at('veineux', 'cheville');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'VEINEUX');
					pxCounter(g, 1, TOTAL, f < 6);
				}}
				draw={(g, f) => {
					legs(g, f, {xray: ramp(f, REMONTE - 6, REMONTE + 6), venous: 0.4 + 0.6 * ramp(f, GONFLE - 4, GONFLE + 12), ulcers: ramp(f, GRANDE - 4, GRANDE + 8), arterial: 0.3});
					names(g, true, false);
					label(g, f, REMONTE, GONFLE, 'LE SANG\nREMONTE MAL', 96, 40, 60, 120, PX.vein);
					label(g, f, GONFLE, GRANDE, 'LA JAMBE\nGONFLE', 96, 140, 76, 200);
					label(g, f, GRANDE, CHEVILLE, 'GRANDE,\nPEU PROFONDE', 84, 150, 62, 204, PX.pink);
					label(g, f, CHEVILLE, 1e9, 'CHEVILLE,\nCÔTÉ\nINTÉRIEUR', 96, 150, 64, 210);
				}}
			/>
			<Note at={REMONTE - 2} to={GRANDE - 4} y={NOTE_Y} size={48}>
				le sang remonte mal, ça stagne
			</Note>
			<Note at={GRANDE - 2} y={NOTE_Y} size={46} tone={LPI.blue}>
				grande, peu profonde, à la cheville
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · ARTÉRIEL ═══════════════════════════════ */
export const Arteriel: React.FC = () => {
	const ARRIVE = at('arteriel', 'arrive');
	const FROID = at('arteriel', 'froid');
	const PETITE = at('arteriel', 'petite');
	const MAL = at('arteriel', 'mal', 2);
	const LEVEE = at('arteriel', 'levee');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'ARTÉRIEL');
					pxCounter(g, 2, TOTAL, f < 6);
				}}
				draw={(g, f) => {
					const lift = ramp(f, LEVEE - 6, LEVEE + 6);
					legs(g, f, {xray: ramp(f, ARRIVE - 6, ARRIVE + 6), venous: 0.4, arterial: 0.3 + 0.7 * ramp(f, FROID - 4, FROID + 10), ulcers: ramp(f, PETITE - 4, PETITE + 8), liftR: lift});
					names(g, false, true);
					if (f >= MAL) pain(g, f, 142, 258 - Math.round(lift * 20));
					label(g, f, ARRIVE, FROID, 'LE SANG\nARRIVE MAL', 4, 40, 122, 150, PX.artery);
					label(g, f, FROID, PETITE, 'FROID\nET PÂLE', 4, 150, 124, 200);
					label(g, f, PETITE, MAL, 'PETITE,\nCREUSÉE', 4, 200, 140, 258 - Math.round(lift * 20), PX.pink);
					label(g, f, MAL, 1e9, 'TRÈS\nDOULOUREUSE', 4, 200, 136, 254 - Math.round(lift * 20), PX.pink);
				}}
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
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · LA BANDE ═══════════════════════════════ */
export const Bande: React.FC = () => {
	const COMPRESSION = at('bande', 'compression');
	const REMONTER = at('bande', 'remonter');
	const BOUCHEES = at('bande', 'bouchees');
	const COUPERAIT = at('bande', 'couperait');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LA BANDE');
					pxCounter(g, 3, TOTAL, f < 6);
				}}
				draw={(g, f) => {
					const wL = ramp(f, COMPRESSION - 4, COMPRESSION + 20);
					const wR = ramp(f, BOUCHEES - 4, BOUCHEES + 16);
					legs(g, f, {xray: 1, venous: 1 - 0.6 * ramp(f, REMONTER - 4, REMONTER + 20), arterial: 1, wrapL: wL, wrapR: wR, phase: f < COUPERAIT ? f / 2.5 : COUPERAIT / 2.5});
					names(g);
					if (f >= REMONTER) check(g, 44, 26);
					if (f >= COUPERAIT) pxCross(g, 108, 22, 148, 62, ramp(f, COUPERAIT, COUPERAIT + 6));
					label(g, f, REMONTER, BOUCHEES, 'LE SANG\nREMONTE', 96, 40, 60, 130, PX.vein);
					label(g, f, COUPERAIT, 1e9, 'PLUS ASSEZ\nDE SANG', 4, 150, 122, 170, PX.pink);
				}}
			/>
			<Note at={COMPRESSION - 2} to={BOUCHEES - 4} y={NOTE_Y} size={46} tone={LPI.blue}>
				veineux : la compression aide
			</Note>
			<Note at={BOUCHEES - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				artères bouchées : elle coupe le sang
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ L'IPS ═══════════════════════════════ */
export const Ips: React.FC = () => {
	const ARTERES = at('ips', 'arteres');
	const IPS = at('ips', "l'ips");
	const CHEVILLE = at('ips', 'cheville');
	const BRAS = at('ips', 'bras');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'AVANT');
					pxCounter(g, 3, TOTAL);
					if (f >= IPS) banner(g, 'IPS', 40, PX.text);
					if (f >= CHEVILLE) {
						g.rect(20, 72, 140, 64, PX.panel);
						g.box(20, 72, 140, 64, PX.text);
						g.textS('PRESSION', 58, 80, PX.text);
						g.textS('À LA CHEVILLE', 38, 92, PX.pink);
						if (f >= BRAS) {
							g.rect(30, 106, 120, 2, PX.text);
							g.textS('AU BRAS', 62, 116, PX.blue);
						}
					}
				}}
				draw={(g, f) => {
					legs(g, f, {xray: 1, venous: 0.6, arterial: 1});
					names(g);
					// brassard à la cheville de chaque jambe
					if (f >= ARTERES) for (const cx of [52, 128]) g.rect(cx - 16, 212, 32, 10, LPI.sky), g.box(cx - 16, 212, 32, 10, LPI.navy);
				}}
			/>
			<Note at={ARTERES - 2} y={NOTE_Y} size={46}>
				avant de comprimer, on vérifie
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const COMPRIME = at('fin', 'comprime');
	const AVIS = at('fin', 'avis');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'À RETENIR');
					pxCounter(g, 3, TOTAL);
				}}
				draw={(g, f) => {
					legs(g, f, {venous: 0.6, arterial: 1, wrapL: ramp(f, COMPRIME - 8, COMPRIME + 8)});
					names(g);
					label(g, f, COMPRIME, 1e9, 'ON\nCOMPRIME', 4, 40, 50, 120, PX.blue);
					label(g, f, AVIS, 1e9, 'AVIS\nMÉDICAL', 116, 40, 130, 120, PX.pink);
				}}
			/>
			<PixelNext t0={PROCH}>Le tétanos et le clou rouillé</PixelNext>
		</AbsoluteFill>
	);
};

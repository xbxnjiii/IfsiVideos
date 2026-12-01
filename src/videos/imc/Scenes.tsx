// « L'IMC » (n° 118, format pixel plein cadre, ≈ 52 s, voix gratuite d'abord). Accroche « même poids, deux verdicts »
// (choisie par Claude) : image 0 = deux hommes de 90 kg sur deux balances (1,70 m trapu / 2,00 m mince), bulle
// « 90 KG · C'EST TROP ? » ; « pour lui, c'est trop » (TROP rose), « pour lui, c'est normal » (NORMAL bleu), « un seul
// calcul : l'IMC ». 1 · le calcul (poids en kg / (taille en m)², 70 / (1,75 × 1,75) ≈ 22,9), 2 · les repères de l'adulte
// (OMS : < 18,5 maigreur, 18,5 – 25 normal, 25 – 30 surpoids, ≥ 30 obésité ; une silhouette par zone), 3 · après 70 ans,
// IMC < 22 = déjà un signe de dénutrition (HAS 2021), 4 · les limites (le sportif musclé, les œdèmes : de l'eau, pas du
// gras) ; fin = « IMC 22,9 · NORMAL », la dernière image rejoint la première (boucle).
// Sources : OMS (classification de l'IMC chez l'adulte) ; HAS / FFAB 2019 (dénutrition de l'adulte < 70 ans : IMC
// < 18,5) ; HAS / FFAB 2021 (dénutrition de la personne de 70 ans et plus : IMC < 22).
import React from 'react';
import {Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Px, PX, pxBubble} from '../../brand/pixel';
import {mixHex, ShotBeat, ShotScene} from '../../brand/pixelanat';
import {banner, NOTE_Y, ramp} from '../../brand/pixelshow';
import {display, person, room, scale} from '../poids/Scenes';
import {at} from './timeline';

const TOTAL = 4;

/* ═══════════════════════════════ LA JAUGE DE L'IMC ═══════════════════════════════ */

const G = {x: 10, w: 160, lo: 15, hi: 40};
const gx = (v: number) => Math.round(G.x + ((v - G.lo) / (G.hi - G.lo)) * G.w);
const ZONES = [
	{a: 15, b: 18.5, c: PX.sky, name: 'MAIGREUR'},
	{a: 18.5, b: 25, c: PX.blue, name: 'NORMAL'},
	{a: 25, b: 30, c: mixHex(PX.pink, '#FFFFFF', 0.45), name: 'SURPOIDS'},
	{a: 30, b: 40, c: PX.pink, name: 'OBÉSITÉ'},
];
/** Jauge horizontale de l'IMC : zones (révélées une à une, `shown`), bornes, curseur optionnel ; `old` = seuil 22 des 70 ans et plus. */
const imcGauge = (g: Px, y: number, shown: number, cursor: number | null = null, old = 0) => {
	g.rect(G.x - 2, y - 2, G.w + 4, 20, '#2D3A5A');
	ZONES.forEach((z, i) => {
		g.rect(gx(z.a), y, gx(z.b) - gx(z.a), 16, i < shown ? z.c : mixHex('#2D3A5A', '#FFFFFF', 0.15));
		if (i < shown && i > 0) g.textS(String(z.a).replace('.', ','), gx(z.a) - (String(z.a).length * 4), y + 20, '#2D3A5A');
	});
	if (old > 0) {
		const x22 = gx(22);
		for (let yy = y; yy < y + 16; yy++) for (let x = gx(18.5); x < x22; x++) if ((x + yy) % 2 === 0 && x < gx(18.5) + (x22 - gx(18.5)) * old) g.set(x, yy, PX.pink);
		g.rect(x22, y - 6, 2, 28, PX.pink);
		g.textS('22', x22 - 7, y - 16, PX.pink);
	}
	if (cursor !== null) {
		const x = gx(cursor);
		for (let i = 0; i < 6; i++) g.rect(x - 5 + i, y - 9 + i, 11 - 2 * i, 1, '#2D3A5A');
	}
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

const hookDraw = (g: Px) => {
	room(g, 252);
	g.rect(89, 60, 2, 200, '#A9B4C4');
	person(g, 45, 252 - 252 * 0.66 - 8, 0.66, 'gown', 0.9);
	scale(g, 18, 250, 54);
	person(g, 135, 252 - 252 * 0.78 - 8, 0.78, 'gown', 0.7);
	scale(g, 108, 250, 54);
	display(g, 8, 262, '90,0', false, false);
	display(g, 98, 262, '90,0', false, false);
	for (const [x, t] of [
		[18, '1,70 M'],
		[106, '2,00 M'],
	] as [number, string][]) {
		g.rect(x, 214, 56, 13, '#2D3A5A');
		g.textS(t, x + 4, 217, '#FFFFFF');
	}
};

export const Hook: React.FC = () => {
	const TROP = at('intro', 'trop', 2);
	const NORMAL = at('intro', 'normal');
	const IMC = at('intro', "l'imc");
	return (
		<ShotScene
			n={0}
			total={TOTAL}
			tag="L'IMC"
			shots={[{draw: hookDraw}]}
			beats={[{t: 0, shot: 0}]}
			hud={(g, f) => {
				if (f < IMC - 3) pxBubble(g, '90 KG', "C'EST TROP ?", Infinity, 24, 13);
				else banner(g, 'IMC ?', 26);
				if (f >= TROP - 3) {
					g.rect(10, 232, 72, 16, PX.pink);
					g.textS('TROP', 30, 236, '#2D3A5A');
				}
				if (f >= NORMAL - 3) {
					g.rect(98, 232, 72, 16, PX.blue);
					g.textS('NORMAL', 110, 236, '#FFFFFF');
				}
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

/* ═══════════════════════════════ 1 · LE CALCUL ═══════════════════════════════ */

const line = (g: Px, f: number, t0: number, s: string, y: number, col = '#2D3A5A', size: 8 | 16 = 8) => {
	if (f < t0 - 3) return;
	g.textS(s.slice(0, Math.max(0, Math.floor((f - t0 + 3) * 1.3))), 16, y, col, size);
};
export const Calcul: React.FC = () => {
	const t = (w: string) => at('calcul', w);
	return (
		<ShotScene
			n={1}
			total={TOTAL}
			tag="1 CALCUL"
			shots={[
				{
					draw: (g, f) => {
						room(g, 200);
						person(g, 60, 200 - 252 * 0.52 - 6, 0.52, 'gown', 0.56);
						scale(g, 36, 198, 48);
						// toise à côté
						g.rect(104, 52, 6, 148, '#E8E2D0');
						for (let y = 56; y < 200; y += 6) g.rect(104, y, 3, 1, '#5F6672');
						g.rect(98, 62, 20, 3, '#7D8592');
						if (f >= t('poids') - 3) display(g, 8, 36, '70', false, false);
						if (f >= t('taille') - 3) {
							g.rect(116, 56, 54, 16, '#1C232B');
							g.textS('1,75 M', 120, 60, '#B8F2C2');
						}
						// la formule et le calcul
						g.rect(8, 206, 164, 80, '#FFFFFF');
						g.box(8, 206, 164, 80, '#AEB5C0');
						line(g, f, t('poids'), 'IMC = POIDS (KG)', 212);
						line(g, f, t('divise'), '  / TAILLE (M)', 224);
						line(g, f, t('carre'), '  x TAILLE (M)', 236, PX.pink);
						line(g, f, t('soixante-dix'), '70 / (1,75 x 1,75)', 250);
						if (f >= t('vingt-trois') - 3) {
							g.rect(14, 262, 100, 20, PX.blue);
							g.textS('= 22,9', 18, 265, '#FFFFFF', 16);
						}
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
		>
			<Note at={t('carre') - 4} y={NOTE_Y} size={46}>
				la taille, au carré
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 2 · LES REPÈRES ═══════════════════════════════ */

const FIGS = [
	{x: 30, kx: 0.26},
	{x: 70, kx: 0.34},
	{x: 110, kx: 0.42},
	{x: 152, kx: 0.52},
];
export const Normes: React.FC = () => {
	const t = (w: string) => at('normes', w);
	const ts = [t('maigreur'), t('normal'), t('surpoids'), t("l'obesite")];
	return (
		<ShotScene
			n={2}
			total={TOTAL}
			tag="2 REPÈRES"
			shots={[
				{
					draw: (g, f) => {
						room(g, 186);
						const shown = ts.filter((x) => f >= x - 3).length;
						FIGS.forEach((p, i) => {
							if (i >= shown) return;
							person(g, p.x, 186 - 252 * 0.42 - 4, 0.42, 'gown', p.kx);
						});
						imcGauge(g, 214, shown);
						ZONES.forEach((z, i) => {
							if (i >= shown) return;
							const w = z.name.length * 8 + 4;
							const x = Math.max(2, Math.min(176 - w, FIGS[i].x - w / 2));
							g.rect(x, i % 2 ? 262 : 249, w, 11, z.c);
							g.textS(z.name, x + 2, (i % 2 ? 262 : 249) + 2, i === 1 ? '#FFFFFF' : '#2D3A5A');
						});
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
		>
			<Note at={t('reperes') - 4} y={NOTE_Y} size={46}>
				chez l’adulte (OMS)
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · APRÈS 70 ANS ═══════════════════════════════ */

export const Age: React.FC = () => {
	const t = (w: string) => at('age', w);
	const SOUS = t('sous');
	return (
		<ShotScene
			n={3}
			total={TOTAL}
			tag="3 APRÈS 70"
			shots={[
				{
					draw: (g, f) => {
						room(g, 196);
						person(g, 60, 196 - 252 * 0.6 - 6, 0.6, 'gown', 0.5, '#D9DDE3');
						g.rect(104, 70, 70, 26, '#2D3A5A');
						g.textS('70 ANS', 116, 74, '#FFFFFF');
						g.textS('ET PLUS', 112, 85, PX.pink);
						imcGauge(g, 228, 4, f >= SOUS - 3 ? 21 : null, ramp(f, SOUS - 3, SOUS + 10));
						if (f >= t('denutrition') - 3) {
							g.rect(20, 262, 140, 14, PX.pink);
							g.textS('< 22 : DÉNUTRITION', 22, 265, '#2D3A5A');
						}
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
		>
			<Note at={t('attention') - 4} y={NOTE_Y} size={46}>
				le seuil change avec l’âge
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 4 · LES LIMITES ═══════════════════════════════ */

/** Chevilles gonflées (œdème) et gouttes d'eau, posées sur une silhouette. */
const edema = (g: Px, cx: number, footY: number, k: number) => {
	for (const s of [-1, 1]) {
		g.disk(cx + s * 7, footY - 16, 6 * k, '#E8B898');
		g.ring(cx + s * 7, footY - 16, 6 * k, '#B9805C');
	}
	for (let i = 0; i < 3; i++) {
		const x = cx + 26 + i * 10;
		const y = footY - 30 + (i % 2) * 8;
		g.disk(x, y, 3, '#5C8FD6');
		g.rect(x, y - 5, 1, 3, '#5C8FD6');
	}
};
export const Limites: React.FC = () => {
	const t = (w: string) => at('limites', w);
	const SPORT = t('sportif');
	const OED = t('œdemes');
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="4 LIMITES"
			shots={[
				{
					draw: (g, f) => {
						room(g, 250);
						if (f >= SPORT - 3) {
							person(g, 50, 250 - 252 * 0.62 - 4, 0.62, 'jean', 0.78);
							g.rect(10, 260, 82, 14, PX.pink);
							g.textS('IMC 27', 14, 263, '#2D3A5A');
							g.textS('MUSCLES', 20, 278, '#2D3A5A');
						}
						if (f >= OED - 3) {
							person(g, 134, 250 - 252 * 0.62 - 4, 0.62, 'gown', 0.62);
							edema(g, 134, 250, ramp(f, OED - 3, OED + 10));
							g.rect(98, 260, 80, 14, PX.blue);
							g.textS("DE L'EAU", 106, 263, '#FFFFFF');
							g.textS('PAS DU GRAS', 92, 278, '#2D3A5A');
						}
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
		>
			<Note at={t('voit') - 4} to={SPORT - 6} y={NOTE_Y} size={46}>
				l’IMC ne voit pas tout
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const t = (w: string) => at('fin', w);
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="À RETENIR"
			shots={[
				{
					draw: (g, f) => {
						room(g, 186);
						person(g, 90, 186 - 252 * 0.5 - 4, 0.5, 'gown', 0.54);
						scale(g, 64, 184, 52);
						imcGauge(g, 214, 4, f >= t('calcul') - 3 ? 22.9 : null);
					},
				},
			]}
			beats={[{t: 0, shot: 0}]}
			hud={(g, f) => {
				if (f >= t('poids') - 3) display(g, 8, 36, '70', false, false);
				if (f >= t('taille') - 3) {
					g.rect(116, 40, 58, 16, '#1C232B');
					g.textS('1,75 M', 122, 44, '#B8F2C2');
				}
				if (f >= t('bien') - 3) banner(g, 'IMC 22,9', 252, PX.blue);
			}}
		/>
	);
};

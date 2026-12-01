// « Bien peser un patient » (n° 116, format pixel plein cadre, ≈ 53 s, voix gratuite d'abord). Accroche « le piège de
// la balance » (choisie par le propriétaire) : image 0 = LUNDI / MARDI côte à côte, 70,0 puis 72,0 kg, bulle « LE POIDS ·
// +2 KG EN 1 JOUR ? » ; « Non » (croix), puis les 3 erreurs au mot (habillé, après le repas, autre balance). Contenu choisi
// par le propriétaire : **bien peser** seulement (pas d'IMC ni de seuils). 1 · la même balance (à plat, zéro avant de
// monter, deux balances = deux chiffres), 2 · le même moment (le matin, le ventre vide, après les toilettes ; le repas et
// la vessie pleine se voient), 3 · la même tenue (sans chaussures, vêtements légers ; jean + baskets = plus d'un kilo),
// 4 · noter et comparer (poids, date, heure dans le dossier ; une variation rapide → le médecin) ; fin = les 3 « même »
// cochés, la dernière image rejoint la première (boucle). Décor et objets en vraies couleurs (mise en situation).
// Sources : HAS 2019 / 2021, diagnostic de la dénutrition (pesée dans les mêmes conditions, balance adaptée et
// régulièrement contrôlée) ; fiches de soins IFSI (pesée le matin à jeun, vessie vide, en sous-vêtements ou tenue
// légère, même balance, noter la date et l'heure). Les écarts affichés (+1,4 kg, etc.) sont des exemples.
import React from 'react';
import {Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Px, PX, pxBubble, pxCross} from '../../brand/pixel';
import {mixHex, ShotBeat, ShotScene} from '../../brand/pixelanat';
import {AC, inBody} from '../../brand/pixelbody';
import {banner, NOTE_Y, ramp} from '../../brand/pixelshow';
import {at} from './timeline';

const TOTAL = 4;

/* ═══════════════════════════════ LE DÉCOR (vraies couleurs) ═══════════════════════════════ */

const WALL = '#EAF0F7';
const FLOOR = '#CBD5E1';
/** Chambre claire : mur, plinthe, carrelage. */
export const room = (g: Px, floorY = 246) => {
	g.rect(0, 0, 180, 320, WALL);
	for (let x = 6; x < 180; x += 24) g.rect(x, 30, 1, floorY - 30, '#E1E8F1');
	g.rect(0, floorY, 180, 320 - floorY, FLOOR);
	g.rect(0, floorY - 3, 180, 3, '#A9B4C4');
	for (let x = 0; x < 180; x += 22) g.line(x, floorY, x - 30, 320, '#BAC5D3');
	for (let y = floorY + 12; y < 320; y += 16) g.rect(0, y, 180, 1, '#BAC5D3');
};

export type Outfit = 'jean' | 'barefoot' | 'gown';
const SKIN = AC.skin;
/** Personne debout de face (silhouette `inBody` réduite à `k`, pieds en bas) : jean + t-shirt + baskets, jean pieds nus, ou chemise d'hôpital. */
export const person = (g: Px, cx: number, top: number, k: number, outfit: Outfit, kx = k, hair = '#5A3A22') => {
	const h = 252 * k;
	for (let y = Math.floor(top); y <= top + h; y++)
		for (let x = Math.floor(cx - 62 * kx); x <= cx + 62 * kx; x++) {
			const lx = 90 + (x - cx) / kx;
			const ly = 34 + (y - top) / k;
			if (!inBody(lx, ly)) continue;
			const dx = Math.abs(lx - 90);
			const edge = !inBody(lx - 1.2 / kx, ly) || !inBody(lx + 1.2 / kx, ly) || !inBody(lx, ly - 1.2 / k) || !inBody(lx, ly + 1.2 / k);
			const arm = dx > 30 && ly > 86;
			let c = SKIN;
			if (ly < 40 || (ly < 54 && dx > 9.5) || (ly < 47 && dx > 5)) c = hair; // cheveux
			else if (ly < 66) c = (Math.abs(dx - 4.5) < 1.3 && Math.abs(ly - 51) < 1.3) ? '#2D3A5A' : Math.abs(ly - 58) < 0.8 && dx < 3 ? '#B5544D' : SKIN;
			else if (ly < 80) c = SKIN;
			else if (outfit === 'gown') {
				if (!arm && ly < 228) c = (Math.round(lx) * 3 + Math.round(ly) * 5) % 23 === 0 ? '#8FB6DE' : '#BFD8EE';
				else if (arm && ly < 104) c = '#BFD8EE';
			} else {
				if (!arm && ly < 176) c = '#EAA7C1'; // t-shirt
				else if (arm && ly < 108) c = '#EAA7C1';
				else if (ly >= 172 && ly < 272) c = (Math.round(ly) % 7 === 0 ? '#2F4A80' : '#3B5B9A'); // jean
				if (outfit === 'jean' && ly >= 270) c = ly > 280 ? '#B9BEC6' : '#F4F6F8'; // baskets
			}
			g.set(x, y, edge ? mixHex(c, '#2D3A5A', 0.55) : c);
		}
};

/** Balance colonne (vraies couleurs) : plateau au sol, colonne, écran en haut ; `tilt` = posée de travers. */
export const scale = (g: Px, x: number, y: number, w: number, tilt = 0) => {
	for (let i = 0; i < w; i++) {
		const dy = Math.round(((i - w / 2) / w) * tilt);
		g.rect(x + i, y + dy, 1, 8, i === 0 || i === w - 1 ? '#7D8592' : '#D9DDE3');
		g.rect(x + i, y + dy, 1, 2, '#F2F4F7');
		g.rect(x + i, y + dy + 8, 1, 2, '#5F6672');
	}
};
export const column = (g: Px, x: number, y0: number, y1: number) => {
	g.rect(x, y1, 5, y0 - y1, '#AEB5C0');
	g.rect(x, y1, 1, y0 - y1, '#D9DDE3');
};
/** Écran de la balance (fond sombre, chiffres clairs) ; `hot` = rose (à surveiller). */
export const display = (g: Px, x: number, y: number, val: string, hot = false, unit = true) => {
	const w = val.length * 16 + (unit ? 28 : 10);
	g.rect(x - 2, y - 2, w + 4, 26, '#7D8592');
	g.rect(x, y, w, 22, '#1C232B');
	g.textS(val, x + 5, y + 4, hot ? PX.pink : '#B8F2C2', 16);
	if (unit) g.textS('KG', x + 8 + val.length * 16, y + 11, hot ? PX.pink : '#B8F2C2');
};
export const kg = (v: number) => v.toFixed(1).replace('.', ',');

/** Scène type : la personne sur la balance colonne, l'écran en haut de la colonne. */
const weigh = (g: Px, v: number | null, outfit: Outfit | null, hot = false, tilt = 0, drop = 0, px = 74) => {
	room(g);
	const cx = px + 54;
	column(g, cx, 268, 62);
	if (outfit) person(g, px, 76 - drop, 0.76, outfit);
	scale(g, px - 44, 262, 104, tilt);
	display(g, 88, 38, v === null ? '' : kg(v), hot);
	g.rect(cx - 2, 62, 9, 4, '#7D8592');
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

const hookDraw = (g: Px) => {
	room(g, 206);
	g.rect(89, 60, 2, 190, '#A9B4C4');
	g.textS('LUNDI', 26, 66, '#2D3A5A');
	g.textS('MARDI', 116, 66, '#2D3A5A');
	person(g, 44, 92, 0.44, 'gown');
	scale(g, 18, 202, 52);
	person(g, 134, 92, 0.44, 'jean');
	scale(g, 108, 202, 52, 0);
	g.rect(108, 202, 52, 2, '#9BB8DE'); // une autre balance (plateau bleuté)
	display(g, 8, 216, '70,0', false, false);
	display(g, 98, 216, '72,0', true, false);
};

export const Hook: React.FC = () => {
	const NON = at('intro', 'non');
	const err = [
		{t: at('intro', 'habille'), text: 'HABILLÉ  +1,4'},
		{t: at('intro', 'repas'), text: 'REPAS    +0,4'},
		{t: at('intro', 'balance'), text: 'BALANCE  +0,2'},
	];
	const beats: ShotBeat<string>[] = [{t: 0, shot: 0}];
	return (
		<ShotScene
			n={0}
			total={TOTAL}
			tag="LE POIDS"
			shots={[{draw: hookDraw}]}
			beats={beats}
			hud={(g, f) => {
				pxBubble(g, 'LE POIDS', '+2 KG EN 1 JOUR ?', Infinity, 28, 13);
				if (f >= NON - 2) pxCross(g, 16, 41, 166, 54, Math.min(1, (f - NON + 2) / 4));
				err.forEach((e, i) => {
					if (f < e.t - 3) return;
					const y = 246 + i * 13;
					g.rect(14, y, 152, 12, '#2D3A5A');
					g.textS(e.text, 18, y + 2, i === 0 ? PX.pink : PX.text);
				});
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

/* ═══════════════════════════════ 1 · LA MÊME BALANCE ═══════════════════════════════ */

export const Balance: React.FC = () => {
	const t = (w: string) => at('balance', w);
	const PLAT = t('plat');
	const ZERO = t('zero');
	const MONTE = t('monte');
	const DIFF = t('differentes');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: PLAT, shot: 0, labels: [{t: PLAT, text: 'À PLAT', a: [82, 266], b: [100, 214]}]},
		{t: ZERO, shot: 0, labels: [{t: ZERO, text: 'ZÉRO AVANT', a: [120, 100], b: [74, 40]}]},
		{t: MONTE, shot: 0},
	];
	return (
		<ShotScene
			n={1}
			total={TOTAL}
			tag="1 BALANCE"
			shots={[
				{
					draw: (g, f) => {
						const tilt = 10 * (1 - ramp(f, PLAT - 6, PLAT + 4));
						const on = f >= MONTE;
						const v = on ? 70 * ramp(f, MONTE, MONTE + 10) : f >= ZERO - 3 ? 0 : null;
						weigh(g, v, on ? 'gown' : null, false, tilt, on ? Math.round(12 * (1 - ramp(f, MONTE, MONTE + 5))) : 0);
						// une autre balance : un autre chiffre
						if (f >= DIFF - 3) {
							g.rect(88, 66, 90, 16, '#2D3A5A');
							g.textS('AUTRE', 92, 70, PX.text);
							g.textS('70,6', 140, 70, PX.pink);
						}
					},
				},
			]}
			beats={beats}
		>
			<Note at={t('meme') - 4} y={NOTE_Y} size={46}>
				toujours la même balance
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 2 · LE MÊME MOMENT ═══════════════════════════════ */

/** Horloge murale (vraies couleurs) qui affiche 7 h. */
const clock = (g: Px, x: number, y: number) => {
	g.disk(x, y, 15, '#5F6672');
	g.disk(x, y, 13, '#FFFFFF');
	for (let i = 0; i < 12; i++) g.set(x + Math.cos((i / 12) * 6.283) * 11, y + Math.sin((i / 12) * 6.283) * 11, '#2D3A5A');
	g.line(x, y, x, y - 9, '#2D3A5A'); // aiguille des minutes sur 12
	g.line(x, y, x - 5, y + 3, '#2D3A5A'); // 7 h
	g.textS('7H', x - 7, y + 18, '#2D3A5A');
};
/** Petite icône dans une pastille : assiette (le repas) ou toilettes. */
const chip = (g: Px, x: number, y: number, kind: 'plate' | 'wc', crossed: boolean, text: string) => {
	g.rect(x, y, 78, 30, '#FFFFFF');
	g.box(x, y, 78, 30, crossed ? PX.blue : PX.pink);
	if (kind === 'plate') {
		g.disk(x + 15, y + 15, 10, '#D9DDE3');
		g.disk(x + 15, y + 15, 7, '#FFFFFF');
		g.disk(x + 13, y + 14, 3, '#C9763A');
		g.disk(x + 18, y + 17, 2, '#6CA34A');
	} else {
		g.rect(x + 8, y + 5, 10, 8, '#F4F6F8');
		g.box(x + 8, y + 5, 10, 8, '#8C939E');
		g.disk(x + 15, y + 18, 7, '#F4F6F8');
		g.ring(x + 15, y + 18, 7, '#8C939E');
	}
	if (crossed) pxCross(g, x + 4, y + 4, x + 26, y + 26, 1);
	g.textS(text, x + 28, y + 11, '#2D3A5A');
};

export const Moment: React.FC = () => {
	const t = (w: string) => at('moment', w);
	const MATIN = t('matin');
	const VIDE = t('vide');
	const WC = t('toilettes');
	const REPAS = t('repas');
	const URINE = t("d'uriner");
	const beats: ShotBeat<string>[] = [{t: 0, shot: 0}];
	return (
		<ShotScene
			n={2}
			total={TOTAL}
			tag="2 MOMENT"
			shots={[
				{
					draw: (g, f) => {
						const v = 70 + (f >= REPAS - 3 ? 0.4 * ramp(f, REPAS - 3, REPAS + 6) : 0) + (f >= URINE - 3 ? 0.4 * ramp(f, URINE - 3, URINE + 6) : 0);
						weigh(g, v, 'gown', v > 70.05, 0, 0, 114);
						// fenêtre avec le soleil du matin
						g.rect(6, 36, 56, 32, '#8E98A8');
						g.rect(8, 38, 52, 28, mixHex('#2D3A5A', '#FFD27A', ramp(f, MATIN - 6, MATIN + 10)));
						g.disk(34, 66 - 12 * ramp(f, MATIN - 6, MATIN + 16), 6, '#FFB347');
						g.rect(8, 64, 52, 2, '#8E98A8');
						if (f >= MATIN - 3) clock(g, 30, 168);
						if (f >= VIDE - 3 && f < REPAS - 3) chip(g, 2, 76, 'plate', true, 'À JEUN');
						if (f >= WC - 3 && f < REPAS - 3) chip(g, 2, 112, 'wc', false, 'WC OK');
						if (f >= REPAS - 3) chip(g, 2, 76, 'plate', false, '+REPAS');
						if (f >= URINE - 3) chip(g, 2, 112, 'wc', false, '+URINE');
					},
				},
			]}
			beats={beats}
		>
			<Note at={MATIN - 4} y={NOTE_Y} size={46}>
				le matin, ventre et vessie vides
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · LA MÊME TENUE ═══════════════════════════════ */

export const Tenue: React.FC = () => {
	const t = (w: string) => at('tenue', w);
	const SANS = t('sans');
	const LEGERS = t('legers');
	const JEAN = t('jean');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: JEAN, shot: 0, labels: [{t: t('baskets'), text: 'BASKETS', a: [72, 258], b: [96, 216]}]},
	];
	return (
		<ShotScene
			n={3}
			total={TOTAL}
			tag="3 TENUE"
			shots={[
				{
					draw: (g, f) => {
						const o: Outfit = f >= JEAN - 3 ? 'jean' : f >= LEGERS - 3 ? 'gown' : f >= SANS - 3 ? 'barefoot' : 'jean';
						const v = o === 'jean' ? 71.4 : o === 'barefoot' ? 70.6 : 70;
						weigh(g, v, o, o === 'jean' && f >= JEAN - 3);
						if (f >= at('tenue', 'plus', 2) - 3) {
							g.rect(88, 66, 90, 16, PX.pink);
							g.textS('+1,4 KG', 104, 70, '#2D3A5A');
						}
					},
				},
			]}
			beats={beats}
		>
			<Note at={SANS - 4} to={JEAN - 6} y={NOTE_Y} size={46}>
				sans chaussures, tenue légère
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 4 · NOTER ET COMPARER ═══════════════════════════════ */

const ROWS = [
	['LUN', '07:00', '70,0'],
	['MAR', '07:00', '70,1'],
	['MER', '07:00', '70,0'],
	['JEU', '07:00', '72,3'],
];
export const Noter: React.FC = () => {
	const t = (w: string) => at('noter', w);
	const POIDS = t('poids');
	const DATE = t('date');
	const HEURE = t("l'heure");
	const VITE = t('vite');
	const MED = t('medecin');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: MED, shot: 0, banner: 'PRÉVIENS LE MÉDECIN'},
	];
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="4 NOTER"
			shots={[
				{
					draw: (g, f) => {
						room(g, 300);
						// la feuille de surveillance (dossier)
						g.rect(16, 36, 150, 132, '#C9CED6');
						g.rect(14, 34, 150, 132, '#FFFFFF');
						g.rect(14, 34, 150, 14, PX.blue);
						g.textS('SURVEILLANCE', 18, 38, '#FFFFFF');
						const cols = [20, 60, 116];
						const head = ['DATE', 'HEURE', 'KG'];
						const tOf = [DATE, HEURE, POIDS];
						head.forEach((h, i) => f >= tOf[i] - 3 && g.textS(h, cols[i], 54, '#2D3A5A'));
						g.rect(16, 64, 146, 1, '#AEB5C0');
						const rows = f >= VITE - 3 ? 4 : Math.min(3, Math.max(0, Math.floor((f - POIDS + 3) / 6)));
						for (let r = 0; r < rows; r++)
							ROWS[r].forEach((c, i) => g.textS(c, cols[i], 70 + r * 14, r === 3 ? PX.pink : '#2D3A5A'));
						// la courbe du poids : stable, puis un saut
						if (f >= VITE - 8) {
							g.rect(14, 178, 150, 70, '#FFFFFF');
							g.box(14, 178, 150, 70, '#AEB5C0');
							const pts = [70, 70.1, 70, 72.3].map((v, i) => [30 + i * 40, 230 - (v - 69.5) * 16] as [number, number]);
							for (let i = 1; i < pts.length; i++) g.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 3 ? PX.pink : PX.blue);
							pts.forEach(([x, y], i) => g.disk(x, y, 2.5, i === 3 ? PX.pink : PX.blue));
							if (f >= t('moins') - 3) {
								g.textS('+', 150, 186, PX.pink, 16);
								g.textS('-', 150, 222, PX.pink, 16);
							}
						}
					},
				},
			]}
			beats={beats}
		>
			<Note at={POIDS - 4} to={VITE - 6} y={NOTE_Y} size={46}>
				poids, date et heure
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

const CHECKS = ['BALANCE', 'MOMENT', 'TENUE'];
export const Fin: React.FC = () => {
	const t = (w: string) => at('fin', w);
	const ts = [t('balance'), t('moment'), t('tenue')];
	const beats: ShotBeat<string>[] = [{t: 0, shot: 0}];
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="À RETENIR"
			shots={[{draw: (g) => weigh(g, 70, 'gown', false, 0, 0, 58)}]}
			beats={beats}
			hud={(g, f) => {
				CHECKS.forEach((c, i) => {
					if (f < ts[i] - 3) return;
					const y = 74 + i * 18;
					g.rect(104, y, 74, 15, '#2D3A5A');
					g.rect(107, y + 3, 9, 9, PX.blue);
					g.textS('+', 108, y + 4, '#FFFFFF');
					g.textS(c, 120, y + 4, '#FFFFFF');
				});
				if (f >= t('chiffre') - 3) banner(g, 'BIEN PESÉ !', 214);
			}}
		/>
	);
};

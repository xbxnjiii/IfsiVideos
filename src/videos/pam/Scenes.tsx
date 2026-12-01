// « La pression artérielle moyenne » (n° 115, format pixel plein cadre, ≈ 59 s, voix gratuite d'abord). Accroche
// « le piège du calcul » (choisie par le propriétaire) : image 0 = le scope affiche 120/80, la courbe défile, bulle
// « 120/80 · LA PAM = ? » ; « c'est cent ? » ((120 + 80) / 2 = 100), « Faux ! » (croix rose), « quatre-vingt-treize »
// (« (93) » claque sur le scope), « sous soixante-cinq » (le corps : la jauge tombe, les organes s'éteignent). Puis
// 1 · la définition (le cœur pousse le sang dans l'artère jusqu'à l'organe, la ligne PAM sur la courbe, un battement
// entier), 2 · pourquoi pas 100 (systole ≈ 1/3, diastole ≈ 2/3 du battement : la ligne glisse vers 80), 3 · le calcul
// (PAM = PAD + (PAS − PAD) / 3, l'écart de 40 coupé en trois, 80 + 13 = 93, « (93) » sur le scope), 4 · le seuil
// (normale 70 – 105 mmHg, sous 65 le cerveau, le cœur et les reins manquent de sang : on prévient le médecin) ; fin =
// au-dessus de 65, les organes s'allument ; la dernière image rejoint la première (boucle).
// Sources : Marieb & Hoehn, Anatomie et physiologie humaines (PAM = PAD + 1/3 de la pression différentielle ; au repos,
// la diastole dure environ les 2/3 du cycle) ; Surviving Sepsis Campaign 2021 (PAM cible initiale ≥ 65 mmHg) ; normes
// usuelles des cours IFSI (PAM 70 – 105 mmHg chez l'adulte).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Px, PX, pxBubble, pxCross} from '../../brand/pixel';
import {callout, mixHex, ShotBeat, ShotScene, thick} from '../../brand/pixelanat';
import * as B from '../../brand/pixelbody';
import {banner, NOTE_Y, ramp} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;
/** Un battement = 30 images (60 / min). */
const P = 30;

/* ═══════════════════════════════ LA COURBE DE PRESSION ═══════════════════════════════ */

/** Pression artérielle au cours d'un battement (u = 0 → 1) : montée, pic à 120, incisure dicrote, descente vers 80. */
const wave = (u: number) => {
	if (u < 0.12) return 80 + 40 * Math.sin(((u / 0.12) * Math.PI) / 2);
	if (u < 0.33) return 120 - 26 * ((u - 0.12) / 0.21);
	if (u < 0.38) return 94 + 4 * Math.sin(((u - 0.33) / 0.05) * Math.PI);
	return 94 - 14 * ((u - 0.38) / 0.62) ** 0.8;
};
/** Systole (contraction) : environ le premier tiers du battement. */
const isSys = (u: number) => u < 1 / 3;

type Chart = {x: number; y: number; w: number; h: number; lo: number; hi: number};
const yOf = (c: Chart, v: number) => Math.round(c.y + c.h - ((v - c.lo) / (c.hi - c.lo)) * c.h);

/** Graphique : cadre, repères 120 / 80, courbe (`beats` battements, défile si `scroll`), zones systole / diastole (`phases`). */
const chart = (g: Px, f: number, c: Chart, o: {beats?: number; scroll?: boolean; phases?: number; refs?: boolean} = {}) => {
	const beats = o.beats ?? 2;
	g.rect(c.x, c.y, c.w, c.h, PX.panel);
	g.box(c.x - 1, c.y - 1, c.w + 2, c.h + 2, PX.line);
	for (let v = Math.ceil(c.lo / 10) * 10; v <= c.hi; v += 10) for (let x = c.x; x < c.x + c.w; x += 4) g.set(x, yOf(c, v), mixHex(PX.panel, PX.line, 0.5));
	const off = o.scroll ? f / P : 0;
	let prev: [number, number] | null = null;
	for (let i = 0; i < c.w; i++) {
		const u = (((i / c.w) * beats + off) % 1 + 1) % 1;
		const y = yOf(c, wave(u));
		if (o.phases) {
			const col = isSys(u) ? PX.pink : PX.blue;
			for (let yy = y + 1; yy < c.y + c.h; yy++) if ((yy + i) % 2 === 0) g.set(c.x + i, yy, mixHex(PX.panel, col, 0.45 * o.phases));
		}
		if (prev) {
			g.line(prev[0], prev[1], c.x + i, y, PX.red);
			g.line(prev[0], prev[1] + 1, c.x + i, y + 1, PX.red);
		}
		prev = [c.x + i, y];
	}
	if (o.refs !== false)
		for (const v of [120, 80]) {
			for (let x = c.x; x < c.x + c.w; x += 3) g.set(x, yOf(c, v), PX.text);
			g.textS(String(v), c.x + 2, yOf(c, v) - (v === 120 ? 10 : -3), PX.text);
		}
};
/** Ligne horizontale de la PAM (pleine) avec son étiquette. */
const meanLine = (g: Px, c: Chart, v: number, text: string, col: string = PX.pink, dash = false) => {
	const y = yOf(c, v);
	for (let x = c.x; x < c.x + c.w; x++) if (!dash || x % 4 < 2) g.rect(x, y - 1, 1, 2, col);
	const w = text.length * 8 + 6;
	g.rect(c.x + c.w - w - 2, y - 13, w, 11, PX.panel);
	g.box(c.x + c.w - w - 2, y - 13, w, 11, col);
	g.textS(text, c.x + c.w - w + 1, y - 11, col);
};

/* ═══════════════════════════════ LE SCOPE ═══════════════════════════════ */

const SCOPE: Chart = {x: 20, y: 64, w: 140, h: 66, lo: 60, hi: 130};
/** Scope de soins (vraies couleurs d'écran sombre) : courbe qui défile, « PNI mmHg », 120/80 et la PAM entre parenthèses. */
const scope = (g: Px, f: number, mean: number, hot = false) => {
	g.rect(10, 44, 160, 160, '#3A3F4A');
	g.box(10, 44, 160, 160, '#1E2128');
	g.rect(14, 48, 152, 146, '#0E1418');
	g.textS('PA', 20, 52, PX.red);
	g.textS('mmHg', 132, 52, PX.text);
	const c = SCOPE;
	for (let v = 70; v <= 130; v += 20) for (let x = c.x; x < c.x + c.w; x += 4) g.set(x, yOf(c, v), '#22303A');
	let prev: [number, number] | null = null;
	const head = Math.floor(((f % (P * 3)) / (P * 3)) * c.w); // le tracé s'écrit, l'ancien s'efface juste devant
	for (let i = 0; i < c.w; i++) {
		if (i > head && i < head + 6) {
			prev = null;
			continue;
		}
		const y = yOf(c, wave(((i / c.w) * 3) % 1));
		if (prev) g.line(prev[0], prev[1], c.x + i, y, PX.red);
		prev = [c.x + i, y];
	}
	g.textS('120/80', 24, 146, PX.red, 16);
	if (mean > 0) {
		const t = `(${mean})`;
		if (hot) g.rect(100, 164, t.length * 16 + 4, 22, PX.pink);
		g.textS(t, 102, 168, hot ? PX.bg : PX.red, 16);
	}
};

/* ═══════════════════════════════ LE CORPS ET LA JAUGE ═══════════════════════════════ */

const GAUGE = {x: 154, y: 64, h: 190, lo: 40, hi: 130};
const gy = (v: number) => Math.round(GAUGE.y + GAUGE.h - ((v - GAUGE.lo) / (GAUGE.hi - GAUGE.lo)) * GAUGE.h);
/** Jauge verticale de la PAM : zone normale 70 – 105 (bleu), seuil 65 (rose), curseur sur la valeur. */
const gauge = (g: Px, f: number, v: number, normal: boolean) => {
	const {x, y, h} = GAUGE;
	g.rect(x - 1, y - 1, 18, h + 2, PX.line);
	g.rect(x, y, 16, h, PX.panel);
	if (normal) g.rect(x + 2, gy(105), 12, gy(70) - gy(105), PX.blue);
	g.rect(x + 2, gy(65), 12, gy(GAUGE.lo) - gy(65), mixHex(PX.panel, PX.pink, 0.45));
	const blink = v < 65 && Math.floor(f / 4) % 2;
	g.rect(x - 4, gy(65), 24, 2, blink ? PX.text : PX.pink);
	if (Math.abs(v - 65) > 12) g.textS('65', x - 4, gy(65) + 4, PX.pink);
	const cy = gy(v);
	for (let i = 0; i < 5; i++) g.rect(x - 8 + i, cy - 4 + i, 1, 9 - 2 * i, v < 65 ? PX.pink : PX.text);
	const t = String(Math.round(v));
	g.rect(x - 10 - t.length * 8, cy - 5, t.length * 8 + 4, 11, PX.panel);
	g.textS(t, x - 8 - t.length * 8, cy - 3, v < 65 ? PX.pink : PX.text);
};
const ORG: B.BodyPart[] = ['nerveux', 'coeur', 'urinaire'];
/** Corps avec ses organes ; `starved` = ils manquent de sang (éteints, petites alertes roses qui clignotent). */
const body = (g: Px, f: number, starved: number) => {
	B.drawOrganism(g, f, starved > 0.5 ? [] : null);
	if (starved > 0.5 && Math.floor(f / 5) % 2)
		for (const [x, y] of [B.BODY_P.nerveux, B.BODY_P.coeur, [90, 148] as [number, number]]) {
			g.ring(x, y, 9, PX.pink);
			g.ring(x, y, 10, PX.pink);
		}
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */

const hookDraw = (g: Px, f: number) => scope(g, f, f >= at('intro', 'quatre-vingt-treize') - 3 ? 93 : 0, f >= at('intro', 'quatre-vingt-treize') - 3);

export const Hook: React.FC = () => {
	const CENT = at('intro', 'cent', 2);
	const FAUX = at('intro', 'faux');
	const NINETY3 = at('intro', 'quatre-vingt-treize');
	const SOUS = at('intro', 'sous');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: SOUS, shot: 1},
	];
	return (
		<ShotScene
			n={0}
			total={TOTAL}
			tag="LA PAM"
			shots={[{draw: hookDraw}, {tag: 'SOUS 65', draw: (g, f) => body(g, f, f >= SOUS + 10 ? 1 : 0)}]}
			beats={beats}
			hud={(g, f) => {
				if (f < SOUS - 4) {
					if (f < NINETY3 - 3) pxBubble(g, 'PRESSION MOYENNE', '120/80 = ?', Infinity, 216, 13);
					if (f >= CENT - 4) {
						g.rect(14, 252, 152, 24, PX.panel);
						g.box(14, 252, 152, 24, PX.line);
						g.textS('(120+80)/2 =', 20, 260, PX.text);
						g.textS('100 ?', 120, 256, PX.text, 8);
						if (f >= FAUX - 2) pxCross(g, 18, 254, 162, 274, Math.min(1, (f - FAUX + 2) / 4));
					}
					if (f >= NINETY3 - 3) banner(g, 'PAM = 93', 216);
				} else gauge(g, f, 93 - 33 * ramp(f, SOUS, SOUS + 16), true);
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

/* ═══════════════════════════════ 1 · LA DÉFINITION ═══════════════════════════════ */

const ART_Y = 108;
/** Le cœur pousse le sang dans l'artère jusqu'à un organe ; le sang avance toujours, plus vite à chaque battement. */
const arteryShot = (g: Px, f: number) => {
	const b = B.beat(f);
	// organe (rein, vraies couleurs de manuel) avec ses petits vaisseaux
	for (let y = 70; y < 150; y++)
		for (let x = 128; x < 176; x++) {
			const d = ((x - 152) / 22) ** 2 + ((y - 110) / 38) ** 2;
			const notch = ((x - 130) / 8) ** 2 + ((y - 110) / 10) ** 2 <= 1;
			if (d <= 1 && !notch) g.set(x, y, d > 0.85 ? '#5A1E16' : (x * 3 + y * 5) % 11 === 0 ? '#C0665A' : '#A0453B');
		}
	// artère : paroi qui se dilate à la systole, globules qui avancent sans jamais s'arrêter
	const r = 11 + Math.round(b * 2);
	for (let x = 44; x < 136; x++) {
		g.rect(x, ART_Y - r - 2, 1, 2 * r + 5, '#8E1525');
		g.rect(x, ART_Y - r, 1, 2 * r + 1, '#C9545E');
		g.rect(x, ART_Y - r + 3, 1, 2 * r - 5, '#5A1822');
	}
	let s = 0;
	for (let k = 0; k < f; k += 2.5) s += 0.6 + 2.2 * B.beat(k);
	for (let i = 0; i < 14; i++) {
		const x = 46 + (((i * 13 + s) % 92) + 92) % 92;
		const y = ART_Y + Math.round(Math.sin(i * 2.3) * (r - 6));
		g.disk(x, y, 2.6, PX.red);
		g.set(x, y, '#8E1525');
	}
	// capillaires dans l'organe
	for (const dy of [-16, 0, 16]) thick(g, 134, 110, 160, 110 + dy * 1.6, 0.5, '#E0525C');
	B.drawHeart(g, f, {x: 30 - 96 * 0.32, y: 108 - 160 * 0.32, k: 0.32});
};
const DEF_C: Chart = {x: 14, y: 176, w: 152, h: 96, lo: 60, hi: 130};

export const Definition: React.FC = () => {
	const t = (w: string) => at('definition', w);
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: t('pousse'), shot: 0, labels: [{t: t('pousse'), text: 'LE SANG\nPOUSSÉ', a: [96, ART_Y], b: [60, 40]}]},
		{t: t('organes'), shot: 0, labels: [{t: t('organes'), text: 'ORGANE', a: [152, 80], b: [110, 40]}]},
	];
	return (
		<ShotScene
			n={1}
			total={TOTAL}
			tag="1 C'EST QUOI"
			shots={[
				{
					draw: (g, f) => {
						arteryShot(g, f);
						chart(g, f, DEF_C, {scroll: true});
						if (f >= t('pam') - 3) meanLine(g, DEF_C, 93, 'PAM 93');
						// un battement entier encadré
						if (f >= t('battement') - 3) {
							const x0 = DEF_C.x + Math.round(DEF_C.w / 2 - (((f / P) % 1) * DEF_C.w) / 2);
							const xs = ((x0 - DEF_C.x) % (DEF_C.w / 2) + DEF_C.w / 2) % (DEF_C.w / 2) + DEF_C.x;
							g.box(xs, DEF_C.y + 2, DEF_C.w / 2, DEF_C.h - 4, PX.text);
							g.textS('1 BATTEMENT', xs + 2, DEF_C.y + DEF_C.h - 12, PX.text);
						}
					},
				},
			]}
			beats={beats}
		>
			<Note at={t('pousse') - 4} y={NOTE_Y} size={44}>
				la pression qui nourrit les organes
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 2 · POURQUOI PAS 100 ═══════════════════════════════ */

const WHY_C: Chart = {x: 14, y: 200, w: 152, h: 80, lo: 60, hi: 130};
const BAR = {x: 14, y: 168, w: 152, h: 16};
/** Image « du cœur » : il se contracte pendant le premier tiers du battement, puis se relâche. */
const heartF = (f: number) => {
	const u = (f % P) / P;
	return u < 1 / 3 ? 4.5 * Math.PI * (u * 3) : 4.5 * Math.PI * 1.5;
};

export const Pourquoi: React.FC = () => {
	const t = (w: string) => at('pourquoi', w);
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: t('contracte'), shot: 0, labels: [{t: t('contracte'), text: 'SYSTOLE\n1/3', a: [BAR.x + 25, BAR.y + 8], b: [8, 128]}]},
		{t: t('diastole'), shot: 0, labels: [{t: t('diastole'), text: 'DIASTOLE\n2/3', a: [BAR.x + 100, BAR.y + 8], b: [100, 128]}]},
		{t: t('proche'), shot: 0},
	];
	return (
		<ShotScene
			n={2}
			total={TOTAL}
			tag="2 POURQUOI"
			shots={[
				{
					draw: (g, f) => {
						B.drawHeart(g, heartF(f), {x: 90 - 96 * 0.62, y: 96 - 160 * 0.62, k: 0.62});
						const u = (f % P) / P;
						// le battement en barre : 1/3 systole (rose), 2/3 diastole (bleu), curseur qui avance
						const k = ramp(f, t('contracte') - 10, t('contracte'));
						g.rect(BAR.x, BAR.y, BAR.w, BAR.h, PX.panel);
						g.rect(BAR.x, BAR.y, Math.round(BAR.w / 3), BAR.h, mixHex(PX.panel, PX.pink, k));
						g.rect(BAR.x + Math.round(BAR.w / 3), BAR.y, BAR.w - Math.round(BAR.w / 3), BAR.h, mixHex(PX.panel, PX.blue, ramp(f, t('diastole') - 6, t('diastole') + 2)));
						g.box(BAR.x, BAR.y, BAR.w, BAR.h, PX.text);
						g.rect(BAR.x + Math.round(u * BAR.w), BAR.y - 3, 2, BAR.h + 6, PX.text);
						if (f < t('contracte') - 2 || f >= t('proche') - 4) g.textS(isSys(u) ? 'CONTRACTION' : 'RELÂCHEMENT', 46, 152, isSys(u) ? PX.pink : PX.sky);
						chart(g, f, WHY_C, {beats: 2, phases: ramp(f, t('contracte') - 6, t('contracte') + 6)});
						// la moyenne « à l'œil » (100) puis la vraie, plus près de 80
						if (f >= t('cent') - 3 && f < t('proche') - 3) meanLine(g, WHY_C, 100, '100 ?', PX.text, true);
						if (f >= t('proche') - 3) {
							const v = 100 - 7 * ramp(f, t('proche') - 3, t('proche') + 9);
							meanLine(g, WHY_C, v, `PAM ${Math.round(v)}`);
						}
					},
				},
			]}
			beats={beats}
		>
			<Note at={t('tiers') - 4} y={NOTE_Y} size={44}>
				le cœur se relâche 2/3 du temps
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 3 · LE CALCUL ═══════════════════════════════ */

const CAL_C: Chart = {x: 14, y: 44, w: 130, h: 120, lo: 70, hi: 130};
const typed = (g: Px, f: number, t0: number, s: string, x: number, y: number, col: string = PX.text, size: 8 | 16 = 8) => {
	if (f < t0 - 2) return;
	g.textS(s.slice(0, Math.max(0, Math.floor((f - t0 + 2) * 1.2))), x, y, col, size);
};

export const Calcul: React.FC = () => {
	const t = (w: string) => at('calcul', w);
	const TROIS = at('calcul', 'trois', 2);
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: t('diastolique'), shot: 0, labels: [{t: t('diastolique'), text: 'PAD 80', a: [CAL_C.x + 30, yOf(CAL_C, 80)], b: [40, 172]}]},
		{t: t('systolique'), shot: 0, labels: [{t: t('systolique'), text: 'PAS 120', a: [CAL_C.x + 12, yOf(CAL_C, 120)], b: [60, 30]}]},
		{t: t('quatre-vingts'), shot: 0},
		{t: t('scope'), shot: 1, labels: [{t: t('scope') + 6, text: 'LA PAM', a: [150, 176], b: [104, 214]}]},
	];
	return (
		<ShotScene
			n={3}
			total={TOTAL}
			tag="3 LE CALCUL"
			shots={[
				{
					draw: (g, f) => {
						chart(g, f, CAL_C, {beats: 2, refs: true});
						// l'écart de 40 (accolade à droite), coupé en trois ; le premier tiers en rose
						const bx = CAL_C.x + CAL_C.w + 6;
						if (f >= t("l'ecart") - 3) {
							g.rect(bx, yOf(CAL_C, 120), 2, yOf(CAL_C, 80) - yOf(CAL_C, 120), PX.text);
							g.rect(bx - 3, yOf(CAL_C, 120), 5, 1, PX.text);
							g.rect(bx - 3, yOf(CAL_C, 80), 5, 1, PX.text);
							g.textS('40', bx + 4, yOf(CAL_C, 100) - 3, PX.text);
						}
						if (f >= t('tiers') - 3)
							for (let i = 1; i < 3; i++) g.rect(bx - 4, yOf(CAL_C, 80 + (40 * i) / 3), 8, 1, PX.text);
						if (f >= TROIS - 3) {
							g.rect(bx - 1, yOf(CAL_C, 80 + 40 / 3), 4, yOf(CAL_C, 80) - yOf(CAL_C, 80 + 40 / 3), PX.pink);
							meanLine(g, {...CAL_C, w: CAL_C.w - 2}, 93, 'PAM 93');
						}
						// la formule, puis le calcul pas à pas
						g.rect(8, 186, 164, 92, PX.panel);
						g.box(8, 186, 164, 92, PX.line);
						typed(g, f, t('ajoute'), 'PAM = PAD +', 14, 194);
						typed(g, f, t('ajoute') + 12, '(PAS - PAD) / 3', 14, 206);
						typed(g, f, t('quatre-vingts'), '= 80 + 40 / 3', 14, 224);
						typed(g, f, TROIS, '= 80 + 13', 14, 236);
						if (f >= t('fait') - 2) {
							g.rect(14, 252, 70, 20, PX.pink);
							g.textS('= 93', 16, 255, PX.bg, 16);
						}
					},
				},
				{draw: (g, f) => scope(g, f, 93, f >= t('parentheses') - 3)},
			]}
			beats={beats}
		>
			<Note at={t('ajoute') - 4} to={t('scope') - 6} y={NOTE_Y} size={44}>
				PAD + 1/3 de l’écart
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ 4 · LE SEUIL ═══════════════════════════════ */

export const Seuil: React.FC = () => {
	const t = (w: string) => at('seuil', w);
	const DOWN = t('dessous');
	const cerv = {t: t('cerveau'), text: 'CERVEAU', a: B.BODY_P.nerveux, b: [6, 40] as [number, number]};
	const coeur = {t: t('cœur'), text: 'CŒUR', a: B.BODY_P.coeur, b: [4, 96] as [number, number]};
	const reins = {t: t('reins'), text: 'REINS', a: [80, 148] as [number, number], b: [4, 200] as [number, number]};
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: t('cerveau'), shot: 0, labels: [cerv]},
		{t: t('cœur'), shot: 0, labels: [cerv, coeur]},
		{t: t('reins'), shot: 0, labels: [cerv, coeur, reins]},
		{t: t('previent'), shot: 0, banner: 'ON PRÉVIENT LE MÉDECIN'},
	];
	return (
		<ShotScene
			n={4}
			total={TOTAL}
			tag="4 LE SEUIL"
			shots={[{draw: (g, f) => body(g, f, f >= DOWN + 10 ? 1 : 0)}]}
			beats={beats}
			hud={(g, f) => gauge(g, f, 93 - 33 * ramp(f, DOWN, DOWN + 18), f >= t('normale') - 3)}
		>
			<Note at={t('normale') - 4} to={DOWN - 6} y={NOTE_Y} size={44}>
				normale : 70 – 105 mmHg
			</Note>
			<Note at={DOWN - 2} y={NOTE_Y} size={44} tone={LPI.pink}>
				sous 65 mmHg : danger
			</Note>
		</ShotScene>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */

export const Fin: React.FC = () => {
	const t = (w: string) => at('fin', w);
	const UP = t('au-dessus');
	const beats: ShotBeat<string>[] = [
		{t: 0, shot: 0},
		{t: UP, shot: 1},
		{t: t('nourris'), shot: 1, banner: 'PAM > 65'},
	];
	return (
		<AbsoluteFill>
			<ShotScene
				n={4}
				total={TOTAL}
				tag="À RETENIR"
				shots={[{draw: (g, f) => scope(g, f, 93, true)}, {draw: (g, f) => body(g, f, 0)}]}
				beats={beats}
				hud={(g, f) => {
					if (f >= UP - 4) gauge(g, f, 60 + 33 * ramp(f, UP, UP + 18), true);
				}}
			/>
		</AbsoluteFill>
	);
};

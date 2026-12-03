// « Le tube jaune : sodium, potassium, chlore » (n° 83, série courte du tube jaune, vidéo 6 ; directives Instagram ; version
// courte de la partie ionogramme de la n° 63, mêmes normes : tableau du propriétaire). Accroche : un potassium de travers
// peut arrêter un cœur. 1 · sodium (l'eau autour des cellules ; 133 – 150 mmol/L ; haut : cellules déshydratées ; bas :
// cellules qui gonflent, cerveau) ; 2 · potassium (dans les cellules, fait battre le cœur ; 3,5 – 5 ; garrot trop long /
// tube hémolysé = faux potassium haut) ; 3 · chlore (suit le sodium, équilibre acide / base ; 95 – 105).
// Sources : tableau du propriétaire (n° 63) ; CLSI GP41 (hémolyse, garrot > 1 min : pseudo-hyperkaliémie).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {EcgMonitor} from '../../brand/arrest';
import {Live} from '../../brand/bold';
import {LabFin, LabNotion, NextTitle} from '../../brand/labshort';
import {LPI} from '../../brand/theme';
import {CAP, Ion} from '../../brand/tubes';
import {clamp} from '../../brand/ui';
import {CellMap} from '../tube-jaune/Scenes';
import {AbsoluteFill} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {camAt, CamK, shadeScan, toScreen} from '../../brand/pixelcam';
import {HEART_PT, heartInside, ION_C, MYO_PT} from '../../brand/pixelheart';
import {torsoOutside} from '../../brand/pixelliver';
import {banner, label, NOTE_Y, ramp} from '../../brand/pixelshow';
import {at} from './timeline';

const S = {cap: CAP.gel, label: 'LE TUBE JAUNE · LES IONS 1/2', total: 3};

/*
 * Accroche v2 (3 décembre 2026, demandée : « refais la 83 avec le nouveau style, que le début accroche ») : monde pixel +
 * caméra fluide (`pixelcam.tsx`, `pixelheart.tsx`). Image 0 : le torse et un moniteur qui bat (72), bulle « LE TUBE JAUNE ·
 * LES IONS ? » ; 0,5 s puis le scan descend pendant que la caméra s'approche du cœur, qui bat ; « arrêter » : le tracé
 * devient plat, le cœur s'arrête, flash rose + secousse, bandeau ARRÊT ! ; « cœur » : plongée dans le muscle cardiaque
 * jusqu'aux cellules, les ions apparaissent (Na⁺ bleu et Cl⁻ vert autour, K⁺ rose dedans) ; « trois » : les 3 ions ;
 * « tube jaune » : le tube se remplit ; « tu les connais ? » : recul sur le cœur, qui repart. L'ancienne accroche est dans git.
 */
const ION_LIST: [string, string][] = [['NA+ SODIUM', ION_C.na], ['K+ POTASSIUM', ION_C.k], ['CL- CHLORE', ION_C.cl]];

export const Hook: React.FC = () => {
	const ARR = at('intro', 'arrêter');
	const COEUR = at('intro', 'cœur.');
	const TUBE = at('intro', 'tube');
	const IONO = at('intro', "l'ionogramme");
	const TROIS = at('intro', 'trois');
	const TU = at('intro', 'tu');
	const STOP = ARR + 4;
	const SCAN = 15;
	const SCAN_END = SCAN + 48;
	const keys: CamK[] = [
		{at: 0, x: 0, y: 44, s: 0.54},
		{at: SCAN, x: HEART_PT[0], y: HEART_PT[1], s: 1.5, dur: 40},
		{at: COEUR - 6, x: MYO_PT[0], y: MYO_PT[1], s: 16, dur: 28},
		{at: TUBE - 4, x: MYO_PT[0] + 0.5, y: MYO_PT[1] + 0.3, s: 22, dur: 40},
		{at: TU - 8, x: HEART_PT[0], y: HEART_PT[1], s: 1.5, dur: 24},
	];
	const scan = (f: number) => ramp(f, SCAN, SCAN_END);
	// le cœur bat (≈ 72 / min), s'arrête sur « arrêter », repart sur « tu les connais ? »
	const alive = (f: number) => f < STOP || f >= TU;
	const beat = (f: number) => (alive(f) ? Math.pow(Math.max(0, Math.sin((f / 25) * Math.PI * 2)), 3) : 0);
	const ions = (f: number) => ramp(f, TUBE - 4, IONO);
	const fill = (f: number) => ramp(f, TUBE + 6, IONO + 16);
	// tracé ECG du moniteur (bas de l'écran)
	const ecg = (g: Px, f: number) => {
		const x0 = 8, y0 = 250, w = 164, h = 30;
		const dead = !alive(f);
		g.rect(x0, y0, w, h, PX.panel);
		g.box(x0, y0, w, h, dead && Math.floor(f / 6) % 2 === 0 ? PX.pink : PX.line);
		const mid = y0 + 18;
		let prev = mid;
		for (let i = 0; i < w - 40; i++) {
			const t = f * 2 - (w - 40 - i);
			const ft = Math.floor(t / 2);
			const flat = ft >= STOP && ft < TU;
			const ph = ((t % 50) + 50) % 50;
			let v = 0;
			if (!flat) v = ph > 20 && ph < 22 ? 11 : ph >= 22 && ph < 24 ? -5 : ph > 30 && ph < 36 ? 2 : 0;
			const y = mid - v;
			g.line(x0 + 3 + i, prev, x0 + 3 + i, y, flat ? PX.pink : '#7CC24A');
			prev = y;
		}
		g.textS(dead ? '0' : '72', x0 + w - 30, y0 + 6, dead ? PX.pink : '#7CC24A', 16);
	};
	return (
		<AbsoluteFill>
			<Live
				render={(fr) => {
					const k = fr >= STOP && fr < STOP + 10 ? (STOP + 10 - fr) / 10 : 0;
					return (
						<AbsoluteFill style={{transform: `translate(${Math.sin(fr * 2.3) * 22 * k}px, ${Math.cos(fr * 1.7) * 16 * k}px)`}}>
							<PixelFull
								scan={false}
								fluid
								hud={(g, f) => {
									const c = camAt(keys, f);
									if (f < STOP) pxBubble(g, 'LE TUBE JAUNE', 'LES IONS ?', Infinity, 30, 13);
									else if (f >= TU - 4) pxBubble(g, 'TU LES', 'CONNAIS ?', Infinity, 30, 13);
									else if (f < COEUR + 10) banner(g, 'ARRET !', 36);
									else pxTag(g, 'LE COEUR');
									pxCounter(g, 0, 3);
									// réticule sur le cœur (dehors)
									if (f < SCAN) {
										const [rx, ry] = toScreen(c, ...HEART_PT);
										const r = 10 + 2 * Math.sin(f * 0.25);
										g.ring(rx, ry, r, PX.pink);
										for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.line(rx + dx * (r - 4), ry + dy * (r - 4), rx + dx * (r + 4), ry + dy * (r + 4), PX.pink);
									}
									if (f >= COEUR + 4 && f < TUBE - 6) label(g, f, COEUR + 4, TUBE - 6, 'SES CELLULES', 60, 200, ...toScreen(c, MYO_PT[0], MYO_PT[1]), PX.text);
									if (f >= IONO - 4 && f < TROIS) label(g, f, IONO - 4, TROIS, 'DES IONS', 60, 200, ...toScreen(c, MYO_PT[0] + 0.5, MYO_PT[1] + 0.3), PX.pink);
									// les 3 ions
									if (f >= TROIS - 2 && f < TU - 2)
										ION_LIST.forEach(([name, col], i) => {
											if (f < TROIS - 2 + i * 4) return;
											const y = 70 + i * 13;
											g.rect(62, y - 2, 110, 12, PX.panel);
											g.rect(65, y + 1, 6, 6, col);
											g.textS(name, 75, y, PX.text);
										});
									// le tube jaune qui se remplit d'ions
									if (f >= TUBE - 6 && f < TU - 8) {
										const kk = ramp(f, TUBE - 6, TUBE + 6);
										const x = 146 + Math.round((1 - kk) * 40);
										g.rect(x, 126, 22, 10, '#E2B007');
										g.box(x, 126, 22, 10, PX.panel);
										g.rect(x + 2, 136, 18, 70, '#EEF3FA');
										g.box(x + 2, 136, 18, 70, PX.panel);
										g.rect(x + 3, 170, 16, 8, '#F4F0E0');
										g.rect(x + 3, 178, 16, 27, '#8E1B2E');
										g.rect(x + 3, 146, 16, 24, '#F3D98A');
										if (kk >= 1) g.textS('TUBE', x - 2, 210, PX.text), g.textS('JAUNE', x - 8, 220, '#F5D76E');
										const n = Math.round(27 * fill(f));
										for (let i = 0; i < n; i++) g.rect(x + 4 + ((i * 7) % 13), 148 + ((i * 11) % 20), 2, 2, ION_LIST[i % 3][1]);
									}
									ecg(g, f);
									// flash rose à l'arrêt
									if (f >= STOP && f < STOP + 3) for (let yy = 0; yy < 320; yy += 2) g.line(0, yy, 179, yy, PX.pink);
								}}
								draw={(g, f) => {
									const c = camAt(keys, f);
									const inside = heartInside({f, s: c.s, flow: alive(f) ? f * 0.5 : STOP * 0.5, beat: beat(f), ions: ions(f), gap: alive(f) ? 2.6 : 3.4});
									shadeScan(g, c, torsoOutside(), inside, scan(f));
								}}
							/>
						</AbsoluteFill>
					);
				}}
			/>
			<Note at={ARR - 2} to={COEUR + 10} y={NOTE_Y} size={46} tone={LPI.pink}>
				un potassium de travers…
			</Note>
			<Note at={TROIS - 2} y={NOTE_Y} size={46}>
				3 ions dans le tube jaune
			</Note>
		</AbsoluteFill>
	);
};

export const Sodium: React.FC = () => {
	const frame = useCurrentFrame();
	const UN = at('sodium', 'un');
	const GARD = at('sodium', 'gardien');
	const NORME = at('sodium', 'norme');
	const HAUT = at('sodium', 'haut,');
	const BAS = at('sodium', 'bas,');
	const CERV = at('sodium', 'cerveau.');
	const swell = frame < HAUT - 4 ? 1 : frame < BAS - 4 ? interpolate(frame, [HAUT - 4, HAUT + 10], [1, 0.75], clamp) : interpolate(frame, [BAS - 4, BAS + 12], [0.75, 1.3], clamp);
	return (
		<LabNotion
			series={S}
			steps={[[UN, 1]]}
			title={'Le *sodium*'}
			titleAt={UN}
			explain={{text: "le gardien de l'eau, autour des cellules", at: GARD - 4}}
			art={{at: GARD, node: <Live render={(f) => <CellMap out={['Na⁺', 'Na⁺', 'Na⁺', 'Na⁺', 'Na⁺']} swell={swell} labels={0} flow={f >= BAS ? 1 : 0} w={500} />} />}}
			artY={790}
			norm={{rows: [['', '133 – 150 mmol/L']], at: NORME - 4, y: 1140}}
			chips={[
				{label: 'trop haut : cellules déshydratées', at: HAUT - 2},
				{label: "trop bas : elles gonflent d'eau", at: BAS - 2, tone: LPI.pink},
			]}
			note={{text: 'même dans le cerveau', at: CERV - 6, size: 36}}
			punches={[GARD + 1, NORME + 1, HAUT + 1, BAS + 1, CERV + 1]}
		/>
	);
};

export const Potassium: React.FC = () => {
	const DEUX = at('potassium', 'deux');
	const INT = at('potassium', "l'intérieur");
	const BATTRE = at('potassium', 'battre');
	const ETROITE = at('potassium', 'étroite');
	const DEREG = at('potassium', 'dérégler.');
	const GARROT = at('potassium', 'garrot');
	const ABIME = at('potassium', 'abîmé,');
	const TORT = at('potassium', 'tort.');
	return (
		<LabNotion
			series={S}
			steps={[[0, 1], [DEUX, 2]]}
			title={'Le *potassium*'}
			titleAt={DEUX}
			pink
			explain={{text: 'surtout dans les cellules', at: INT - 4}}
			art={{at: BATTRE - 4, node: <Live render={(f) => <EcgMonitor width={620} height={250} rhythm={(t) => (t < DEREG - 4 ? 'sinus' : 'fv')} readout={f < DEREG - 4 ? '72' : '?'} alert={f >= DEREG - 4 && f < GARROT ? 1 : 0} />} />}}
			norm={{rows: [['', '3,5 – 5 mmol/L']], at: ETROITE - 2}}
			chips={[
				{label: 'trop haut ou trop bas : le cœur se dérègle', at: DEREG - 8, tone: LPI.navy},
				{label: 'garrot trop long, tube hémolysé', at: GARROT - 2},
				{label: 'faux potassium haut', at: TORT - 6, tone: LPI.pink},
			]}
			punches={[INT + 1, BATTRE + 1, ETROITE + 1, DEREG + 1, GARROT + 1, TORT + 1]}
			sfx={[{name: 'buzz', at: DEREG}]}
		/>
	);
};

export const Chlore: React.FC = () => {
	const TROIS = at('chlore', 'trois');
	const CHLO = at('chlore', 'chlorure.');
	const SUIT = at('chlore', 'suit');
	const EQUI = at('chlore', "l'équilibre");
	const NORME = at('chlore', 'norme');
	return (
		<LabNotion
			series={S}
			steps={[[0, 2], [TROIS, 3]]}
			title={'Le *chlore*'}
			titleAt={TROIS}
			explain={{text: 'aussi appelé chlorure (Cl⁻)', at: CHLO - 6}}
			art={{
				at: SUIT - 4,
				node: (
					<Live
						render={(f) => (
							<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
								<Ion label="Na⁺" size={150} tone={LPI.pink} />
								<div style={{fontSize: 70, fontWeight: 900, color: LPI.navy, transform: `translateX(${6 * Math.sin(f / 4)}px)`}}>→</div>
								<Ion label="Cl⁻" size={150} tone={LPI.sky} />
							</div>
						)}
					/>
				),
			}}
			norm={{rows: [['', '95 – 105 mmol/L']], at: NORME - 4}}
			chips={[
				{label: 'il suit le sodium', at: SUIT},
				{label: 'équilibre acide / base', at: EQUI - 2, tone: LPI.pink},
			]}
			punches={[CHLO + 1, SUIT + 1, EQUI + 1, NORME + 1]}
		/>
	);
};

export const Fin: React.FC = () => {
	const NA = at('fin', 'sodium,');
	const K = at('fin', 'potassium,');
	const CL = at('fin', 'chlore');
	const IONO = at('fin', "l'ionogramme.");
	const PROCH = at('fin', 'prochaine');
	const CA = at('fin', 'calcium,');
	return (
		<LabFin
			series={S}
			title={'Les *ions* · 1/2'}
			pink
			rows={[
				{t: NA, title: 'sodium Na⁺', sub: '133 – 150 mmol/L'},
				{t: K, title: 'potassium K⁺', sub: '3,5 – 5 · attention au garrot'},
				{t: CL, title: 'chlore Cl⁻', sub: '95 – 105 mmol/L'},
			]}
			check={IONO}
			next={{at: PROCH, artAt: CA, children: <NextTitle pre="le " hot="calcium" post=", le phosphore, le magnésium…" />}}
		/>
	);
};

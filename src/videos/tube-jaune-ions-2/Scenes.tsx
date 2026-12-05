// « Le tube jaune : calcium, phosphore, magnésium, bicarbonates » (n° 84, série courte du tube jaune, vidéo 7 ; directives
// Instagram ; version courte de la n° 63, mêmes normes : tableau du propriétaire). 1 · calcium (os, muscles, cœur ;
// 2,2 – 2,6 mmol/L ; bas : fourmillements, crampes) ; 2 · phosphore (partenaire du calcium ; 0,8 – 1,3 ; monte si les reins
// filtrent mal) ; 3 · magnésium (nerfs, muscles, cœur ; 0,75 – 1 ; bas : crampes, potassium qui ne remonte pas) ;
// 4 · bicarbonates (tampon de l'acidité ; 22 – 30 ; bas : acidose, ex. acidocétose diabétique).
// Sources : tableau du propriétaire (n° 63) ; hypomagnésémie et hypokaliémie réfractaire (recommandations de réanimation).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Live} from '../../brand/bold';
import {KidneysIcon} from '../../brand/diabetes';
import {BoneIcon} from '../../brand/labart';
import {IconDot, LabFin, LabHook, LabNotion, NextTitle} from '../../brand/labshort';
import {MuscleArm} from '../../brand/renal';
import {LPI} from '../../brand/theme';
import {CAP, Ion} from '../../brand/tubes';
import {clamp} from '../../brand/ui';
import {Seesaw} from '../tube-jaune/Scenes';
import {AbsoluteFill} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {camAt, CamK, shadeScan, toScreen} from '../../brand/pixelcam';
import {ARM_PT, ARM_VIEW, armOutside, ION4, MUSCLE_PT, muscleInside} from '../../brand/pixelmuscle';
import {banner, label, NOTE_Y, ramp} from '../../brand/pixelshow';
import {at} from './timeline';

const S = {cap: CAP.gel, label: 'LE TUBE JAUNE · LES IONS 2/2', total: 4};

/*
 * Accroche v2 (5 décembre 2026, demandée : « anime une crampe, nouvelle voix, puis pose l'objectif de la vidéo ») : monde
 * pixel + caméra fluide (`pixelcam.tsx`, `pixelmuscle.tsx`). Image 0 : le bras qui soulève un haltère, bulle « OHH… UNE
 * CRAMPE ? » ; « crampe » : le biceps se noue (boule qui rougit et tremble), éclairs de douleur, l'haltère tombe ;
 * « Et si c'était un ion qui manque » : le scan descend, la caméra plonge dans le biceps jusqu'aux fibres crispées ; les
 * ions flottent entre les fibres, le magnésium manque ; les 4 ions s'inscrivent au mot ; « on décode ces quatre ions du
 * tube jaune » : le tube se remplit, recul sur le bras qui se détend. L'ancienne accroche est dans git.
 */
const ION_ROWS: [string, string, keyof typeof ION4][] = [
	['CA', 'CALCIUM', 'ca'],
	['P', 'PHOSPHORE', 'p'],
	['MG', 'MAGNESIUM', 'mg'],
	['HCO3', 'BICARB.', 'hco3'],
];

/** éclair de douleur en zigzag */
const bolt = (g: Px, x: number, y: number, dx: number, dy: number, len: number, col: string) => {
	let px = x;
	let py = y;
	for (let i = 1; i <= 4; i++) {
		const k = (i / 4) * len;
		const side = (i % 2 === 0 ? 1 : -1) * 3;
		const nx = Math.round(x + dx * k - dy * side);
		const ny = Math.round(y + dy * k + dx * side);
		for (const [ox, oy] of [[-1, 0], [2, 0], [0, -1], [0, 1], [1, -1], [1, 1]]) g.line(px + ox, py + oy, nx + ox, ny + oy, PX.panel);
		g.line(px, py, nx, ny, col);
		g.line(px + 1, py, nx + 1, ny, col);
		px = nx;
		py = ny;
	}
};

export const Hook: React.FC = () => {
	const CRAMPE = at('intro', 'crampe');
	const ET = at('intro', 'et');
	const MANQUE = at('intro', 'manque');
	const SANG = at('intro', 'sang');
	const NAMES = [at('intro', 'calcium,'), at('intro', 'phosphore,'), at('intro', 'magnésium,'), at('intro', 'bicarbonates')];
	const ON = at('intro', 'on');
	const QUATRE = at('intro', 'quatre');
	const TUBE = at('intro', 'tube');
	const SCAN = ET;
	const SCAN_END = SCAN + 48;
	const keys: CamK[] = [
		{at: 0, x: ARM_VIEW[0], y: ARM_VIEW[1], s: 0.56},
		{at: CRAMPE - 2, x: ARM_PT[0] + 22, y: ARM_PT[1] + 6, s: 0.8, dur: 30},
		{at: SCAN, x: ARM_PT[0] + 14, y: ARM_PT[1] + 10, s: 1.1, dur: 40},
		{at: MANQUE + 4, x: MUSCLE_PT[0], y: MUSCLE_PT[1], s: 16, dur: 30},
		{at: NAMES[0] - 4, x: MUSCLE_PT[0] + 0.6, y: MUSCLE_PT[1] + 1, s: 24, dur: 30},
		{at: TUBE - 8, x: ARM_VIEW[0], y: ARM_VIEW[1], s: 0.6, dur: 28},
	];
	const scan = (f: number) => (f < TUBE - 8 ? ramp(f, SCAN, SCAN_END) : 1 - ramp(f, TUBE - 2, TUBE + 26));
	const cramp = (f: number) => (f < QUATRE ? ramp(f, CRAMPE - 6, CRAMPE + 4) : 1 - ramp(f, QUATRE, TUBE + 30));
	const drop = (f: number) => ramp(f, CRAMPE + 4, CRAMPE + 26);
	const ions = (f: number) => ramp(f, MANQUE + 10, SANG + 12);
	const fill = (f: number) => ramp(f, QUATRE, QUATRE + 24);
	return (
		<AbsoluteFill>
			<Live
				render={(fr) => {
					const sh = fr >= CRAMPE - 2 && fr < CRAMPE + 22 ? 0.5 + 0.5 * Math.sin(fr * 0.6) ** 2 : 0;
					return (
						<AbsoluteFill style={{transform: `translate(${Math.sin(fr * 2.3) * 12 * sh}px, ${Math.cos(fr * 1.9) * 8 * sh}px)`}}>
							<PixelFull
								scan={false}
								fluid
								hud={(g, f) => {
									const c = camAt(keys, f);
									if (f < SCAN + 6) pxBubble(g, 'OHH... UNE', 'CRAMPE ?', Infinity, 30, 13);
									else if (f >= ON - 4) pxBubble(g, 'ON DECODE', 'CES 4 IONS !', Infinity, 30, 13);
									else if (f < NAMES[0] - 6) pxBubble(g, 'UN ION QUI', 'MANQUE ?', Infinity, 30, 13);
									pxTag(g, 'TUBE JAUNE');
									pxCounter(g, 0, 4);
									// éclairs de douleur autour du biceps
									if (f >= CRAMPE - 4 && f < SCAN + 10) {
										const [bx, by] = toScreen(c, 26, -84);
										const flick = Math.floor(f / 3) % 2 === 0;
										const R = 22 * c.s + 6;
										[[-1, -0.6], [1, -0.8], [1.1, 0.3], [-1.1, 0.4], [0.2, -1.2]].forEach(([dx, dy], i) => {
											const n = Math.hypot(dx, dy);
											const col = (flick ? i % 2 === 0 : i % 2 === 1) ? PX.pink : '#FFFFFF';
											bolt(g, Math.round(bx + (dx / n) * R), Math.round(by + (dy / n) * R), dx / n, dy / n, 20, col);
										});
										if (f >= CRAMPE) banner(g, 'CRAMPE !', 236);
									}
									// les 4 ions s'inscrivent au mot
									ION_ROWS.forEach(([sym, name, key], i) => {
										if (f < NAMES[i] - 2) return;
										const y = 70 + i * 13;
										const miss = key === 'mg' && f < ON;
										const blink = miss && Math.floor(f / 5) % 2 === 0;
										g.rect(62, y - 2, 114, 12, blink ? PX.pink : PX.panel);
										g.rect(65, y + 1, 6, 6, ION4[key]);
										g.textS(sym, 75, y, PX.text);
										g.textS(miss && blink ? 'MANQUE ?' : name, 75 + sym.length * 8 + 6, y, PX.text);
									});
									if (f >= SANG - 4 && f < NAMES[0] - 2) label(g, f, SANG - 4, NAMES[0] - 2, 'ENTRE LES FIBRES', 16, 200, ...toScreen(c, MUSCLE_PT[0] + 0.3, MUSCLE_PT[1]), PX.text);
									// le tube jaune se remplit des 4 ions
									if (f >= QUATRE - 6) {
										const kk = ramp(f, QUATRE - 6, QUATRE + 6);
										const x = 146 + Math.round((1 - kk) * 40);
										g.rect(x, 126, 22, 10, '#E2B007');
										g.box(x, 126, 22, 10, PX.panel);
										g.rect(x + 2, 136, 18, 70, '#EEF3FA');
										g.box(x + 2, 136, 18, 70, PX.panel);
										g.rect(x + 3, 170, 16, 8, '#F4F0E0');
										g.rect(x + 3, 178, 16, 27, '#8E1B2E');
										g.rect(x + 3, 146, 16, 24, '#F3D98A');
										const n = Math.round(28 * fill(f));
										for (let i = 0; i < n; i++) g.rect(x + 4 + ((i * 7) % 13), 148 + ((i * 11) % 20), 2, 2, ION4[ION_ROWS[i % 4][2]]);
										if (kk >= 1) g.textS('TUBE', x - 2, 210, PX.text), g.textS('JAUNE', x - 8, 220, '#F5D76E');
									}
								}}
								draw={(g, f) => {
									const c = camAt(keys, f);
									const inside = muscleInside({f, s: c.s, flow: f * 0.5, ions: ions(f), missing: 'mg', gone: f < ON ? 1 : 1 - ramp(f, ON, QUATRE + 10), cramp: cramp(f)});
									shadeScan(g, c, armOutside({f, cramp: cramp(f), drop: drop(f)}), inside, scan(f));
								}}
							/>
						</AbsoluteFill>
					);
				}}
			/>
			<Note at={ET - 2} to={ON - 4} y={NOTE_Y} size={46} tone={LPI.pink}>
				et si un ion manquait ?
			</Note>
			<Note at={ON - 2} y={NOTE_Y} size={46}>
				4 ions dans le tube jaune
			</Note>
		</AbsoluteFill>
	);
};

export const Calcium: React.FC = () => {
	const UN = at('calcium', 'un');
	const OS = at('calcium', 'os,');
	const MUSC = at('calcium', 'muscles');
	const NORME = at('calcium', 'norme');
	const BAS = at('calcium', 'bas');
	const CRAMPES = at('calcium', 'crampes.');
	return (
		<LabNotion
			series={S}
			steps={[[UN, 1]]}
			title={'Le *calcium*'}
			titleAt={UN}
			art={{
				at: OS - 4,
				node: (
					<Live
						render={(f) => (
							<div style={{display: 'flex', gap: 40, alignItems: 'center'}}>
								<IconDot size={170}><BoneIcon size={120} /></IconDot>
								<div style={{opacity: f >= MUSC - 4 ? 1 : 0}}><MuscleArm size={200} pump={Math.max(0, Math.sin(f / 5))} /></div>
							</div>
						)}
					/>
				),
			}}
			norm={{rows: [['', '2,2 – 2,6 mmol/L']], at: NORME - 4}}
			chips={[
				{label: 'trop bas : fourmillements', at: BAS - 2, tone: LPI.pink},
				{label: 'crampes', at: CRAMPES - 4},
			]}
			punches={[OS + 1, MUSC + 1, NORME + 1, BAS + 1]}
		/>
	);
};

export const Phosphore: React.FC = () => {
	const DEUX = at('phosphore', 'deux');
	const PART = at('phosphore', 'partenaire');
	const NORME = at('phosphore', 'norme');
	const MONTE = at('phosphore', 'monte');
	return (
		<LabNotion
			series={S}
			steps={[[0, 1], [DEUX, 2]]}
			title={'Le *phosphore*'}
			titleAt={DEUX}
			pink
			explain={{text: 'le partenaire du calcium dans les os', at: PART - 4}}
			art={{
				at: PART,
				node: (
					<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
						<Ion label="Ca²⁺" size={140} tone={LPI.sky} />
						<div style={{fontSize: 60, fontWeight: 900, color: LPI.navy}}>+</div>
						<Ion label="P" size={140} tone={LPI.pink} />
						<div style={{fontSize: 60, fontWeight: 900, color: LPI.navy}}>=</div>
						<IconDot size={150}><BoneIcon size={110} /></IconDot>
					</div>
				),
			}}
			norm={{rows: [['', '0,8 – 1,3 mmol/L']], at: NORME - 4}}
			chips={[{label: 'monte si les reins filtrent mal', at: MONTE - 2, icon: <KidneysIcon size={44} />, tone: LPI.paper}]}
			punches={[PART + 1, NORME + 1, MONTE + 1]}
		/>
	);
};

export const Magnesium: React.FC = () => {
	const TROIS = at('magnesium', 'trois');
	const NERFS = at('magnesium', 'nerfs,');
	const NORME = at('magnesium', 'norme');
	const BAS = at('magnesium', 'bas,');
	const POT = at('magnesium', 'potassium');
	return (
		<LabNotion
			series={S}
			steps={[[0, 2], [TROIS, 3]]}
			title={'Le *magnésium*'}
			titleAt={TROIS}
			explain={{text: 'nerfs · muscles · cœur', at: NERFS - 2}}
			art={{at: NERFS, node: <Ion label="Mg²⁺" size={220} tone={LPI.pink} />}}
			norm={{rows: [['', '0,75 – 1 mmol/L']], at: NORME - 4}}
			chips={[
				{label: 'trop bas : crampes', at: BAS - 2},
				{label: 'le potassium ne remonte pas', at: POT - 4, tone: LPI.navy},
			]}
			punches={[NERFS + 1, NORME + 1, BAS + 1, POT + 1]}
		/>
	);
};

export const Bicar: React.FC = () => {
	const frame = useCurrentFrame();
	const QUATRE = at('bicar', 'quatre');
	const TAMPON = at('bicar', 'tampon');
	const NORME = at('bicar', 'norme');
	const BAS = at('bicar', 'bas,');
	const ACIDO = at('bicar', "l'acidocétose");
	const tilt = interpolate(frame, [BAS - 4, BAS + 14], [0, -1], clamp);
	return (
		<LabNotion
			series={S}
			steps={[[0, 3], [QUATRE, 4]]}
			title={'Les *bicarbonates*'}
			titleAt={QUATRE}
			titleSize={100}
			pink
			explain={{text: "le tampon contre l'acidité", at: TAMPON - 4}}
			art={{at: TAMPON, node: <Live render={() => <Seesaw tilt={tilt} width={560} />} />}}
			artY={800}
			norm={{rows: [['', '22 – 30 mmol/L']], at: NORME - 4, y: 1090}}
			chips={[
				{label: 'trop bas : sang trop acide', at: BAS - 2, tone: LPI.pink},
				{label: 'ex. : acidocétose du diabétique', at: ACIDO - 4},
			]}
			punches={[TAMPON + 1, NORME + 1, BAS + 1, ACIDO + 1]}
		/>
	);
};

export const Fin: React.FC = () => {
	const CA = at('fin', 'calcium,');
	const P = at('fin', 'phosphore,');
	const MG = at('fin', 'magnésium,');
	const BIC = at('fin', 'bicarbonates');
	const COMPLET = at('fin', 'complet.');
	const PROCH = at('fin', 'prochaine');
	const CRP = at('fin', 'crp');
	return (
		<LabFin
			series={S}
			title={'Les *ions* · 2/2'}
			rows={[
				{t: CA, title: 'calcium', sub: '2,2 – 2,6 mmol/L'},
				{t: P, title: 'phosphore', sub: '0,8 – 1,3 mmol/L'},
				{t: MG, title: 'magnésium', sub: '0,75 – 1 mmol/L'},
				{t: BIC, title: 'bicarbonates', sub: '22 – 30 mmol/L'},
			]}
			check={COMPLET}
			next={{at: PROCH, artAt: CRP, children: <NextTitle pre="la " hot="CRP" post=" et la procalcitonine" />}}
		/>
	);
};

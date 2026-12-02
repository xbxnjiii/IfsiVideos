// « Le tube jaune : les enzymes » (n° 82, série courte du tube jaune, vidéo 5 ; directives Instagram). Accroche : quand des
// cellules meurent, elles lâchent leurs enzymes. 1 · CPK (muscles : effort, chute, injection IM ; rhabdomyolyse dangereuse
// pour les reins) ; 2 · LDH (presque toutes les cellules : globules rouges, foie, cancers ; sensible mais peu précis) ;
// 3 · lipase (pancréas ; > 3 × la normale + douleur qui part dans le dos = pancréatite aiguë, calcul ou alcool).
// Sources : critères d'Atlanta révisés 2012 (lipase > 3 × N) ; valeurs usuelles des laboratoires (CPK < 200 UI/L environ,
// LDH ≈ 120 – 250 UI/L, lipase < 60 UI/L environ), variables selon les méthodes.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Live} from '../../brand/bold';
import {KidneysIcon, Pancreas} from '../../brand/diabetes';
import {RunIcon, SyringeIcon} from '../../brand/icons';
import {BurstCell} from '../../brand/labart';
import {LabFin, LabNotion, NextTitle} from '../../brand/labshort';
import {FattyLiverIcon} from '../../brand/liver';
import {MuscleArm} from '../../brand/renal';
import {LPI} from '../../brand/theme';
import {CAP, RedCell} from '../../brand/tubes';
import {clamp} from '../../brand/ui';
import {AbsoluteFill} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {camAt, CamK, shadeScan, toScreen} from '../../brand/pixelcam';
import {ARM_PT, ARM_VIEW, armOutside, ENZ3, MUSCLE_PT, muscleInside} from '../../brand/pixelmuscle';
import {label, NOTE_Y, ramp} from '../../brand/pixelshow';
import {at} from './timeline';

const S = {cap: CAP.gel, label: 'LE TUBE JAUNE · LES ENZYMES', total: 3};

/*
 * Accroche v2 (2 décembre 2026, demandée : « pareil que la 81 ») : monde pixel + caméra fluide (`pixelcam.tsx`,
 * `pixelmuscle.tsx`). Image 0 : le bras qui tient un haltère, bulle « LE TUBE JAUNE · LES ENZYMES ? » ; 0,5 s puis un scan
 * descend du haut vers le bas pendant que la caméra s'approche du biceps ; plongée dans le muscle jusqu'aux fibres
 * (stries, noyaux, capillaires) ; « meurent » : des fibres pâlissent et se rompent ; « lâchent leurs enzymes dans le
 * sang » : points roses (CPK) et bleus (LDH) qui filent dans les capillaires ; « trois » : les 3 enzymes ; « tube jaune » :
 * le tube se remplit ; « tu sais lesquelles ? ». L'ancienne accroche est dans git.
 */
const ENZ_LIST: [string, string][] = [['CPK', ENZ3.cpk], ['LDH', ENZ3.ldh], ['LIPASE', ENZ3.lipase]];

export const Hook: React.FC = () => {
	const MEURENT = at('intro', 'meurent,');
	const LACHENT = at('intro', 'lâchent');
	const SANG = at('intro', 'sang.');
	const TROIS = at('intro', 'trois');
	const TUBE = at('intro', 'tube');
	const TU = at('intro', 'tu');
	// le bras 0,5 s, puis le scan descend (1,6 s) pendant que la caméra s'approche du biceps
	const SCAN = 15;
	const SCAN_END = SCAN + 48;
	const keys: CamK[] = [
		{at: 0, x: ARM_VIEW[0], y: ARM_VIEW[1], s: 0.56},
		{at: SCAN, x: ARM_PT[0] + 14, y: ARM_PT[1] + 10, s: 0.95, dur: 52},
		{at: SCAN_END - 4, x: MUSCLE_PT[0], y: MUSCLE_PT[1], s: 7, dur: 24},
		{at: SANG - 18, x: MUSCLE_PT[0] + 0.6, y: MUSCLE_PT[1], s: 22, dur: 24},
		{at: TU - 12, x: ARM_VIEW[0], y: ARM_VIEW[1], s: 0.7, dur: 26},
	];
	const scan = (f: number) => ramp(f, SCAN, SCAN_END);
	const damage = (f: number) => 0.75 * ramp(f, SCAN_END - 6, LACHENT + 14);
	const leak = (f: number) => ramp(f, LACHENT, SANG + 10);
	const fill = (f: number) => ramp(f, TUBE - 4, TUBE + 20);
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				fluid
				hud={(g, f) => {
					const c = camAt(keys, f);
					if (f < SCAN_END + 8) pxBubble(g, 'LE TUBE JAUNE', 'LES ENZYMES ?', Infinity, 30, 13);
					else if (f >= TU - 4) pxBubble(g, 'TU SAIS', 'LESQUELLES ?', Infinity, 30, 13);
					else pxTag(g, 'LE MUSCLE');
					pxCounter(g, 0, 3);
					// réticule sur le biceps (dehors)
					if (f < SCAN) {
						const [rx, ry] = toScreen(c, ...ARM_PT);
						const r = 10 + 2 * Math.sin(f * 0.25);
						g.ring(rx, ry, r, PX.pink);
						for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.line(rx + dx * (r - 4), ry + dy * (r - 4), rx + dx * (r + 4), ry + dy * (r + 4), PX.pink);
					}
					if (f >= SCAN_END + 6 && f < SANG - 18) label(g, f, SCAN_END + 6, SANG - 18, 'ELLES MEURENT', 74, 250, ...toScreen(c, MUSCLE_PT[0] - 3, MUSCLE_PT[1] + 6), PX.pink);
					if (f >= SANG - 4 && f < TROIS) label(g, f, SANG - 4, TROIS, 'DANS LE SANG', 82, 250, ...toScreen(c, MUSCLE_PT[0] + 0.4, MUSCLE_PT[1] + 2), PX.text);
					// les 3 enzymes
					if (f >= TROIS)
						ENZ_LIST.forEach(([name, col], i) => {
							if (f < TROIS + i * 5) return;
							const y = 32 + i * 13;
							g.rect(116, y - 2, 62, 12, PX.panel);
							g.rect(119, y + 1, 6, 6, col);
							g.textS(name, 129, y, PX.text);
						});
					// le tube jaune qui se remplit d'enzymes
					if (f >= TUBE - 6) {
						const k = ramp(f, TUBE - 6, TUBE + 6);
						const x = 146 + Math.round((1 - k) * 40);
						g.rect(x, 96, 22, 10, '#E2B007');
						g.box(x, 96, 22, 10, PX.panel);
						g.rect(x + 2, 106, 18, 70, '#EEF3FA');
						g.box(x + 2, 106, 18, 70, PX.panel);
						g.rect(x + 3, 140, 16, 8, '#F4F0E0');
						g.rect(x + 3, 148, 16, 27, '#8E1B2E');
						g.rect(x + 3, 116, 16, 24, '#F3D98A');
						const n = Math.round(28 * fill(f));
						for (let i = 0; i < n; i++) g.rect(x + 4 + ((i * 7) % 13), 118 + ((i * 11) % 20), 2, 2, ENZ_LIST[i % 3][1]);
						if (k >= 1) g.textS('TUBE', x - 2, 180, PX.text), g.textS('JAUNE', x - 6, 190, '#F5D76E');
					}
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					const inside = muscleInside({f, s: c.s, flow: f * 0.5, damage: damage(f), leak: leak(f)});
					shadeScan(g, c, armOutside(), inside, scan(f));
				}}
			/>
			<Note at={MEURENT - 2} to={TROIS - 4} y={NOTE_Y} size={46}>
				elles lâchent leurs enzymes
			</Note>
			<Note at={TROIS - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				3 enzymes dans le tube jaune
			</Note>
		</AbsoluteFill>
	);
};

export const Cpk: React.FC = () => {
	const UN = at('cpk', 'un');
	const MUSC = at('cpk', 'muscles.');
	const EFFORT = at('cpk', 'effort,');
	const CHUTE = at('cpk', 'chute');
	const INJ = at('cpk', 'injection');
	const DETRUIT = at('cpk', 'détruit');
	const RHABDO = at('cpk', 'rhabdomyolyse,');
	const REINS = at('cpk', 'reins.');
	return (
		<LabNotion
			series={S}
			steps={[[UN, 1]]}
			title={'Les *CPK*'}
			titleAt={UN}
			explain={{text: "l'enzyme des muscles", at: MUSC - 4}}
			art={{at: MUSC, node: <Live render={(f) => <MuscleArm size={260} pump={Math.max(0, Math.sin(f / 5))} bulk={1.15} />} />}}
			norm={{rows: [['', '< 200 UI/L environ']], at: EFFORT - 6}}
			chips={[
				{label: 'gros effort', at: EFFORT - 2, icon: <RunIcon size={40} />},
				{label: 'chute', at: CHUTE - 2, tone: LPI.pink},
				{label: 'injection dans le muscle', at: INJ - 2, icon: <SyringeIcon size={40} />},
				{label: 'rhabdomyolyse', at: RHABDO - 2, tone: LPI.navy},
			]}
			note={{text: 'muscle détruit : danger pour les reins', at: REINS - 6, size: 34}}
			extra={
				<Live
					render={(f) =>
						f >= REINS - 6 ? (
							<div style={{position: 'absolute', left: 800, top: 680}}>
								<KidneysIcon size={140} />
							</div>
						) : null
					}
				/>
			}
			punches={[MUSC + 1, EFFORT + 1, DETRUIT + 1, RHABDO + 1, REINS + 1]}
			sfx={[{name: 'buzz', at: DETRUIT}]}
		/>
	);
};

export const Ldh: React.FC = () => {
	const frame = useCurrentFrame();
	const DEUX = at('ldh', 'deux');
	const TOUTES = at('ldh', 'toutes');
	const MEURENT = at('ldh', 'meurent,');
	const GLOB = at('ldh', 'globules');
	const FOIE = at('ldh', 'foie');
	const CANC = at('ldh', 'cancers.');
	const PRECIS = at('ldh', 'précis.');
	const burst = interpolate(frame, [MEURENT - 4, MEURENT + 16], [0, 1], clamp);
	return (
		<LabNotion
			series={S}
			steps={[[0, 1], [DEUX, 2]]}
			title={'Les *LDH*'}
			titleAt={DEUX}
			pink
			explain={{text: 'dans presque toutes les cellules', at: TOUTES - 4}}
			art={{at: TOUTES, node: <Live render={() => <BurstCell burst={burst} size={300} tone={LPI.sky} />} />}}
			norm={{rows: [['', '≈ 120 – 250 UI/L']], at: GLOB - 10}}
			chips={[
				{label: 'globules rouges', at: GLOB - 2, icon: <RedCell size={40} />},
				{label: 'foie', at: FOIE - 2, icon: <FattyLiverIcon size={40} />, tone: LPI.pink},
				{label: 'certains cancers', at: CANC - 4},
			]}
			note={{text: "un bon signal d'alerte… mais pas très précis", at: PRECIS - 10, size: 34}}
			punches={[TOUTES + 1, MEURENT + 1, GLOB + 1, CANC + 1, PRECIS + 1]}
		/>
	);
};

export const Lipase: React.FC = () => {
	const TROIS = at('lipase', 'trois');
	const PANC = at('lipase', 'pancréas.');
	const PLUS = at('lipase', 'plus');
	const DOS = at('lipase', 'dos');
	const PANCREATITE = at('lipase', 'pancréatite');
	const CALC = at('lipase', 'calcul');
	const ALC = at('lipase', "l'alcool.");
	return (
		<LabNotion
			series={S}
			steps={[[0, 2], [TROIS, 3]]}
			title={'La *lipase*'}
			titleAt={TROIS}
			explain={{text: "l'enzyme du pancréas", at: PANC - 6}}
			art={{at: PANC - 4, node: <Live render={(f) => <Pancreas width={420} dead={f >= DOS ? 0.4 : 0} />} />}}
			norm={{rows: [['', '< 60 UI/L environ']], at: PANC + 10}}
			chips={[
				{label: 'plus de 3 × la normale', at: PLUS - 2, tone: LPI.pink},
				{label: 'douleur qui part dans le dos', at: DOS - 6},
				{label: 'pancréatite aiguë', at: PANCREATITE - 2, tone: LPI.navy},
				{label: 'calcul ou alcool', at: CALC - 2},
			]}
			punches={[PANC + 1, PLUS + 1, DOS + 1, PANCREATITE + 1, ALC + 1]}
			sfx={[{name: 'buzz', at: PANCREATITE}]}
		/>
	);
};

export const Fin: React.FC = () => {
	const CPK = at('fin', 'cpk,');
	const LDH = at('fin', 'ldh,');
	const LIP = at('fin', 'lipase');
	const LIRE = at('fin', 'lire');
	const PROCH = at('fin', 'prochaine');
	const SOD = at('fin', 'sodium,');
	return (
		<LabFin
			series={S}
			title={'Les *enzymes*'}
			pink
			rows={[
				{t: CPK, title: 'CPK', sub: 'muscles · rhabdomyolyse'},
				{t: LDH, title: 'LDH', sub: 'cellules qui meurent · peu précis'},
				{t: LIP, title: 'lipase', sub: '> 3 × N + douleur : pancréatite'},
			]}
			check={LIRE}
			next={{at: PROCH, artAt: SOD, children: <NextTitle pre="le " hot="sodium" post=", le potassium et le chlore" />}}
		/>
	);
};

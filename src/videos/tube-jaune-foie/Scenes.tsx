// « Le tube jaune : le foie » (n° 80, série courte du tube jaune, vidéo 3 ; directives Instagram). Accroche : le foie souffre
// en silence, 4 enzymes donnent l'alerte avant la jaunisse. 1 – 2 · transaminases ASAT (GOT) et ALAT (GPT) : dans les
// cellules du foie, passent dans le sang quand elles sont abîmées (hépatite, médicaments, alcool) ; l'ALAT est la plus propre
// au foie ; 3 · gamma-GT (alcool, médicaments, bile qui circule mal) ; 4 · PAL (bile bloquée par un calcul ; viennent aussi
// des os, plus hautes chez l'enfant).
// Sources : valeurs usuelles des laboratoires français (ASAT / ALAT < 40 UI/L environ ; GGT H < 55 / F < 38 UI/L ; PAL
// ≈ 40 – 130 UI/L chez l'adulte), variables selon les laboratoires et les méthodes ; AFEF (bilan hépatique).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Live} from '../../brand/bold';
import {PillIcon} from '../../brand/icons';
import {BileDuct, BoneIcon, LiverCells} from '../../brand/labart';
import {IconDot, LabFin, LabNotion, NextTitle} from '../../brand/labshort';
import {FattyLiverIcon} from '../../brand/liver';
import {LPI} from '../../brand/theme';
import {CAP} from '../../brand/tubes';
import {clamp} from '../../brand/ui';
import {AbsoluteFill} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {camAt, CamK, shadeInto, shadeReveal, toScreen} from '../../brand/pixelcam';
import {CORD_PT, ENZ, LIVER_PT, LOBULE, liverInside, torsoOutside} from '../../brand/pixelliver';
import {banner, label, NOTE_Y, ramp} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {at} from './timeline';

const S = {cap: CAP.gel, label: 'LE TUBE JAUNE · LE FOIE', total: 4};

/*
 * Accroche v2 (30 novembre 2026, demandée : « avec le nouveau style, un gros zoom sur le foie avec les enzymes ») :
 * monde pixel + caméra (`pixelcam.tsx`, `pixelliver.tsx`). Image 0 : le torse, bulle « LE TUBE JAUNE · LE FOIE ? »,
 * réticule sous les côtes à droite ; « souffre » : le scanner ouvre sur le foie ; « silence » : plongée sur les lobules ;
 * « tube jaune » : le tube apparaît ; « quatre enzymes » : très gros plan sur les cellules, les 4 enzymes en couleur ;
 * « l'alerte » : des cellules s'abîment, les enzymes filent dans le sang et remplissent le tube, ALERTE ; « avant la
 * jaunisse » : on recule, l'œil n'est pas encore jaune ; « tu sais les lire ? ». L'ancienne accroche est dans git.
 */
const ENZ_LIST: [string, string][] = [['ASAT', ENZ.asat], ['ALAT', ENZ.alat], ['GAMMA-GT', ENZ.ggt], ['PAL', ENZ.pal]];

export const Hook: React.FC = () => {
	const SOUFFRE = at('intro', 'souffre');
	const SILENCE = at('intro', 'silence.');
	const DANS = at('intro', 'dans');
	const QUATRE = at('intro', 'quatre');
	const ALERTE = at('intro', "l'alerte,");
	const BIEN = at('intro', 'bien');
	const TU = at('intro', 'tu');
	const keys: CamK[] = [
		{at: 0, x: 0, y: 44, s: 0.54},
		{at: SOUFFRE - 2, x: -40, y: 36, s: 1.05, dur: 26},
		{at: SILENCE - 4, x: LOBULE[0], y: LOBULE[1], s: 3.2, dur: 28},
		{at: DANS - 4, x: LOBULE[0], y: LOBULE[1], s: 9, dur: 24},
		{at: QUATRE - 14, x: CORD_PT[0], y: CORD_PT[1], s: 30, dur: 24},
		{at: BIEN - 8, x: -40, y: 36, s: 1.05, dur: 26},
	];
	const reveal = (f: number) => ramp(f, SOUFFRE - 4, SOUFFRE + 14);
	const leak = (f: number) => ramp(f, ALERTE - 6, ALERTE + 14);
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				fluid
				hud={(g, f) => {
					const c = camAt(keys, f);
					if (f < SOUFFRE + 12) pxBubble(g, 'LE TUBE JAUNE', 'ET LE FOIE ?', Infinity, 30, 13);
					else if (f >= TU - 4) pxBubble(g, '4 ENZYMES', 'TU SAIS LES LIRE ?', Infinity, 30, 13);
					else pxTag(g, 'LE FOIE');
					pxCounter(g, 0, 4);
					// réticule sur le foie (dehors)
					if (f < SOUFFRE) {
						const [rx, ry] = toScreen(c, ...LIVER_PT.spot);
						const r = 10 + 2 * Math.sin(f * 0.25);
						g.ring(rx, ry, r, PX.pink);
						for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.line(rx + dx * (r - 4), ry + dy * (r - 4), rx + dx * (r + 4), ry + dy * (r + 4), PX.pink);
					}
					if (f >= SILENCE - 4 && f < DANS) label(g, f, SILENCE - 4, DANS, 'EN SILENCE', 90, 250, ...toScreen(c, -20, 60), PX.pink);
					// les 4 enzymes
					if (f >= QUATRE && f < BIEN - 4)
						ENZ_LIST.forEach(([name, col], i) => {
							if (f < QUATRE + i * 5) return;
							const y = 32 + i * 13;
							g.rect(116, y - 2, 62, 12, PX.panel);
							g.rect(119, y + 1, 6, 6, col);
							g.textS(name.length > 6 ? 'GGT' : name, 129, y, PX.text);
						});
					// le tube jaune qui se remplit d'enzymes
					if (f >= DANS && f < BIEN - 4) {
						const k = ramp(f, DANS, DANS + 12);
						const x = 146 + Math.round((1 - k) * 40);
						g.rect(x, 96, 22, 10, '#E2B007');
						g.box(x, 96, 22, 10, PX.panel);
						g.rect(x + 2, 106, 18, 70, '#EEF3FA');
						g.box(x + 2, 106, 18, 70, PX.panel);
						g.rect(x + 3, 140, 16, 8, '#F4F0E0'); // gel
						g.rect(x + 3, 148, 16, 27, '#8E1B2E'); // caillot
						g.rect(x + 3, 116, 16, 24, '#F3D98A'); // sérum
						const n = Math.round(28 * leak(f));
						for (let i = 0; i < n; i++) g.rect(x + 4 + ((i * 7) % 13), 118 + ((i * 11) % 20), 2, 2, ENZ_LIST[i % 4][1]);
						if (k >= 1) g.textS('TUBE', x - 2, 180, PX.text), g.textS('JAUNE', x - 6, 190, '#F5D76E');
					}
					if (f >= ALERTE && f < BIEN - 4 && Math.floor(f / 8) % 2 === 0) banner(g, 'ALERTE', 236, PX.pink);
					// avant la jaunisse : l'œil n'est pas encore jaune
					if (f >= BIEN && f < TU - 4) {
						g.rect(24, 226, 140, 40, PX.panel);
						g.box(24, 226, 140, 40, PX.text);
						for (let y = -6; y <= 6; y++) for (let x = -12; x <= 12; x++) if ((x / 12) ** 2 + (y / 6) ** 2 <= 1) g.set(44 + x, 246 + y, Math.hypot(x, y) < 4.5 ? (Math.hypot(x, y) < 2 ? '#1E2638' : '#4E7AC7') : '#FFFFFF');
						g.textS('PAS ENCORE', 66, 236, PX.text);
						g.textS('JAUNE', 66, 248, '#F5D76E');
					}
				}}
				draw={(g, f) => {
					const c = camAt(keys, f);
					const inside = liverInside({f, s: c.s, flow: f * 0.8, enzymes: ramp(f, QUATRE - 4, QUATRE + 6), damage: leak(f)});
					if (f < SOUFFRE - 2) return shadeInto(g, c, torsoOutside());
					const [px, py] = toScreen(c, ...LIVER_PT.spot);
					shadeReveal(g, c, torsoOutside(), inside, reveal(f), px, py);
				}}
			/>
			<Note at={SOUFFRE - 2} to={QUATRE - 4} y={NOTE_Y} size={48}>
				le foie souffre en silence
			</Note>
			<Note at={QUATRE - 2} to={BIEN - 4} y={NOTE_Y} size={46} tone={LPI.pink}>
				4 enzymes donnent l'alerte
			</Note>
			<Note at={BIEN - 2} y={NOTE_Y} size={48}>
				bien avant la jaunisse
			</Note>
			<Sfx name="whoosh" at={SOUFFRE - 2} volume={0.18} />
			<Sfx name="whoosh" at={QUATRE - 8} volume={0.15} />
		</AbsoluteFill>
	);
};

export const Transa: React.FC = () => {
	const frame = useCurrentFrame();
	const UN = at('transa', 'un');
	const TRANS = at('transa', 'transaminases,');
	const ALAT = at('transa', "l'alat,");
	const GOT = at('transa', 'got');
	const CELL = at('transa', 'cellules');
	const ABIM = at('transa', 'abîmées,');
	const HEP = at('transa', 'hépatite,');
	const MED = at('transa', 'médicaments');
	const ALC = at('transa', "l'alcool.");
	const PROPRE = at('transa', 'propre');
	const hurt = interpolate(frame, [ABIM - 4, ABIM + 20], [0, 1], clamp);
	return (
		<LabNotion
			series={S}
			steps={[[UN, 1], [ALAT, 2]]}
			title={'Les *transaminases*'}
			titleAt={TRANS}
			titleSize={96}
			explain={{text: 'ASAT (GOT) · ALAT (GPT)', at: GOT - 4}}
			art={{at: CELL - 6, node: <Live render={() => <LiverCells hurt={hurt} width={460} />} />}}
			artY={790}
			norm={{rows: [['', '< 40 UI/L environ']], at: HEP - 8, y: 1090}}
			chips={[
				{label: 'hépatite', at: HEP - 2},
				{label: 'médicaments', at: MED - 2, icon: <PillIcon size={40} />, tone: LPI.pink},
				{label: 'alcool', at: ALC - 2},
			]}
			note={{text: "l'ALAT : la plus propre au foie", at: PROPRE - 6, size: 36}}
			punches={[TRANS + 1, CELL + 1, ABIM + 1, HEP + 1, PROPRE + 1]}
			sfx={[{name: 'buzz', at: ABIM}]}
		/>
	);
};

export const Ggt: React.FC = () => {
	const TROIS = at('ggt', 'trois');
	const GT = at('ggt', 'gt.');
	const ALC = at('ggt', "l'alcool,");
	const MED = at('ggt', 'médicaments…');
	const BILE = at('ggt', 'bile');
	return (
		<LabNotion
			series={S}
			steps={[[0, 2], [TROIS, 3]]}
			title={'Les *gamma-GT*'}
			titleAt={TROIS}
			pink
			explain={{text: 'GGT', at: GT}}
			art={{at: ALC - 4, node: <IconDot size={230}><FattyLiverIcon size={170} /></IconDot>}}
			norm={{rows: [['homme', '< 55 UI/L'], ['femme', '< 38 UI/L']], at: ALC + 6}}
			chips={[
				{label: 'alcool', at: ALC},
				{label: 'médicaments', at: MED - 2, icon: <PillIcon size={40} />},
				{label: 'bile qui circule mal', at: BILE - 4, tone: LPI.navy},
			]}
			note={{text: 'normes selon le laboratoire', at: BILE + 20}}
			punches={[GT + 1, ALC + 1, MED + 1, BILE + 1]}
		/>
	);
};

export const Pal: React.FC = () => {
	const frame = useCurrentFrame();
	const QUATRE = at('pal', 'quatre');
	const PHOS = at('pal', 'phosphatases');
	const PAL = at('pal', 'pal.');
	const BILE = at('pal', 'bile');
	const CALC = at('pal', 'calcul');
	const OS = at('pal', 'os');
	const ENFANT = at('pal', "l'enfant");
	const block = interpolate(frame, [CALC - 6, CALC + 6], [0, 1], clamp);
	return (
		<LabNotion
			series={S}
			steps={[[0, 3], [QUATRE, 4]]}
			title={'Les *PAL*'}
			titleAt={QUATRE}
			explain={{text: 'phosphatases alcalines', at: PHOS}}
			art={{at: BILE - 6, node: <Live render={() => <BileDuct block={block} width={520} />} />}}
			norm={{rows: [['adulte', '≈ 40 – 130 UI/L']], at: PAL + 4}}
			chips={[
				{label: 'bile bloquée (calcul)', at: CALC - 2, tone: LPI.pink},
				{label: 'les os', at: OS - 2, icon: <BoneIcon size={44} />},
				{label: "plus hautes chez l'enfant", at: ENFANT - 4, tone: LPI.navy},
			]}
			punches={[PHOS + 1, BILE + 1, CALC + 1, OS + 1, ENFANT + 1]}
			sfx={[{name: 'buzz', at: CALC}]}
		/>
	);
};

export const Fin: React.FC = () => {
	const TRANS = at('fin', 'transaminases,');
	const GT = at('fin', 'gt,');
	const PHOS = at('fin', 'phosphatases');
	const FOIE = at('fin', 'foie.');
	const PROCH = at('fin', 'prochaine');
	const CHOL = at('fin', 'cholestérol.');
	return (
		<LabFin
			series={S}
			title={'Bilan du *foie*'}
			pink
			rows={[
				{t: TRANS, title: 'ASAT · ALAT', sub: "cellules du foie abîmées"},
				{t: GT, title: 'gamma-GT', sub: 'alcool, médicaments, bile'},
				{t: PHOS, title: 'PAL', sub: 'bile bloquée · os'},
			]}
			check={FOIE}
			next={{at: PROCH, artAt: CHOL, children: <NextTitle pre="le " hot="cholestérol" />}}
		/>
	);
};

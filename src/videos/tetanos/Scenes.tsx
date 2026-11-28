// « Le tétanos et le clou rouillé » (n° 111, série « Les plaies » en pixel 8-bit, 7/10). Accroche : image 0 = un pied
// nu qui se pose sur une vieille planche d'où dépasse un clou rouillé (« LA ROUILLE ? » barré) ; sur « profondes », le
// scanner ouvre la coupe de la plante du pied, le clou planté. 1 les spores (capsules) venues de la terre descendent au
// fond avec le clou, 2 au fond, presque pas d'oxygène : elles se réveillent, la toxine part le long du nerf, 3 les
// muscles se raidissent (d'abord la mâchoire), le tétanos peut tuer ; le vaccin (rappels de l'adulte) ; fin.
// Sources : Santé publique France (tétanos : Clostridium tetani, spores dans la terre, plaies souillées et profondes,
// toxine neurotrope, contractures, trismus, létalité élevée) ; calendrier des vaccinations (ministère de la Santé) et
// avis du HCSP du 24 mai 2013 : rappels de l'adulte à 25, 45 et 65 ans, puis tous les 10 ans ; conduite à tenir devant
// une plaie selon le statut vaccinal.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Stamp} from '../../brand/kit';
import {flowPhase, PixelFull, Px, PX, pxBubble, pxCounter, pxCross, pxGauge, pxTag} from '../../brand/pixel';
import {NAIL_PT, pxBareFootNail, pxReveal, pxSacrumSection, SEC, SEC_D, SECTION_DEFAULT, SectionState, secY} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp, sectionLayer} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 3;
/** La plante du pied en coupe, le clou planté depuis le dessous. */
const SOLE: SectionState = {...SECTION_DEFAULT, comp: 0, mattress: false, lesion: 0, rougeur: 0.6, o2: 0.6, arrows: 0, nail: 1, nerve: 1};
const sole = (f: number, more: Partial<SectionState>): SectionState => ({...SOLE, f, phase: flowPhase(() => 0.7, f), ...more});
const NX = SEC.cx + 22;
const SPORE = '#6B4A2E';

/** Spores : petites capsules brunes cerclées de clair ; `depth` 0 → 1 = elles descendent le long du clou. */
const spores = (g: Px, s: SectionState, depth: number, awake: number, f: number) => {
	for (let i = 0; i < 9; i++) {
		const k = Math.min(1, depth * (0.6 + (i % 4) * 0.15));
		const dd = 0.98 - k * 0.8; // profondeur (1 = peau)
		const x = NX - 7 + ((i * 5) % 14) + (awake > 0 ? Math.round(Math.sin((f / 2.5 + i) / 2) * 2 * awake) : 0);
		const y = secY(x, dd, s) + ((i * 7) % 9) - 4;
		if (awake > 0.5) {
			// bacille réveillé : bâtonnet
			g.rect(x - 3, y, 8, 3, SPORE);
			g.rect(x + 5, y, 2, 3, PX.text);
		} else {
			g.rect(x - 2, y - 2, 5, 6, PX.text);
			g.rect(x - 1, y - 1, 3, 4, SPORE);
		}
	}
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const CLOU = at('intro', 'clou');
	const ROUILLE = at('intro', 'rouille', 2);
	const TETANOS = at('intro', 'tetanos');
	const PROFONDES = at('intro', 'profondes');
	const IN = PROFONDES - 10;
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					if (f < IN) pxBubble(g, 'UN CLOU ROUILLÉ', 'LE DANGER ?', Infinity, 30, 13);
					else pxTag(g, 'SOUS LE PIED', true);
					pxCounter(g, 0, TOTAL);
					if (f >= ROUILLE && f < IN) {
						banner(g, 'LA ROUILLE', 70, PX.text);
						pxCross(g, 40, 66, 140, 100, ramp(f, ROUILLE + 2, ROUILLE + 8));
					}
					if (f >= TETANOS && f < IN) banner(g, 'TÉTANOS', 108);
				}}
				draw={(g, f) => {
					pxBareFootNail(g, f, ramp(f, CLOU - 8, CLOU + 4));
					if (f >= IN) pxReveal(g, sectionLayer(sole(f, {})), ramp(f, IN, IN + 12), NAIL_PT.x, NAIL_PT.y);
				}}
			/>
			<Note at={ROUILLE - 2} to={TETANOS - 4} y={NOTE_Y} size={48}>
				le danger, ce n'est pas la rouille
			</Note>
			<Note at={TETANOS - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				le tétanos aime les plaies profondes
			</Note>
			<Sfx name="whoosh" at={IN} volume={0.2} />
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/* ═══════════════════════════════ 1 · LES SPORES ═══════════════════════════════ */
export const Microbe: React.FC = () => {
	const TERRE = at('microbe', 'terre');
	const SPORES = at('microbe', 'spores');
	const ENTRER = at('microbe', 'entrer');
	const FOND = at('microbe', 'fond');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'SOUS LE PIED');
					pxCounter(g, 1, TOTAL, f < 6);
				}}
				draw={(g, f) => {
					const s = sole(f, {});
					pxSacrumSection(g, s);
					if (f >= TERRE) spores(g, s, ramp(f, ENTRER - 6, FOND + 10), 0, f);
					label(g, f, SPORES, 1e9, 'SPORES :\nCAPSULES', 6, 196, NX - 6, secY(NX - 6, 0.95 - 0.7 * ramp(f, ENTRER - 6, FOND + 10), s), PX.pink);
					label(g, f, TERRE, SPORES, 'DE LA\nTERRE', 112, 290, NX, 300);
					label(g, f, FOND, 1e9, 'TOUT AU\nFOND', 112, 100, NX + 2, secY(NX + 2, 0.2, s));
				}}
			/>
			<Note at={SPORES - 2} to={FOND - 4} y={NOTE_Y} size={46}>
				des spores : des capsules résistantes
			</Note>
			<Note at={FOND - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				le clou les pousse au fond
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 2 · AU FOND, SANS OXYGÈNE ═══════════════════════════════ */
export const Profond: React.FC = () => {
	const OXY = at('profond', "d'oxygene");
	const REVEILLENT = at('profond', 'reveillent');
	const TOXINE = at('profond', 'toxine');
	const NERFS = at('profond', 'nerfs');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'AU FOND');
					pxCounter(g, 2, TOTAL, f < 6);
					if (f >= OXY) {
						g.rect(120, 29, 58, 27, PX.panel);
						pxGauge(g, 'OXYGÈNE', 123, 32, 52, 0.08, 'low', f, true);
					}
				}}
				draw={(g, f) => {
					const s = sole(f, {o2: 0.15, nerve: 1 - 0.4 * ramp(f, NERFS, NERFS + 20)});
					pxSacrumSection(g, s);
					spores(g, s, 1, ramp(f, REVEILLENT - 4, REVEILLENT + 6), f);
					// toxine : points roses qui partent le long du nerf
					if (f >= TOXINE) {
						const t = (f - TOXINE) / 2.5;
						for (let i = 0; i < 12; i++) {
							const x = NX - 4 - ((t * 3 + i * 14) % 120);
							if (x < 0) continue;
							g.rect(x, secY(x, 0.5, s) + Math.round(3 * Math.sin(x / 12)) - 2, 3, 3, PX.pink);
						}
					}
					label(g, f, OXY, REVEILLENT, "PRESQUE\nPAS D'O2", 6, 176, NX - 4, secY(NX - 4, 0.25, s));
					label(g, f, REVEILLENT, TOXINE, 'ELLES SE\nRÉVEILLENT', 6, 176, NX - 4, secY(NX - 4, 0.22, s), PX.pink);
					label(g, f, TOXINE, 1e9, 'LA TOXINE\nVA AUX NERFS', 6, 250, 40, secY(40, 0.5, s), PX.pink);
				}}
			/>
			<Note at={OXY - 2} to={TOXINE - 4} y={NOTE_Y} size={46}>
				sans oxygène, elles se réveillent
			</Note>
			<Note at={TOXINE - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				une toxine qui attaque les nerfs
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ 3 · LES MUSCLES ═══════════════════════════════ */
/** Visage de profil (vue claire) : mâchoire serrée, muscles tendus. */
const jaw = (g: Px, f: number, k: number) => {
	g.rect(0, 0, 180, 320, LPI.paper);
	for (let y = 0; y < 320; y += 22) g.rect(0, y, 180, 1, LPI.sky);
	// tête
	g.disk(86, 150, 52, PX.epi);
	g.rect(40, 96, 84, 22, '#5A3E2B');
	g.disk(60, 104, 26, '#5A3E2B');
	g.rect(118, 140, 22, 30, PX.epi); // nez / bouche en avant
	g.rect(134, 146, 10, 8, PX.epi);
	g.rect(104, 136, 10, 3, LPI.navy); // sourcil froncé
	g.rect(106, 142, 6, 3, LPI.navy); // œil
	// mâchoire serrée : dents visibles, lèvres tirées
	g.rect(116, 176, 26, 8, LPI.paper);
	g.box(116, 176, 26, 8, LPI.navy);
	for (let i = 1; i < 5; i++) g.rect(116 + i * 5, 176, 1, 8, LPI.navy);
	g.rect(60, 190, 70, 30, PX.epi); // menton et cou
	g.rect(70, 200, 40, 70, PX.epi);
	// muscle de la mâchoire qui se contracte (masséter) : zigzag rose qui vibre
	if (k > 0) {
		const j = Math.floor(f / 2.5) % 2;
		for (let y = 150; y < 192; y += 6) {
			g.line(88 + j, y, 98 - j, y + 3, PX.pink);
			g.line(98 - j, y + 3, 88 + j, y + 6, PX.pink);
		}
	}
};

export const Muscles: React.FC = () => {
	const CONTRACTURES = at('muscles', 'contractures');
	const MACHOIRE = at('muscles', 'machoire');
	const TUER = at('muscles', 'tuer');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LES MUSCLES');
					pxCounter(g, 3, TOTAL, f < 6);
					if (f >= TUER) banner(g, 'DANGER', 40);
				}}
				draw={(g, f) => {
					jaw(g, f, ramp(f, CONTRACTURES - 4, CONTRACTURES + 4));
					label(g, f, CONTRACTURES, MACHOIRE, 'MUSCLES\nRAIDES', 6, 250, 92, 170, PX.pink);
					label(g, f, MACHOIRE, 1e9, 'MÂCHOIRE\nBLOQUÉE', 6, 250, 128, 182, PX.pink);
				}}
			/>
			<Note at={CONTRACTURES - 2} to={TUER - 4} y={NOTE_Y} size={46}>
				les muscles se raidissent
			</Note>
			<Note at={TUER - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				le tétanos peut tuer
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ LE VACCIN ═══════════════════════════════ */
export const Vaccin: React.FC = () => {
	const VACCIN = at('vaccin', 'vaccin');
	const AGES: [string, number][] = [
		['25 ANS', at('vaccin', 'vingt-cinq')],
		['45 ANS', at('vaccin', 'quarante-cinq')],
		['65 ANS', at('vaccin', 'soixante-cinq')],
		['PUIS / 10 ANS', at('vaccin', 'dix')],
	];
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LE VACCIN');
					pxCounter(g, 3, TOTAL);
				}}
				draw={(g, f) => {
					g.rect(0, 0, 180, 320, LPI.paper);
					for (let y = 0; y < 320; y += 22) g.rect(0, y, 180, 1, LPI.sky);
					// carnet de vaccination
					g.rect(30, 40, 144, 210, LPI.sky);
					g.box(30, 40, 144, 210, LPI.navy);
					g.rect(30, 40, 144, 22, LPI.blue);
					g.textS('CARNET DE', 66, 44, LPI.paper);
					g.textS('VACCINATION', 58, 53, LPI.paper);
					g.textS('ADULTE', 78, 72, LPI.navy);
					AGES.forEach(([t, w], i) => {
						const y = 96 + i * 34;
						g.rect(40, y, 124, 26, LPI.paper);
						g.box(40, y, 124, 26, LPI.navy);
						g.textS(t, 48, y + 9, LPI.navy);
						if (f >= w) {
							for (let k = 0; k < 4; k++) g.rect(148 + k, y + 12 + k, 2, 2, PX.blue);
							for (let k = 0; k < 8; k++) g.rect(152 + k, y + 16 - k, 2, 2, PX.blue);
						}
					});
					// seringue
					if (f >= VACCIN) {
						g.rect(40, 270, 80, 10, LPI.paper);
						g.box(40, 270, 80, 10, LPI.navy);
						g.rect(42, 272, 40, 6, LPI.sky);
						g.rect(120, 274, 26, 2, LPI.navy);
						g.rect(26, 268, 14, 14, LPI.navy);
					}
				}}
			/>
			<Note at={VACCIN - 2} y={NOTE_Y} size={46} tone={LPI.blue}>
				la seule protection : le vaccin
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const LAVE = at('fin', 'lave');
	const DESINFECTE = at('fin', 'desinfecte');
	const CARNET = at('fin', 'carnet');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'UNE PLAIE SALE');
					pxCounter(g, 3, TOTAL);
					const steps: [string, number][] = [
						['1 · ON LAVE', LAVE],
						['2 · ON DÉSINFECTE', DESINFECTE],
						['3 · LE CARNET', CARNET],
					];
					steps.forEach(([t, w], i) => {
						if (f < w || f >= PROCH - 4) return;
						g.rect(10, 124 + i * 30, 160, 24, PX.panel);
						g.box(10, 124 + i * 30, 160, 24, i === 2 ? PX.pink : PX.text);
						g.textS(t, 18, 132 + i * 30, i === 2 ? PX.pink : PX.text);
					});
				}}
				draw={(g, f) => pxBareFootNail(g, f, 0)}
			/>
			<PixelNext t0={PROCH}>Comment une plaie cicatrise</PixelNext>
		</AbsoluteFill>
	);
};

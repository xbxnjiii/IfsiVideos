// « Le score de Braden » (n° 114, série « Les plaies » en pixel 8-bit, 10/10 : dernière vidéo). Accroche : image 0 =
// le patient au lit (dehors, clair) et le score « 12 » qui clignote ; « à risque ? ». Puis le principe (6 critères,
// 1 à 4 points, plus c'est bas plus le risque est grand), les 6 critères qui se remplissent au mot sur la grille
// (perception, humidité, activité, mobilité, nutrition, frottements ; 2 points chacun pour ce patient = 12), le seuil
// (6 à 23 ; 18 ou moins = à risque ; 12 = risque élevé) sur une échelle, fin : on agit (position, matelas, peau) et la
// série est terminée. Sources : échelle de Braden (Bergstrom et Braden, 1987) : 6 items, cotés de 1 à 4 (frottements
// de 1 à 3), total 6 à 23 ; seuil de dépistage 18 ; risque élevé 10 à 12 (grille du MSSS du Québec et du CIUSSS de la
// Capitale-Nationale : ≤ 9 très élevé, 10 – 12 élevé, 13 – 14 modéré, 15 – 18 faible).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {pxBedScene} from '../../brand/pixelplaies';
import {banner, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 6;
const ITEMS: [string, number][] = [
	['PERCEPTION', 4],
	['HUMIDITÉ', 4],
	['ACTIVITÉ', 4],
	['MOBILITÉ', 4],
	['NUTRITION', 4],
	['FROTTEMENTS', 3],
];
/** Points de ce patient : 2 partout = 12. */
const SCORE = 2;

/** Fond clair simple (dehors). */
const paper = (g: Px) => {
	g.rect(0, 0, 180, 320, LPI.paper);
	for (let y = 0; y < 320; y += 22) g.rect(0, y, 180, 1, LPI.sky);
};

/** La grille des 6 critères : `shown` lignes visibles, `filled` lignes notées, `hi` ligne en cours. */
const grid = (g: Px, f: number, shown: number, filled: number, hi = -1, y0 = 118) => {
	ITEMS.slice(0, shown).forEach(([name, max], i) => {
		const y = y0 + i * 28;
		g.rect(4, y, 172, 26, PX.panel);
		g.box(4, y, 172, 26, i === hi ? PX.pink : PX.line);
		g.textS(name, 10, y + 9, i === hi ? PX.pink : PX.text);
		for (let k = 0; k < max; k++) {
			const x = 104 + k * 17;
			const on = i < filled && k < SCORE;
			g.rect(x, y + 6, 14, 14, on ? PX.blue : PX.bg);
			g.box(x, y + 6, 14, 14, PX.line);
			g.textS(String(k + 1), x + 4, y + 9, on ? PX.text : PX.line);
		}
	});
};

/** Total en grand. */
const total = (g: Px, n: number, y: number, tone: string = PX.pink) => banner(g, `TOTAL ${n}`, y, tone);

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const DOUZE = at('intro', 'douze');
	const RISQUE = at('intro', 'risque');
	const SIX = at('intro', 'six');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxBubble(g, 'SCORE DE BRADEN', 'À RISQUE ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					if (Math.floor(f / 6) % 2 === 0 || f >= RISQUE) banner(g, '12', 70, f >= RISQUE ? PX.pink : PX.text);
					if (f >= SIX) {
						for (let i = 0; i < 6; i++) {
							const k = ramp(f, SIX + i * 2, SIX + i * 2 + 4);
							if (k <= 0) continue;
							g.rect(14 + i * 26, 268, 22, 22, PX.panel);
							g.box(14 + i * 26, 268, 22, 22, PX.text);
							g.textS(String(i + 1), 21 + i * 26, 275, PX.text);
						}
					}
				}}
				draw={(g, f) => pxBedScene(g, f)}
			/>
			<Note at={DOUZE - 2} to={SIX - 4} y={NOTE_Y} size={48} tone={LPI.pink}>
				12 : ton patient est-il à risque ?
			</Note>
			<Note at={SIX - 2} y={NOTE_Y} size={48}>
				six questions pour le savoir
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

/* ═══════════════════════════════ LE PRINCIPE ═══════════════════════════════ */
export const Principe: React.FC = () => {
	const SIX = at('principe', 'six');
	const UN = at('principe', 'un');
	const BAS = at('principe', 'bas');
	const GRAND = at('principe', 'grand');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LE PRINCIPE');
					pxCounter(g, 0, TOTAL);
				}}
				draw={(g, f) => {
					paper(g);
					grid(g, f, f >= SIX ? Math.min(6, 1 + Math.floor((f - SIX) / 3)) : 0, 0);
					if (f >= UN) {
						g.rect(96, 32, 80, 20, PX.panel);
						g.textS('1 À 4 PTS', 100, 38, PX.text);
					}
					// plus c'est bas, plus le risque est grand : flèche rose vers le bas
					if (f >= BAS) {
						g.rect(84, 58, 92, 46, PX.panel);
						g.box(84, 58, 92, 46, PX.pink);
						g.textS('SCORE BAS', 90, 66, PX.text);
						g.textS('= RISQUE', 90, 78, PX.pink);
						if (f >= GRAND) g.textS('GRAND', 90, 90, PX.pink);
					}
				}}
			/>
			<Note at={SIX - 2} to={BAS - 4} y={NOTE_Y} size={48}>
				6 critères, de 1 à 4 points
			</Note>
			<Note at={BAS - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
				plus il est bas, plus le risque monte
			</Note>
		</AbsoluteFill>
	);
};

/** Gabarit des critères : la grille se note au mot, le compteur avance. */
const Criteria: React.FC<{words: number[]; offset: number; notes: React.ReactNode}> = ({words, offset, notes}) => (
	<AbsoluteFill>
		<PixelFull
			scan={false}
			hud={(g, f) => {
				let n = offset;
				words.forEach((w, i) => {
					if (f >= w) n = offset + i + 1;
				});
				pxTag(g, 'LES CRITÈRES');
				pxCounter(g, n, TOTAL, words.some((w) => f >= w && f < w + 6));
			}}
			draw={(g, f) => {
				paper(g);
				let n = offset;
				words.forEach((w, i) => {
					if (f >= w) n = offset + i + 1;
				});
				grid(g, f, 6, n, n - 1);
			}}
		/>
		{notes}
	</AbsoluteFill>
);

export const Criteres1: React.FC = () => {
	const W = [at('criteres1', 'perception'), at('criteres1', "l'humidite"), at('criteres1', 'activite')];
	return (
		<Criteria
			words={W}
			offset={0}
			notes={
				<>
					<Note at={W[0] - 2} to={W[1] - 4} y={NOTE_Y} size={48}>
						sent-il la douleur ?
					</Note>
					<Note at={W[1] - 2} to={W[2] - 4} y={NOTE_Y} size={48}>
						sa peau est-elle humide ?
					</Note>
					<Note at={W[2] - 2} y={NOTE_Y} size={48}>
						est-ce qu'il marche ?
					</Note>
				</>
			}
		/>
	);
};

export const Criteres2: React.FC = () => {
	const W = [at('criteres2', 'mobilite'), at('criteres2', 'nutrition'), at('criteres2', 'frottements')];
	return (
		<Criteria
			words={W}
			offset={3}
			notes={
				<>
					<Note at={W[0] - 2} to={W[1] - 4} y={NOTE_Y} size={46}>
						bouge-t-il seul dans son lit ?
					</Note>
					<Note at={W[1] - 2} to={W[2] - 4} y={NOTE_Y} size={48}>
						mange-t-il assez ?
					</Note>
					<Note at={W[2] - 2} y={NOTE_Y} size={46}>
						glisse-t-il dans le lit ?
					</Note>
				</>
			}
		/>
	);
};

/* ═══════════════════════════════ LE SEUIL ═══════════════════════════════ */
/** Échelle de 6 à 23 avec le seuil de 18 et le curseur du patient. */
const scale = (g: Px, f: number, mark18: number, cursor: number, zone: number) => {
	const X = (v: number) => Math.round(12 + ((v - 6) / 17) * 156);
	const y = 120;
	for (let v = 6; v <= 23; v++) {
		const x0 = X(v - 0.5);
		const x1 = X(v + 0.5);
		const tone = v <= 9 ? PX.granu : v <= 12 ? PX.pink : v <= 14 ? PX.sky : v <= 18 ? PX.blue : PX.line;
		g.rect(Math.max(12, x0), y, Math.min(168, x1) - Math.max(12, x0), 18, zone > 0 || v > 18 ? tone : PX.panel);
	}
	g.box(11, y - 1, 158, 20, PX.text);
	g.textS('6', 8, y + 24, PX.text);
	g.textS('23', 160, y + 24, PX.text);
	if (mark18 > 0) {
		g.rect(X(18.5), y - 10, 2, 38, PX.text);
		g.textS('18', X(18.5) - 7, y - 20, PX.text);
	}
	if (cursor > 0) {
		const x = X(6 + (12 - 6) * cursor);
		for (let i = 0; i < 6; i++) g.rect(x - i, y + 22 + i, 1 + 2 * i, 1, PX.pink);
		g.textS('12', x - 8, y + 30, PX.pink);
	}
};

export const Seuil: React.FC = () => {
	const SIX = at('seuil', 'six');
	const DIXHUIT = at('seuil', 'dix-huit');
	const RISQUE = at('seuil', 'risque');
	const DOUZE = at('seuil', 'douze');
	const ELEVE = at('seuil', 'eleve');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'LE SEUIL');
					pxCounter(g, 6, TOTAL);
					if (f >= RISQUE && f < DOUZE) banner(g, '18 OU MOINS', 200, PX.text);
					if (f >= ELEVE) banner(g, 'RISQUE ÉLEVÉ', 200);
					total(g, 12, 40);
				}}
				draw={(g, f) => {
					paper(g);
					scale(g, f, ramp(f, DIXHUIT - 2, DIXHUIT + 2), ramp(f, DOUZE - 6, DOUZE + 6), ramp(f, SIX, SIX + 4));
				}}
			/>
			<Note at={DIXHUIT - 2} to={ELEVE - 4} y={NOTE_Y} size={48}>
				18 ou moins : à risque
			</Note>
			<Note at={ELEVE - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				12 : risque élevé
			</Note>
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const POSITION = at('fin', 'position');
	const MATELAS = at('fin', 'matelas');
	const PEAU = at('fin', 'peau');
	const SERIE = at('fin', 'serie');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, 'ON AGIT');
					pxCounter(g, 6, TOTAL);
					const rows: [string, number][] = [
						['1 · POSITION', POSITION],
						['2 · MATELAS', MATELAS],
						['3 · LA PEAU', PEAU],
					];
					rows.forEach(([t, w], i) => {
						if (f < w || f >= SERIE - 4) return;
						g.rect(62, 70 + i * 28, 114, 22, PX.panel);
						g.box(62, 70 + i * 28, 114, 22, PX.text);
						g.textS(t, 68, 77 + i * 28, PX.text);
					});
				}}
				draw={(g, f) => pxBedScene(g, f, 0)}
			/>
			<PixelNext t0={SERIE} kicker="SÉRIE TERMINÉE">Les plaies n'ont plus de secret pour toi</PixelNext>
		</AbsoluteFill>
	);
};

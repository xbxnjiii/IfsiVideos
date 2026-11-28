// « Les 4 stades de l'escarre » (n° 107, série « Les plaies » en pixel 8-bit, 3/10). Accroche : image 0 = la coupe au
// sacrum avec une escarre de stade 4 (on voit l'os), puis RETOUR EN ARRIÈRE jusqu'à la simple rougeur ; puis un stade
// par scène sur la même coupe (le cratère descend), l'inclassable (croûte noire), et la fin annonce le code couleur.
// Sources : NPIAP 2016 et EPUAP-NPIAP-PPPIA 2019 (stade 1 érythème non blanchissable d'une peau intacte ; stade 2 perte
// partielle du derme, phlyctène ou plaie superficielle rose ; stade 3 perte de toute l'épaisseur de la peau, graisse
// visible ; stade 4 perte tissulaire avec muscle, tendon ou os exposé ; inclassable : fond masqué par une nécrose ou de
// la fibrine). Aucun chiffre non sourcé à l'écran.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {Stamp} from '../../brand/kit';
import {flowPhase, PixelFull, PX, pxCounter, pxTag} from '../../brand/pixel';
import {pxSacrumSection, pxSkinPatch, pxWoundTop, SEC, SECTION_DEFAULT, SectionState, secY} from '../../brand/pixelplaies';
import {banner, label, NOTE_Y, PixelNext, ramp} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;
/** La coupe du patient tourné sur le côté (pas de matelas sous la plaie), sang qui circule. */
const OPEN: SectionState = {...SECTION_DEFAULT, comp: 0, mattress: false, gap: 0, arrows: 0, lesion: 0, lesionK: 0.8, rougeur: 0.8, o2: 0.7, phase: 0};
const sec = (f: number, more: Partial<SectionState>): SectionState => ({...OPEN, f, phase: flowPhase(() => 0.7, f), ...more});

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const OS = at('intro', "l'os");
	const POURTANT = at('intro', 'pourtant');
	const ROUGEUR = at('intro', 'rougeur');
	const VOICI = at('intro', 'voici');
	const back = (f: number) => ramp(f, POURTANT, ROUGEUR + 4); // retour en arrière : le cratère se referme
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, f < POURTANT ? 'SOUS LA PEAU' : 'RETOUR', f >= POURTANT);
					pxCounter(g, 0, TOTAL);
					if (f < POURTANT) banner(g, 'STADE 4', 34);
					else if (f >= VOICI) banner(g, '4 STADES', 34, PX.text);
					// lignes de rembobinage
					if (f >= POURTANT && f < ROUGEUR + 6) for (let i = 0; i < 6; i++) g.rect(0, ((i * 53 + f * 9) % 300) + 10, 180, 1, PX.text);
				}}
				draw={(g, f) => {
					const k = 1 - back(f);
					const s = sec(f, {crater: k > 0.02 ? 1.0 * k : 0, bed: PX.granu, lesion: 0.3 + 0.5 * k, pulse: f < POURTANT, rougeur: 1});
					pxSacrumSection(g, s);
					label(g, f, OS - 2, POURTANT, "ON VOIT\nL'OS", 112, 72, SEC.cx + 10, secY(SEC.cx + 10, 0.02, s), PX.pink);
					label(g, f, ROUGEUR, VOICI, 'UNE SIMPLE\nROUGEUR', 6, 250, SEC.cx - 10, secY(SEC.cx - 10, 0.97, s));
				}}
			/>
			<Note at={OS - 2} to={POURTANT - 4} y={NOTE_Y} size={50} tone={LPI.pink}>
				stade 4 : on voit l'os
			</Note>
			<Note at={POURTANT - 2} y={NOTE_Y} size={48}>
				et tout a commencé par une rougeur
			</Note>
			<Sfx name="whoosh" at={POURTANT} volume={0.2} />
		</AbsoluteFill>
	);
};

/** Dernière image = première image (la vidéo boucle). */
export const Loop: React.FC = () => (
	<Freeze frame={0}>
		<Hook />
	</Freeze>
);

/** Gabarit d'un stade : bandeau STADE n, compteur n/4, coupe, étiquettes et phrase clé. */
const Stage: React.FC<{n: number; draw: (f: number) => SectionState; labels?: (g: Parameters<typeof pxSacrumSection>[0], f: number, s: SectionState) => void; notes: React.ReactNode; tag?: string}> = ({n, draw, labels, notes, tag = 'SOUS LA PEAU'}) => (
	<AbsoluteFill>
		<PixelFull
			hud={(g, f) => {
				pxTag(g, tag);
				pxCounter(g, n, TOTAL, f < 6);
				banner(g, `STADE ${n}`, 34);
			}}
			draw={(g, f) => {
				const s = draw(f);
				pxSacrumSection(g, s);
				labels?.(g, f, s);
			}}
		/>
		{notes}
	</AbsoluteFill>
);

/* ═══════════════════════════════ STADE 1 ═══════════════════════════════ */
export const Stade1: React.FC = () => {
	const INTACTE = at('stade1', 'intacte');
	const BLANCHIT = at('stade1', 'blanchit');
	const DESSOUS = at('stade1', 'dessous');
	return (
		<Stage
			n={1}
			draw={(f) => {
				const p = ((f - BLANCHIT) % 40) / 40;
				const press = f < BLANCHIT ? 0 : p < 0.5 ? ramp(p, 0, 0.12) : 1 - ramp(p, 0.5, 0.62);
				return sec(f, {rougeur: 1, leak: 1, leakD: 0.86, leakR: 0.45, lesion: 0.3 * ramp(f, DESSOUS, DESSOUS + 14), pulse: f >= DESSOUS, finger: f < BLANCHIT ? 0 : 0.25 + 0.75 * press, blanch: press});
			}}
			labels={(g, f, s) => {
				label(g, f, INTACTE, BLANCHIT, 'PEAU\nINTACTE', 112, 252, SEC.cx + 30, secY(SEC.cx + 30, 0.98, s));
				label(g, f, BLANCHIT, DESSOUS, 'NE BLANCHIT\nPAS', 6, 230, SEC.cx - 8, secY(SEC.cx - 8, 0.95, s), PX.pink);
				label(g, f, DESSOUS, 1e9, 'TISSUS QUI\nSOUFFRENT', 6, 176, 64, secY(64, 0.12, s), PX.pink);
			}}
			notes={
				<>
					<Note at={INTACTE - 2} y={NOTE_Y} size={44}>
						peau intacte, rougeur qui ne blanchit pas
					</Note>
				</>
			}
		/>
	);
};

/* ═══════════════════════════════ STADE 2 ═══════════════════════════════ */
export const Stade2: React.FC = () => {
	const OUVRE = at('stade2', "s'ouvre");
	const CLOQUE = at('stade2', 'cloque');
	const PLAIE = at('stade2', 'plaie');
	const DERME = at('stade2', 'derme');
	return (
		<Stage
			n={2}
			draw={(f) => {
				const blister = f < PLAIE ? ramp(f, CLOQUE - 4, CLOQUE + 8) : 0;
				const open = f >= PLAIE ? 0.12 * ramp(f, PLAIE, PLAIE + 8) : f >= OUVRE && f < CLOQUE - 4 ? 0.1 * ramp(f, OUVRE, OUVRE + 8) : 0;
				return sec(f, {rougeur: 1, lesion: 0.3, blister, crater: open, bed: PX.epith});
			}}
			labels={(g, f, s) => {
				label(g, f, CLOQUE, PLAIE, 'UNE CLOQUE', 100, 262, SEC.cx + 10, secY(SEC.cx + 10, 1, s) + 6);
				label(g, f, PLAIE, DERME, 'PLAIE ROSE\nPEU PROFONDE', 6, 252, SEC.cx - 10, secY(SEC.cx - 10, 0.95, s));
				label(g, f, DERME, 1e9, 'LE DERME EST\nTOUCHÉ', 6, 196, SEC.cx - 14, secY(SEC.cx - 14, 0.86, s), PX.pink);
			}}
			notes={
				<Note at={CLOQUE - 2} y={NOTE_Y} size={44}>
					une cloque ou une plaie superficielle
				</Note>
			}
		/>
	);
};

/* ═══════════════════════════════ STADE 3 ═══════════════════════════════ */
export const Stade3: React.FC = () => {
	const TOUTE = at('stade3', 'toute');
	const GRAISSE = at('stade3', 'graisse');
	const MUSCLE = at('stade3', 'muscle');
	return (
		<Stage
			n={3}
			draw={(f) => sec(f, {rougeur: 1, lesion: 0.3, crater: 0.12 + 0.36 * ramp(f, TOUTE - 2, TOUTE + 20), bed: PX.fibrin})}
			labels={(g, f, s) => {
				label(g, f, TOUTE + 8, GRAISSE, 'TOUTE LA\nPEAU DÉTRUITE', 6, 252, SEC.cx - 22, secY(SEC.cx - 22, 0.94, s));
				label(g, f, GRAISSE, 1e9, 'ON VOIT LA\nGRAISSE', 6, 176, SEC.cx - 12, secY(SEC.cx - 12, 0.54, s), PX.pink);
				label(g, f, MUSCLE, 1e9, 'PAS ENCORE\nLE MUSCLE', 104, 88, SEC.cx + 30, secY(SEC.cx + 30, 0.2, s));
			}}
			notes={
				<Note at={TOUTE - 2} y={NOTE_Y} size={46}>
					toute la peau : on voit la graisse
				</Note>
			}
		/>
	);
};

/* ═══════════════════════════════ STADE 4 ═══════════════════════════════ */
export const Stade4: React.FC = () => {
	const DESCEND = at('stade4', 'descend');
	const MUSCLE = at('stade4', 'muscle');
	const OS = at('stade4', "l'os");
	const INFECTION = at('stade4', "d'infection");
	return (
		<Stage
			n={4}
			draw={(f) => sec(f, {rougeur: 1, lesion: 0.5, pulse: f >= INFECTION, crater: 0.48 + 0.52 * ramp(f, DESCEND - 2, OS + 6), bed: PX.granu})}
			labels={(g, f, s) => {
				label(g, f, MUSCLE, OS, 'LE MUSCLE', 6, 150, SEC.cx - 20, secY(SEC.cx - 20, 0.18, s));
				label(g, f, OS, 1e9, "L'OS EST\nÀ NU", 112, 72, SEC.cx + 6, secY(SEC.cx + 6, 0.01, s), PX.pink);
				label(g, f, INFECTION, 1e9, "RISQUE\nD'INFECTION", 6, 176, SEC.cx - 24, secY(SEC.cx - 24, 0.3, s), PX.pink);
			}}
			notes={
				<Note at={MUSCLE - 2} y={NOTE_Y} size={46} tone={LPI.pink}>
					jusqu'au muscle… ou à l'os
				</Note>
			}
		/>
	);
};

/* ═══════════════════════════════ INCLASSABLE ═══════════════════════════════ */
export const Inclassable: React.FC = () => {
	const CROUTE = at('inclassable', 'croute');
	const PROF = at('inclassable', 'profondeur');
	const INCL = at('inclassable', 'inclassable');
	return (
		<AbsoluteFill>
			<PixelFull
				hud={(g, f) => {
					pxTag(g, 'SOUS LA PEAU');
					pxCounter(g, 4, TOTAL);
					banner(g, f < INCL ? 'STADE ?' : 'INCLASSABLE', 34, f < INCL ? PX.text : PX.pink);
				}}
				draw={(g, f) => {
					const s = sec(f, {rougeur: 1, lesion: 0.4, crater: 0.7, bed: PX.granu, scab: ramp(f, CROUTE - 2, CROUTE + 16)});
					pxSacrumSection(g, s);
					label(g, f, CROUTE + 4, 1e9, 'CROÛTE\nNOIRE', 112, 252, SEC.cx + 14, secY(SEC.cx + 14, 0.95, s));
					if (f >= PROF && Math.floor(f / 5) % 2 === 0) g.textS('?', SEC.cx - 4, secY(SEC.cx, 0.55, s), PX.pink, 16);
				}}
			/>
			<Note at={CROUTE - 2} to={INCL - 4} y={NOTE_Y} size={46}>
				le fond est caché
			</Note>
			<Note at={INCL - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				escarre inclassable
			</Note>
			<Stamp at={INCL + 2} x={540} y={1180} text="INCLASSABLE" size={66} />
			<Sfx name="stamp" at={INCL + 2} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ═══════════════════════════════ FIN : LES COULEURS ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const NOIR = at('fin', 'noir');
	const JAUNE = at('fin', 'jaune');
	const ROUGE = at('fin', 'rouge');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g) => {
					pxTag(g, 'LES COULEURS');
					pxCounter(g, 4, TOTAL);
				}}
				draw={(g, f) => {
					pxSkinPatch(g);
					pxWoundTop(g, {black: 0.3, yellow: 0.3, pink: 0.08, cx: 90, cy: 160, rx: 62, ry: 48, f});
					label(g, f, NOIR, 1e9, 'NOIR ?', 20, 240, 52, 170);
					label(g, f, JAUNE, 1e9, 'JAUNE ?', 116, 70, 116, 150);
					label(g, f, ROUGE, 1e9, 'ROUGE ?', 64, 262, 92, 190, PX.pink);
				}}
			/>
			<PixelNext t0={PROCH}>Le code couleur des plaies</PixelNext>
		</AbsoluteFill>
	);
};

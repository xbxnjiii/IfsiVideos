// « Noir, jaune, rouge, rose : le code couleur des plaies » (n° 108, série « Les plaies » en pixel 8-bit, 4/10).
// Accroche : image 0 = une plaie vue de dessus qui montre les 4 couleurs, les 4 pastilles claquent au mot. Puis une
// couleur par scène : la plaie vue de dessus (dehors, clair), puis le cercle du scanner ouvre la coupe (dedans,
// sombre) : nécrose qu'on retire (détersion), fibrine, bourgeon qui comble, peau rose qui avance depuis les bords.
// Fin : l'ordre, la plaie qui guérit en accéléré, prochaine vidéo. Sources : classification colorielle des plaies
// (échelle « noir, jaune, rouge, rose » enseignée en IFSI ; HAS 2009, « Les pansements : indications et utilisations
// recommandées » : détersion de la nécrose et de la fibrine, bourgeon et épidermisation à protéger, milieu humide).
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Note} from '../../brand/bold';
import {flowPhase, PixelFull, Px, PX, pxBubble, pxCounter, pxTag} from '../../brand/pixel';
import {pxReveal, pxSacrumSection, pxSkinPatch, pxWoundTop, SEC, SECTION_DEFAULT, SectionState, secY, WoundTopState} from '../../brand/pixelplaies';
import {label, NOTE_Y, PixelNext, ramp, sectionLayer} from '../../brand/pixelshow';
import {Sfx} from '../../brand/Sfx';
import {LPI} from '../../brand/theme';
import {at} from './timeline';

const TOTAL = 4;
const WOUND: Omit<WoundTopState, 'f'> = {black: 0, yellow: 0, pink: 0, cx: 90, cy: 170, rx: 60, ry: 46};
const OPEN: SectionState = {...SECTION_DEFAULT, comp: 0, mattress: false, arrows: 0, lesion: 0, rougeur: 0.6, o2: 0.7};
const sec = (f: number, more: Partial<SectionState>): SectionState => ({...OPEN, f, phase: flowPhase(() => 0.7, f), crater: 0.45, ...more});

const SWATCHES: [string, string][] = [
	['NOIR', PX.necro],
	['JAUNE', PX.fibrin],
	['ROUGE', PX.granu],
	['ROSE', PX.epith],
];
/** Les 4 pastilles du code couleur en bas : `shown` = combien sont visibles, `hi` = celle qu'on éclaire. */
const swatches = (g: Px, shown: number, hi = -1, y = 262) => {
	for (let i = 0; i < Math.min(4, shown); i++) {
		const x = 2 + i * 44;
		g.rect(x, y, 42, 40, PX.panel);
		g.box(x, y, 42, 40, i === hi ? PX.pink : PX.line);
		g.rect(x + 4, y + 4, 34, 18, SWATCHES[i][1]);
		g.box(x + 4, y + 4, 34, 18, PX.text);
		g.textS(SWATCHES[i][0], x + 21 - SWATCHES[i][0].length * 4, y + 27, i === hi ? PX.pink : PX.text);
	}
};

/* ═══════════════════════════════ ACCROCHE ═══════════════════════════════ */
export const Hook: React.FC = () => {
	const NOIR = at('intro', 'noir');
	const JAUNE = at('intro', 'jaune');
	const ROUGE = at('intro', 'rouge');
	const ROSE = at('intro', 'rose');
	const SOIN = at('intro', 'soin');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxBubble(g, 'UNE COULEUR', 'UN SOIN ?', Infinity, 30, 13);
					pxCounter(g, 0, TOTAL);
					swatches(g, f < NOIR ? 0 : f < JAUNE ? 1 : f < ROUGE ? 2 : f < ROSE ? 3 : 4);
				}}
				draw={(g, f) => {
					pxSkinPatch(g);
					pxWoundTop(g, {...WOUND, black: 0.28, yellow: 0.28, pink: 0.22, f});
				}}
			/>
			<Note at={SOIN - 2} y={NOTE_Y} size={48}>
				la couleur te dit quel soin faire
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

/**
 * Gabarit d'une couleur : plaie vue de dessus jusqu'au mot `inAt`, puis le scanner ouvre la coupe.
 * `top` et `cut` décrivent la plaie à chaque image ; `labels` posent les étiquettes dans la coupe.
 */
const Color: React.FC<{n: number; tag: string; inAt: number; top: (f: number) => Partial<WoundTopState>; cut: (f: number) => Partial<SectionState>; labels?: (g: Px, f: number, s: SectionState) => void; children?: React.ReactNode}> = ({n, tag, inAt, top, cut, labels, children}) => (
	<AbsoluteFill>
		<PixelFull
			scan={false}
			hud={(g, f) => {
				pxTag(g, f < inAt ? tag : 'SOUS LA PEAU', f >= inAt);
				pxCounter(g, n, TOTAL, f < 6);
				if (f < inAt) swatches(g, 4, n - 1);
			}}
			draw={(g, f) => {
				const s = sec(f, cut(f));
				if (f < inAt + 10) {
					pxSkinPatch(g);
					pxWoundTop(g, {...WOUND, ...top(f), f});
					if (f >= inAt) pxReveal(g, sectionLayer(s), ramp(f, inAt, inAt + 10), WOUND.cx, WOUND.cy);
					return;
				}
				pxSacrumSection(g, s);
				labels?.(g, f, s);
			}}
		/>
		<Sfx name="whoosh" at={inAt} volume={0.18} />
		{children}
	</AbsoluteFill>
);

/* ═══════════════════════════════ NOIR ═══════════════════════════════ */
export const Noir: React.FC = () => {
	const TISSU = at('noir', 'tissu');
	const EMPECHE = at('noir', 'empeche');
	const ENLEVER = at('noir', "l'enlever");
	const DETERSION = at('noir', 'detersion');
	return (
		<Color
			n={1}
			tag='NOIR'
			inAt={TISSU}
			top={() => ({black: 1})}
			cut={(f) => ({scab: 1 - ramp(f, ENLEVER, DETERSION + 20), bed: PX.granu})}
			labels={(g, f, s) => {
				label(g, f, TISSU + 10, ENLEVER, 'NÉCROSE :\nTISSU MORT', 6, 176, SEC.cx - 20, secY(SEC.cx - 20, 0.9, s));
				label(g, f, ENLEVER, 1e9, 'ON\nL’ENLÈVE', 112, 200, SEC.cx + 18, secY(SEC.cx + 18, 0.92, s), PX.pink);
			}}
		>
			<Note at={TISSU - 2} to={DETERSION - 4} y={NOTE_Y} size={46}>
				noir = nécrose, un tissu mort
			</Note>
			<Note at={DETERSION - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				on l'enlève : la détersion
			</Note>
		</Color>
	);
};

/* ═══════════════════════════════ JAUNE ═══════════════════════════════ */
export const Jaune: React.FC = () => {
	const COUCHE = at('jaune', 'couche');
	const FREINE = at('jaune', 'freine');
	const CONTINUE = at('jaune', 'continue');
	return (
		<Color
			n={2}
			tag='JAUNE'
			inAt={COUCHE}
			top={() => ({black: 0, yellow: 1})}
			cut={(f) => ({bed: PX.fibrin, fill: 0.18 * (1 - ramp(f, CONTINUE, CONTINUE + 20))})}
			labels={(g, f, s) => {
				label(g, f, COUCHE + 10, 1e9, 'FIBRINE :\nMOLLE,\nCOLLANTE', 6, 168, SEC.cx - 28, secY(SEC.cx - 28, 0.8, s));
				label(g, f, FREINE, 1e9, 'ELLE FREINE\nLA GUÉRISON', 88, 92, SEC.cx + 14, secY(SEC.cx + 14, 0.58, s), PX.pink);
			}}
		>
			<Note at={COUCHE - 2} to={CONTINUE - 4} y={NOTE_Y} size={46}>
				jaune = fibrine, molle et collante
			</Note>
			<Note at={CONTINUE - 2} y={NOTE_Y} size={50} tone={LPI.pink}>
				on continue la détersion
			</Note>
		</Color>
	);
};

/* ═══════════════════════════════ ROUGE ═══════════════════════════════ */
export const Rouge: React.FC = () => {
	const TISSU = at('rouge', 'tissu');
	const VAISSEAUX = at('rouge', 'vaisseaux');
	const COMBLE = at('rouge', 'comble');
	const PROTEGE = at('rouge', 'protege');
	const HUMIDE = at('rouge', 'humide');
	return (
		<Color
			n={3}
			tag='ROUGE'
			inAt={TISSU}
			top={() => ({black: 0, yellow: 0})}
			cut={(f) => ({bed: PX.granu, fill: 0.2 + 0.6 * ramp(f, COMBLE - 6, COMBLE + 30)})}
			labels={(g, f, s) => {
				label(g, f, TISSU + 10, 1e9, 'BOURGEON :\nTISSU NEUF', 6, 168, SEC.cx - 24, secY(SEC.cx - 24, 0.7, s), PX.pink);
				label(g, f, VAISSEAUX, PROTEGE, 'PLEIN DE\nVAISSEAUX', 104, 92, SEC.cx + 10, secY(SEC.cx + 10, 0.62, s));
				label(g, f, PROTEGE, 1e9, 'ON LE\nPROTÈGE', 112, 220, SEC.cx + 22, secY(SEC.cx + 22, 0.98, s));
				// milieu humide : gouttelettes sur l'ouverture de la plaie
				if (f >= HUMIDE) for (let i = 0; i < 9; i++) g.rect(SEC.cx - 28 + i * 7, secY(SEC.cx - 28 + i * 7, 1, s) + 4 + ((i * 5 + Math.floor(f / 5)) % 4), 2, 3, PX.sky);
			}}
		>
			<Note at={TISSU - 2} to={PROTEGE - 4} y={NOTE_Y} size={46}>
				rouge = bourgeon, il comble la plaie
			</Note>
			<Note at={PROTEGE - 2} y={NOTE_Y} size={46} tone={LPI.blue}>
				on le protège, en milieu humide
			</Note>
		</Color>
	);
};

/* ═══════════════════════════════ ROSE ═══════════════════════════════ */
export const Rose: React.FC = () => {
	const NOUVELLE = at('rose', 'nouvelle');
	const AVANCE = at('rose', 'avance');
	const FRAGILE = at('rose', 'fragile');
	return (
		<Color
			n={4}
			tag='ROSE'
			inAt={AVANCE + 20}
			top={(f) => ({black: 0, yellow: 0, pink: 0.25 + 0.45 * ramp(f, NOUVELLE, AVANCE + 20)})}
			cut={(f) => ({bed: PX.granu, fill: 0.92, epi: 0.4 + 0.5 * ramp(f, AVANCE + 20, FRAGILE + 20)})}
			labels={(g, f, s) => {
				label(g, f, AVANCE + 28, 1e9, 'LA PEAU\nAVANCE', 6, 230, SEC.cx - 40, secY(SEC.cx - 40, 0.97, s), PX.pink);
				label(g, f, FRAGILE, 1e9, 'ENCORE\nFRAGILE', 112, 220, SEC.cx + 6, secY(SEC.cx + 6, 0.98, s));
			}}
		>
			<Note at={NOUVELLE - 2} to={FRAGILE - 4} y={NOTE_Y} size={44}>
				rose = la nouvelle peau, depuis les bords
			</Note>
			<Note at={FRAGILE - 2} y={NOTE_Y} size={50} tone={LPI.blue}>
				fragile : on la protège
			</Note>
		</Color>
	);
};

/* ═══════════════════════════════ FIN : L'ORDRE ═══════════════════════════════ */
export const Fin: React.FC = () => {
	const NOIR = at('fin', 'noir');
	const JAUNE = at('fin', 'jaune');
	const ROUGE = at('fin', 'rouge');
	const ROSE = at('fin', 'rose');
	const GUERIT = at('fin', 'guerit');
	const PROCH = at('fin', 'prochaine');
	return (
		<AbsoluteFill>
			<PixelFull
				scan={false}
				hud={(g, f) => {
					pxTag(g, "L'ORDRE", true);
					pxCounter(g, 4, TOTAL);
					const hi = f < NOIR ? -1 : f < JAUNE ? 0 : f < ROUGE ? 1 : f < ROSE ? 2 : 3;
					if (f < PROCH - 4) swatches(g, 4, hi);
				}}
				draw={(g, f) => {
					pxSkinPatch(g);
					// la plaie guérit en accéléré, au rythme des couleurs
					const k1 = ramp(f, NOIR, JAUNE);
					const k2 = ramp(f, JAUNE, ROUGE);
					const k3 = ramp(f, ROSE, GUERIT + 20);
					const r = 1 - 0.55 * k3;
					pxWoundTop(g, {...WOUND, black: 1 - k1, yellow: k1 * (1 - k2), pink: Math.min(0.95, 0.1 + 0.85 * k3), rx: WOUND.rx * r, ry: WOUND.ry * r, f});
				}}
			/>
			<Note at={GUERIT - 20} y={NOTE_Y} size={46}>
				plus elle s'éclaircit, plus elle guérit
			</Note>
			<PixelNext t0={PROCH}>Le pied diabétique</PixelNext>
		</AbsoluteFill>
	);
};

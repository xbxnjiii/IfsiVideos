// Outils communs des vidéos « Les plaies » en pixel plein cadre (n° 105 et suivantes) : temps au mot, étiquettes,
// bandeau, coupe à part pour le scanner, carte « prochaine vidéo », composition qui boucle (fondus silencieux, pas de
// bruits d'arcade, fond clair de la marque autour de la carte à 86 %).
import {fade} from '@remotion/transitions/fade';
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease} from './bold';
import {Episode, EpisodeTransition} from './episode';
import type {Beat} from './MascotActor';
import {PX, Px, pxLabel, typedAt} from './pixel';
import {pxSacrumSection, SectionState} from './pixelplaies';
import {NextCard} from './short';
import {LPI} from './theme';
import type {Timeline} from './timeline';
import {clamp} from './ui';

/** Hauteur de la phrase clé (pastille de la marque) en bas de l'image. */
export const NOTE_Y = 1792;

/** 0 → 1 entre a et b (images quantifiées à 12 i/s). */
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], clamp);
/** vrai de a (compris) à b (exclu) */
export const during = (f: number, a: number, b = 1e9) => f >= a && f < b;

/** Étiquette à trait de rappel qui s'écrit au mot `t0` et disparaît à `t1`. */
export const label = (g: Px, f: number, t0: number, t1: number, text: string, tx: number, ty: number, ax: number, ay: number, tone?: string) => {
	if (during(f, t0, t1)) pxLabel(g, text, tx, ty, ax, ay, typedAt(f, t0, 1.2), tone);
};

/** Grand bandeau pixel centré (police 16). */
export const banner = (g: Px, text: string, y: number, tone: string = PX.pink) => {
	// au-delà de 10 caractères, la police 16 ne tient plus dans la largeur : police 8 dans un bandeau plus bas
	const big = text.length <= 10;
	const w = text.length * (big ? 16 : 8) + 16;
	const h = big ? 26 : 18;
	const x = Math.round(90 - w / 2);
	g.rect(x, y, w, h, PX.panel);
	g.box(x, y, w, h, tone);
	g.box(x + 2, y + 2, w - 4, h - 4, PX.line);
	g.textS(text, x + 8, y + (big ? 5 : 5), tone, big ? 16 : 8);
};

/** Coupe dessinée à part (pour le cercle du scanner). */
export const sectionLayer = (st: SectionState) => {
	const o = new Px(180, 320);
	o.fill(PX.bg);
	pxSacrumSection(o, st);
	return o;
};

/** Carte « prochaine vidéo » qui monte au mot `t0` et s'efface à `t1`. */
export const PixelNext: React.FC<{t0: number; t1?: number; kicker?: string; children: React.ReactNode}> = ({t0, t1 = 1e9, kicker, children}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 90, top: 1740, opacity: interpolate(frame, [t0 - 4, t0 + 4, t1 - 2, t1 + 4], [0, 1, 1, 0], clamp), transform: `translateY(${interpolate(frame, [t0 - 4, t0 + 6], [30, 0], ease)}px)`}}>
			<NextCard kicker={kicker}>{children}</NextCard>
		</div>
	);
};

/** Composition d'une vidéo pixel : fondus silencieux, pas de barre de progression, fond clair. */
export const PixelEpisode = <Id extends string>({tl, ids, scenes, mascot, voice, sfx}: {tl: Timeline; ids: readonly Id[]; scenes: Record<Id, React.FC>; mascot: Beat[]; voice: string | null; sfx: boolean}) => {
	const t: EpisodeTransition = {p: fade()};
	const transitions = Object.fromEntries(ids.slice(1).map((id) => [id, t])) as Record<Exclude<Id, 'intro'>, EpisodeTransition>;
	return <Episode tl={tl} ids={ids} scenes={scenes} transitions={transitions} mascot={mascot} progress={false} bg={LPI.paper} voice={voice} sfx={sfx} />;
};

/**
 * Mascotte type des vidéos pixel : en haut à gauche, jamais pixelisée ; un petit saut à chaque scène (clé `keys[i]`),
 * une réaction au mot (`cuts`), puis elle sort en courant avant la dernière image (boucle).
 */
export const pixelMascot = (starts: number[], endStart: number, first: {at: number; key: Beat['key']}, keys: Beat['key'][], cuts: {at: number; key: Beat['key']}[] = [], P: {x: number; y: number; size: number} = {x: 170, y: 540, size: 250}): Beat[] => {
	const beats: Beat[] = [{at: first.at, via: 'pop', key: first.key, ...P}];
	starts.forEach((st, i) => beats.push({at: st + 8, via: 'hop', dur: 18, key: keys[i % keys.length], ...P}));
	for (const c of cuts) beats.push({at: c.at, via: 'cut', key: c.key, ...P});
	beats.sort((a, b) => a.at - b.at);
	beats.push({at: endStart - 14, via: 'pop', key: 'poses/course', x: 640, y: 1890, size: 480});
	beats.push({at: endStart + 1, via: 'run', dur: 12, key: 'poses/course', x: 1460, y: 1890, size: 480});
	return beats;
};

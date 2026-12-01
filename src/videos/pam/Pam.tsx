// « La pression artérielle moyenne » (n° 115, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Calcul, Definition, Fin, Hook, Loop, Pourquoi, Seuil} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type PamProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, definition: Definition, pourquoi: Pourquoi, calcul: Calcul, seuil: Seuil, fin: Fin, end: Loop};

export const Pam: React.FC<PamProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/pam/voix.wav' : null} sfx={sfx} />;

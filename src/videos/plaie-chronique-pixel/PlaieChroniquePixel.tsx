// « La plaie chronique » (n° 113, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Bloquee, Causes, Definition, Fin, Freins, Hook, Loop} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type PlaieChroniquePixelProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, definition: Definition, bloquee: Bloquee, causes: Causes, freins: Freins, fin: Fin, end: Loop};

export const PlaieChroniquePixel: React.FC<PlaieChroniquePixelProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/plaie-chronique-pixel/voix.wav' : null} sfx={sfx} />;

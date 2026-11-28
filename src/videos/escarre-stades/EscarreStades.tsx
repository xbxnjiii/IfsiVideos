// « Les 4 stades de l'escarre » (n° 107, série « Les plaies » en pixel 8-bit, 3/10). Storyboard dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Fin, Hook, Inclassable, Loop, Stade1, Stade2, Stade3, Stade4} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type EscarreStadesProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, stade1: Stade1, stade2: Stade2, stade3: Stade3, stade4: Stade4, inclassable: Inclassable, fin: Fin, end: Loop};

export const EscarreStades: React.FC<EscarreStadesProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/escarre-stades/voix.wav' : null} sfx={sfx} />;

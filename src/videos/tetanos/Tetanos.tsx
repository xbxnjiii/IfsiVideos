// « Le tétanos et le clou rouillé » (n° 111, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Fin, Hook, Loop, Microbe, Muscles, Profond, Vaccin} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type TetanosProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, microbe: Microbe, profond: Profond, muscles: Muscles, vaccin: Vaccin, fin: Fin, end: Loop};

export const Tetanos: React.FC<TetanosProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/tetanos/voix.wav' : null} sfx={sfx} />;

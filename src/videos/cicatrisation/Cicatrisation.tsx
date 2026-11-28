// « La cicatrisation en 4 étapes » (n° 112, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Bourgeon, Detersion, Epiderm, Fin, Hook, Loop, Maturation} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type CicatrisationProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, detersion: Detersion, bourgeon: Bourgeon, epiderm: Epiderm, maturation: Maturation, fin: Fin, end: Loop};

export const Cicatrisation: React.FC<CicatrisationProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/cicatrisation/voix.wav' : null} sfx={sfx} />;

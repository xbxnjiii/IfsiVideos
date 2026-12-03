// « Les tissus » (n° 119, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Conjonctif, Epithelial, Fin, Hook, Loop, Musculaire, Nerveux} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type TissusProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, epithelial: Epithelial, conjonctif: Conjonctif, musculaire: Musculaire, nerveux: Nerveux, fin: Fin, end: Loop};

export const Tissus: React.FC<TissusProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/tissus/voix.wav' : null} sfx={sfx} />;

// « Les appareils et systèmes » (n° 121, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Cardio, Definition, Digestif, Fin, Hook, Loop, Nerveux, Respi, Urinaire} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type AppareilsProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, definition: Definition, cardio: Cardio, respi: Respi, nerveux: Nerveux, digestif: Digestif, urinaire: Urinaire, fin: Fin, end: Loop};

export const Appareils: React.FC<AppareilsProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/appareils/voix.wav' : null} sfx={sfx} />;

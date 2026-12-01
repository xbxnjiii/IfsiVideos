// « Bien peser un patient » (n° 116, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Balance, Fin, Hook, Loop, Moment, Noter, Tenue} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type PoidsProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, balance: Balance, moment: Moment, tenue: Tenue, noter: Noter, fin: Fin, end: Loop};

export const Poids: React.FC<PoidsProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/poids/voix.wav' : null} sfx={sfx} />;

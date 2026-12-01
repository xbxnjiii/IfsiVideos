// « L'IMC » (n° 118, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Age, Calcul, Fin, Hook, Limites, Loop, Normes} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type ImcProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, calcul: Calcul, normes: Normes, age: Age, limites: Limites, fin: Fin, end: Loop};

export const Imc: React.FC<ImcProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/imc/voix.wav' : null} sfx={sfx} />;

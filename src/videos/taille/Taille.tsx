// « Bien mesurer la taille » (n° 117, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Alite, Curseur, Fin, Hook, Loop, Position, Toise} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type TailleProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, toise: Toise, position: Position, curseur: Curseur, alite: Alite, fin: Fin, end: Loop};

export const Taille: React.FC<TailleProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/taille/voix.wav' : null} sfx={sfx} />;

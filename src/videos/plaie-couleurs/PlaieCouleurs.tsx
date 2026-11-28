// « Le code couleur des plaies » (n° 108, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Fin, Hook, Jaune, Loop, Noir, Rose, Rouge} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type PlaieCouleursProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, noir: Noir, jaune: Jaune, rouge: Rouge, rose: Rose, fin: Fin, end: Loop};

export const PlaieCouleurs: React.FC<PlaieCouleursProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/plaie-couleurs/voix.wav' : null} sfx={sfx} />;

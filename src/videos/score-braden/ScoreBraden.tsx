// « Le score de Braden » (n° 114, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Criteres1, Criteres2, Fin, Hook, Loop, Principe, Seuil} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type ScoreBradenProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, principe: Principe, criteres1: Criteres1, criteres2: Criteres2, seuil: Seuil, fin: Fin, end: Loop};

export const ScoreBraden: React.FC<ScoreBradenProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/score-braden/voix.wav' : null} sfx={sfx} />;

// « Pied diabétique : il ne sent rien » (n° 109, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Fin, Geste, Hook, Loop, Nerfs, Plaie, Sang} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type PiedDiabetiquePixelProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, nerfs: Nerfs, plaie: Plaie, sang: Sang, geste: Geste, fin: Fin, end: Loop};

export const PiedDiabetiquePixel: React.FC<PiedDiabetiquePixelProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/pied-diabetique-pixel/voix.wav' : null} sfx={sfx} />;

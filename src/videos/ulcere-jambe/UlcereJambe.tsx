// « Ulcère veineux ou artériel » (n° 110, série « Les plaies » en pixel 8-bit). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Arteriel, Bande, Fin, Hook, Ips, Loop, Veineux} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type UlcereJambeProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, veineux: Veineux, arteriel: Arteriel, bande: Bande, ips: Ips, fin: Fin, end: Loop};

export const UlcereJambe: React.FC<UlcereJambeProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/ulcere-jambe/voix.wav' : null} sfx={sfx} />;

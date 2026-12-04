// « Les organes » (n° 120, format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Cerveau, Coeur, Fin, Foie, Hook, Loop, Organe, Poumons, Reins} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type OrganesProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, organe: Organe, cerveau: Cerveau, coeur: Coeur, poumons: Poumons, foie: Foie, reins: Reins, fin: Fin, end: Loop};

export const Organes: React.FC<OrganesProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/organes/voix.wav' : null} sfx={sfx} />;

// « La cellule à annoter » (n° 104, v2 au format pixel plein cadre). Déroulé et sources dans l'en-tête de Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Energie, Enveloppe, Fabrication, Fin, Hook, Loop, Noyau} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type LaCelluleSchemaProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, enveloppe: Enveloppe, noyau: Noyau, fabrication: Fabrication, energie: Energie, fin: Fin, end: Loop};

export const LaCelluleSchema: React.FC<LaCelluleSchemaProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/la-cellule-schema/voix.wav' : null} sfx={sfx} />;

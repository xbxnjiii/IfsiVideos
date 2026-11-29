// « L'organisation du corps humain » (n° 102, v2 au format pixel plein cadre). Déroulé et sources dans Scenes.tsx.
import React from 'react';
import {PixelEpisode} from '../../brand/pixelshow';
import {MASCOT} from './mascot';
import {Appareil, Cellule, Fin, Hook, Loop, Organe, Organisme, Tissu} from './Scenes';
import {SCENE_IDS, SceneId, TL} from './timeline';

export type OrganisationCorpsSchemaProps = {voice: boolean; sfx: boolean};

const SCENES: Record<SceneId, React.FC> = {intro: Hook, cellule: Cellule, tissu: Tissu, organe: Organe, appareil: Appareil, organisme: Organisme, fin: Fin, end: Loop};

export const OrganisationCorpsSchema: React.FC<OrganisationCorpsSchemaProps> = ({voice, sfx}) => <PixelEpisode tl={TL} ids={SCENE_IDS} scenes={SCENES} mascot={MASCOT} voice={voice ? 'voix/organisation-corps-schema/voix.wav' : null} sfx={sfx} />;

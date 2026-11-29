// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['cellule', 'tissu', 'organe', 'appareil', 'organisme', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'milliards'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/important', 'gestes/regardez', 'gestes/presente', 'gestes/ok'],
	[{at: abs('organisme', 'toi'), key: 'expressions/youpi'}],
);

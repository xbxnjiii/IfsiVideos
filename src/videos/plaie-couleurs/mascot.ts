// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['noir', 'jaune', 'rouge', 'rose', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "soin"), key: 'gestes/question'},
	['gestes/presente', 'expressions/reflechit', 'gestes/ok', 'gestes/bravo', 'gestes/regardez'],
	[{at: abs('noir', "detersion"), key: 'gestes/important'}],
);

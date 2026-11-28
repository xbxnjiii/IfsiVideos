// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['stade1', 'stade2', 'stade3', 'stade4', 'inclassable', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'commence'), key: 'expressions/inquiete'},
	['gestes/presente', 'expressions/reflechit', 'expressions/inquiete', 'expressions/stressee', 'gestes/question', 'gestes/regardez'],
	[{at: abs('stade4', "l'os"), key: 'gestes/attention'}],
);

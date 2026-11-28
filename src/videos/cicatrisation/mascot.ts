// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['detersion', 'bourgeon', 'epiderm', 'maturation', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "couleur"), key: 'gestes/question'},
	['gestes/presente', 'gestes/ok', 'gestes/bravo', 'expressions/joyeuse', 'expressions/inquiete'],
	[],
);

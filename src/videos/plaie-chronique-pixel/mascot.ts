// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['definition', 'bloquee', 'causes', 'freins', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "pourquoi"), key: 'gestes/question'},
	['gestes/presente', 'expressions/reflechit', 'gestes/astuce', 'expressions/inquiete', 'gestes/important'],
	[],
);

// Mascotte : en bas à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['calcul', 'normes', 'age', 'limites', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'depend'), key: 'expressions/questionnement'},
	['gestes/presente', 'gestes/astuce', 'gestes/important', 'expressions/reflechit', 'gestes/ok'],
	[{at: abs('age', 'attention'), key: 'expressions/alerte'}],
	{x: 130, y: 1800, size: 210},
);

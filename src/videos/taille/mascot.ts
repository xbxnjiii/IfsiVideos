// Mascotte : en bas à droite (la toise est à gauche), un petit saut par scène ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['toise', 'position', 'curseur', 'alite', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'retreci'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/regardez', 'gestes/astuce', 'expressions/reflechit', 'gestes/ok'],
	[],
	{x: 950, y: 1800, size: 210},
);

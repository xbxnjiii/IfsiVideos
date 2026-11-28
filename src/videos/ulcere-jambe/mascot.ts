// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['veineux', 'arteriel', 'bande', 'ips', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "aggraver"), key: 'expressions/surprise'},
	['gestes/presente', 'expressions/inquiete', 'gestes/astuce', 'expressions/reflechit', 'gestes/regardez'],
	[{at: abs('bande', "couperait"), key: 'gestes/erreur'}],
);

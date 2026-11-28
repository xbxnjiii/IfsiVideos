// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['microbe', 'profond', 'muscles', 'vaccin', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "tetanos"), key: 'expressions/surprise'},
	['gestes/presente', 'expressions/inquiete', 'expressions/stressee', 'gestes/astuce', 'gestes/regardez'],
	[{at: abs('muscles', "tuer"), key: 'gestes/attention'}],
);

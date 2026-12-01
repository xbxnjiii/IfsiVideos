// Mascotte : en bas à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['balance', 'moment', 'tenue', 'noter', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'grossi'), key: 'expressions/questionnement'},
	['gestes/presente', 'gestes/astuce', 'gestes/regardez', 'expressions/ecrit', 'gestes/ok'],
	[{at: abs('intro', 'non'), key: 'expressions/surprise'}],
	{x: 130, y: 1800, size: 210},
);

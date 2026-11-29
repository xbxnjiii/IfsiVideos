// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['enveloppe', 'noyau', 'fabrication', 'energie', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'quinze'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/regardez', 'gestes/important', 'gestes/ok'],
);

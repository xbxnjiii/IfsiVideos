// Mascotte : en haut à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['principe', 'criteres1', 'criteres2', 'seuil', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', "risque"), key: 'gestes/question'},
	['gestes/presente', 'situations/checklist', 'situations/checklist', 'gestes/attention', 'expressions/youpi'],
	[],
);

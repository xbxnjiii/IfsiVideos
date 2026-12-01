// Mascotte : en bas à gauche (en haut, elle cacherait le scope), un petit saut par scène, une réaction au mot ; elle sort
// avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

export const MASCOT = pixelMascot(
	['definition', 'pourquoi', 'calcul', 'seuil', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'faux'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/regardez', 'gestes/important', 'gestes/ok'],
	[
		{at: abs('seuil', 'dessous'), key: 'expressions/inquiete'},
		{at: abs('fin', 'nourris'), key: 'expressions/youpi'},
	],
	{x: 130, y: 1800, size: 210},
);

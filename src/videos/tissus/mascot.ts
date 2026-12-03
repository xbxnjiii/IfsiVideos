// Mascotte : en bas à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

const BEATS = pixelMascot(
	['epithelial', 'conjonctif', 'musculaire', 'nerveux', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'quatre'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/important', 'gestes/regardez', 'gestes/ok'],
	[{at: abs('fin', 'corps'), key: 'expressions/youpi'}],
	{x: 130, y: 1800, size: 210},
);

// sur l'accroche et la fin (les 4 vignettes descendent jusqu'en bas), elle se fait plus petite, sous les noms
export const MASCOT = BEATS.map((b) => (b.at < start('epithelial') - 14 || (b.at >= start('fin') && b.at < start('end') - 14) ? {...b, y: 1880, size: 160} : b));

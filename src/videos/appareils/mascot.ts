// Mascotte : en bas à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

const BEATS = pixelMascot(
	['definition', 'cardio', 'respi', 'nerveux', 'digestif', 'urinaire', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'lesquels'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/important', 'gestes/regardez', 'gestes/presente', 'gestes/astuce', 'gestes/ok'],
	[{at: abs('fin', 'surveillances'), key: 'expressions/youpi'}],
	{x: 130, y: 1800, size: 210},
);

// sur l'accroche et la fin (le corps descend jusqu'en bas), elle se fait plus petite et plus basse
export const MASCOT = BEATS.map((b) => (b.at < start('definition') - 14 || (b.at >= start('fin') && b.at < start('end') - 14) ? {...b, y: 1880, size: 160} : b));

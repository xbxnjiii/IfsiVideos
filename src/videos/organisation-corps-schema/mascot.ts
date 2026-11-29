// Mascotte : en bas à gauche, un petit saut par scène, une réaction au mot ; elle sort avant la dernière image (boucle).
import {pixelMascot} from '../../brand/pixelshow';
import {abs, start} from './timeline';

const BEATS = pixelMascot(
	['cellule', 'tissu', 'organe', 'appareil', 'organisme', 'fin'].map((id) => start(id as never)),
	start('end'),
	{at: abs('intro', 'milliards'), key: 'expressions/surprise'},
	['gestes/presente', 'gestes/astuce', 'gestes/important', 'gestes/regardez', 'gestes/presente', 'gestes/ok'],
	[{at: abs('organisme', 'toi'), key: 'expressions/youpi'}],
	// en bas à gauche : en haut, elle cacherait les organes dessinés à gauche (foie, rein, cerveau)
	{x: 130, y: 1800, size: 210},
);

// sur la fin, elle passe à droite pour ne pas cacher la carte « prochaine vidéo » (posée à gauche)
export const MASCOT = BEATS.map((b) => (b.at >= start('fin') && b.at < start('end') - 14 ? {...b, x: 950} : b));

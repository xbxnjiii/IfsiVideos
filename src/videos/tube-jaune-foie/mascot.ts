// Jeu de la mascotte : discrète en bas de l'écran (écrit par scripts/brand/lab_mascot.py).
import type {Beat} from '../../brand/MascotActor';
import {SPOT} from '../../brand/episode';
import {start} from './timeline';

const {L, R} = SPOT;
const LOW = {y: 1790, size: 300};

export const MASCOT: Beat[] = [
	// accroche pixel (v2) : en haut à gauche, comme dans les vidéos pixel
	{at: start('intro') + 40, via: 'pop', key: 'expressions/surprise', x: 170, y: 540, size: 250},
	{at: start('intro') + 150, via: 'cut', key: 'expressions/reflechit', x: 170, y: 540, size: 250},
	{at: start('transa') + 8, via: 'hop', dur: 18, key: 'gestes/presente', ...L, ...LOW},
	{at: start('ggt') + 8, via: 'hop', dur: 18, key: 'gestes/astuce', ...R, ...LOW},
	{at: start('pal') + 8, via: 'hop', dur: 18, key: 'gestes/important', ...L, ...LOW},
	{at: start('fin') + 8, via: 'hop', dur: 18, key: 'gestes/ok', ...R, ...LOW},
	{at: start('end') - 6, via: 'pop', key: 'poses/course', x: 640, y: 1890, size: 480},
	{at: start('end') + 10, via: 'run', dur: 16, key: 'poses/course', x: 1460, y: 1890, size: 480},
];

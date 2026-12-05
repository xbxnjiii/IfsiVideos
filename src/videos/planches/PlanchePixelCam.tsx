// Planche de contrôle de la caméra pixel (`pixelcam.tsx`) : un monde, une caméra, un état (props JSON).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PixelFull} from '../../brand/pixel';
import {shadeInto} from '../../brand/pixelcam';
import {footInside, footOutside} from '../../brand/pixelfoot';
import {legsWorld} from '../../brand/pixelleg';
import {liverInside, torsoOutside} from '../../brand/pixelliver';
import {heartInside} from '../../brand/pixelheart';
import {armOutside, muscleInside} from '../../brand/pixelmuscle';

export type PlanchePixelCamProps = {world: string; x: number; y: number; s: number; st?: Record<string, unknown>};

export const PlanchePixelCam: React.FC<PlanchePixelCamProps> = ({world, x, y, s, st = {}}) => (
	<AbsoluteFill>
		<PixelFull
			scan={false}
			draw={(g, f) => {
				const sh = world === 'muscle' ? muscleInside({f, s, flow: f * 0.6, ...st}) : world === 'arm' ? armOutside({f, ...st}) : world === 'heart' ? heartInside({f, s, flow: f * 0.6, ...st}) : world === 'liver' ? liverInside({f, s, flow: f * 0.6, ...st}) : world === 'torso' ? torsoOutside() : world === 'legs' ? legsWorld({f, ...(st.a as object)}, {f, ...(st.b as object)}) : world === 'out' ? footOutside({f, ...st}) : footInside({f, flow: f * 0.6, ...st});
				shadeInto(g, {x, y, s}, sh);
			}}
		/>
	</AbsoluteFill>
);

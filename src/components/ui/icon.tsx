import { cn } from '../../lib/utils';

interface IconProps {
	/** Material Symbols Outlined ligature name, e.g. "play_arrow". */
	name: string;
	className?: string;
	/** Pixel size; maps to font-size. Defaults to 20. */
	size?: number;
	filled?: boolean;
}

// Thin wrapper over Material Symbols Outlined (loaded in index.html).
export const Icon = ({ name, className, size = 20, filled = false }: IconProps) => (
	<span
		className={cn('material-symbols-outlined', className)}
		aria-hidden='true'
		style={{
			fontSize: size,
			fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${size}`,
		}}>
		{name}
	</span>
);

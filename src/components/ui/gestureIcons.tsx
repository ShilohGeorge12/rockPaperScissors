// Rock / Paper / Scissors hand gestures as line SVGs, lifted verbatim from the
// Stitch design so they render identically. Stroke uses currentColor.
import { rockPaperScissors } from '../../types';

interface GestureProps {
	className?: string;
}

const base = {
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.75,
	strokeLinecap: 'round' as const,
	strokeLinejoin: 'round' as const,
	'aria-hidden': true,
};

export const RockIcon = ({ className }: GestureProps) => (
	<svg className={className} {...base}>
		<path d='M9 11V7a2 2 0 0 1 4 0v4' />
		<path d='M13 10V6.5a2 2 0 0 1 4 0V11' />
		<path d='M17 11V8.5a2 2 0 0 1 4 0V14a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-2.5a2 2 0 0 1 4 0V11' />
	</svg>
);

export const ScissorsIcon = ({ className }: GestureProps) => (
	<svg className={className} {...base}>
		<path d='M10 13V4.5a1.5 1.5 0 0 1 3 0V13' />
		<path d='M13 13l2.2-6.8a1.5 1.5 0 0 1 2.8.9L15.8 14' />
		<path d='M10 13a2 2 0 0 0-4 0v2a6 6 0 0 0 6 6h1a6 6 0 0 0 6-6v-2a2 2 0 0 0-4 0' />
	</svg>
);

export const PaperIcon = ({ className }: GestureProps) => (
	<svg className={className} {...base}>
		<path d='M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2' />
		<path d='M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2' />
		<path d='M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8' />
		<path d='M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15' />
	</svg>
);

// Convenience lookup by move name ("Rock" | "Paper" | "Scissors").
export const GestureIcon = ({ move, className }: { move: rockPaperScissors; className?: string }) => {
	if (move === 'Rock') return <RockIcon className={className} />;
	if (move === 'Paper') return <PaperIcon className={className} />;
	return <ScissorsIcon className={className} />;
};

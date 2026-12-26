import { useNavigate } from 'react-router-dom';

import heroBg from '../../assets/images/hero-architecture.png';
import { Brand, AuthChip, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { PaperIcon, RockIcon, ScissorsIcon } from '../../components/ui/gestureIcons';

const NODE =
	'gesture-node absolute w-[72px] h-[72px] xs:w-[84px] xs:h-[84px] rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border shadow-sm flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ease-state-change';
const NODE_LABEL = 'font-label text-label-sm text-light-muted dark:text-dark-muted';

const FEATURES = [
	{ icon: 'psychology', label: 'Adaptive AI' },
	{ icon: 'timer', label: 'Time Attack' },
	{ icon: 'group', label: 'Multiplayer' },
	{ icon: 'emoji_events', label: 'Tournaments' },
];

export const LandingPage = () => {
	const navigate = useNavigate();

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar leading={<Brand />} trailing={<><ThemeToggle /><AuthChip /></>} />

			{/* Hero */}
			<main className='relative overflow-hidden w-full flex-1 flex items-center px-page-margin-mobile md:px-page-margin py-section'>
				<img src={heroBg} alt='' aria-hidden='true' className='absolute inset-0 w-full h-full object-cover pointer-events-none select-none' />
				<div aria-hidden='true' className='absolute inset-0 bg-[rgba(255,255,255,0.72)] dark:bg-[rgba(8,8,9,0.88)] pointer-events-none' />

				<div className='relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center'>
					{/* Copy + actions */}
					<div className='lg:col-span-7 flex flex-col items-start gap-gutter-lg'>
						<div className='flex flex-col gap-gutter-md'>
							<h1 className='font-display text-display-xl-mobile md:text-display-xl'>RPS</h1>
							<p className='font-headline text-headline-md md:text-headline-lg text-balance max-w-2xl'>
								Outsmart the machine. Rock, Paper, Scissors. Reinvented.
							</p>
							<p className='font-body text-body-md md:text-body-lg text-light-muted dark:text-dark-muted text-pretty max-w-prose'>
								Play against an adaptive AI that learns your throw patterns in real time, or challenge friends across classic, timed, and tournament modes.
							</p>
						</div>

						<div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md w-full sm:w-auto pt-gutter-sm'>
							<button
								onClick={() => navigate('/game')}
								className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta transition-colors duration-state-change ease-state-change hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ring-offset-light-background dark:ring-offset-dark-background active:scale-[0.99]'>
								<Icon name='play_arrow' />
								<span>Quick Play - Classic</span>
							</button>
							<button
								onClick={() => navigate('/menu')}
								className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ring-offset-light-background dark:ring-offset-dark-background active:scale-[0.99]'>
								Enter Game Menu
							</button>
						</div>
					</div>

					{/* Gesture illustration card */}
					<div className='lg:col-span-5 flex items-center justify-center lg:justify-end'>
						<div className='w-full max-w-[420px] aspect-square rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft p-gutter-xl flex items-center justify-center relative'>
							<div className='relative w-full h-full max-w-[300px] max-h-[300px] flex items-center justify-center'>
								<svg className='w-full h-full text-light-border dark:text-dark-border' viewBox='0 0 300 300' fill='none' aria-hidden='true'>
									<circle cx='150' cy='150' r='108' stroke='currentColor' strokeWidth='1.5' strokeDasharray='4 6' />
									<circle cx='150' cy='150' r='64' stroke='currentColor' strokeWidth='1' opacity='0.6' />
									<circle cx='150' cy='150' r='5' fill='#F59E0B' />
								</svg>

								<div className={`${NODE} top-0 left-1/2 -translate-x-1/2`}>
									<RockIcon className='w-7 h-7' />
									<span className={NODE_LABEL}>Rock</span>
								</div>
								<div className={`${NODE} bottom-0 left-0`}>
									<ScissorsIcon className='w-7 h-7' />
									<span className={NODE_LABEL}>Scissors</span>
								</div>
								<div className={`${NODE} bottom-2 right-0`}>
									<PaperIcon className='w-7 h-7' />
									<span className={NODE_LABEL}>Paper</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>

			{/* Feature strip */}
			<footer className='w-full border-t border-light-border dark:border-dark-border'>
				<div className='w-full px-page-margin-mobile md:px-page-margin py-gutter-lg grid grid-cols-2 md:grid-cols-4 gap-gutter-md'>
					{FEATURES.map((f) => (
						<div key={f.label} className='flex items-center gap-gutter-sm'>
							<Icon name={f.icon} size={18} />
							<span className='font-label text-label-md'>{f.label}</span>
						</div>
					))}
				</div>
			</footer>
		</div>
	);
};

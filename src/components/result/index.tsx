import { useNavigate } from 'react-router-dom';

import { BackButton, ThemeToggle, TopBar } from '../topBar';
import { Icon } from '../ui/icon';
import { GestureIcon } from '../ui/gestureIcons';
import { useMycontext } from '../../context';
import { rockPaperScissors } from '../../types';

const TILE =
	'rounded-lg bg-light-surface dark:bg-dark-surface p-gutter-xl flex flex-col items-center justify-between gap-gutter-lg text-center';
const CIRCLE =
	'w-[120px] h-[120px] rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border flex items-center justify-center';

const headline = (result: string) => (result === 'win' ? 'You win!' : result === 'loss' ? 'You lose.' : 'Tie.');

const detail = (result: string, you: rockPaperScissors, cpu: rockPaperScissors): string => {
	if (result === 'tie') return `Both chose ${you}. No points this round.`;
	const beats = result === 'win' ? `${you} beats ${cpu}` : `${cpu} beats ${you}`;
	return `${beats}. Round goes to ${result === 'win' ? 'you' : 'CPU'}.`;
};

export default function Result() {
	const navigate = useNavigate();
	const {
		state: { housePicked, userPicked, lastPointsChange, lastResult, playerWins, cpuWins, roundsPlayed, sessionStats },
	} = useMycontext();

	const you = userPicked as rockPaperScissors;
	const cpu = housePicked as rockPaperScissors;
	const result = (lastResult || 'tie') as 'win' | 'loss' | 'tie';
	const youWon = result === 'win';
	const cpuWon = result === 'loss';
	const pts = lastPointsChange > 0 ? `+${lastPointsChange}` : String(lastPointsChange);

	const score = (
		<div className='flex items-center gap-gutter-md'>
			<div className='inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>You</span>
				<span className='font-headline text-headline-sm tabular-nums'>{playerWins}</span>
				<span className='w-3 h-px bg-light-border dark:bg-dark-border' />
				<span className='font-headline text-headline-sm tabular-nums'>{cpuWins}</span>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>CPU</span>
			</div>
			<span className='font-label text-label-sm text-light-muted dark:text-dark-muted hidden sm:inline'>Round {roundsPlayed}</span>
		</div>
	);

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/menu' /><span className='font-headline text-headline-sm hidden sm:inline'>Classic</span></>}
				center={score}
				trailing={<ThemeToggle />}
			/>

			<main className='w-full flex-1 flex flex-col items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl gap-gutter-xl'>
				<div className='w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg items-stretch animate-scale-in'>
					{/* You */}
					<article className={`${TILE} border ${youWon ? 'border-accent ring-2 ring-accent shadow-soft' : 'border-light-border dark:border-dark-border'}`}>
						<div className='w-full flex items-center justify-between gap-gutter-sm'>
							<span className='font-headline text-headline-sm'>You</span>
							{youWon && <span className='inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-accent text-on-accent font-label text-label-sm'>Winner</span>}
						</div>
						<div className={CIRCLE}>
							<GestureIcon move={you} className='w-12 h-12' />
						</div>
						<span className='font-label text-label-lg'>{you}</span>
					</article>

					{/* CPU */}
					<article className={`${TILE} border ${cpuWon ? 'border-accent ring-2 ring-accent shadow-soft' : 'border-light-border dark:border-dark-border'}`}>
						<div className='w-full flex items-center justify-between gap-gutter-sm'>
							<span className='font-headline text-headline-sm'>CPU</span>
							{cpuWon ? (
								<span className='inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-accent text-on-accent font-label text-label-sm'>Winner</span>
							) : (
								<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Adaptive</span>
							)}
						</div>
						<div className={CIRCLE}>
							<GestureIcon move={cpu} className='w-12 h-12 text-light-muted dark:text-dark-muted' />
						</div>
						<span className='font-label text-label-lg text-light-muted dark:text-dark-muted'>{cpu}</span>
					</article>
				</div>

				<div className='flex flex-col items-center gap-gutter-sm text-center animate-scale-in'>
					<div className='flex items-center gap-gutter-md'>
						<h1 className='font-display text-display-lg-mobile sm:text-display-lg'>{headline(result)}</h1>
						<span
							className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-lg tabular-nums ${
								youWon ? 'bg-accent text-on-accent' : 'bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-muted dark:text-dark-muted'
							}`}>
							{pts}
						</span>
					</div>
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>{detail(result, you, cpu)}</p>
				</div>

				<div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md w-full sm:w-auto'>
					<button
						onClick={() => navigate('/game')}
						className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-xl py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]'>
						<Icon name='replay' />
						<span>Play again</span>
					</button>
					<button
						onClick={() => navigate('/menu')}
						className='inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-label text-label-lg hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.99]'>
						Back to menu
					</button>
				</div>
			</main>

			<footer className='w-full px-page-margin-mobile md:px-page-margin py-gutter-md text-center'>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Session streak: {sessionStats.currentStreak} wins</span>
			</footer>
		</div>
	);
}

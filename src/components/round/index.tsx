import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { BackButton, ThemeToggle, TopBar } from '../topBar';
import { Icon } from '../ui/icon';
import { GestureIcon } from '../ui/gestureIcons';
import { GameMenu } from '../gameMenu';
import { useMycontext } from '../../context';
import { rockPaperScissors } from '../../types';
import { generateCPUMove } from '../../engine/aiEngine';

const NEEDED: Record<string, number> = { single: 1, bestOf3: 2, bestOf5: 3 };

const MOVE_BTN =
	'move-btn absolute w-[128px] h-[128px] xs:w-[144px] xs:h-[144px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-sm flex flex-col items-center justify-center gap-gutter-sm transition-[transform,border-color,box-shadow] duration-state-change ease-state-change hover:border-accent hover:ring-2 hover:ring-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95';

const Pips = ({ wins, needed }: { wins: number; needed: number }) => (
	<div className='flex items-center gap-gutter-xs'>
		{Array.from({ length: needed }).map((_, i) => (
			<span
				key={i}
				className={
					i < wins
						? 'w-3 h-3 rounded-full bg-light-on-background dark:bg-dark-on-background'
						: 'w-3 h-3 rounded-full border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface'
				}
			/>
		))}
	</div>
);

export default function Round() {
	const {
		dispatch,
		state: { difficulty, matchType, playerWins, cpuWins, gameHistory, powerUp },
		playSound,
	} = useMycontext();
	const navigate = useNavigate();
	const [showRules, setShowRules] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);

	const needed = NEEDED[matchType] ?? 1;

	const determineWinner = (player: rockPaperScissors, cpu: rockPaperScissors): 'win' | 'loss' | 'tie' => {
		if (player === cpu) return 'tie';
		if ((player === 'Rock' && cpu === 'Scissors') || (player === 'Scissors' && cpu === 'Paper') || (player === 'Paper' && cpu === 'Rock')) return 'win';
		return 'loss';
	};

	const calculatePoints = (result: 'win' | 'loss' | 'tie'): number => {
		const multiplier = powerUp.active && powerUp.type === 'doublePoints' ? 2 : 1;
		const basePoints = difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1;
		if (result === 'win') return basePoints * multiplier;
		if (result === 'loss') return -basePoints * multiplier;
		return 0;
	};

	const handleMove = (userPicked: rockPaperScissors) => {
		playSound('click');
		const housePicked = generateCPUMove(difficulty, gameHistory);
		const result = determineWinner(userPicked, housePicked);
		const pointsEarned = calculatePoints(result);
		if (result === 'win') playSound('win');
		else if (result === 'loss') playSound('lose');
		else playSound('tie');
		dispatch({ type: 'user_picked', payload: { userPicked, housePicked, pointsEarned } });
		void navigate('/game/results');
	};

	// Keyboard shortcuts: R / P / S.
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			const k = e.key.toLowerCase();
			if (k === 'r') handleMove('Rock');
			else if (k === 'p') handleMove('Paper');
			else if (k === 's') handleMove('Scissors');
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [difficulty, gameHistory, powerUp]);

	// Match complete state.
	if (matchType !== 'single' && (playerWins === needed || cpuWins === needed)) {
		const youWon = playerWins === needed;
		return (
			<div className='min-h-screen flex flex-col'>
				<TopBar leading={<><BackButton to='/menu' /><span className='font-headline text-headline-sm hidden sm:inline'>Classic</span></>} trailing={<ThemeToggle />} />
				<main className='flex-1 flex flex-col items-center justify-center px-page-margin-mobile md:px-page-margin gap-gutter-lg text-center'>
					<h1 className='font-display text-display-lg-mobile md:text-display-lg'>{youWon ? 'Match won' : 'Match lost'}</h1>
					<p className='font-body text-body-lg text-light-muted dark:text-dark-muted'>Final score {playerWins} to {cpuWins}.</p>
					<button
						onClick={() => { dispatch({ type: 'reset_game' }); void navigate('/game'); }}
						className='inline-flex items-center gap-gutter-sm min-h-[44px] px-gutter-lg rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						<Icon name='replay' /> Play again
					</button>
				</main>
			</div>
		);
	}

	const score = (
		<div className='flex items-center gap-gutter-md'>
			<div className='inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>You</span>
				<span className='font-headline text-headline-sm tabular-nums'>{playerWins}</span>
				<span className='w-3 h-px bg-light-border dark:bg-dark-border' />
				<span className='font-headline text-headline-sm tabular-nums'>{cpuWins}</span>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>CPU</span>
			</div>
			<span className='hidden sm:inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-accent text-on-accent font-label text-label-sm capitalize'>{difficulty}</span>
		</div>
	);

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/menu' /><span className='font-headline text-headline-sm hidden sm:inline'>Classic</span></>}
				center={score}
				trailing={
					<>
						<button onClick={() => setShowRules((v) => !v)} className='inline-flex items-center justify-center min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-transparent font-label text-label-md hover:bg-light-surface dark:hover:bg-dark-surface transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
							Rules
						</button>
						<ThemeToggle />
						<button onClick={() => setMenuOpen(true)} aria-label='Match settings' className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
							<Icon name='settings' />
						</button>
					</>
				}
			/>

			{showRules && (
				<div className='w-full border-b border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-page-margin-mobile md:px-page-margin py-gutter-md'>
					<div className='flex items-center justify-between gap-gutter-md max-w-3xl mx-auto'>
						<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>
							Best of 5 series (first to 3 wins). Rock beats Scissors, Scissors beats Paper, Paper beats Rock.
						</p>
						<button onClick={() => setShowRules(false)} className='font-label text-label-sm min-h-[44px] px-gutter-sm'>Close</button>
					</div>
				</div>
			)}

			<main className='w-full flex-1 flex flex-col items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl gap-gutter-xl'>
				<div className='flex flex-col items-center gap-gutter-md text-center'>
					<div className='flex items-center gap-gutter-lg'>
						<Pips wins={playerWins} needed={needed} />
						<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Round {playerWins + cpuWins + 1} • First to {needed}</span>
						<Pips wins={cpuWins} needed={needed} />
					</div>
					<h1 className='font-headline text-headline-lg'>Choose your move</h1>
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Select Rock, Paper, or Scissors to throw against CPU.</p>
				</div>

				<div className='relative w-[320px] h-[300px] xs:w-[380px] xs:h-[330px] flex items-center justify-center' role='group' aria-label='Move selection'>
					<button type='button' aria-label='Choose Rock' onClick={() => handleMove('Rock')} className={`${MOVE_BTN} top-0 left-1/2 -translate-x-1/2`}>
						<GestureIcon move='Rock' className='w-10 h-10' />
						<span className='font-label text-label-lg'>Rock</span>
					</button>
					<button type='button' aria-label='Choose Scissors' onClick={() => handleMove('Scissors')} className={`${MOVE_BTN} bottom-0 left-0`}>
						<GestureIcon move='Scissors' className='w-10 h-10' />
						<span className='font-label text-label-lg'>Scissors</span>
					</button>
					<button type='button' aria-label='Choose Paper' onClick={() => handleMove('Paper')} className={`${MOVE_BTN} bottom-0 right-0`}>
						<GestureIcon move='Paper' className='w-10 h-10' />
						<span className='font-label text-label-lg'>Paper</span>
					</button>
				</div>
			</main>

			<footer className='w-full px-page-margin-mobile md:px-page-margin py-gutter-md text-center'>
				<p className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Keyboard shortcuts: R for Rock • P for Paper • S for Scissors</p>
			</footer>

			<GameMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
		</div>
	);
}

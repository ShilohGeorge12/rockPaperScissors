import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { BackButton, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { GestureIcon } from '../../components/ui/gestureIcons';
import { useMycontext } from '../../context';
import { timeAttackService } from '../../service/timeAttack.service';
import { rockPaperScissors } from '../../types';

const GAME_DURATION = 60;
const BONUS_THRESHOLD = 2000;
const RING_CIRCUMFERENCE = 2 * Math.PI * 52; // r = 52

type GameState = 'idle' | 'playing' | 'finished';
const MOVES: rockPaperScissors[] = ['Rock', 'Paper', 'Scissors'];

const MOVE_BTN =
	'w-[120px] h-[120px] xs:w-[136px] xs:h-[136px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-sm flex flex-col items-center justify-center gap-gutter-sm transition-[transform,border-color,box-shadow] duration-state-change ease-state-change hover:border-accent hover:ring-2 hover:ring-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95';

export const TimeAttackPage = () => {
	const navigate = useNavigate();
	const { playSound } = useMycontext();

	const [gameState, setGameState] = useState<GameState>('idle');
	const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
	const [score, setScore] = useState(0);
	const [rounds, setRounds] = useState(0);
	const [bonusPoints, setBonusPoints] = useState(0);
	const [reactionTimes, setReactionTimes] = useState<number[]>([]);
	const [personalBest, setPersonalBest] = useState<number | null>(null);
	const [lastMove, setLastMove] = useState<{ delta: number; ms: number; fast: boolean } | null>(null);

	const roundStartTime = useRef<number>(0);
	const timerRef = useRef<ReturnType<typeof setInterval>>();

	useEffect(() => {
		timeAttackService.getPersonalBest().then((data) => {
			if (data?.score) setPersonalBest(data.score);
		}).catch(() => {});
	}, []);

	const endGame = useCallback(() => {
		setGameState('finished');
		clearInterval(timerRef.current);
		const avgReaction = reactionTimes.length > 0 ? reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length : 0;
		timeAttackService.submit({
			score,
			totalRounds: rounds,
			avgReactionTime: Math.round(avgReaction),
			reactionTimes,
			bonusPoints,
		}).catch(() => {});
		if (score > (personalBest || 0)) {
			setPersonalBest(score);
			toast.success('New personal best!');
		}
	}, [score, rounds, reactionTimes, bonusPoints, personalBest]);

	useEffect(() => {
		if (gameState !== 'playing') return;
		timerRef.current = setInterval(() => {
			setTimeLeft((prev) => {
				if (prev <= 1) {
					clearInterval(timerRef.current);
					endGame();
					return 0;
				}
				return prev - 1;
			});
		}, 1000);
		return () => clearInterval(timerRef.current);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [gameState]);

	const startGame = () => {
		setGameState('playing');
		setTimeLeft(GAME_DURATION);
		setScore(0);
		setRounds(0);
		setBonusPoints(0);
		setReactionTimes([]);
		setLastMove(null);
		roundStartTime.current = Date.now();
	};

	const getCPUMove = (): rockPaperScissors => MOVES[Math.floor(Math.random() * 3)];
	const determineWinner = (p: rockPaperScissors, c: rockPaperScissors): 'win' | 'loss' | 'tie' => {
		if (p === c) return 'tie';
		if ((p === 'Rock' && c === 'Scissors') || (p === 'Scissors' && c === 'Paper') || (p === 'Paper' && c === 'Rock')) return 'win';
		return 'loss';
	};

	const handleMove = (playerMove: rockPaperScissors) => {
		if (gameState !== 'playing') return;
		const reactionTime = Date.now() - roundStartTime.current;
		const result = determineWinner(playerMove, getCPUMove());
		let points = 0;
		let fast = false;
		if (result === 'win') {
			points = 2;
			if (reactionTime < BONUS_THRESHOLD) { points += 1; fast = true; setBonusPoints((p) => p + 1); }
			playSound('win');
		} else if (result === 'loss') { points = -1; playSound('lose'); } else { playSound('tie'); }
		setScore((p) => p + points);
		setRounds((p) => p + 1);
		setReactionTimes((p) => [...p, reactionTime]);
		setLastMove({ delta: points, ms: reactionTime, fast });
		roundStartTime.current = Date.now();
	};

	const avgReaction = reactionTimes.length > 0 ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length) : 0;

	const stateTab = gameState === 'idle' ? 'start' : gameState === 'playing' ? 'playing' : 'end';
	const tabs: { key: string; label: string }[] = [
		{ key: 'start', label: 'Start' },
		{ key: 'playing', label: 'Playing' },
		{ key: 'end', label: 'Results' },
	];

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/menu' /><span className='font-headline text-headline-sm'>Time Attack</span></>}
				center={
					<div role='tablist' aria-label='Time Attack state' className='inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border'>
						{tabs.map((t) => {
							const active = t.key === stateTab;
							return (
								<span
									key={t.key}
									role='tab'
									aria-selected={active}
									className={`min-h-[36px] inline-flex items-center px-gutter-md rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${
										active ? 'bg-light-background dark:bg-dark-background shadow-sm' : 'text-light-muted dark:text-dark-muted'
									}`}>
									{t.label}
								</span>
							);
						})}
					</div>
				}
				trailing={<ThemeToggle />}
			/>

			{/* Playing */}
			{gameState === 'playing' && (
				<main className='w-full flex-1 flex flex-col items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl gap-gutter-xl'>
					<div className='w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-center'>
						<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-xl flex items-center justify-center gap-gutter-lg'>
							<div className='relative w-[136px] h-[136px] flex items-center justify-center shrink-0'>
								<svg className='w-full h-full -rotate-90' viewBox='0 0 120 120' aria-hidden='true'>
									<circle cx='60' cy='60' r='52' fill='none' stroke='currentColor' strokeWidth='6' className='text-light-border dark:text-dark-border' />
									<circle cx='60' cy='60' r='52' fill='none' stroke='#F59E0B' strokeWidth='6' strokeLinecap='round' strokeDasharray={RING_CIRCUMFERENCE} strokeDashoffset={RING_CIRCUMFERENCE * (1 - timeLeft / GAME_DURATION)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
								</svg>
								<div className='absolute inset-0 flex flex-col items-center justify-center'>
									<span className='font-display text-display-lg tabular-nums'>{timeLeft}</span>
									<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>seconds</span>
								</div>
							</div>
							<div className='flex flex-col gap-gutter-xs'>
								<span className='font-headline text-headline-sm'>60s Blitz</span>
								<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>React fast for bonus points.</p>
							</div>
						</div>

						<div className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-xl flex flex-col justify-between gap-gutter-md'>
							<div className='flex items-center justify-between gap-gutter-sm'>
								<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>Current Score</span>
								{lastMove && (
									<span data-testid='ta-last-move' className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${lastMove.delta > 0 ? 'bg-accent text-on-accent' : 'bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border text-light-muted dark:text-dark-muted'}`}>
										{lastMove.fast && <Icon name='bolt' size={16} />}
										{lastMove.delta > 0 ? `+${lastMove.delta}` : lastMove.delta}{lastMove.fast ? ` Fast • ${lastMove.ms}ms` : ''}
									</span>
								)}
							</div>
							<div className='flex items-baseline gap-gutter-sm'>
								<span className='font-display text-display-xl tabular-nums'>{score}</span>
								<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>pts</span>
							</div>
						</div>
					</div>

					<div className='flex flex-col items-center gap-gutter-md'>
						<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Choose your move. CPU throws instantly.</p>
						<div className='flex items-center justify-center gap-gutter-lg xs:gap-gutter-xl' role='group' aria-label='Move selection'>
							{MOVES.map((m) => (
								<button key={m} type='button' aria-label={`Choose ${m}`} onClick={() => handleMove(m)} className={MOVE_BTN}>
									<GestureIcon move={m} className='w-9 h-9' />
									<span className='font-label text-label-lg'>{m}</span>
								</button>
							))}
						</div>
					</div>
				</main>
			)}

			{/* Start */}
			{gameState === 'idle' && (
				<main className='w-full flex-1 flex items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl'>
					<section className='w-full max-w-lg rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-xl flex flex-col items-center text-center gap-gutter-lg'>
						<div className='w-14 h-14 rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border flex items-center justify-center'>
							<Icon name='timer' size={28} />
						</div>
						<div className='flex flex-col gap-gutter-xs'>
							<h1 className='font-display text-display-lg'>Time Attack</h1>
							<p className='font-body text-body-md text-light-muted dark:text-dark-muted max-w-prose'>60 seconds on the clock. Score wins as fast as you can to earn reaction bonuses.</p>
						</div>
						<div className='w-full rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-md flex items-center justify-between'>
							<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>Personal Best</span>
							<span className='font-headline text-headline-md tabular-nums'>{personalBest ?? 0} pts</span>
						</div>
						<button onClick={startGame} className='w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
							<Icon name='play_arrow' />
							<span>Start</span>
						</button>
					</section>
				</main>
			)}

			{/* Results */}
			{gameState === 'finished' && (
				<main className='w-full flex-1 flex items-center justify-center px-page-margin-mobile md:px-page-margin py-gutter-xl'>
					<section className='w-full max-w-2xl flex flex-col items-center text-center gap-gutter-xl'>
						<div className='flex flex-col gap-gutter-xs'>
							<h1 className='font-display text-display-lg'>Time is up</h1>
							<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Your 60-second blitz summary.</p>
						</div>
						<div className='w-full grid grid-cols-1 sm:grid-cols-3 gap-gutter-md'>
							{[
								{ value: score, label: 'Final Score' },
								{ value: rounds, label: 'Rounds' },
								{ value: `${avgReaction}ms`, label: 'Avg Reaction' },
							].map((s) => (
								<div key={s.label} className='rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border p-gutter-lg flex flex-col gap-gutter-xs'>
									<span className='font-display text-display-lg tabular-nums'>{s.value}</span>
									<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>{s.label}</span>
								</div>
							))}
						</div>
						<div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md w-full sm:w-auto'>
							<button onClick={startGame} className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-xl py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								<Icon name='replay' />
								<span>Play again</span>
							</button>
							<button onClick={() => navigate('/menu')} className='inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border font-label text-label-lg hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								Menu
							</button>
						</div>
					</section>
				</main>
			)}

			<footer className='w-full px-page-margin-mobile md:px-page-margin py-gutter-md text-center'>
				<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Time Attack • Personal Best: {personalBest ?? 0} pts</span>
			</footer>
		</div>
	);
};

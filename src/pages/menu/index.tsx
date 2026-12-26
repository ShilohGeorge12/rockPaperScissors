import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { BackButton, Brand, AuthChip, ThemeToggle, TopBar } from '../../components/topBar';
import { Icon } from '../../components/ui/icon';
import { ConfirmationModal } from '../../components/confirmationModal';
import { useMycontext } from '../../context';
import { statsService } from '../../service/stats.service';
import { achievementService } from '../../service/achievement.service';
import { Difficulty, LeaderboardEntry, MatchType } from '../../types';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const LB_PAGE_SIZE = 5;

type TileId = 'classic' | 'timeattack' | 'tournament' | 'multiplayer' | 'achievements' | 'leaderboard' | 'stats';
const ORDER: TileId[] = ['classic', 'timeattack', 'tournament', 'multiplayer', 'achievements', 'leaderboard', 'stats'];
const N = ORDER.length;

// Icon + title per tile, used for the detail-less side previews.
const META: Record<TileId, { icon: string; title: string }> = {
	classic: { icon: 'sports_esports', title: 'Classic Game' },
	timeattack: { icon: 'timer', title: 'Time Attack' },
	tournament: { icon: 'emoji_events', title: 'Tournament' },
	multiplayer: { icon: 'group', title: 'Multiplayer' },
	achievements: { icon: 'military_tech', title: 'Achievements' },
	leaderboard: { icon: 'leaderboard', title: 'Leaderboard' },
	stats: { icon: 'insights', title: 'Session & Difficulty' },
};

// Nearest signed distance between two indices around the loop (range -3..3 for N=7).
const relOffset = (i: number, active: number): number => {
	let d = i - active;
	while (d > N / 2) d -= N;
	while (d < -N / 2) d += N;
	return d;
};

// 3D pose for a tile given its signed distance from centre.
const poseFor = (o: number) => {
	if (o === 0) return { x: '0%', rotateY: 0, z: 0, scale: 1, opacity: 1, zIndex: 30 };
	if (o === 1) return { x: '60%', rotateY: -40, z: -200, scale: 0.8, opacity: 0.5, zIndex: 20 };
	if (o === -1) return { x: '-60%', rotateY: 40, z: -200, scale: 0.8, opacity: 0.5, zIndex: 20 };
	// Beyond the immediate neighbours: parked off-stage and hidden.
	return { x: o > 0 ? '115%' : '-115%', rotateY: o > 0 ? -48 : 48, z: -360, scale: 0.68, opacity: 0, zIndex: 0 };
};

// ── Small reusable tile button with a hover lift ──
const TileButton = ({
	onClick,
	children,
	icon,
	variant = 'primary',
}: {
	onClick: () => void;
	children: React.ReactNode;
	icon?: string;
	variant?: 'primary' | 'secondary';
}) => (
	<motion.button
		onClick={onClick}
		whileHover={{ y: -2, scale: 1.02 }}
		whileTap={{ scale: 0.97 }}
		transition={{ duration: 0.12 }}
		className={`inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
			variant === 'primary'
				? 'bg-accent text-on-accent shadow-cta hover:bg-accent-hover'
				: 'bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover'
		}`}>
		{icon && <Icon name={icon} size={18} />}
		{children}
	</motion.button>
);

const CARD =
	'relative w-[300px] se:w-[336px] sm:w-[400px] h-[452px] sm:h-[468px] rounded-xl bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft overflow-hidden flex flex-col';
const ICON_CHIP =
	'w-12 h-12 rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border flex items-center justify-center shrink-0';

export const MenuPage = () => {
	const navigate = useNavigate();
	const { state: { difficulty, matchType, sessionStats }, dispatch } = useMycontext();
	const reduce = useReducedMotion();

	const [active, setActive] = useState(0); // Classic first
	const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
	const [lbPage, setLbPage] = useState(0);
	const [ach, setAch] = useState<{ unlocked: number; total: number }>({ unlocked: 0, total: 0 });
	const [modeModal, setModeModal] = useState(false);
	const [resetConfirm, setResetConfirm] = useState(false);
	const [nameModal, setNameModal] = useState(false);
	const [myName, setMyName] = useState('');
	// Pauses the active tile's float while the pointer/focus is on it, so its
	// buttons settle and are easy to click (a perpetually moving target is not).
	const [paused, setPaused] = useState(false);

	const wheelLock = useRef(false);

	const loadLeaders = () => statsService.getLeaderboard(30).then((rows) => setLeaders(rows || [])).catch(() => setLeaders([]));

	useEffect(() => {
		void loadLeaders();
		statsService.getStats().then((s) => setMyName(s?.displayName || '')).catch(() => {});
		achievementService
			.getAll()
			.then((a) => setAch({ unlocked: a.filter((x) => x.unlocked).length, total: a.length }))
			.catch(() => setAch({ unlocked: 0, total: 0 }));
	}, []);

	const saveName = async (name: string) => {
		try {
			const updated = await statsService.setDisplayName(name);
			setMyName(updated?.displayName || name);
			setNameModal(false);
			await loadLeaders();
			toast.success('Display name saved');
		} catch {
			toast.error('Could not save display name');
		}
	};

	const go = (dir: 1 | -1) => setActive((a) => (a + dir + N) % N);
	const next = () => go(1);
	const prev = () => go(-1);

	// Keyboard: left / right arrows rotate the ring.
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (modeModal || resetConfirm || nameModal) return;
			if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
			else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [modeModal, resetConfirm, nameModal]);

	const onDragEnd = (_e: unknown, info: PanInfo) => {
		const threshold = 60;
		if (info.offset.x <= -threshold) next();
		else if (info.offset.x >= threshold) prev();
	};

	// Trackpad horizontal (or shift+wheel) rotates the ring, with a short cooldown.
	const onWheel = (e: React.WheelEvent) => {
		const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
		if (Math.abs(delta) < 24 || wheelLock.current) return;
		wheelLock.current = true;
		go(delta > 0 ? 1 : -1);
		window.setTimeout(() => { wheelLock.current = false; }, 420);
	};

	const startClassic = (mode: MatchType) => {
		dispatch({ type: 'set_match_type', payload: mode });
		setModeModal(false);
		void navigate('/game');
	};

	const handleReset = () => {
		dispatch({ type: 'reset_game' });
		setResetConfirm(false);
	};

	const lbPages = Math.max(1, Math.ceil(leaders.length / LB_PAGE_SIZE));
	const lbSlice = leaders.slice(lbPage * LB_PAGE_SIZE, lbPage * LB_PAGE_SIZE + LB_PAGE_SIZE);

	// ── Tile content renderers (all share the fixed card frame) ──
	const renderTile = (id: TileId, isActive: boolean) => {
		switch (id) {
			case 'classic':
				return (
					<div className='flex-1 flex flex-col p-gutter-xl gap-gutter-lg'>
						<div className='flex items-start justify-between gap-gutter-sm'>
							<div className={ICON_CHIP}><Icon name='sports_esports' size={24} /></div>
							<span className='inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-accent text-on-accent font-label text-label-sm'>Featured</span>
						</div>
						<div className='flex-1 flex flex-col justify-center gap-gutter-sm'>
							<h2 className='font-display text-display-lg-mobile'>Classic Game</h2>
							<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Rock Paper Scissors vs an adaptive CPU. Pick your match length and play.</p>
						</div>
						<TileButton onClick={() => setModeModal(true)} icon='play_arrow'>Play Classic</TileButton>
					</div>
				);
			case 'timeattack':
				return <ModeTileBody icon='timer' title='Time Attack' desc='60 seconds on the clock. Score wins as fast as you can.' btn='Start' onPlay={() => navigate('/time-attack')} />;
			case 'tournament':
				return <ModeTileBody icon='emoji_events' title='Tournament' desc='Bracket elimination. Remaining seats are filled by CPU bots.' btn='Open' onPlay={() => navigate('/tournament')} />;
			case 'multiplayer':
				return <ModeTileBody icon='group' title='Multiplayer' desc='Real-time 1v1. Create a room and share the code with a friend.' btn='Play' onPlay={() => navigate('/multiplayer')} />;
			case 'achievements':
				return (
					<div className='flex-1 flex flex-col p-gutter-xl gap-gutter-lg'>
						<div className={ICON_CHIP}><Icon name='military_tech' size={24} /></div>
						<div className='flex-1 flex flex-col justify-center gap-gutter-sm'>
							<h2 className='font-display text-display-lg-mobile'>Achievements</h2>
							<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Unlock badges as you play across every mode.</p>
							<div className='mt-gutter-xs flex items-center gap-gutter-sm'>
								<span className='font-headline text-headline-md tabular-nums'>{ach.unlocked}</span>
								<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>of {ach.total} unlocked</span>
							</div>
						</div>
						<TileButton onClick={() => navigate('/achievements')} icon='arrow_forward'>View</TileButton>
					</div>
				);
			case 'leaderboard':
				return (
					<div className='flex-1 flex flex-col p-gutter-xl gap-gutter-md'>
						<div className='flex items-center justify-between gap-gutter-sm'>
							<div className='flex items-center gap-gutter-sm'>
								<div className={ICON_CHIP}><Icon name='leaderboard' size={22} /></div>
								<h2 className='font-headline text-headline-md'>Leaderboard</h2>
							</div>
						</div>
						<div className='flex-1 flex flex-col gap-gutter-xs'>
							{lbSlice.length === 0 ? (
								<p className='font-body text-body-sm text-light-muted dark:text-dark-muted py-gutter-sm'>No scores yet. Play a few rounds to get on the board.</p>
							) : (
								lbSlice.map((row, idx) => {
									const rank = lbPage * LB_PAGE_SIZE + idx + 1;
									return (
										<div key={row.sessionId} className='flex items-center justify-between py-gutter-sm px-gutter-sm rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border'>
											<div className='flex items-center gap-gutter-sm min-w-0'>
												{rank === 1 ? (
													<span className='w-5 h-5 shrink-0 rounded-full bg-accent text-on-accent inline-flex items-center justify-center font-label text-label-sm tabular-nums'>1</span>
												) : (
													<span className='w-5 shrink-0 text-center font-label text-label-sm text-light-muted dark:text-dark-muted tabular-nums'>{rank}</span>
												)}
												<span className='font-label text-label-md truncate'>{row.displayName || `Player ${row.sessionId.slice(-4)}`}</span>
											</div>
											<span className='font-label text-label-md tabular-nums text-light-muted dark:text-dark-muted shrink-0'>{row.totalPoints.toLocaleString()}</span>
										</div>
									);
								})
							)}
						</div>
						<div className='flex items-center justify-between gap-gutter-sm'>
							<motion.button
								whileHover={{ x: -2 }}
								whileTap={{ scale: 0.95 }}
								onClick={() => setLbPage((p) => Math.max(0, p - 1))}
								disabled={!isActive || lbPage === 0}
								aria-label='Previous leaderboard page'
								className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								<Icon name='chevron_left' />
							</motion.button>
							<span className='font-label text-label-sm text-light-muted dark:text-dark-muted tabular-nums'>Page {lbPage + 1} of {lbPages}</span>
							<motion.button
								whileHover={{ x: 2 }}
								whileTap={{ scale: 0.95 }}
								onClick={() => setLbPage((p) => Math.min(lbPages - 1, p + 1))}
								disabled={!isActive || lbPage >= lbPages - 1}
								aria-label='Next leaderboard page'
								className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								<Icon name='chevron_right' />
							</motion.button>
						</div>
					</div>
				);
			case 'stats':
				return (
					<div className='flex-1 flex flex-col p-gutter-xl gap-gutter-md overflow-y-auto'>
						<div className='flex items-center gap-gutter-sm'>
							<div className={ICON_CHIP}><Icon name='insights' size={22} /></div>
							<h2 className='font-headline text-headline-md'>Session &amp; Difficulty</h2>
						</div>
						{/* Display name (shown on the leaderboard) */}
						<div className='flex items-center justify-between gap-gutter-sm rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border px-gutter-md py-gutter-sm'>
							<div className='flex flex-col min-w-0'>
								<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Display name</span>
								<span className='font-label text-label-md truncate'>{myName || 'Not set'}</span>
							</div>
							<motion.button
								whileHover={{ y: -2, scale: 1.04 }}
								whileTap={{ scale: 0.95 }}
								onClick={() => setNameModal(true)}
								aria-label='Edit display name'
								className='inline-flex items-center justify-center w-[40px] h-[40px] shrink-0 rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								<Icon name='edit' size={18} />
							</motion.button>
						</div>
						<div className='grid grid-cols-3 gap-gutter-sm'>
							{[
								{ value: sessionStats.wins, label: 'Wins' },
								{ value: sessionStats.losses, label: 'Losses' },
								{ value: sessionStats.ties, label: 'Ties' },
							].map((s) => (
								<div key={s.label} className='rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border p-gutter-md flex flex-col gap-gutter-xs'>
									<span className='font-display text-headline-lg tabular-nums'>{s.value}</span>
									<span className='font-label text-label-sm text-light-muted dark:text-dark-muted'>{s.label}</span>
								</div>
							))}
						</div>
						<div className='flex items-center justify-between rounded-md bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border px-gutter-md py-gutter-sm'>
							<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>Current streak</span>
							<span className='font-headline text-headline-sm tabular-nums'>{sessionStats.currentStreak}</span>
						</div>
						<div className='flex flex-col gap-gutter-xs'>
							<span className='font-label text-label-md text-light-muted dark:text-dark-muted'>CPU difficulty</span>
							<div role='radiogroup' aria-label='Difficulty level' className='grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-full bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border'>
								{DIFFICULTIES.map((d) => {
									const activeD = difficulty === d;
									return (
										<button
											key={d}
											role='radio'
											aria-checked={activeD}
											onClick={() => dispatch({ type: 'set_difficulty', payload: d })}
											className={`min-h-[40px] px-gutter-sm rounded-full font-label text-label-md capitalize transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
												activeD ? 'bg-accent text-on-accent shadow-sm' : 'text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
											}`}>
											{d}
										</button>
									);
								})}
							</div>
						</div>
						<div className='mt-auto'>
							<motion.button
								whileHover={{ y: -2, scale: 1.02 }}
								whileTap={{ scale: 0.97 }}
								onClick={() => setResetConfirm(true)}
								className='w-full inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-transparent text-lose border border-red-500/40 hover:bg-red-500/10 font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
								<Icon name='restart_alt' size={18} /> Reset session stats
							</motion.button>
						</div>
					</div>
				);
		}
	};

	return (
		<div className='min-h-screen flex flex-col'>
			<TopBar
				leading={<><BackButton to='/' /><Brand className='pl-gutter-xs' /></>}
				trailing={<><ThemeToggle /><AuthChip /></>}
			/>

			<main className='w-full flex-1 flex flex-col px-page-margin-mobile md:px-page-margin py-gutter-lg gap-gutter-md'>
				<div>
					<h1 className='font-headline text-headline-lg'>Game Menu</h1>
					<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>Swipe, drag, or use the arrows to browse modes.</p>
				</div>

				{/* 3D carousel stage */}
				<div
					className='relative flex-1 min-h-[480px] w-full overflow-hidden flex items-center justify-center [perspective:1200px]'
					onWheel={onWheel}
					role='group'
					aria-label='Game modes carousel'
					aria-roledescription='carousel'>
					{/* Prev / Next (desktop) */}
					<motion.button
						whileHover={{ scale: 1.08, x: -2 }}
						whileTap={{ scale: 0.94 }}
						onClick={prev}
						aria-label='Previous mode'
						className='hidden sm:flex absolute left-gutter-sm z-40 items-center justify-center w-[48px] h-[48px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						<Icon name='chevron_left' size={24} />
					</motion.button>
					<motion.button
						whileHover={{ scale: 1.08, x: 2 }}
						whileTap={{ scale: 0.94 }}
						onClick={next}
						aria-label='Next mode'
						className='hidden sm:flex absolute right-gutter-sm z-40 items-center justify-center w-[48px] h-[48px] rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						<Icon name='chevron_right' size={24} />
					</motion.button>

					{/* Draggable ring */}
					<motion.div
						className='absolute inset-0 [transform-style:preserve-3d] cursor-grab active:cursor-grabbing'
						drag='x'
						dragConstraints={{ left: 0, right: 0 }}
						dragElastic={0.18}
						dragSnapToOrigin
						onDragEnd={onDragEnd}>
						{ORDER.map((id, i) => {
							const o = relOffset(i, active);
							const pose = poseFor(o);
							const isActive = o === 0;
							const hidden = Math.abs(o) >= 2;
							return (
								<div key={id} className='absolute inset-0 flex items-center justify-center pointer-events-none'>
									<motion.div
										className='[transform-style:preserve-3d]'
										style={{ zIndex: pose.zIndex, pointerEvents: hidden ? 'none' : 'auto' }}
										animate={{ x: pose.x, rotateY: pose.rotateY, z: pose.z, scale: pose.scale, opacity: pose.opacity }}
										transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 220, damping: 28, mass: 0.9 }}
										onClick={() => { if (o === 1) next(); else if (o === -1) prev(); }}>
										{(() => {
											const floating = !reduce && !(isActive && paused);
											return (
										<motion.div
											className={`${CARD} ${isActive ? 'cursor-default' : 'cursor-pointer'}`}
											onHoverStart={isActive ? () => setPaused(true) : undefined}
											onHoverEnd={isActive ? () => setPaused(false) : undefined}
											onFocusCapture={isActive ? () => setPaused(true) : undefined}
											onBlurCapture={isActive ? () => setPaused(false) : undefined}
											animate={floating ? { y: [0, -10, 0] } : { y: 0 }}
											transition={floating ? { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 } : { duration: 0.2 }}>

											{/* Active tile shows full details; side tiles show only an icon + title. */}
											{isActive ? (
												<div className='flex flex-col flex-1'>{renderTile(id, true)}</div>
											) : (
												<div aria-hidden className='flex flex-col flex-1 items-center justify-center gap-gutter-md pointer-events-none select-none'>
													<div className='w-16 h-16 rounded-lg bg-light-background dark:bg-dark-background border border-light-border dark:border-dark-border flex items-center justify-center'>
														<Icon name={META[id].icon} size={30} />
													</div>
													<span className='font-headline text-headline-sm text-light-muted dark:text-dark-muted'>{META[id].title}</span>
												</div>
											)}
										</motion.div>
											);
										})()}
									</motion.div>
								</div>
							);
						})}
					</motion.div>
				</div>

				{/* Dots */}
				<div className='flex items-center justify-center gap-gutter-sm'>
					{ORDER.map((id, i) => (
						<button
							key={id}
							onClick={() => setActive(i)}
							aria-label={`Go to ${id}`}
							aria-current={i === active}
							className={`h-2 rounded-full transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
								i === active ? 'w-6 bg-accent' : 'w-2 bg-light-border dark:bg-dark-border hover:bg-light-muted dark:hover:bg-dark-muted'
							}`}
						/>
					))}
				</div>
			</main>

			{/* Classic match-mode modal */}
			<AnimatePresence>
				{modeModal && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setModeModal(false)}
						className='fixed inset-0 z-[60] flex items-center justify-center p-gutter-md bg-[rgba(10,10,10,0.6)]'>
						<MatchModeModal current={matchType} onPick={startClassic} onClose={() => setModeModal(false)} />
					</motion.div>
				)}
			</AnimatePresence>

			{/* Display name editor */}
			<AnimatePresence>
				{nameModal && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setNameModal(false)}
						className='fixed inset-0 z-[60] flex items-center justify-center p-gutter-md bg-[rgba(10,10,10,0.6)]'>
						<SetNameModal current={myName} onSave={saveName} onClose={() => setNameModal(false)} />
					</motion.div>
				)}
			</AnimatePresence>

			{/* Reset confirmation */}
			<AnimatePresence>
				{resetConfirm && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setResetConfirm(false)}
						className='fixed inset-0 z-[60] flex items-center justify-center p-gutter-md bg-[rgba(10,10,10,0.6)]'>
						<ConfirmationModal
							title='Reset session stats?'
							message='This clears your score, current match progress, and all session statistics. This action cannot be undone.'
							onConfirm={handleReset}
							onCancel={() => setResetConfirm(false)}
						/>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

// ── Simple mode tile body (Time Attack / Tournament / Multiplayer) ──
const ModeTileBody = ({ icon, title, desc, btn, onPlay }: { icon: string; title: string; desc: string; btn: string; onPlay: () => void }) => (
	<div className='flex-1 flex flex-col p-gutter-xl gap-gutter-lg'>
		<div className={ICON_CHIP}><Icon name={icon} size={24} /></div>
		<div className='flex-1 flex flex-col justify-center gap-gutter-sm'>
			<h2 className='font-display text-display-lg-mobile'>{title}</h2>
			<p className='font-body text-body-md text-light-muted dark:text-dark-muted'>{desc}</p>
		</div>
		<TileButton onClick={onPlay} icon='arrow_forward'>{btn}</TileButton>
	</div>
);

// ── Classic match-mode picker ──
const MATCH_MODES: { value: MatchType; label: string; desc: string }[] = [
	{ value: 'single', label: 'Single round', desc: 'One throw decides the match.' },
	{ value: 'bestOf3', label: 'Best of 3', desc: 'First to 2 round wins.' },
	{ value: 'bestOf5', label: 'Best of 5', desc: 'First to 3 round wins.' },
];

const MatchModeModal = ({ current, onPick, onClose }: { current: MatchType; onPick: (m: MatchType) => void; onClose: () => void }) => {
	const [chosen, setChosen] = useState<MatchType>(current);
	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
			onClick={(e) => e.stopPropagation()}
			role='dialog'
			aria-modal='true'
			aria-label='Choose match length'
			className='w-[90%] max-w-md rounded-lg bg-light-background dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft p-gutter-xl flex flex-col gap-gutter-md cursor-default'>
			<div className='flex flex-col gap-gutter-xs'>
				<h3 className='font-headline text-headline-md'>Choose match length</h3>
				<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>This sets your classic match for the session.</p>
			</div>

			<div role='radiogroup' aria-label='Match length' className='flex flex-col gap-gutter-sm'>
				{MATCH_MODES.map((m) => {
					const sel = chosen === m.value;
					return (
						<button
							key={m.value}
							role='radio'
							aria-checked={sel}
							onClick={() => setChosen(m.value)}
							className={`flex items-center justify-between gap-gutter-sm text-left rounded-md px-gutter-md py-gutter-md border transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
								sel ? 'border-accent bg-[rgba(245,158,11,0.10)]' : 'border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-background hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover'
							}`}>
							<span className='flex flex-col'>
								<span className='font-label text-label-lg'>{m.label}</span>
								<span className='font-body text-body-sm text-light-muted dark:text-dark-muted'>{m.desc}</span>
							</span>
							<span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${sel ? 'border-accent' : 'border-light-border dark:border-dark-border'}`}>
								{sel && <span className='w-2.5 h-2.5 rounded-full bg-accent' />}
							</span>
						</button>
					);
				})}
			</div>

			<div className='flex gap-gutter-sm justify-end pt-gutter-xs'>
				<motion.button
					whileHover={{ y: -2 }}
					whileTap={{ scale: 0.97 }}
					onClick={onClose}
					className='inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface dark:bg-dark-background border border-light-border dark:border-dark-border font-label text-label-md hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
					Cancel
				</motion.button>
				<motion.button
					whileHover={{ y: -2, scale: 1.02 }}
					whileTap={{ scale: 0.97 }}
					onClick={() => onPick(chosen)}
					className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
					<Icon name='play_arrow' size={18} /> Start match
				</motion.button>
			</div>
		</motion.div>
	);
};

// ── Display name editor (shown on the leaderboard) ──
const SetNameModal = ({ current, onSave, onClose }: { current: string; onSave: (name: string) => void; onClose: () => void }) => {
	const [value, setValue] = useState(current);
	const trimmed = value.trim();
	const valid = trimmed.length >= 1 && trimmed.length <= 20;
	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.96 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
			onClick={(e) => e.stopPropagation()}
			role='dialog'
			aria-modal='true'
			aria-label='Set display name'
			className='w-[90%] max-w-md rounded-lg bg-light-background dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-soft p-gutter-xl flex flex-col gap-gutter-md cursor-default'>
			<div className='flex flex-col gap-gutter-xs'>
				<h3 className='font-headline text-headline-md'>Display name</h3>
				<p className='font-body text-body-sm text-light-muted dark:text-dark-muted'>This is the name shown on the leaderboard.</p>
			</div>

			<form
				onSubmit={(e) => { e.preventDefault(); if (valid) onSave(trimmed); }}
				className='flex flex-col gap-gutter-md'>
				<div className='w-full'>
					<label htmlFor='display-name' className='block font-label text-label-md text-light-muted dark:text-dark-muted mb-gutter-sm'>Name</label>
					<input
						id='display-name'
						value={value}
						onChange={(e) => setValue(e.target.value)}
						maxLength={20}
						autoFocus
						placeholder='e.g. ShadowFox'
						className='flex h-[44px] w-full rounded-md px-gutter-md text-body-md bg-light-surface dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border placeholder:text-light-muted dark:placeholder:text-dark-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'
					/>
					<span className='mt-gutter-xs block font-label text-label-sm text-light-muted dark:text-dark-muted tabular-nums'>{trimmed.length}/20</span>
				</div>

				<div className='flex gap-gutter-sm justify-end'>
					<motion.button
						type='button'
						whileHover={{ y: -2 }}
						whileTap={{ scale: 0.97 }}
						onClick={onClose}
						className='inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface dark:bg-dark-background border border-light-border dark:border-dark-border font-label text-label-md hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
						Cancel
					</motion.button>
					<motion.button
						type='submit'
						disabled={!valid}
						whileHover={valid ? { y: -2, scale: 1.02 } : undefined}
						whileTap={valid ? { scale: 0.97 } : undefined}
						className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-accent text-on-accent font-label text-label-lg shadow-cta hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none'>
						Save
					</motion.button>
				</div>
			</form>
		</motion.div>
	);
};

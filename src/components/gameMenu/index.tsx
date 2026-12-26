import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

import { useMycontext } from '../../context';
import { Difficulty, LoadedGame, MatchType, SaveSlotData, Theme } from '../../types';
import { LoadModal, SaveModal } from '../saveLoadModal';
import { SessionStats } from '../sessionStats';
import { Settings } from '../settings';
import { Icon } from '../ui/icon';

interface GameMenuProps {
	open: boolean;
	onClose: () => void;
}

type ModalKind = 'save' | 'load' | null;

// Normalise a persisted save slot into the reducer's LoadedGame shape, with
// defensive fallbacks in case older saves are missing fields.
const toLoadedGame = (save: Partial<SaveSlotData>): LoadedGame => ({
	matchType: (save.matchType as MatchType) || 'single',
	difficulty: (save.difficulty as Difficulty) || 'medium',
	theme: (save.theme as Theme) || 'dark',
	score: Number(save.score) || 0,
	playerWins: Number(save.playerWins) || 0,
	cpuWins: Number(save.cpuWins) || 0,
	roundsPlayed: Number(save.roundsPlayed) || 0,
	gameHistory: Array.isArray(save.gameHistory)
		? save.gameHistory.map((h) => ({ ...h, timestamp: new Date(h.timestamp) }))
		: [],
	sessionStats: save.sessionStats || {
		wins: 0,
		losses: 0,
		ties: 0,
		currentStreak: 0,
		bestStreak: 0,
		lastFiveResults: [],
		moveStats: {
			Rock: { wins: 0, losses: 0, ties: 0, usage: 0 },
			Paper: { wins: 0, losses: 0, ties: 0, usage: 0 },
			Scissors: { wins: 0, losses: 0, ties: 0, usage: 0 },
		},
	},
});

export const GameMenu = ({ open, onClose }: GameMenuProps) => {
	const { dispatch, playSound } = useMycontext();
	const [tab, setTab] = useState<'settings' | 'stats'>('settings');
	const [modal, setModal] = useState<ModalKind>(null);

	const handleLoad = (save: SaveSlotData) => {
		dispatch({ type: 'load_game', payload: toLoadedGame(save) });
		setModal(null);
		onClose();
	};

	return (
		<>
			<AnimatePresence>
				{open && (
					<>
						{/* Backdrop */}
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							onClick={onClose}
							className='fixed inset-0 z-50 bg-[rgba(10,10,10,0.5)]'
						/>

						{/* Drawer */}
						<motion.aside
							initial={{ x: '100%' }}
							animate={{ x: 0 }}
							exit={{ x: '100%' }}
							transition={{ type: 'spring', damping: 26, stiffness: 260 }}
							role='dialog'
							aria-modal='true'
							aria-label='Match settings'
							className='fixed right-0 top-0 h-full w-full max-w-sm z-50 flex flex-col bg-light-background dark:bg-dark-background border-l border-light-border dark:border-dark-border shadow-soft'>
							{/* Header */}
							<div className='flex items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md border-b border-light-border dark:border-dark-border'>
								<h2 className='font-headline text-headline-sm'>Menu</h2>
								<button
									onClick={onClose}
									aria-label='Close menu'
									className='inline-flex items-center justify-center w-[44px] h-[44px] rounded-md bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
									<Icon name='close' />
								</button>
							</div>

							{/* Save / Load */}
							<div className='flex gap-gutter-sm px-gutter-lg py-gutter-md border-b border-light-border dark:border-dark-border'>
								<button
									onClick={() => { playSound('click'); setModal('save'); }}
									className='flex-1 inline-flex items-center justify-center gap-gutter-sm min-h-[44px] rounded-md bg-accent text-on-accent font-label text-label-md shadow-sm hover:bg-accent-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
									<Icon name='save' size={18} /> Save
								</button>
								<button
									onClick={() => { playSound('click'); setModal('load'); }}
									className='flex-1 inline-flex items-center justify-center gap-gutter-sm min-h-[44px] rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border font-label text-label-md hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
									<Icon name='folder_open' size={18} /> Load
								</button>
							</div>

							{/* Tabs */}
							<div role='tablist' aria-label='Menu sections' className='flex px-gutter-lg border-b border-light-border dark:border-dark-border'>
								{(['settings', 'stats'] as const).map((t) => {
									const active = tab === t;
									return (
										<button
											key={t}
											role='tab'
											aria-selected={active}
											onClick={() => { playSound('click'); setTab(t); }}
											className={`flex-1 min-h-[44px] font-label text-label-md capitalize border-b-2 transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
												active ? 'border-accent text-accent' : 'border-transparent text-light-muted dark:text-dark-muted hover:text-light-on-background dark:hover:text-dark-on-background'
											}`}>
											{t === 'settings' ? 'Settings' : 'Stats'}
										</button>
									);
								})}
							</div>

							{/* Content */}
							<div className='flex-1 overflow-y-auto px-gutter-lg py-gutter-md'>
								{tab === 'settings' ? <Settings isMobile /> : <SessionStats isMobile />}
							</div>
						</motion.aside>
					</>
				)}
			</AnimatePresence>

			{/* Save / Load modals */}
			<AnimatePresence>
				{modal && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => setModal(null)}
						className='fixed inset-0 z-[60] flex items-center justify-center p-gutter-md bg-[rgba(10,10,10,0.6)]'>
						{modal === 'save' ? (
							<SaveModal onClose={() => setModal(null)} />
						) : (
							<LoadModal onClose={() => setModal(null)} onLoad={handleLoad} />
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
};

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

import { useMycontext } from '../../context';
import { Difficulty, LoadedGame, MatchType, SaveSlotData, Theme } from '../../types';
import { LoadModal, SaveModal } from '../saveLoadModal';
import { SessionStats } from '../sessionStats';
import { Settings } from '../settings';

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
							className='fixed inset-0 z-50'
							style={{ background: 'rgba(0,0,0,0.5)' }}
						/>

						{/* Drawer */}
						<motion.div
							initial={{ x: '100%' }}
							animate={{ x: 0 }}
							exit={{ x: '100%' }}
							transition={{ type: 'spring', damping: 26, stiffness: 260 }}
							className='fixed right-0 top-0 h-full w-full max-w-sm shadow-2xl z-50 flex flex-col glass-strong'>
							{/* Save / Load */}
							<div className='flex gap-3 p-4' style={{ borderBottom: '1px solid var(--border-glass)' }}>
								<button
									onClick={() => { playSound('click'); setModal('save'); }}
									className='flex-1 h-11 rounded-xl font-bold text-sm'
									style={{ background: 'var(--accent-strong)', color: '#fff' }}>
									💾 Save
								</button>
								<button
									onClick={() => { playSound('click'); setModal('load'); }}
									className='flex-1 h-11 rounded-xl font-bold text-sm'
									style={{ background: 'var(--bg-glass)', color: 'var(--text-primary)', border: '1px solid var(--border-glass)' }}>
									📂 Load
								</button>
							</div>

							{/* Tabs */}
							<div className='flex' style={{ borderBottom: '1px solid var(--border-glass)' }}>
								<button
									onClick={() => { playSound('click'); setTab('settings'); }}
									className='flex-1 py-3 font-bold text-sm'
									style={{
										color: tab === 'settings' ? 'var(--accent-primary)' : 'var(--text-secondary)',
										borderBottom: tab === 'settings' ? '2px solid var(--accent-primary)' : '2px solid transparent',
									}}>
									Settings
								</button>
								<button
									onClick={() => { playSound('click'); setTab('stats'); }}
									className='flex-1 py-3 font-bold text-sm'
									style={{
										color: tab === 'stats' ? 'var(--accent-primary)' : 'var(--text-secondary)',
										borderBottom: tab === 'stats' ? '2px solid var(--accent-primary)' : '2px solid transparent',
									}}>
									Stats
								</button>
							</div>

							{/* Content */}
							<div className='flex-1 overflow-y-auto p-4' style={{ color: 'var(--text-primary)' }}>
								{tab === 'settings' ? <Settings isMobile /> : <SessionStats isMobile />}
							</div>

							<button
								onClick={onClose}
								className='m-4 p-3 rounded-xl font-bold text-center'
								style={{ background: 'var(--bg-glass)', color: 'var(--text-primary)', border: '1px solid var(--border-glass)' }}>
								Close
							</button>
						</motion.div>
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
						className='fixed inset-0 z-[60] flex items-center justify-center p-4'
						style={{ background: 'rgba(0,0,0,0.6)' }}>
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

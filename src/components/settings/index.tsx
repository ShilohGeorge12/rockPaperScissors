import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';

import { useMycontext } from '../../context';
import { Modal } from '../../modal';
import { Difficulty, MatchType, Theme } from '../../types';
import { ConfirmationModal } from '../confirmationModal';
import { Icon } from '../ui/icon';
import { Select } from '../ui/select';

interface SettingsProps {
	isMobile?: boolean;
}

export const Settings = ({ isMobile = false }: SettingsProps) => {
	const { state, dispatch, playSound } = useMycontext();
	const [showResetConfirm, setShowResetConfirm] = useState(false);

	// Both the drawer (isMobile) and any standalone use render the same body.
	void isMobile;

	const handleSettingChange = (setting: string, value: string) => {
		playSound('click');
		switch (setting) {
			case 'matchType':
				dispatch({ type: 'set_match_type', payload: value as MatchType });
				break;
			case 'difficulty':
				dispatch({ type: 'set_difficulty', payload: value as Difficulty });
				break;
			case 'theme':
				dispatch({ type: 'set_theme', payload: value as Theme });
				break;
		}
	};

	const handleReset = () => {
		playSound('click');
		dispatch({ type: 'reset_game' });
		setShowResetConfirm(false);
	};

	return (
		<div className='w-full flex flex-col gap-gutter-md'>
			<Select
				label='Match type'
				value={state.matchType}
				onChange={(value) => handleSettingChange('matchType', value)}
				options={[
					{ value: 'single', label: 'Single round' },
					{ value: 'bestOf3', label: 'Best of 3' },
					{ value: 'bestOf5', label: 'Best of 5' },
				]}
			/>

			<Select
				label='Difficulty'
				value={state.difficulty}
				onChange={(value) => handleSettingChange('difficulty', value)}
				options={[
					{ value: 'easy', label: 'Easy' },
					{ value: 'medium', label: 'Medium' },
					{ value: 'hard', label: 'Hard' },
				]}
			/>

			<Select
				label='Theme'
				value={state.theme}
				onChange={(value) => handleSettingChange('theme', value)}
				options={[
					{ value: 'light', label: 'Light' },
					{ value: 'dark', label: 'Dark' },
				]}
			/>

			{/* Sound toggle */}
			<button
				onClick={() => { playSound('click'); dispatch({ type: 'toggle_sound' }); }}
				className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-border dark:border-dark-border font-label text-label-md hover:bg-light-surface-hover dark:hover:bg-dark-surface-hover transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
				<Icon name={state.soundEnabled ? 'volume_up' : 'volume_off'} size={18} />
				{state.soundEnabled ? 'Sound on' : 'Sound off'}
			</button>

			{/* Reset game */}
			<button
				onClick={() => { playSound('click'); setShowResetConfirm(true); }}
				className='inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-transparent text-lose border border-red-500/40 hover:bg-red-500/10 font-label text-label-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent'>
				<Icon name='restart_alt' size={18} />
				Reset game
			</button>

			{/* Session summary */}
			<div className='pt-gutter-md border-t border-light-border dark:border-dark-border text-center'>
				<p className='font-label text-label-sm text-light-muted dark:text-dark-muted'>Session</p>
				<p className='font-label text-label-md mt-gutter-xs tabular-nums'>
					{state.sessionStats.wins}W &middot; {state.sessionStats.losses}L &middot; {state.sessionStats.ties}T
				</p>
				{state.sessionStats.currentStreak > 0 && (
					<p className='font-label text-label-sm text-accent mt-gutter-xs'>Streak: {state.sessionStats.currentStreak}</p>
				)}
			</div>

			{/* Reset confirmation */}
			<AnimatePresence>
				{showResetConfirm && (
					<Modal
						element={
							<ConfirmationModal
								title='Reset game?'
								message='This will reset your score, current match progress, and all session statistics. This action cannot be undone.'
								onConfirm={handleReset}
								onCancel={() => { playSound('click'); setShowResetConfirm(false); }}
							/>
						}
					/>
				)}
			</AnimatePresence>
		</div>
	);
};

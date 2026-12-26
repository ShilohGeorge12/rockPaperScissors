import { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

import { statsService } from '../service/stats.service';
import { State } from '../types';

/**
 * Side-effects that run after each round: push the result to the backend and
 * raise streak / power-up toasts. Extracted from the context provider so the
 * provider stays focused on holding state.
 */
export const useRoundEffects = (state: State) => {
	const prevRounds = useRef(state.roundsPlayed);
	const prevStreak = useRef(state.sessionStats.currentStreak);
	const prevPowerUpActive = useRef(state.powerUp.active);

	useEffect(() => {
		// Push the latest round to the backend (best-effort).
		if (state.roundsPlayed > prevRounds.current && state.lastResult) {
			const lastEntry = state.gameHistory[state.gameHistory.length - 1];
			if (lastEntry) {
				statsService
					.updateStats(lastEntry.result, lastEntry.playerMove, lastEntry.pointsChange)
					.catch(() => {
						// Silent — stats stay local if the backend is offline.
					});
			}
		}
		prevRounds.current = state.roundsPlayed;

		// Streak milestone toasts.
		if (state.sessionStats.currentStreak > prevStreak.current) {
			const streak = state.sessionStats.currentStreak;
			if (streak === 3) toast('🔥 3 win streak!', { type: 'success', autoClose: 1500 });
			if (streak === 5) toast('🔥🔥 5 win streak!', { type: 'success', autoClose: 1500 });
			if (streak === 10) toast('🔥🔥🔥 UNSTOPPABLE! 10 wins!', { type: 'success', autoClose: 2000 });
		}

		// Power-up activation toast.
		if (state.powerUp.active && !prevPowerUpActive.current) {
			toast('⚡ Double Points activated!', { type: 'info', autoClose: 1500 });
		}
		prevPowerUpActive.current = state.powerUp.active;
		prevStreak.current = state.sessionStats.currentStreak;
	}, [state.roundsPlayed, state.lastResult, state.gameHistory, state.sessionStats.currentStreak, state.powerUp.active]);
};

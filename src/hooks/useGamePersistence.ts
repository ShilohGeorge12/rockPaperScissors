import { useEffect } from 'react';

import { State } from '../types';

export const PERSIST_KEY = 'rps_game_state';

export type PersistedState = Pick<
	State,
	| 'score'
	| 'matchType'
	| 'difficulty'
	| 'theme'
	| 'soundEnabled'
	| 'playerWins'
	| 'cpuWins'
	| 'roundsPlayed'
	| 'sessionStats'
	| 'gameHistory'
>;

/**
 * Persist a subset of game state to localStorage after each change so a reload
 * keeps score, streaks, settings and history.
 */
export const usePersistGame = (state: State) => {
	useEffect(() => {
		const toPersist: PersistedState = {
			score: state.score,
			matchType: state.matchType,
			difficulty: state.difficulty,
			theme: state.theme,
			soundEnabled: state.soundEnabled,
			playerWins: state.playerWins,
			cpuWins: state.cpuWins,
			roundsPlayed: state.roundsPlayed,
			sessionStats: state.sessionStats,
			gameHistory: state.gameHistory,
		};
		try {
			localStorage.setItem(PERSIST_KEY, JSON.stringify(toPersist));
		} catch {
			// Storage may be unavailable (private mode); progress stays in memory.
		}
	}, [
		state.score,
		state.matchType,
		state.difficulty,
		state.theme,
		state.soundEnabled,
		state.playerWins,
		state.cpuWins,
		state.roundsPlayed,
		state.sessionStats,
		state.gameHistory,
	]);
};

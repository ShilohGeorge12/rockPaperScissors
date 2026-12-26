import { TimeAttackEntry } from '../types';
import { apiRequest } from './apiClient';

class TimeAttackService {
	async submit(data: {
		score: number;
		totalRounds: number;
		avgReactionTime: number;
		reactionTimes: number[];
		bonusPoints: number;
	}) {
		return apiRequest<TimeAttackEntry>('/time-attack/submit', { method: 'POST', body: JSON.stringify(data) });
	}

	async getLeaderboard(limit = 10) {
		return apiRequest<TimeAttackEntry[]>(`/time-attack/leaderboard?limit=${limit}`);
	}

	async getPersonalBest() {
		return apiRequest<TimeAttackEntry | null>('/time-attack/personal-best');
	}
}

export const timeAttackService = new TimeAttackService();

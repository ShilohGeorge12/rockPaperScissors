import { GameResult, GameStatsData, LeaderboardEntry } from '../types';
import { apiRequest } from './apiClient';

class StatsService {
	async getStats() {
		return apiRequest<GameStatsData>('/stats');
	}

	async updateStats(result: GameResult, playerMove: string, pointsEarned: number) {
		return apiRequest<GameStatsData>('/stats/update', {
			method: 'POST',
			body: JSON.stringify({ result, playerMove, pointsEarned }),
		});
	}

	async resetStats() {
		return apiRequest<GameStatsData>('/stats/reset', { method: 'POST' });
	}

	async setDisplayName(displayName: string) {
		return apiRequest<GameStatsData>('/stats/display-name', {
			method: 'PATCH',
			body: JSON.stringify({ displayName }),
		});
	}

	async getLeaderboard(limit = 10) {
		return apiRequest<LeaderboardEntry[]>(`/stats/leaderboard?limit=${limit}`);
	}
}

export const statsService = new StatsService();

import { AchievementCheckResult, AchievementItem, AchievementSummary } from '../types';
import { apiRequest } from './apiClient';

class AchievementService {
	async getAll() {
		return apiRequest<AchievementItem[]>('/achievements');
	}

	async checkAndUnlock() {
		return apiRequest<AchievementCheckResult>('/achievements/check', { method: 'POST' });
	}

	async getStats() {
		return apiRequest<AchievementSummary>('/achievements/stats');
	}
}

export const achievementService = new AchievementService();

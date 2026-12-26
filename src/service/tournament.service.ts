import { TournamentData } from '../types';
import { apiRequest } from './apiClient';

class TournamentService {
	async create(name: string, size: 4 | 8 | 16) {
		return apiRequest<TournamentData>('/tournament/create', {
			method: 'POST',
			body: JSON.stringify({ name, size }),
		});
	}

	async join(tournamentId: string) {
		return apiRequest<TournamentData>(`/tournament/${tournamentId}/join`, { method: 'POST' });
	}

	async getTournament(tournamentId: string) {
		return apiRequest<TournamentData>(`/tournament/${tournamentId}`);
	}

	async listTournaments() {
		return apiRequest<TournamentData[]>('/tournament/list');
	}

	async submitMatch(tournamentId: string, matchId: string, data: {
		winner: string;
		player1Move?: string;
		player2Move?: string;
	}) {
		return apiRequest<TournamentData>(`/tournament/${tournamentId}/match/${matchId}/result`, {
			method: 'POST',
			body: JSON.stringify(data),
		});
	}
}

export const tournamentService = new TournamentService();

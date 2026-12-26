import { SaveSlotData } from '../types';
import { apiRequest } from './apiClient';

class SaveService {
	async saveGame(saveData: Partial<SaveSlotData>) {
		return apiRequest<SaveSlotData>('/sessions/save', {
			method: 'POST',
			body: JSON.stringify(saveData),
		});
	}

	async getSaves() {
		return apiRequest<SaveSlotData[]>('/sessions/saves');
	}

	async getSave(saveId: string) {
		return apiRequest<SaveSlotData>(`/sessions/saves/${saveId}`);
	}

	async updateSave(saveId: string, updates: Partial<SaveSlotData>) {
		return apiRequest<SaveSlotData>(`/sessions/saves/${saveId}`, {
			method: 'PUT',
			body: JSON.stringify(updates),
		});
	}

	async deleteSave(saveId: string) {
		return apiRequest<{ message: string }>(`/sessions/saves/${saveId}`, { method: 'DELETE' });
	}
}

export const saveService = new SaveService();

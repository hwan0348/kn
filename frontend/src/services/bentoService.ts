import { apiClient } from './apiClient';

export interface FoodAnalysisRequest {
    image_base64: string;
    mime_type: string;
}

export interface ConfirmedFood {
    name: string;
    category: string;
    label: string;
}

export interface ScoreRequest {
    confirmed_foods: ConfirmedFood[];
}

export const bentoService = {
    /**
     * Sends food image to backend for recognition
     */
    async recognizeFood(data: FoodAnalysisRequest) {
        return apiClient.post('recognize', data);
    },

    /**
     * Sends confirmed foods to backend for scoring and storytelling
     */
    async getBentoScore(data: ScoreRequest) {
        return apiClient.post('score', data);
    }
};

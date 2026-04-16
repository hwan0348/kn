// Base URL for the backend API
// Replace with your actual backend host (e.g., 'http://localhost:5000')
const BASE_URL = 'http://209.38.17.149:8000/Bento_Box_Designer/';

async function handleResponse(response: Response) {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'System error' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

export const apiClient = {
    async post(endpoint: string, data: any) {
        const url = `${BASE_URL}${endpoint}`;
        console.log(`API POST: ${url}`, data);
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        return handleResponse(response);
    },

    async get(endpoint: string) {
        const url = `${BASE_URL}${endpoint}`;
        console.log(`API GET: ${url}`);
        const response = await fetch(url);
        return handleResponse(response);
    }
};

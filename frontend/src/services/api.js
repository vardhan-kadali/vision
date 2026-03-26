// Use the deployed internet URL if available, otherwise default to local testing port 5000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const generateCode = async (prompt, history, action, language, onChunk) => {
    try {
        const response = await fetch(`${API_URL}/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt, history, action, language }),
        });

        if (!response.ok) {
            throw new Error('Failed to generate code');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') {
                        return fullContent;
                    }
                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.content) {
                            fullContent += parsed.content;
                            onChunk(parsed.content);
                        }
                    } catch (e) {
                        console.error("Error parsing JSON chunk:", e, data);
                    }
                }
            }
        }
        return fullContent;
    } catch (error) {
        console.error('Error in generateCode API:', error);
        throw error;
    }
};

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { HfInference } from '@huggingface/inference';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Update CORS to allow requests from any frontend website (like Vercel)
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

const hf = new HfInference(process.env.HF_TOKEN);

app.post('/api/generate', async (req, res) => {
    const { prompt, history, action, language } = req.body;

    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
    }

    try {
        let systemPrompt = "You are an expert AI code generator and assistant. Provide high-quality, clean, and error-free code snippets. Always use markdown for code blocks and specify the programming language.";
        
        switch (action) {
            case 'explain':
                systemPrompt += " Your task is to explain the provided code clearly and concisely.";
                break;
            case 'debug':
                systemPrompt += " Your task is to identify and fix bugs in the provided code. Explain what was wrong and how you fixed it.";
                break;
            case 'optimize':
                systemPrompt += " Your task is to optimize the provided code for better performance, readability, or best practices.";
                break;
            case 'convert':
                systemPrompt += ` Your task is to convert the provided code into ${language}.`;
                break;
            default:
                systemPrompt += " Generate the requested code based on the prompt.";
        }

        const messages = [
            { role: 'system', content: systemPrompt },
            ...(history || []).map(msg => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
            })),
            { role: 'user', content: prompt }
        ];

        let response = "";
        // Using Qwen2.5 Coder for better free-tier availability on Hugging Face
        const stream = hf.chatCompletionStream({
            model: "Qwen/Qwen2.5-Coder-32B-Instruct",
            messages: messages,
            max_tokens: 2048,
            temperature: 0.1,
            top_p: 0.95,
        });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        for await (const chunk of stream) {
            if (chunk.choices && chunk.choices[0].delta.content) {
                const content = chunk.choices[0].delta.content;
                response += content;
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
        }
        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error) {
        console.error('Error generating code:', error);
        res.status(500).json({ error: 'Failed to generate code', details: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

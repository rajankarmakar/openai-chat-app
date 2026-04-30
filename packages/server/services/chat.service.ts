import OpenAI from 'openai';
import { conversationRepository } from '../repositories/conversation.repository';

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

type ChatResponse = {
    id: string;
    message: string;
};

export const chatService = {
    async sendMessage(
        prompt: string,
        conversationId: string
    ): Promise<ChatResponse> {
        const response = await client.responses.create({
            model: 'gpt-4o-mini',
            temperature: 0.2,
            input: prompt,
            max_output_tokens: 80,
            previous_response_id:
                conversationRepository.getConversionId(conversationId),
        });

        conversationRepository.setConversationId(conversationId, response.id);

        return {
            id: response.id,
            message: response.output_text,
        };
    },
};

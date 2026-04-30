import type { Request, Response } from 'express';
import z from 'zod';
import { chatService } from '../services/chat.service';

const chatSchema = z.object({
    prompt: z
        .string()
        .trim()
        .min(1, 'Message is requires')
        .max(1000, 'Message is to long(Maximum 1000 charectures)'),
    conversationId: z.uuid(),
});

export const chatController = {
    async sendMessage(req: Request, res: Response) {
        const parseResult = chatSchema.safeParse(req.body);

        if (!parseResult.success) {
            res.status(400).json(parseResult.error.format());
            return;
        }

        try {
            const { prompt, conversationId } = req.body;
            const response = await chatService.sendMessage(
                prompt,
                conversationId
            );
            res.send({ message: response.message });
        } catch (error) {
            res.status(500).json({
                error: 'Something went wrong. Please try agian later.',
            });
        }
    },
};

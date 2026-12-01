import expres from 'express';
import type { Request, Response } from 'express';
import { chatController } from './controllers/chat.controller';

const router = expres.Router();

router.get('/api/hello', (req: Request, res: Response) => {
    res.json({ message: 'Hello world!' });
});

router.post('/api/chat', chatController.sendMessage);

export default router;

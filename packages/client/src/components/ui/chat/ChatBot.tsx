import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FaArrowUp } from 'react-icons/fa';
import React, { useRef, useState } from 'react';
import { Button } from '../button';
import TypingIndicator from './TypingIndicator';
import ChatMessages, { type Message } from './ChatMessages';

type FormData = {
    prompt: string;
};

type ChatResponse = {
    message: string;
};

const ChatBot = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [error, setError] = useState('');
    const conversationId = useRef(crypto.randomUUID());
    const { register, handleSubmit, reset, formState } = useForm<FormData>();

    const onFormSubmit = async ({ prompt }: FormData) => {
        try {
            reset({ prompt: '' });
            setMessages((prev) => [...prev, { content: prompt, role: 'user' }]);
            setIsBotTyping(true);
            setError('');
            const { data } = await axios.post<ChatResponse>('/api/chat', {
                prompt,
                conversationId: conversationId.current,
            });

            setMessages((prev) => [
                ...prev,
                { content: data.message, role: 'bot' },
            ]);
        } catch (error) {
            console.error(error);
            setError('Something went wrong, try again!');
        } finally {
            setIsBotTyping(false);
        }
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(onFormSubmit)();
        }
    };

    const onCopyMessage = (e: React.ClipboardEvent): void => {
        const selection = window.getSelection()?.toString().trim();
        if (selection) {
            e.preventDefault();
            e.clipboardData.setData('text/plain', selection);
        }
    };
    return (
        <div className="flex flex-col h-full">
            <div className="mb-10 flex flex-col gap-3 flex-1 overflow-y-auto">
                <ChatMessages messages={messages} />
                {isBotTyping && <TypingIndicator />}
                {error && <p className="text-red-500">{error}</p>}
            </div>
            <form
                onSubmit={handleSubmit(onFormSubmit)}
                onKeyDown={onKeyDown}
                onCopy={onCopyMessage}
                className="flex flex-col gap-2 p-4 items-end border-2 rounded-3xl"
            >
                <textarea
                    {...register('prompt', {
                        required: true,
                        validate: (value) => value.trim().length > 0,
                    })}
                    autoFocus
                    placeholder="Ask anything"
                    className="border-0 focus:outline-0 resize-none w-full"
                    maxLength={1000}
                />
                <Button
                    disabled={!formState.isValid}
                    className="rounded-full w-9 h-9 cursor-pointer"
                    type="submit"
                >
                    <FaArrowUp />
                </Button>
            </form>
        </div>
    );
};

export default ChatBot;

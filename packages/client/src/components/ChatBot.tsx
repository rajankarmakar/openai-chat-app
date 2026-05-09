import axios from 'axios';
import { useForm } from 'react-hook-form';
import { FaArrowUp } from 'react-icons/fa';
import { Button } from './ui/button';
import React, { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';

type FormData = {
    prompt: string;
};

type ChatResponse = {
    message: string;
};

type Message = {
    content: string;
    role: 'user' | 'bot';
};

const ChatBot = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isBotTyping, setIsBotTyping] = useState(false);
    const formRef = useRef<HTMLFormElement | null>(null);
    const conversationId = useRef(crypto.randomUUID());
    const { register, handleSubmit, reset, formState } = useForm<FormData>();

    const onFormSubmit = async ({ prompt }: FormData) => {
        reset();
        setMessages((prev) => [...prev, { content: prompt, role: 'user' }]);
        setIsBotTyping(true);
        const { data } = await axios.post<ChatResponse>('/api/chat', {
            prompt,
            conversationId: conversationId.current,
        });

        setMessages((prev) => [
            ...prev,
            { content: data.message, role: 'bot' },
        ]);
        setIsBotTyping(false);
    };

    useEffect(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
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
        <div>
            <div className="mb-10 flex flex-col gap-3">
                {messages &&
                    messages.map((message, index) => (
                        <p
                            className={`px-3 py-1 ${
                                message.role === 'user'
                                    ? 'bg-green-300 text-black self-end rounded-tl-xl rounded-tr-xl rounded-bl-xl'
                                    : 'bg-gray-300 text-black self-start rounded-tl-xl rounded-tr-xl rounded-br-xl'
                            }`}
                            key={index}
                        >
                            <Markdown>{message.content}</Markdown>
                        </p>
                    ))}
                {isBotTyping && (
                    <div className="flex self-start gap-1 px-3 py-3 bg-gray-200 rounded-xl">
                        <div className="w-2 h-2 rounded-full bg-gray-800 animate-pulse"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-800 animate-pulse [animation-delay:0.2s]"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-800 animate-pulse [animation-delay:0.4s]"></div>
                    </div>
                )}
            </div>
            <form
                onSubmit={handleSubmit(onFormSubmit)}
                onKeyDown={onKeyDown}
                onCopy={onCopyMessage}
                ref={formRef}
                className="flex flex-col gap-2 p-4 items-end border-2 rounded-3xl"
            >
                <textarea
                    {...register('prompt', {
                        required: true,
                        validate: (value) => value.trim().length > 0,
                    })}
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

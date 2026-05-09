import { useEffect, useRef } from 'react';
import Markdown from 'react-markdown';

export type Message = {
    content: string;
    role: 'user' | 'bot';
};

type Prop = {
    messages: Message[];
};

const ChatMessages = ({ messages }: Prop) => {
    const lastMessageRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        lastMessageRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex flex-col gap-3">
            {messages &&
                messages.map((message, index) => (
                    <div
                        className={`px-3 py-1 ${
                            message.role === 'user'
                                ? 'bg-green-300 text-black self-end rounded-tl-xl rounded-tr-xl rounded-bl-xl'
                                : 'bg-gray-300 text-black self-start rounded-tl-xl rounded-tr-xl rounded-br-xl'
                        }`}
                        key={index}
                        ref={
                            index === messages.length - 1
                                ? lastMessageRef
                                : null
                        }
                    >
                        <Markdown>{message.content}</Markdown>
                    </div>
                ))}
        </div>
    );
};

export default ChatMessages;

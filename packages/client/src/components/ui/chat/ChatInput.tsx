import React from 'react';
import { Button } from '../button';
import { FaArrowUp } from 'react-icons/fa';
import { useForm } from 'react-hook-form';

export type ChatFormData = {
    prompt: string;
};

type Prop = {
    onFormSubmit: (data: ChatFormData) => void;
};

const ChatInput = ({ onFormSubmit }: Prop) => {
    const { register, handleSubmit, reset, formState } =
        useForm<ChatFormData>();

    const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleFormSubmit();
        }
    };

    const onCopyMessage = (e: React.ClipboardEvent): void => {
        const selection = window.getSelection()?.toString().trim();
        if (selection) {
            e.preventDefault();
            e.clipboardData.setData('text/plain', selection);
        }
    };

    const handleFormSubmit = handleSubmit((data) => {
        reset({ prompt: '' });
        onFormSubmit(data);
    });

    return (
        <form
            onSubmit={handleFormSubmit}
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
    );
};

export default ChatInput;

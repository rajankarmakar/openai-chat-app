import { useForm } from 'react-hook-form';
import { FaArrowUp } from 'react-icons/fa';
import { Button } from './ui/button';

type FormData = {
    prompt: string;
};

const ChatBot = () => {
    const { register, handleSubmit, reset, formState } = useForm<FormData>();

    const onFormSubmit = (data: FormData) => {
        console.log(data);
        reset();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(onFormSubmit)();
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onFormSubmit)}
            onKeyDown={onKeyDown}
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
    );
};

export default ChatBot;

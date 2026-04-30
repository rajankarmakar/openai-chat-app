import { FaArrowUp } from 'react-icons/fa';
import { Button } from './ui/button';

const ChatBot = () => {
    return (
        <div className="flex flex-col gap-2 p-4 items-end border-2 rounded-3xl">
            <textarea
                placeholder="Ask anything"
                className="border-0 focus:outline-0 resize-none w-full"
                maxLength={1000}
            />
            <Button className="rounded-full w-9 h-9 cursor-pointer">
                <FaArrowUp />
            </Button>
        </div>
    );
};

export default ChatBot;

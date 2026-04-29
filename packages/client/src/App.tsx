import { Button } from './components/ui/button';

import { useEffect, useState } from 'react';

function App() {
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetch('/api/hello')
            .then((res) => res.json())
            .then((data) => setMessage(data.message));
    }, []);

    return message ? (
        <div         className="p-4">
            <p className="font-bold p-4 text-3xl">{message}</p>
            <Button>Click Me.  </Button>
        </div>
    ) : (
        <p>Nothing to load.</p>
    );
}

export default App;

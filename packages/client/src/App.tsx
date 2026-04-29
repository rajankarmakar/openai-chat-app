// import "./App.css";

import { useEffect, useState } from "react";

function App() {
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetch("/api/hello")
            .then((res) => res.json())
            .then((data) => setMessage(data.message));
    }, []);

    return message ? <p>{message}</p> : <p>Nothing to load.</p>;
}

export default App;

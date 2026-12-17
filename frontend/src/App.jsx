import { useState, useEffect } from "react";
import axios from "axios";
import { Mic, Send } from "lucide-react";
import "./App.css";

function App() {
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("ZAYA is ready");
    const [loading, setLoading] = useState(false);

    // Female voice select karna
    const speak = (text) => {
        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();

        const femaleVoice = voices.find(voice =>
            /female|zira|samantha|aria|jenny/i.test(voice.name)
        );

        if (femaleVoice) {
            speech.voice = femaleVoice;
        }

        speech.lang = "en-US";
        speech.rate = 1;
        speech.pitch = 1;

        speech.onstart = () => setStatus("ZAYA is speaking...");
        speech.onend = () => setStatus("ZAYA is ready");

        window.speechSynthesis.speak(speech);
    };

    // AI se answer lena
    const askZaya = async (text) => {
        if (!text.trim()) return;

        try {
            setLoading(true);
            setStatus("ZAYA is thinking...");

            const response = await axios.post(
                "http://localhost:5000/api/ai/ask",
                { message: text }
            );

            speak(response.data.reply);

            setMessage("");

        } catch (error) {
            console.error(error);
            setStatus("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Microphone input
    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setStatus("Speech recognition is not supported.");
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            setStatus("ZAYA is listening...");
        };

        recognition.onresult = (event) => {
            const transcript =
                event.results[0][0].transcript;

            askZaya(transcript);
        };

        recognition.onerror = () => {
            setStatus("Microphone error. Please try again.");
        };

        recognition.onend = () => {
            if (!loading) {
                setStatus("ZAYA is ready");
            }
        };

        recognition.start();
    };

    useEffect(() => {
        window.speechSynthesis.getVoices();
    }, []);

    return (
        <div className="app">

            <h1>ZAYA</h1>

            <p className="subtitle">
                Your Personal AI Assistant
            </p>

            <div className="orb"></div>

            <p className="status">{status}</p>

            <div className="controls">

                <input
                    type="text"
                    placeholder="Ask ZAYA something..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            askZaya(message);
                        }
                    }}
                />

                <button
                    onClick={() => askZaya(message)}
                    disabled={loading}
                >
                    <Send />
                </button>

                <button
                    onClick={startListening}
                    disabled={loading}
                >
                    <Mic />
                </button>

            </div>


        </div>
    );
}

export default App;
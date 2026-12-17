import { useState, useEffect } from "react";
import axios from "axios";
import { Mic, Send } from "lucide-react";
import "./App.css";

function App() {
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("ZAYA is ready");
    const [loading, setLoading] = useState(false);
    const [voices, setVoices] = useState([]);

    // Browser voices load karna
    useEffect(() => {
        const loadVoices = () => {
            const availableVoices =
                window.speechSynthesis.getVoices();

            setVoices(availableVoices);
        };

        loadVoices();

        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    // Voice select aur speak karna
    const speak = (text) => {
        if (!text) return;

        window.speechSynthesis.cancel();

        const speech = new SpeechSynthesisUtterance(text);

        // Female-sounding voice prefer karna
        const preferredVoice = voices.find(voice =>
            /female|zira|samantha|aria|jenny/i.test(voice.name)
        );

        // Indian English voice fallback
        const indianVoice = voices.find(voice =>
            voice.lang.toLowerCase() === "en-in"
        );

        // Any English voice fallback
        const englishVoice = voices.find(voice =>
            voice.lang.toLowerCase().startsWith("en")
        );

        const selectedVoice =
            preferredVoice || indianVoice || englishVoice;

        if (selectedVoice) {
            speech.voice = selectedVoice;
            speech.lang = selectedVoice.lang;
        } else {
            speech.lang = "en-IN";
        }

        // Voice settings
        speech.rate = 0.80;
        speech.pitch = 1;
        speech.volume = 1;

        speech.onstart = () => {
            setStatus("ZAYA is speaking...");
        };

        speech.onend = () => {
            setStatus("ZAYA is ready");
        };

        speech.onerror = () => {
            setStatus("Voice playback failed.");
        };

        window.speechSynthesis.speak(speech);
    };

    // AI se answer lena
    const askZaya = async (text) => {
        if (!text.trim() || loading) return;

        try {
            setLoading(true);
            setStatus("ZAYA is thinking...");

            const response = await axios.post(
                "https://zaya-ai.onrender.com/api/ai/ask",
                {
                    message: text
                },
                {
                    timeout: 120000
                }
            );

            if (response.data.success && response.data.reply) {
                speak(response.data.reply);
            } else {
                setStatus("ZAYA could not generate a response.");
            }

            setMessage("");

        } catch (error) {
            console.error("ZAYA Error:", error);

            if (error.code === "ECONNABORTED") {
                setStatus("Server is taking too long. Try again.");
            } else {
                setStatus("Something went wrong. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    // Microphone se input lena
    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setStatus(
                "Speech recognition is not supported. Try Chrome."
            );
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

            setStatus("ZAYA is processing...");

            askZaya(transcript);
        };

        recognition.onerror = (event) => {
            console.error("Microphone Error:", event.error);
            setStatus("Microphone error. Please try again.");
        };

        recognition.onend = () => {
            // Recognition stop hone par status update
            if (!loading) {
                setStatus(current =>
                    current === "ZAYA is listening..."
                        ? "ZAYA is ready"
                        : current
                );
            }
        };

        recognition.start();
    };

    return (
        <div className="app">

            <h1>ZAYA</h1>

            <p className="subtitle">
                Your Personal AI Assistant
            </p>

            <div className="orb"></div>

            <p className="status">
                {status}
            </p>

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
                    disabled={loading}
                />

                <button
                    onClick={() => askZaya(message)}
                    disabled={loading || !message.trim()}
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
import { useState, useEffect } from "react";
import axios from "axios";
import { Mic, Send } from "lucide-react";
import "./App.css";

function App() {
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("ZAYA is ready");
    const [loading, setLoading] = useState(false);
    const [voices, setVoices] = useState([]);

    // Load available browser voices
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

    // Select suitable voice
    const getZayaVoice = () => {
        const availableVoices =
            voices.length > 0
                ? voices
                : window.speechSynthesis.getVoices();

        // Prefer Indian English female-sounding voice
        const indianVoice = availableVoices.find(
            voice =>
                /en-IN/i.test(voice.lang) &&
                /female|woman/i.test(voice.name)
        );

        // Other female-sounding English voices
        const femaleVoice = availableVoices.find(
            voice =>
                voice.lang.startsWith("en") &&
                /female|zira|samantha|aria|jenny/i.test(voice.name)
        );

        // Any Indian English voice
        const indianEnglishVoice = availableVoices.find(
            voice => /en-IN/i.test(voice.lang)
        );

        // Any English voice
        const englishVoice = availableVoices.find(
            voice => voice.lang.startsWith("en")
        );

        return (
            indianVoice ||
            femaleVoice ||
            indianEnglishVoice ||
            englishVoice ||
            availableVoices[0]
        );
    };

    // ZAYA voice function
    const speak = (text) => {
        if (!text) return;

        const synth = window.speechSynthesis;

        // Stop previous speech
        synth.cancel();

        const selectedVoice = getZayaVoice();

        console.log("Selected Voice:", selectedVoice?.name);
        console.log("Voice Language:", selectedVoice?.lang);

        // Split long answers into sentences
        const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];

        sentences.forEach((sentence, index) => {
            const utterance = new SpeechSynthesisUtterance(
                sentence.trim()
            );

            if (selectedVoice) {
                utterance.voice = selectedVoice;
                utterance.lang = selectedVoice.lang;
            } else {
                utterance.lang = "en-IN";
            }

            // Voice settings
            utterance.rate = 0.75;
            utterance.pitch = 1.05;
            utterance.volume = 1;

            utterance.onstart = () => {
                setStatus("ZAYA is speaking...");
            };

            utterance.onend = () => {
                if (index === sentences.length - 1) {
                    setStatus("ZAYA is ready");
                }
            };

            utterance.onerror = (event) => {
                console.error("Speech Error:", event);
                setStatus("Voice error occurred");
            };

            synth.speak(utterance);
        });
    };

    // Ask AI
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

            if (
                response.data.success &&
                response.data.reply
            ) {
                speak(response.data.reply);
            } else {
                setStatus("ZAYA could not generate a response.");
            }

            setMessage("");

        } catch (error) {
            console.error("AI Error:", error);

            setStatus(
                "Something went wrong. Please try again."
            );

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

            console.log("Recognized:", transcript);

            askZaya(transcript);
        };

        recognition.onerror = (event) => {
            console.error("Microphone Error:", event);

            setStatus("Microphone error. Please try again.");
        };

        recognition.onend = () => {
            console.log("Listening stopped");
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
                    onChange={(e) =>
                        setMessage(e.target.value)
                    }
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            askZaya(message);
                        }
                    }}
                    disabled={loading}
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
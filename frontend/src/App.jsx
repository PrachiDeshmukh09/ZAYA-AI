import { useState, useEffect } from "react";
import axios from "axios";
import { Mic, Send } from "lucide-react";
import "./App.css";

function App() {
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("ZAYA is ready");
    const [loading, setLoading] = useState(false);
    const [voices, setVoices] = useState([]);

    // =================================
    // LOAD AVAILABLE VOICES
    // =================================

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

    // =================================
    // SELECT ZAYA VOICE
    // =================================

    const getZayaVoice = () => {
        const availableVoices =
            voices.length > 0
                ? voices
                : window.speechSynthesis.getVoices();

        const indianFemale = availableVoices.find(
            voice =>
                /en-IN/i.test(voice.lang) &&
                /female|zira|samantha|aria|jenny/i.test(voice.name)
        );

        const femaleEnglish = availableVoices.find(
            voice =>
                voice.lang.startsWith("en") &&
                /female|zira|samantha|aria|jenny/i.test(voice.name)
        );

        const indianEnglish = availableVoices.find(
            voice => /en-IN/i.test(voice.lang)
        );

        const englishVoice = availableVoices.find(
            voice => voice.lang.startsWith("en")
        );

        return (
            indianFemale ||
            femaleEnglish ||
            indianEnglish ||
            englishVoice ||
            availableVoices[0]
        );
    };

    // =================================
    // TEXT TO SPEECH
    // =================================

    const speak = (text) => {
        const synth = window.speechSynthesis;

        synth.cancel();

        const cleanText = text
            .replace(/[*#`_]/g, "")
            .replace(/\s+/g, " ")
            .trim();

        if (!cleanText) return;

        const utterance =
            new SpeechSynthesisUtterance(cleanText);

        const selectedVoice = getZayaVoice();

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
        } else {
            utterance.lang = "en-IN";
        }

        utterance.rate = 0.85;
        utterance.pitch = 1;
        utterance.volume = 1;

        console.log("ZAYA Voice:", selectedVoice?.name);
        console.log("ZAYA Language:", selectedVoice?.lang);

        utterance.onstart = () => {
            setStatus("ZAYA is speaking...");
        };

        utterance.onend = () => {
            setStatus("ZAYA is ready");
        };

        utterance.onerror = (event) => {
            console.error("Speech Error:", event);
            setStatus("Voice error occurred");
        };

        synth.speak(utterance);
    };

    // =================================
    // ASK ZAYA AI
    // =================================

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

    // =================================
    // MICROPHONE INPUT
    // =================================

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

        window.speechSynthesis.cancel();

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
            console.log("Microphone stopped");
        };

        recognition.start();
    };

    // =================================
    // STOP ZAYA SPEAKING
    // =================================

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setStatus("ZAYA is ready");
    };

    // =================================
    // FRONTEND UI
    // =================================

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
                    disabled={loading || !message.trim()}
                    title="Send message"
                >
                    <Send />
                </button>

                <button
                    onClick={startListening}
                    disabled={loading}
                    title="Speak to ZAYA"
                >
                    <Mic />
                </button>

                <button
                    onClick={stopSpeaking}
                    title="Stop voice"
                >
                    Stop
                </button>

            </div>

        </div>
    );
}

export default App;
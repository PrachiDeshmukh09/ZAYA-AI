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

const speak = (text) => {
    const synth = window.speechSynthesis;

    // Stop previous speech
    synth.cancel();

    // Clean AI response
    const cleanText = text
        .replace(/[*#`_]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);

    const availableVoices = synth.getVoices();

    // Select best available English voice
    const selectedVoice =
        availableVoices.find(v =>
            /en-IN/i.test(v.lang) &&
            /female|zira|samantha|aria|jenny/i.test(v.name)
        ) ||
        availableVoices.find(v =>
            /female|zira|samantha|aria|jenny/i.test(v.name) &&
            v.lang.startsWith("en")
        ) ||
        availableVoices.find(v =>
            /en-IN/i.test(v.lang)
        ) ||
        availableVoices.find(v =>
            v.lang.startsWith("en")
        );

    if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
    } else {
        utterance.lang = "en-IN";
    }

    // Smooth speech settings
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
        setStatus("ZAYA is speaking...");
    };

    utterance.onend = () => {
        setStatus("ZAYA is ready");
    };

    utterance.onerror = (event) => {
        console.error("Speech error:", event);
        setStatus("Voice error occurred");
    };

    console.log("ZAYA Voice:", selectedVoice?.name);
    console.log("ZAYA Language:", selectedVoice?.lang);

    synth.speak(utterance);
};;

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
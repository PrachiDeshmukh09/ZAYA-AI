const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const askZaya = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",

            messages: [
                {
                    role: "system",
                    content: `
                        You are ZAYA, a professional female AI assistant.
                        You were created by Prachi.
                        Speak mostly in English.
                        Understand Hindi and Hinglish.
                        Be intelligent, confident and polite.
                        Keep answers natural and concise.
                        Redirect meaningless questions politely.
                        Keep your answers natural and conversational.
                         Use simple English.
Use short sentences.
Avoid unnecessary long explanations.
Use natural punctuation.
Do not use markdown formatting.
Write answers that sound natural when spoken aloud.
                    `
                },
                {
                    role: "user",
                    content: message
                }
            ]
        });

        const reply =
            response.choices[0].message.content;

        res.json({
            success: true,
            reply: reply
        });

    } catch (error) {
        console.error("ZAYA Error:", error.message);

        res.status(500).json({
            success: false,
            message: "ZAYA could not process your request."
        });
    }
};

module.exports = { askZaya };
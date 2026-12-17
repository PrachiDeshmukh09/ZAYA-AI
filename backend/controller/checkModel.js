require("dotenv").config();

const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function checkModels() {
    try {
        const response = await groq.models.list();

        console.log("AVAILABLE MODELS:");

        response.data
            .filter(model => model.active)
            .forEach(model => console.log(model.id));

    } catch (error) {
        console.log("ERROR:", error.message);
    }
}

checkModels();
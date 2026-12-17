require("dotenv").config({ path: "./.env" });

const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function checkModels() {
    try {
        const response = await groq.models.list();

        console.log("AVAILABLE MODELS:");

        response.data.forEach(model => {
            console.log(model.id);
        });

    } catch (error) {
        console.log("ERROR:", error.message);
    }
}

checkModels();

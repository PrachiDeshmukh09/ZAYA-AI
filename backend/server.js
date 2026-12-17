
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
    res.json({ message: "ZAYA AI is online!" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ZAYA is running on port ${PORT}`);
});

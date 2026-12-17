const express = require("express");
const router = express.Router();

const { askZaya } = require("../controller/aicontrollers");

router.post("/ask", askZaya);

module.exports = router;
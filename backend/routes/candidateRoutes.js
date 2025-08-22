const express = require("express");
const router = express.Router();
const { getCandidates, createCandidate } = require("../controllers/candidateController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getCandidates);
router.post("/", protect, createCandidate);


module.exports = router;

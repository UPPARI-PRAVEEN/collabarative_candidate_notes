const express = require("express");
const router = express.Router();
const { getCandidates, createCandidate, addNote } = require("../controllers/candidateController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getCandidates);
router.post("/", protect, createCandidate);
router.post("/:id/notes", protect, addNote);

module.exports = router;

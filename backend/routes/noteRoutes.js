const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getNotes, addNote } = require("../controllers/noteController");

router.get("/:candidateId", protect, getNotes);


module.exports = router;

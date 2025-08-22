const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// GET /api/users  -> name & _id only
router.get("/", protect, async (req, res) => {
  const users = await User.find().select("_id name email");
  res.json(users);
});

module.exports = router;

// const express = require("express");
// const router = express.Router();
// const Notification = require("../models/Notification");
// const { protect } = require("../middleware/authMiddleware");

// // Get notifications for logged-in user
// router.get("/", protect, async (req, res) => {
//   try {
//     const notes = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
//     res.json(notes);
//   } catch (err) {
//     res.status(500).json({ message: "Error fetching notifications" });
//   }
// });

// // Mark notification as read
// router.put("/:id/read", protect, async (req, res) => {
//   try {
//     const note = await Notification.findOne({ _id: req.params.id, userId: req.user.id });
//     if (!note) return res.status(404).json({ message: "Not found" });

//     note.read = true;
//     await note.save();
//     res.json(note);
//   } catch (err) {
//     res.status(500).json({ message: "Error updating notification" });
//   }
// });

// module.exports = router;
const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const Candidate = require("../models/Candidate");
const { protect } = require("../middleware/authMiddleware");

// GET /api/notifications
router.get("/", protect, async (req, res) => {
  try {
    const notes = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // attach candidate name
    const candidateIds = [...new Set(notes.map(n => String(n.candidate)))];
    const candidates = await Candidate.find({ _id: { $in: candidateIds } })
      .select("_id name")
      .lean();
    const nameMap = new Map(candidates.map(c => [String(c._id), c.name]));

    const shaped = notes.map(n => ({
      _id: n._id,
      candidateId: String(n.candidate),
      candidateName: nameMap.get(String(n.candidate)) || "Candidate",
      message: n.message,
      noteId: n.noteId || null,
      read: !!n.read,
      createdAt: n.createdAt,
    }));

    res.json(shaped);
  } catch (err) {
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

// PUT /api/notifications/:id/read
router.put("/:id/read", protect, async (req, res) => {
  try {
    const note = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
    if (!note) return res.status(404).json({ message: "Not found" });

    note.read = true;
    await note.save();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Error updating notification" });
  }
});

module.exports = router;

const Candidate = require("../models/Candidate");
const Notification = require("../models/Notification");
const User = require("../models/User");

// helper: parse @mentions into usernames array
const extractTaggedUsernames = (text = "") => {
  const regex = /@(\w+)/g;
  const out = new Set();
  let m;
  while ((m = regex.exec(text)) !== null) out.add(m[1].toLowerCase());
  return [...out];
};

// GET /api/notes/:candidateId
exports.getNotes = async (req, res) => {
  try {

    const { candidateId } = req.params;
    const candidate = await Candidate.findById(candidateId).populate("notes.user", "name email");
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });
    res.json(candidate.notes || []);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/notes/:candidateId  { message }


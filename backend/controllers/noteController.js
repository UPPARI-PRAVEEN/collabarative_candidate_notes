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
exports.addNote = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { message } = req.body;

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const note = {
      user: req.user._id,
      message,
      createdAt: new Date(),
       candidateId:String(candidateId)
    };

    candidate.notes.push(note);
    await candidate.save();

    // resolve note index (for client highlight)
    const noteIndex = candidate.notes.length - 1;

    // handle tagged users -> create notifications
    const usernames = extractTaggedUsernames(message);
    if (usernames.length) {
      const users = await User.find({
        name: { $in: usernames.map((u) => new RegExp(`^${u}$`, "i")) },
      }).select("_id");

      const bulk = users.map((u) => ({
        recipient: u._id,
        candidate: candidate._id,
        message: message.length > 160 ? `${message.slice(0, 157)}...` : message,
        noteId: String(noteIndex),
      }));

      if (bulk.length) await Notification.insertMany(bulk);
    }

    // shape response (with populated sender name)
    const populated = {
      sender: req.user.name,
      text: message,
      createdAt: note.createdAt,
      noteIndex,
    };

    // let socket layer broadcast; still return for HTTP clients
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

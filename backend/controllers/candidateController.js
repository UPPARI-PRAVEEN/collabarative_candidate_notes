// const Candidate = require("../models/Candidate");

// // @desc    Get all candidates
// // @route   GET /api/candidates
// // @access  Private
// const getCandidates = async (req, res) => {
//   try {
//     const candidates = await Candidate.find();
//     res.json(candidates);
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // @desc    Create a candidate
// // @route   POST /api/candidates
// // @access  Private
// const createCandidate = async (req, res) => {
//   try {
//     const { name, email } = req.body;

//     if (!name || !email) {
//       return res.status(400).json({ message: "Please provide all fields" });
//     }

//     const candidateExists = await Candidate.findOne({ email });
//     if (candidateExists) {
//       return res.status(400).json({ message: "Candidate already exists" });
//     }

//     const candidate = await Candidate.create({ name, email });
//     res.status(201).json(candidate);
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // @desc    Add note to candidate
// // @route   POST /api/candidates/:id/notes
// // @access  Private
// const addNote = async (req, res) => {
//   try {
//     const candidate = await Candidate.findById(req.params.id);

//     if (!candidate) {
//       return res.status(404).json({ message: "Candidate not found" });
//     }

//     const note = {
//       user: req.user._id,
//       message: req.body.message,
//     };

//     candidate.notes.push(note);
//     await candidate.save();

//     res.status(201).json(note);
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };

// module.exports = { getCandidates, createCandidate, addNote };


const Candidate = require("../models/Candidate");

const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const createCandidate = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ message: "Please provide all fields" });

    const candidateExists = await Candidate.findOne({ email });
    if (candidateExists) return res.status(400).json({ message: "Candidate already exists" });

    const candidate = await Candidate.create({ name, email });
    res.status(201).json(candidate);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
const addNote = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    const note = {
      user: req.user._id,
      message: req.body.message,
      
    };

    candidate.notes.push(note);
    await candidate.save();

    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getCandidates, createCandidate ,addNote};


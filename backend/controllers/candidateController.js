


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


module.exports = { getCandidates, createCandidate };


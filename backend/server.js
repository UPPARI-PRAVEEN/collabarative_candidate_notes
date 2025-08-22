const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const xss = require("xss-clean");
const helmet = require("helmet");

dotenv.config();

// Local imports
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const noteRoutes = require("./routes/noteRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const userRoutes = require("./routes/userRoutes");

const Candidate = require("./models/Candidate");
const User = require("./models/User");
const Notification = require("./models/Notification");

// Init app + http server
const app = express();
const server = http.createServer(app);

// Security middlewares
app.use(helmet());
app.use(xss());

// CORS (React frontend is at :5173)
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: "10kb" }));

// Connect to DB
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);

// Health check
app.get("/", (_, res) => res.send("API running"));

// --- SOCKET.IO ---
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // join a candidate-specific room
  socket.on("joinRoom", ({ candidateId }) => {
    socket.join(candidateId);
    console.log(`Socket ${socket.id} joined room ${candidateId}`);
  });

  // leave room
  socket.on("leaveRoom", ({ candidateId }) => {
    socket.leave(candidateId);
    console.log(`Socket ${socket.id} left room ${candidateId}`);
  });

  // handle sending messages
  socket.on("sendMessage", async ({ candidateId, text, sender, taggedUsers }) => {
    try {
      // find candidate
      const candidate = await Candidate.findById(candidateId);
      if (!candidate) return;
console.log(candidate,"RRRR")
      // append new note
      const note = {
        user: null, // sender user ID can be attached if you pass it
        message: text,
        createdAt: new Date(),
        candidateId:String(candidateId),
        sender:sender
      };
      candidate.notes.push(note);
      await candidate.save();

      const noteIndex = candidate.notes.length - 1;

      // create notifications for tagged users
      for (let username of taggedUsers || []) {
        const user = await User.findOne({ name: username });
        if (user) {
          await Notification.create({
            recipient: user._id,
            candidate: candidate._id,
            message: text,
            noteId: String(noteIndex),
          });
        }
      }

      // broadcast to all users in the candidate room
      io.to(candidateId).emit("newMessage", {
        sender,
        text,
        createdAt: note.createdAt,
        noteIndex,
        
      });
    } catch (err) {
      console.error("Error handling sendMessage:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

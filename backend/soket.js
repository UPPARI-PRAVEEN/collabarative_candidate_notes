const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Candidate = require("./models/Candidate");
const Notification = require("./models/Notification");

// same extractor as controller
const extractTaggedUsernames = (text = "") => {
  const regex = /@(\w+)/g;
  const out = new Set();
  let m;
  while ((m = regex.exec(text)) !== null) out.add(m[1].toLowerCase());
  return [...out];
};

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: ["http://localhost:5173", "http://localhost:3000"], credentials: true },
  });

  // authenticate socket
  io.use(async (socket, next) => {
    try {
      const { token } = socket.handshake.auth || {};
      if (!token) return next(new Error("No token"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id name");
      if (!user) return next(new Error("Auth failed"));
      socket.user = user;
      next();
    } catch (e) {
      next(new Error("Auth failed"));
    }
  });

  io.on("connection", (socket) => {
    // join/leave room
    socket.on("joinRoom", ({ candidateId }) => {
      socket.join(`candidate:${candidateId}`);
    });

    socket.on("leaveRoom", ({ candidateId }) => {
      socket.leave(`candidate:${candidateId}`);
    });

    // send message
    socket.on("sendMessage", async ({ candidateId, text }) => {
      try {
        const candidate = await Candidate.findById(candidateId);
        if (!candidate) return;

        const note = {
          user: socket.user._id,
          message: text,
          createdAt: new Date(),
           candidateId:String(candidateId)
        };
        candidate.notes.push(note);
        await candidate.save();

        const noteIndex = candidate.notes.length - 1;

        // notifications for tagged users
        const usernames = extractTaggedUsernames(text);
        if (usernames.length) {
          const users = await User.find({
            name: { $in: usernames.map((u) => new RegExp(`^${u}$`, "i")) },
          }).select("_id");

          const bulk = users.map((u) => ({
            recipient: u._id,
            candidate: candidate._id,
            message: text.length > 160 ? `${text.slice(0, 157)}...` : text,
            noteId: String(noteIndex),
          }));
          if (bulk.length) await Notification.insertMany(bulk);

          // optionally notify those recipients live
          users.forEach((u) => {
            io.to(`user:${u._id}`).emit("notification", {
              candidateId: String(candidate._id),
              message: text,
              noteId: String(noteIndex),
              candidateName: candidate.name,
              createdAt: new Date(),
            });
          });
        }

        // broadcast message to room
        io.to(`candidate:${candidateId}`).emit("newMessage", {
          sender: socket.user.name,
          text,
          createdAt: note.createdAt,
          noteIndex,
        });
      } catch (e) {
        // swallow to avoid crashing socket
      }
    });

    // allow each user to have a personal room for push notifications
    socket.join(`user:${socket.user._id}`);
  });

  return io;
}

module.exports = { initSocket };

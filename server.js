const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 50 * 1024 * 1024, // 50MB for file transfers
});

// ─── Config ───────────────────────────────────────────────────────────────────
const ACCESS_CODE = "PODA PUNDA";   // Change this to your secret group code
const MAX_USERS = 4;
const PORT = process.env.PORT || 3000;
const UPLOADS_DIR = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// ─── Multer setup ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── State ────────────────────────────────────────────────────────────────────
const activeUsers = new Map(); // socketId → { username, id }
const messageHistory = [];     // Keep last 100 messages in memory

// ─── REST Routes ──────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/validate-code", (req, res) => {
  const { code } = req.body;
  if (code && code.trim().toUpperCase() === ACCESS_CODE) {
    if (activeUsers.size >= MAX_USERS) {
      return res.json({ success: false, reason: "room_full", message: "Room is full (4/4 users). Try again later." });
    }
    return res.json({ success: true });
  }
  res.json({ success: false, reason: "wrong_code", message: "Invalid access code. Please check and try again." });
});

app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  res.json({
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    url: `/uploads/${req.file.filename}`,
  });
});

// ─── Socket.IO ────────────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`[connect] ${socket.id}`);

  // User joins
  socket.on("join", ({ username }) => {
    if (activeUsers.size >= MAX_USERS) {
      socket.emit("join_error", "Room is full (4/4). Please wait for someone to leave.");
      return;
    }

    const user = { id: socket.id, username: username.trim().slice(0, 20) };
    activeUsers.set(socket.id, user);

    socket.emit("joined", {
      user,
      history: messageHistory.slice(-50),
      onlineUsers: [...activeUsers.values()],
    });

    socket.broadcast.emit("user_joined", {
      user,
      onlineUsers: [...activeUsers.values()],
      systemMessage: `${user.username} joined the chat`,
    });

    console.log(`[join] ${user.username} (${activeUsers.size}/${MAX_USERS})`);
  });

  // Text / file message
  socket.on("message", (data) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;

    const msg = {
      id: uuidv4(),
      userId: socket.id,
      username: user.username,
      type: data.type || "text",      // text | image | video | file
      content: data.content || "",
      fileUrl: data.fileUrl || null,
      fileName: data.fileName || null,
      fileSize: data.fileSize || null,
      mimetype: data.mimetype || null,
      timestamp: new Date().toISOString(),
    };

    messageHistory.push(msg);
    if (messageHistory.length > 100) messageHistory.shift();

    io.emit("message", msg);
  });

  // Typing indicator
  socket.on("typing", ({ isTyping }) => {
    const user = activeUsers.get(socket.id);
    if (!user) return;
    socket.broadcast.emit("typing", { username: user.username, isTyping });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      activeUsers.delete(socket.id);
      io.emit("user_left", {
        userId: socket.id,
        username: user.username,
        onlineUsers: [...activeUsers.values()],
        systemMessage: `${user.username} left the chat`,
      });
      console.log(`[leave] ${user.username} (${activeUsers.size}/${MAX_USERS})`);
    }
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 QuadChat running at http://localhost:${PORT}`);
  console.log(`🔑 Access code: ${ACCESS_CODE}`);
  console.log(`👥 Max users: ${MAX_USERS}\n`);
});

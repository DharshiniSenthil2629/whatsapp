require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/messages", require("./routes/message"));
app.use("/api/profile", require("./routes/profile"));

const io = require("socket.io")(server, {
  cors: { origin: "*" }
});

const Message = require("./models/Message");

const userToSocket = new Map(); // username -> socket.id
const socketToUser = new Map(); // socket.id -> username

io.on("connection", socket => {
  console.log("New connection:", socket.id);

  socket.on("join", username => {
    if (!username) return;
    userToSocket.set(username, socket.id);
    socketToUser.set(socket.id, username);
    console.log(`User ${username} joined with socket ${socket.id}`);
    console.log("Current users:", Array.from(userToSocket.keys()));
  });

  socket.on("sendMessage", async msg => {
    console.log("Message event received:", msg);
    
    try {
      const m = new Message(msg);
      await m.save();
      console.log("Message saved to database");
    } catch (err) {
      console.error("Failed to save message:", err);
    }

    const receiverSocketId = userToSocket.get(msg.receiver);
    const senderSocketId = userToSocket.get(msg.sender);

    console.log(`Receiver ${msg.receiver} socket:`, receiverSocketId);
    console.log(`Sender ${msg.sender} socket:`, senderSocketId);

    // emit to receiver if connected
    if (receiverSocketId) {
      console.log(`Emitting message to receiver ${msg.receiver}`);
      io.to(receiverSocketId).emit("receiveMessage", msg);
    } else {
      console.log(`Receiver ${msg.receiver} is not connected`);
    }

    // also emit to sender socket as ack (in case sender needs update)
    if (senderSocketId && senderSocketId !== receiverSocketId) {
      console.log(`Emitting message to sender ${msg.sender}`);
      io.to(senderSocketId).emit("receiveMessage", msg);
    }
  });

  // Typing indicators
  socket.on("typing", (data) => {
    const { sender, receiver } = data;
    const receiverSocketId = userToSocket.get(receiver);
    if (receiverSocketId) {
      console.log(`${sender} is typing to ${receiver}`);
      io.to(receiverSocketId).emit("userTyping", { sender });
    }
  });

  socket.on("stopTyping", (data) => {
    const { sender, receiver } = data;
    const receiverSocketId = userToSocket.get(receiver);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStoppedTyping", { sender });
    }
  });

  // Read receipts
  socket.on("messageRead", (data) => {
    const { reader, otherUser } = data;
    const otherUserSocketId = userToSocket.get(otherUser);
    if (otherUserSocketId) {
      console.log(`Messages read by ${reader} for ${otherUser}`);
      io.to(otherUserSocketId).emit("messagesRead", { reader });
    }
  });

  socket.on("disconnect", () => {
    const username = socketToUser.get(socket.id);
    if (username) {
      userToSocket.delete(username);
      console.log(`User ${username} disconnected`);
    }
    socketToUser.delete(socket.id);
    console.log("Current users:", Array.from(userToSocket.keys()));
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});

const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// Save new message
router.post("/", async (req, res) => {
  try {
    const msg = new Message(req.body);
    await msg.save();
    res.json(msg);
  } catch (err) {
    console.error("Save message error:", err);
    res.status(500).json({ error: "Failed to save message" });
  }
});

// Get messages between two users
router.get("/:user1/:user2", async (req, res) => {
  try {
    const { user1, user2 } = req.params;
    const messages = await Message.find({
      $or: [
        { sender: user1, receiver: user2 },
        { sender: user2, receiver: user1 }
      ]
    }).sort({ time: 1 });
    res.json(messages);
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Mark messages as read
router.put("/read/:receiver/:sender", async (req, res) => {
  try {
    await Message.updateMany(
      { sender: req.params.sender, receiver: req.params.receiver, isRead: false },
      { isRead: true }
    );
    res.json({ message: "Messages marked as read" });
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ error: "Failed to mark messages as read" });
  }
});

// Delete a message
router.delete("/:messageId", async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.messageId);
    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }
    res.json({ message: "Message deleted" });
  } catch (err) {
    console.error("Delete message error:", err);
    res.status(500).json({ error: "Failed to delete message" });
  }
});

// Search messages
router.get("/search/:user1/:user2/:query", async (req, res) => {
  try {
    const { user1, user2, query } = req.params;
    const messages = await Message.find({
      $and: [
        {
          $or: [
            { sender: user1, receiver: user2 },
            { sender: user2, receiver: user1 }
          ]
        },
        {
          $or: [
            { text: { $regex: query, $options: "i" } },
            { fileName: { $regex: query, $options: "i" } }
          ]
        }
      ]
    });
    res.json(messages);
  } catch (err) {
    console.error("Search messages error:", err);
    res.status(500).json({ error: "Failed to search messages" });
  }
});

module.exports = router;

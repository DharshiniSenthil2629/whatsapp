import { useEffect, useState, useRef } from "react";
import Message from "./Message";
import io from "socket.io-client";
import API from "../services/api";
import "../styles/whatsapp.css";

const socket = io("http://localhost:5000");

export default function ChatWindow({ user, selectedUser, selectedUserName, onNotification }) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Setup socket connection and listeners
  useEffect(() => {
    if (!user) return;
    
    console.log("User joined:", user.phone);
    socket.emit("join", user.phone);

    // Listen for incoming messages
    socket.on("receiveMessage", msg => {
      console.log("Message received:", msg);
      setMessages(prev => [...prev, msg]);
      if (onNotification) {
        onNotification(`New message from ${selectedUserName || 'Unknown'}`);
      }
    });

    // Typing indicators
    socket.on("userTyping", (data) => {
      if (data.sender === selectedUser) {
        setIsTyping(true);
      }
    });

    socket.on("userStoppedTyping", (data) => {
      if (data.sender === selectedUser) {
        setIsTyping(false);
      }
    });

    return () => {
      // Keep listeners active
    };
  }, [user, selectedUser, selectedUserName, onNotification]);

  // Load previous messages when user selection changes
  useEffect(() => {
    const load = async () => {
      if (!selectedUser || !user) return;
      try {
        const res = await API.get(`/messages/${user.phone}/${selectedUser}`);
        console.log("Loaded messages:", res.data);
        setMessages(res.data);
        
        try {
          await API.put(`/messages/read/${user.phone}/${selectedUser}`);
          socket.emit("messageRead", { reader: user.phone, otherUser: selectedUser });
        } catch (err) {
          console.error("Error marking messages as read:", err);
        }
      } catch (err) {
        console.error("Error loading messages:", err);
      }
    };
    load();
  }, [selectedUser, user]);

  const sendMessage = async () => {
    if (!text.trim() || !selectedUser) {
      return;
    }

    const msg = {
      sender: user.phone,
      receiver: selectedUser,
      text: text.trim()
    };

    console.log("Sending message:", msg);

    socket.emit("stopTyping", { sender: user.phone, receiver: selectedUser });
    socket.emit("sendMessage", msg);
    
    // Also save to database
    try {
      await API.post("/messages", msg);
      console.log("Message saved to database");
    } catch (err) {
      console.error("Failed to save message:", err);
    }
    
    setText("");
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    
    if (e.target.value.length > 0 && selectedUser) {
      socket.emit("typing", { sender: user.phone, receiver: selectedUser });
    }
  };

  const deleteMessage = async (messageId) => {
    if (!window.confirm("Delete this message?")) return;
    
    try {
      await API.delete(`/messages/${messageId}`);
      setMessages(prev => prev.filter(m => m._id !== messageId));
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const msg = {
        sender: user.phone,
        receiver: selectedUser,
        text: `[File: ${file.name}]`,
        fileData: reader.result,
        fileName: file.name,
        fileType: file.type
      };

      socket.emit("sendMessage", msg);
      
      try {
        await API.post("/messages", msg);
      } catch (err) {
        console.error("Failed to upload file:", err);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div>
          <h3>{selectedUserName || "Select Friend"}</h3>
          <small>Online</small>
        </div>
        <button
          onClick={() => setShowSearch(!showSearch)}
          style={{
            background: "rgba(255,255,255,0.2)",
            color: "white",
            border: "none",
            padding: "8px 12px",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          🔍
        </button>
      </div>

      <div className="chat-body">
        {messages.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", marginTop: "20px" }}>
            No messages yet. Start a conversation!
          </p>
        ) : (
          messages.map((m, i) => (
            <div key={i} style={{ position: "relative" }}>
              <Message msg={m} me={user.phone} />
              {m.sender === user.phone && (
                <button
                  onClick={() => deleteMessage(m._id)}
                  style={{
                    background: "rgba(255,0,0,0.7)",
                    color: "white",
                    border: "none",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontSize: "0.7rem",
                    cursor: "pointer",
                    position: "absolute",
                    right: "10px",
                    opacity: 0,
                    transition: "opacity 0.2s"
                  }}
                  onMouseEnter={e => e.target.style.opacity = "1"}
                  onMouseLeave={e => e.target.style.opacity = "0"}
                >
                  Delete
                </button>
              )}
            </div>
          ))
        )}
        {isTyping && (
          <p style={{ color: "#999", fontStyle: "italic", marginTop: "10px" }}>
            {selectedUserName} is typing...
          </p>
        )}
      </div>

      <div className="chat-input">
        <input
          type="file"
          id="fileInput"
          onChange={handleFileUpload}
          style={{ display: "none" }}
          accept="image/*,.pdf,.doc,.docx"
        />
        <button
          onClick={() => document.getElementById("fileInput").click()}
          style={{
            background: "#667eea",
            color: "white",
            border: "none",
            padding: "12px 16px",
            borderRadius: "50%",
            cursor: "pointer",
            fontSize: "1.1rem",
            width: "44px",
            height: "44px",
            minWidth: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          📎
        </button>
        <input
          placeholder="Type a message"
          value={text}
          onChange={handleTyping}
          onKeyPress={e => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>➤</button>
      </div>
    </div>
  );
}

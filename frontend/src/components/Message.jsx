import "../styles/whatsapp.css";

export default function Message({ msg, me }) {
  const formatTime = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className={`message ${msg.sender === me ? "me" : "other"}`}>
      <div>{msg.text}</div>
      <small style={{ 
        fontSize: "0.75rem", 
        opacity: 0.7, 
        display: "block", 
        marginTop: "4px" 
      }}>
        {formatTime(msg.time)}
        {msg.sender === me && msg.isRead && " ✓✓"}
      </small>
    </div>
  );
}

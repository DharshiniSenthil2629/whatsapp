import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/whatsapp.css";

export default function Sidebar({ user, onSelectUser, onProfileClick, onLogout }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await API.get("/auth/users");
        setUsers(res.data);
      } catch (err) {
        console.error("Failed to fetch users", err);
      }
    };
    fetchUsers();
  }, []);

  const filtered = users.filter(
    u => u.phone !== user.phone && (u.name.toLowerCase().includes(search.toLowerCase()) || u.phone.includes(search))
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3>{user.name}</h3>
            <small>Online</small>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={onProfileClick}
              style={{
                background: "rgba(255,255,255,0.2)",
                color: "white",
                border: "none",
                padding: "6px 10px",
                borderRadius: "50%",
                cursor: "pointer",
                fontSize: "1rem"
              }}
              title="View Profile"
            >
              👤
            </button>
            <button
              onClick={onLogout}
              style={{
                background: "rgba(255,255,255,0.2)",
                color: "white",
                border: "none",
                padding: "6px 10px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: "600"
              }}
              title="Logout"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <input
        placeholder="Search contacts..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ 
          width: "90%", 
          margin: "12px 5%", 
          padding: "10px 14px", 
          border: "2px solid #e9ecef",
          borderRadius: "24px",
          fontSize: "0.9rem",
          transition: "all 0.3s ease"
        }}
      />

      <div style={{ overflowY: "auto", height: "calc(100% - 150px)" }}>
        {filtered.map(u => (
          <div
            key={u.phone}
            className="chat-item"
            onClick={() => onSelectUser(u.phone, u.name)}
            style={{ cursor: "pointer" }}
          >
            <strong>{u.name}</strong>
            <p>{u.phone}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

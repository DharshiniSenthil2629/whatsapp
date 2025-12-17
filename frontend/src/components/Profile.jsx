import { useState, useEffect } from "react";
import API from "../services/api";
import "../styles/whatsapp.css";

export default function Profile({ user, onBack }) {
  const [status, setStatus] = useState("");
  const [name, setName] = useState("");
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get(`/profile/${user.phone}`);
        setProfileData(res.data);
        setStatus(res.data.status || "");
        setName(res.data.name || "");
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };
    fetchProfile();
  }, [user.phone]);

  const updateProfile = async () => {
    setLoading(true);
    try {
      await API.put(`/profile/${user.phone}`, { status });
      setMessage("Profile updated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <button 
        onClick={onBack} 
        style={{
          background: "#667eea",
          color: "white",
          border: "none",
          padding: "8px 16px",
          borderRadius: "6px",
          cursor: "pointer",
          marginBottom: "20px"
        }}
      >
        ← Back
      </button>

      <div style={{
        background: "white",
        padding: "30px",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
      }}>
        <h2 style={{ color: "#212529", marginBottom: "20px", textAlign: "center" }}>My Profile</h2>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#212529" }}>
            Name
          </label>
          <input 
            type="text" 
            value={name} 
            disabled
            style={{
              width: "100%",
              padding: "10px 14px",
              border: "2px solid #e9ecef",
              borderRadius: "8px",
              background: "#f8f9fa",
              cursor: "not-allowed"
            }}
          />
          <small style={{ color: "#6c757d" }}>Name cannot be changed</small>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#212529" }}>
            Phone Number
          </label>
          <input 
            type="text" 
            value={user.phone} 
            disabled
            style={{
              width: "100%",
              padding: "10px 14px",
              border: "2px solid #e9ecef",
              borderRadius: "8px",
              background: "#f8f9fa",
              cursor: "not-allowed"
            }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", color: "#212529" }}>
            Status
          </label>
          <textarea 
            value={status} 
            onChange={e => setStatus(e.target.value)}
            placeholder="Add a status message..."
            style={{
              width: "100%",
              padding: "10px 14px",
              border: "2px solid #e9ecef",
              borderRadius: "8px",
              minHeight: "100px",
              fontFamily: "inherit",
              fontSize: "0.95rem"
            }}
          />
          <small style={{ color: "#6c757d" }}>Max 150 characters</small>
        </div>

        {message && (
          <p style={{
            padding: "10px",
            borderRadius: "6px",
            marginBottom: "15px",
            textAlign: "center",
            background: message.includes("success") ? "#d4edda" : "#f8d7da",
            color: message.includes("success") ? "#155724" : "#721c24"
          }}>
            {message}
          </p>
        )}

        <button 
          onClick={updateProfile}
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px",
            background: loading ? "#ccc" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "600",
            fontSize: "1rem"
          }}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>

        {profileData && (
          <div style={{ marginTop: "30px", paddingTop: "20px", borderTop: "1px solid #e9ecef" }}>
            <h3 style={{ color: "#212529", marginBottom: "15px" }}>Account Info</h3>
            <p style={{ color: "#6c757d", marginBottom: "10px" }}>
              <strong>Joined:</strong> {new Date(profileData.createdAt).toLocaleDateString()}
            </p>
            <p style={{ color: "#6c757d" }}>
              <strong>Last Seen:</strong> {new Date(profileData.lastSeen).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

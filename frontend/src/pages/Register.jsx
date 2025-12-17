import { useState } from "react";
import API from "../services/api";
import "../styles/whatsapp.css";

export default function Register({ setPage }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const register = async () => {
    if (!name || !phone || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await API.post("/auth/register", { name, phone, password });
      alert("Registered Successfully! Now login with your credentials.");
      setPage("login");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h2>Create Account</h2>
      
      {error && <p style={{ color: "#dc3545", marginBottom: "15px", fontSize: "0.9rem", textAlign: "center", backgroundColor: "#ffe5e5", padding: "10px", borderRadius: "6px" }}>{error}</p>}
      
      <input placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      <button onClick={register} disabled={loading}>{loading ? "Registering..." : "Register"}</button>
      
      <p onClick={() => setPage("login")} style={{ cursor: "pointer", marginTop: "20px" }}>
        Already have an account? <span style={{ color: "#667eea", fontWeight: "600" }}>Login here</span>
      </p>
    </div>
  );
}

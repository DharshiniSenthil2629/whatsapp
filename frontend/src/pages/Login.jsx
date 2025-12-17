import { useState } from "react";
import API from "../services/api";
import "../styles/whatsapp.css";

export default function Login({ setUser, setPage }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    if (!phone || !password) {
      setError("Please enter both phone number and password");
      return;
    }
    try {
      const res = await API.post("/auth/login", { phone, password });
      setUser(res.data.user);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    }
  };

  return (
    <div className="auth">
      <h2>Welcome Back</h2>

      {error && <p style={{ color: "#dc3545", marginBottom: "15px", fontSize: "0.9rem", textAlign: "center", backgroundColor: "#ffe5e5", padding: "10px", borderRadius: "6px" }}>{error}</p>}

      <input
        placeholder="Phone number"
        value={phone}
        onChange={e => setPhone(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button onClick={login}>Login</button>

      <p onClick={() => setPage("register")} style={{ cursor: "pointer", marginTop: "20px" }}>
        Don't have an account? <span style={{ color: "#667eea", fontWeight: "600" }}>Register now</span>
      </p>
    </div>
  );
}

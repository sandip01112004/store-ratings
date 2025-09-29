import React, { useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/auth/login", { email, password });
      login({ token: res.data.token, user: res.data.user });
      // redirect based on role
      const role = res.data.user.role;
      if (role === "ADMIN") navigate("/admin");
      else if (role === "OWNER") navigate("/owner");
      else navigate("/stores");
    } catch (error) {
      setErr(error?.response?.data?.error || error?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="app-main">
      <div className="card-panel">
        <div className="card-content">
          <h2>Login</h2>
          {err && <div style={{ color: "red" }}>{err}</div>}
          <form onSubmit={submit} className="form-container">
          <div className="form-row">
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-row">
            <label>Password</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">Login</button>
            <Link to="/signup" className="text-muted" style={{ marginLeft: 8, alignSelf: 'center' }}>Don't have an account? Sign up</Link>
          </div>
          </form>
        </div>
      </div>
    </div>
  );
}

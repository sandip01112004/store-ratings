import React, { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState('USER');
  const [adminCode, setAdminCode] = useState('');
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/auth/signup", { name, email, address, password, role, adminCode });
      // after signup, redirect to login
      navigate("/login");
    } catch (error) {
      setErr(error?.response?.data?.message || error?.response?.data?.error || "Signup failed");
    }
  };

  return (
    <div className="app-main">
      <div className="card-panel">
        <div className="card-content">
          <h2>Sign up</h2>
          {err && <div style={{ color: "red" }}>{err}</div>}
          <form onSubmit={submit} className="form-container">
          <div className="form-row">
            <label>Name (20-60 chars)</label>
            <input value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-row">
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-row">
            <label>Address (optional)</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)} maxLength={400} />
          </div>
          <div className="form-row">
            <label>Password (8-16 chars, 1 uppercase, 1 special)</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
          </div>
          <div className="form-row">
            <label>Sign up as</label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="USER">User</option>
              <option value="OWNER">Store Owner</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          {role === 'ADMIN' && (
            <div className="form-row">
              <label>Admin signup code</label>
              <input value={adminCode} onChange={e => setAdminCode(e.target.value)} />
            </div>
          )}
            <div className="form-actions">
              <button className="btn" type="submit">Create account</button>
              <Link to="/login" className="text-muted" style={{ marginLeft: 8, alignSelf: 'center' }}>Already have an account? Log in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

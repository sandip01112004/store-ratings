import React, { useEffect, useState } from "react";
import api from "../api/api";

/**
 * AdminPage
 * - Tabs: Dashboard | Users | Stores | Add User | Add Store
 * - Uses endpoints:
 *    GET  /admin/dashboard
 *    GET  /admin/users
 *    GET  /admin/stores
 *    POST /admin/add-user
 *    POST /admin/add-store
 *
 * Drop into client/src/pages and ensure ProtectedRoute allows ADMIN role.
 */

const tabStyle = (active) => ({
  padding: "8px 14px",
  borderBottom: active ? "3px solid #1976d2" : "3px solid transparent",
  cursor: "pointer",
  marginRight: 8
});

export default function AdminPage() {
  const [tab, setTab] = useState("dashboard");

  // Dashboard
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loadingStats, setLoadingStats] = useState(false);
  const [err, setErr] = useState("");

  // Users list
  const [users, setUsers] = useState([]);
  const [uQuery, setUQuery] = useState("");
  const [uRole, setURole] = useState("");
  const [uSort, setUSort] = useState("name");

  // Stores list
  const [stores, setStores] = useState([]);
  const [sQuery, setSQuery] = useState("");
  const [sSort, setSSort] = useState("name");

  // Forms
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", address: "", role: "USER" });
  const [newStore, setNewStore] = useState({ name: "", email: "", address: "", ownerId: "" });

  useEffect(() => {
    if (tab === "dashboard") fetchStats();
    if (tab === "users") fetchUsers();
    if (tab === "stores") fetchStores();
  }, [tab]);

  async function fetchStats() {
    try {
      setErr("");
      setLoadingStats(true);
      const res = await api.get("/admin/dashboard");
      setStats(res.data);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoadingStats(false);
    }
  }

  async function fetchUsers() {
    try {
      setErr("");
      const res = await api.get("/admin/users", { params: { q: uQuery, role: uRole, sortBy: uSort } });
      setUsers(res.data.users || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load users");
    }
  }

  async function fetchStores() {
    try {
      setErr("");
      const res = await api.get("/admin/stores", { params: { q: sQuery, sortBy: sSort } });
      setStores(res.data.stores || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load stores");
    }
  }

  async function handleAddUser(e) {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/admin/add-user", newUser);
      setNewUser({ name: "", email: "", password: "", address: "", role: "USER" });
      alert("User added");
      fetchUsers();
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add user");
    }
  }

  async function handleAddStore(e) {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/admin/add-store", newStore);
      setNewStore({ name: "", email: "", address: "", ownerId: "" });
      alert("Store added");
      fetchStores();
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to add store");
    }
  }

  return (
    <div className="app-main">
      <div className="card-panel">
        <div className="card-content">
          <h2>Admin Panel</h2>

          <div style={{ display: "flex", marginTop: 12 }}>
            <div style={tabStyle(tab === "dashboard")} onClick={() => setTab("dashboard")}>Dashboard</div>
            <div style={tabStyle(tab === "users")} onClick={() => setTab("users")}>Users</div>
            <div style={tabStyle(tab === "stores")} onClick={() => setTab("stores")}>Stores</div>
            <div style={tabStyle(tab === "add-user")} onClick={() => setTab("add-user")}>Add User</div>
            <div style={tabStyle(tab === "add-store")} onClick={() => setTab("add-store")}>Add Store</div>
          </div>

          <div className="mt-12">
            {err && <div style={{ color: "red", marginBottom: 10 }}>{err}</div>}

            {tab === "dashboard" && (
              <div>
                <h3>Overview</h3>
                {loadingStats ? <div>Loading...</div> : (
                  <div style={{ display: "flex", gap: 18 }}>
                    <div className="card-panel">
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{stats.totalUsers}</div>
                      <div>Total Users</div>
                    </div>
                    <div className="card-panel">
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{stats.totalStores}</div>
                      <div>Total Stores</div>
                    </div>
                    <div className="card-panel">
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{stats.totalRatings}</div>
                      <div>Total Ratings</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === "users" && (
              <div>
                <h3>Users</h3>
                <div className="search-row">
                  <input placeholder="Search name/email/address" value={uQuery} onChange={e => setUQuery(e.target.value)} />
                  <select value={uRole} onChange={e => setURole(e.target.value)}>
                    <option value="">All roles</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="OWNER">OWNER</option>
                    <option value="USER">USER</option>
                  </select>
                  <select value={uSort} onChange={e => setUSort(e.target.value)}>
                    <option value="name">Sort by name</option>
                    <option value="email">Sort by email</option>
                    <option value="role">Sort by role</option>
                  </select>
                  <button className="btn" onClick={fetchUsers}>Search</button>
                </div>

                <div>
                  {users.length === 0 ? <div>No users</div> : (
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Address</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u._id}>
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td>{u.address}</td>
                            <td>{u.role}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {tab === "stores" && (
              <div>
                <h3>Stores</h3>
                <div className="search-row">
                  <input placeholder="Search name/email/address" value={sQuery} onChange={e => setSQuery(e.target.value)} />
                  <select value={sSort} onChange={e => setSSort(e.target.value)}>
                    <option value="name">Sort by name</option>
                    <option value="email">Sort by email</option>
                    <option value="createdAt">Sort by createdAt</option>
                  </select>
                  <button className="btn" onClick={fetchStores}>Search</button>
                </div>

                <div>
                  {stores.length === 0 ? <div>No stores</div> : (
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Address</th>
                          <th>Avg Rating</th>
                          <th>Ratings Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stores.map(s => (
                          <tr key={s._id}>
                            <td>{s.name}</td>
                            <td>{s.email}</td>
                            <td>{s.address}</td>
                            <td>{s.averageRating ? Number(s.averageRating).toFixed(2) : "—"}</td>
                            <td>{s.ratingsCount || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {tab === "add-user" && (
              <div>
                <h3>Add User</h3>
                <form onSubmit={handleAddUser} className="form-container">
                  <div className="form-row">
                    <label>Name (20-60 chars)</label>
                    <input required value={newUser.name} onChange={e => setNewUser(prev => ({ ...prev, name: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Email</label>
                    <input required type="email" value={newUser.email} onChange={e => setNewUser(prev => ({ ...prev, email: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Password</label>
                    <input required type="password" value={newUser.password} onChange={e => setNewUser(prev => ({ ...prev, password: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Address</label>
                    <input value={newUser.address} onChange={e => setNewUser(prev => ({ ...prev, address: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Role</label>
                    <select value={newUser.role} onChange={e => setNewUser(prev => ({ ...prev, role: e.target.value }))}>
                      <option value="USER">USER</option>
                      <option value="OWNER">OWNER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div className="form-actions">
                    <button className="btn" type="submit">Create User</button>
                  </div>
                </form>
              </div>
            )}

            {tab === "add-store" && (
              <div>
                <h3>Add Store</h3>
                <form onSubmit={handleAddStore} className="form-container">
                  <div className="form-row">
                    <label>Store Name (20-60 chars)</label>
                    <input required value={newStore.name} onChange={e => setNewStore(prev => ({ ...prev, name: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Store Email</label>
                    <input required type="email" value={newStore.email} onChange={e => setNewStore(prev => ({ ...prev, email: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Address</label>
                    <input value={newStore.address} onChange={e => setNewStore(prev => ({ ...prev, address: e.target.value }))} />
                  </div>
                  <div className="form-row">
                    <label>Owner ID (user id of a user with role=OWNER)</label>
                    <input required value={newStore.ownerId} onChange={e => setNewStore(prev => ({ ...prev, ownerId: e.target.value }))} />
                  </div>
                  <div className="form-actions">
                    <button className="btn" type="submit">Create Store</button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}


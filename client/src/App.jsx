import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Stores from "./pages/Stores";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminPage from "./pages/AdminPage";
import OwnerPage from "./pages/OwnerPage";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
function Unauthorized() { return <div><h2>Unauthorized</h2></div>; }

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/stores" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/stores" element={
              <ProtectedRoute roles={["USER","ADMIN","OWNER"]}>
                <Stores />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminPage />
              </ProtectedRoute>
            } />

            <Route path="/owner" element={
              <ProtectedRoute roles={["OWNER"]}>
                <OwnerPage />
              </ProtectedRoute>
            } />

            <Route path="/unauthorized" element={<Unauthorized />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppShell({ children }) {
  const { user, logout } = useContext(AuthContext);
  return (
    <div>
      <header className="app-header">
        <div className="brand">Store Ratings</div>
        <nav className="app-nav">
          <a href="/stores">Stores</a>
          {user?.role === 'ADMIN' && <a href="/admin">Admin</a>}
          {user?.role === 'OWNER' && <a href="/owner">Owner</a>}
          {user ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div className="nav-user">{user.name} ({user.role})</div>
              <button className="btn" onClick={() => { logout(); window.location = '/login'; }}>Logout</button>
            </div>
          ) : (
            <div>
              <a href="/login" style={{ marginRight: 8 }}>Login</a>
              <a href="/signup">Sign up</a>
            </div>
          )}
        </nav>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}

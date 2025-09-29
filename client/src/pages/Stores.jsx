import React, { useEffect, useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import StoreCard from "../components/StoreCard";

function Stars({ value, onChange }) {
  const arr = [1,2,3,4,5];
  return (
    <div>
      {arr.map(n => (
        <button key={n} className={`btn small ${n <= value ? 'active-star' : ''}`} onClick={() => onChange(n)}>
          {n}★
        </button>
      ))}
    </div>
  );
}

export default function Stores() {
  const { user } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get("/stores", { params: { q } });
      setStores(res.data.stores || []);
    } catch (error) {
      setErr("Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // load on mount

  const submitRating = async (storeId, rating) => {
    try {
      await api.post(`/stores/${storeId}/rating`, { rating });
      // refresh list to get updated avg & userRating
      await load();
    } catch (error) {
      setErr(error?.response?.data?.message || "Failed to submit rating");
    }
  };

  return (
    <div className="app-main">
      <div className="card-panel">
        <div className="card-content">
          <h2>Stores</h2>
        <div className="search-row">
          <input className="form-row" placeholder="Search by name or address" value={q} onChange={e=>setQ(e.target.value)} />
          <button className="btn" onClick={load}>Search</button>
        </div>
        {err && <div style={{ color: "red" }}>{err}</div>}
        {loading ? <div>Loading...</div> : (
          <div className="mt-12">
            {stores.length === 0 ? <div>No stores</div> : (
              <div className="store-grid">
                {stores.map(s => (
                  <StoreCard key={s._id} store={s} canRate={!!user} userRating={s.userRating} onRate={(val) => submitRating(s._id, val)} />
                ))}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

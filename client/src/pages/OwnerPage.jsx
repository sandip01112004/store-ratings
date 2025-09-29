import React, { useEffect, useState } from "react";
import api from "../api/api";
import AddStoreForm from "../components/OwnerAddStore";

/**
 * OwnerPage
 * - Displays the owner's stores, ratings per store and average ratings.
 * - Uses: GET /owner/dashboard
 */

export default function OwnerPage() {
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]); // flat list of ratings with user info
  const [avg, setAvg] = useState([]); // per-store averages
  const [filterStoreId, setFilterStoreId] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      setErr("");
      setLoading(true);
      const res = await api.get("/owner/dashboard");
      setStores(res.data.stores || []);
      setRatings(res.data.ratings || []);
      setAvg(res.data.avg || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load owner dashboard");
    } finally {
      setLoading(false);
    }
  }

  const getAvgForStore = (storeId) => {
    const found = avg.find(a => String(a._id) === String(storeId));
    return found ? Number(found.avgRating).toFixed(2) : "—";
  };

  const ratingsForStore = (storeId) => ratings.filter(r => String(r.store) === String(storeId));

  return (
    <div className="app-main">
      <div className="card-panel">
        <div className="card-content">
          <h2>Owner Dashboard</h2>

          {err && <div style={{ color: "red" }}>{err}</div>}

          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="form-container">
              <div style={{ marginBottom: 18 }}>
                <h3>Add Store</h3>
                <AddStoreForm onAdded={() => fetchDashboard()} />
              </div>

              {stores.length === 0 ? (
                <div>You don't have any stores yet.</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>
                  <div>
                    <h3>Your Stores</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                      {stores.map(s => (
                        <li key={s._id} className="card-panel" style={{ marginBottom: 8 }}>
                          <div style={{ fontWeight: 600 }}>{s.name}</div>
                          <div className="text-muted" style={{ fontSize: 13 }}>{s.email} • {s.address}</div>
                          <div style={{ marginTop: 6 }}>Avg rating: {getAvgForStore(s._id)}</div>
                          <div style={{ marginTop: 6 }}>
                            <button className="btn" onClick={() => setFilterStoreId(s._id)}>View ratings</button>
                            <button className="btn" style={{ marginLeft: 8 }} onClick={() => setFilterStoreId("")}>Show all</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3>Ratings {filterStoreId ? `(filtered)` : ""}</h3>
                    {ratings.length === 0 ? (
                      <div>No ratings yet.</div>
                    ) : (
                      <div>
                        {(filterStoreId ? ratingsForStore(filterStoreId) : ratings).map(r => (
                          <div key={r._id} className="card-panel" style={{ marginBottom: 8 }}>
                            <div style={{ fontWeight: 600 }}>{r.user?.name} ({r.user?.email})</div>
                            <div>Rating: {r.rating} ★</div>
                            <div className="text-muted" style={{ fontSize: 12 }}>Submitted: {new Date(r.createdAt).toLocaleString()}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

import React from "react";

export default function StoreCard({ store, canRate, onRate, userRating }) {
  return (
    <div className="store-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontWeight: 700 }}>{store.name}</div>
          <div className="text-muted" style={{ fontSize: 13 }}>{store.email}</div>
          <div className="text-muted" style={{ fontSize: 13 }}>{store.address}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{store.averageRating ? Number(store.averageRating).toFixed(1) : '—'}</div>
          <div className="text-muted" style={{ fontSize: 12 }}>{store.ratingsCount || 0} ratings</div>
        </div>
      </div>

      <div>
        {canRate ? (
          <div className="form-row">
            <label style={{ fontSize: 13 }}>Your rating</label>
            <select value={userRating || 0} onChange={e => onRate(Number(e.target.value))}>
              <option value={0}>Select</option>
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </div>
        ) : (
          <div className="text-muted">Sign in to rate</div>
        )}
      </div>
    </div>
  );
}

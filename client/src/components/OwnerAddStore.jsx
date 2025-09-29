import React, { useState } from 'react';
import api from '../api/api';

export default function OwnerAddStore({ onAdded }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/owner/stores', { name, email, address });
      setName(''); setEmail(''); setAddress('');
      if (onAdded) onAdded();
    } catch (error) {
      setErr(error?.response?.data?.error || 'Failed to add store');
    }
  };

  return (
    <form onSubmit={submit} className="form-container">
      {err && <div style={{ color: 'red' }}>{err}</div>}
      <div className="form-row">
        <label>Store Name (20-60 chars)</label>
        <input required value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div className="form-row">
        <label>Store Email</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="form-row">
        <label>Address</label>
        <input value={address} onChange={e => setAddress(e.target.value)} />
      </div>
      <div className="form-actions">
        <button className="btn" type="submit">Add Store</button>
      </div>
    </form>
  );
}

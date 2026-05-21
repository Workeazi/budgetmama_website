// Delivery Zones CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';

function ZoneForm({ initial, onSubmit, loading, onCancel }) {
  const [form, setForm] = useState({ title: '', alias: '', status: '1', ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Zone Name</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Zone name" required />
        </div>
        <div className="form-group full">
          <label className="form-label">Coordinates</label>
          <textarea className="form-control" rows="4" value={form.alias} onChange={s('alias')} placeholder="[(lat, lng), ...]" />
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={s('status')}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Save'}
        </button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Zone Name' },
  { key: 'alias', label: 'Coordinates', render: v => (v ? v.substring(0, 30) + '...' : '—') },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Zones() {
  return (
    <CrudPage
      title="Delivery Zones"
      subtitle="Manage delivery zones and areas"
      table="zones"
      columns={columns}
      searchKeys={['title']}
      FormComponent={ZoneForm}
    />
  );
}

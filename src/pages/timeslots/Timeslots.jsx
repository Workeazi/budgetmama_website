// Timeslots CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function TimeslotForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ mintime: '', maxtime: '', status: '1', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Min Time</label>
          <input className="form-control" type="time" value={form.mintime} onChange={s('mintime')} required />
        </div>
        <div className="form-group">
          <label className="form-label">Max Time</label>
          <input className="form-control" type="time" value={form.maxtime} onChange={s('maxtime')} required />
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
  { key: 'timeslot', label: 'Timeslot', render: (_, row) => `${row.mintime || ''} - ${row.maxtime || ''}` },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Timeslots() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <TimeslotForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Timeslots"
      subtitle="Manage pickup/delivery timeslots"
      table="tbl_time"
      columns={columns}
      searchKeys={[]}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

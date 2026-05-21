// Timeslots CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function TimeslotForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ timeslot: '', status: '1', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Timeslot</label>
          <input className="form-control" value={form.timeslot} onChange={s('timeslot')} placeholder="e.g. 09:00 AM - 11:00 AM" required />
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
  { key: 'timeslot', label: 'Timeslot' },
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
      searchKeys={['timeslot']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

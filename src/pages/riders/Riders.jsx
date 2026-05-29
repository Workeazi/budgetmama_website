// Riders CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function RiderForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', img: '',
    status: '1', store_id: storeId, ...initial
  });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Name</label>
          <input className="form-control" value={form.name} onChange={s('name')} placeholder="Rider name" required />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-control" type="email" value={form.email} onChange={s('email')} placeholder="rider@email.com" />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input className="form-control" value={form.phone} onChange={s('phone')} placeholder="+1..." />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-control" type="password" value={form.password} onChange={s('password')} placeholder="••••••••" />
        </div>
        <div className="form-group">
          <label className="form-label">Upload Photo</label>
          <input className="form-control" type="file" accept="image/*" onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => {
                setForm(f => ({ ...f, img: reader.result }));
              };
              reader.readAsDataURL(file);
            }
          }} />
          {form.img && <img src={form.img} alt="preview" style={{ marginTop: 10, maxHeight: 100, borderRadius: 8, objectFit: 'contain' }} />}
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
  { key: 'img', label: 'Photo', render: v => v ? <img src={v.length > 200 ? v : (v.startsWith('http') || v.startsWith('/') ? v : `/${v}`)} className="table-img" alt="rider" style={{ borderRadius: '50%' }} /> : '—' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Riders() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <RiderForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Riders"
      subtitle="Manage delivery riders"
      table="tbl_rider"
      columns={columns}
      searchKeys={['name', 'email', 'phone']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

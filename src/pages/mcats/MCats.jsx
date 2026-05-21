// Store Owner: Product Categories (tbl_mcat)
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function MCatForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ catname: '', catimage: '', status: '1', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Category Name</label>
          <input className="form-control" value={form.catname} onChange={s('catname')} placeholder="Category name" required />
        </div>
        <div className="form-group">
          <label className="form-label">Image URL</label>
          <input className="form-control" value={form.catimage} onChange={s('catimage')} placeholder="https://..." />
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
  { key: 'catname', label: 'Name' },
  { key: 'catimage', label: 'Image', render: v => v ? <img src={v} className="table-img" alt="cat" /> : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function MCats() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <MCatForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Store Categories"
      subtitle="Manage your store service categories"
      table="tbl_mcat"
      columns={columns}
      searchKeys={['catname']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

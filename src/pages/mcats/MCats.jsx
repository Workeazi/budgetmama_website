// Store Owner: Product Categories (tbl_mcat)
import { useState, useEffect } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

function MCatForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [adminCats, setAdminCats] = useState([]);
  const [existingCats, setExistingCats] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [form, setForm] = useState({ status: '1', store_id: storeId, ...initial });

  useEffect(() => {
    supabase.from('tbl_category').select('*').eq('status', '1').then(({ data }) => {
      if (data) setAdminCats(data);
    });
    supabase.from('tbl_mcat').select('title').eq('store_id', storeId).then(({ data }) => {
      if (data) setExistingCats(data.map(d => d.title));
    });
  }, [storeId]);

  const handleSubmit = e => {
    e.preventDefault();
    if (initial) {
      onSubmit({ ...form, store_id: storeId });
    } else {
      const selected = adminCats.find(c => c.id == selectedCatId);
      if (!selected) return;
      onSubmit({ 
        ...form, 
        store_id: storeId,
        title: selected.title,
        img: selected.img || selected.cover || ''
      });
    }
  };

  const isEdit = !!initial;

  const availableCats = adminCats.filter(c => !existingCats.includes(c.title));

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {!isEdit && (
          <div className="form-group full">
            <label className="form-label">Select Category</label>
            <select className="form-control" value={selectedCatId} onChange={e => setSelectedCatId(e.target.value)} required>
              <option value="">-- Choose Category --</option>
              {availableCats.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            {availableCats.length === 0 && adminCats.length > 0 && (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 5 }}>
                You have already added all available categories.
              </div>
            )}
          </div>
        )}
        {isEdit && (
          <div className="form-group full">
            <label className="form-label">Category Name</label>
            <input className="form-control" value={form.title || ''} disabled />
          </div>
        )}
        <div className="form-group full">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading || (!isEdit && !selectedCatId)}>
          {loading ? <span className="spinner" /> : (isEdit ? 'Save Changes' : 'Add Category')}
        </button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Name' },
  { key: 'img', label: 'Image', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="cat" /> : '—' },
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
      searchKeys={['title']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

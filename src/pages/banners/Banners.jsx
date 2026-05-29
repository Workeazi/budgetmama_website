import { useState, useEffect } from 'react';
import CrudPage from '../../components/CrudPage';
import ImageUpload from '../../components/ImageUpload';
import { useCrud } from '../../hooks/useCrud';
import { supabase } from '../../lib/supabase';

function BannerForm({ initial, onSubmit, loading, onCancel }) {
  const { data: stores } = useCrud('service_details', { select: 'id, title' });
  const [form, setForm] = useState({ img: '', status: '1', store_id: '', ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div className="form-grid">
        <ImageUpload
          label="Banner Image"
          folder="banner"
          value={form.img}
          onChange={url => setForm(f => ({ ...f, img: url }))}
        />
        <div className="form-group">
          <label className="form-label">Redirect to Store</label>
          <select className="form-control" value={form.store_id || ''} onChange={s('store_id')}>
            <option value="">None (No redirect)</option>
            {stores.map(store => (
              <option key={store.id} value={store.id}>{store.title}</option>
            ))}
          </select>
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

export default function Banners() {
  const [storeMap, setStoreMap] = useState({});

  useEffect(() => {
    supabase.from('service_details').select('id, title').then(({ data }) => {
      if (data) {
        const m = {};
        data.forEach(d => m[d.id] = d.title);
        setStoreMap(m);
      }
    });
  }, []);

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'img', label: 'Image', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="banner" /> : '—' },
    { key: 'store_id', label: 'Store Name', render: v => storeMap[v] || v || '—' },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
  ];

  return (
    <CrudPage
      title="Banners"
      subtitle="Manage homepage banners"
      table="banner"
      columns={columns}
      searchKeys={[]}
      FormComponent={BannerForm}
    />
  );
}

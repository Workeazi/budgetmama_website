// Store Owner: Products (tbl_product)
import { useState, useEffect } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { useCrud } from '../../hooks/useCrud';
import { supabase } from '../../lib/supabase';

function ProductForm({ initial, onSubmit, loading, onCancel, storeId, targetCats }) {
  const { data: cats } = useCrud('tbl_mcat', { filter: { store_id: storeId } });
  const [form, setForm] = useState({
    title: '', img: '', cat_id: '', dress_category_id: '', price: '', description: '',
    status: '1', store_id: storeId, ...initial
  });

  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Product Name</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Product name" required />
        </div>
        <div className="form-group">
          <label className="form-label">Price</label>
          <input className="form-control" type="number" step="0.01" value={form.price} onChange={s('price')} placeholder="0.00" required />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.cat_id} onChange={s('cat_id')} required>
            <option value="">Select Category</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Target Category (Dress Category)</label>
          <select className="form-control" value={form.dress_category_id} onChange={s('dress_category_id')} required>
            <option value="">Select Target Category</option>
            {targetCats.map(c => <option key={c.id} value={c.id}>{c.category_tye}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Product Image</label>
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
        <div className="form-group full">
          <label className="form-label">Description <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span></label>
          <textarea className="form-control" rows={3} value={form.description} onChange={s('description')} placeholder="Product description..." />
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

export default function Products() {
  const { user } = useAuth();
  const storeId = user?.id;
  const [targetCats, setTargetCats] = useState([]);

  useEffect(() => {
    supabase.from('dress_category').select('*').then(({ data }) => {
      if (data) setTargetCats(data);
    });
  }, []);

  const targetMap = {};
  targetCats.forEach(c => targetMap[c.id] = c.category_tye);

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'img', label: 'Image', render: v => v ? <img src={v.length > 200 ? v : (v.startsWith('http') || v.startsWith('/') ? v : `/${v}`)} className="table-img" alt="product" /> : '—' },
    { key: 'title', label: 'Name' },
    { key: 'price', label: 'Price', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'dress_category_id', label: 'Target', render: v => targetMap[v] || '—' },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
  ];

  const FormWithStore = (props) => <ProductForm {...props} storeId={storeId} targetCats={targetCats} />;
  
  return (
    <CrudPage
      title="Products"
      subtitle="Manage your laundry products/services"
      table="tbl_product"
      columns={columns}
      searchKeys={['title']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

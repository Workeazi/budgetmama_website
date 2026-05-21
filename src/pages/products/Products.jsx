// Store Owner: Products (tbl_product)
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { useCrud } from '../../hooks/useCrud';

function ProductForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const { data: cats } = useCrud('tbl_mcat', { filter: { store_id: storeId } });
  const [form, setForm] = useState({
    pname: '', image: '', price: '', description: '', cat_id: '',
    status: '1', store_id: storeId, ...initial
  });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Product Name</label>
          <input className="form-control" value={form.pname} onChange={s('pname')} placeholder="Product name" required />
        </div>
        <div className="form-group">
          <label className="form-label">Price</label>
          <input className="form-control" type="number" step="0.01" value={form.price} onChange={s('price')} placeholder="0.00" />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.cat_id} onChange={s('cat_id')}>
            <option value="">Select Category</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.catname}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Image URL</label>
          <input className="form-control" value={form.image} onChange={s('image')} placeholder="https://..." />
        </div>
        <div className="form-group full">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={3} value={form.description} onChange={s('description')} placeholder="Product description..." />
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
  { key: 'image', label: 'Image', render: v => v ? <img src={v} className="table-img" alt="product" /> : '—' },
  { key: 'pname', label: 'Name' },
  { key: 'price', label: 'Price', render: v => v != null ? `$${parseFloat(v).toFixed(2)}` : '—' },
  { key: 'description', label: 'Description', render: v => v ? (v.length > 40 ? v.slice(0, 40) + '...' : v) : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Products() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <ProductForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Products"
      subtitle="Manage your laundry products/services"
      table="tbl_product"
      columns={columns}
      searchKeys={['pname']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

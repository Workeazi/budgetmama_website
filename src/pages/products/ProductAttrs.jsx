// Product Attributes
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { useCrud } from '../../hooks/useCrud';

function AttrForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const { data: products } = useCrud('tbl_product', { filter: { store_id: storeId } });
  const [form, setForm] = useState({ attr_name: '', attr_price: '', product_id: '', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Attribute Name</label>
          <input className="form-control" value={form.attr_name} onChange={s('attr_name')} placeholder="e.g. Extra Large" required />
        </div>
        <div className="form-group">
          <label className="form-label">Price</label>
          <input className="form-control" type="number" step="0.01" value={form.attr_price} onChange={s('attr_price')} placeholder="0.00" />
        </div>
        <div className="form-group">
          <label className="form-label">Product</label>
          <select className="form-control" value={form.product_id} onChange={s('product_id')}>
            <option value="">Select Product</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.pname}</option>)}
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
  { key: 'attr_name', label: 'Attribute' },
  { key: 'attr_price', label: 'Price', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
  { key: 'product_id', label: 'Product ID' },
];

export default function ProductAttrs() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <AttrForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Product Attributes"
      subtitle="Manage product size/variant attributes"
      table="tbl_product_attribute"
      columns={columns}
      searchKeys={['attr_name']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

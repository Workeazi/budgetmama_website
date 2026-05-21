// Coupons CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function CouponForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({
    code: '', discount: '', discount_type: 'percent', min_order: '',
    max_discount: '', expiry: '', status: '1', store_id: storeId, ...initial
  });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Coupon Code</label>
          <input className="form-control" value={form.code} onChange={s('code')} placeholder="SAVE20" required />
        </div>
        <div className="form-group">
          <label className="form-label">Discount</label>
          <input className="form-control" type="number" step="0.01" value={form.discount} onChange={s('discount')} placeholder="20" />
        </div>
        <div className="form-group">
          <label className="form-label">Discount Type</label>
          <select className="form-control" value={form.discount_type} onChange={s('discount_type')}>
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat Amount</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Min Order Amount</label>
          <input className="form-control" type="number" step="0.01" value={form.min_order} onChange={s('min_order')} placeholder="0.00" />
        </div>
        <div className="form-group">
          <label className="form-label">Max Discount</label>
          <input className="form-control" type="number" step="0.01" value={form.max_discount} onChange={s('max_discount')} placeholder="0.00" />
        </div>
        <div className="form-group">
          <label className="form-label">Expiry Date</label>
          <input className="form-control" type="date" value={form.expiry} onChange={s('expiry')} />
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
  { key: 'code', label: 'Code', render: v => <code style={{ background: 'var(--bg-input)', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{v}</code> },
  { key: 'discount', label: 'Discount' },
  { key: 'discount_type', label: 'Type' },
  { key: 'min_order', label: 'Min Order' },
  { key: 'expiry', label: 'Expiry' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Coupons() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <CouponForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Coupons"
      subtitle="Manage discount coupons"
      table="tbl_coupon"
      columns={columns}
      searchKeys={['code']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

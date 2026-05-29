import { useState, useEffect } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

function CouponForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({
    title: '', subtitle: '', coupon_code: '', min_amt: '',
    coupon_val: '', expire_date: '', description: '', coupon_img: '',
    status: '1', store_id: storeId, ...initial
  });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Coupon Title" required />
        </div>
        <div className="form-group">
          <label className="form-label">Subtitle</label>
          <input className="form-control" value={form.subtitle || ''} onChange={s('subtitle')} placeholder="Coupon Subtitle" />
        </div>
        <div className="form-group">
          <label className="form-label">Coupon Code</label>
          <input className="form-control" value={form.coupon_code} onChange={s('coupon_code')} placeholder="SAVE20" required />
        </div>
        <div className="form-group">
          <label className="form-label">Discount Value</label>
          <input className="form-control" type="number" step="0.01" value={form.coupon_val} onChange={s('coupon_val')} placeholder="20" required />
        </div>
        <div className="form-group">
          <label className="form-label">Min Order Amount</label>
          <input className="form-control" type="number" step="0.01" value={form.min_amt} onChange={s('min_amt')} placeholder="0.00" required />
        </div>
        <div className="form-group">
          <label className="form-label">Expiry Date</label>
          <input className="form-control" type="date" value={form.expire_date} onChange={s('expire_date')} required />
        </div>
        <div className="form-group">
          <label className="form-label">Coupon Image</label>
          <input className="form-control" type="file" accept="image/*" onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => {
                setForm(f => ({ ...f, coupon_img: reader.result }));
              };
              reader.readAsDataURL(file);
            }
          }} />
          {form.coupon_img && <img src={form.coupon_img} alt="preview" style={{ marginTop: 10, maxHeight: 100, borderRadius: 8, objectFit: 'contain' }} />}
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={s('status')}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </div>
        <div className="form-group full">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={3} value={form.description || ''} onChange={s('description')} placeholder="Description..." />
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

export default function Coupons() {
  const { user } = useAuth();
  const isAdmin = user?.stype === 'mowner';
  const storeId = isAdmin ? null : user?.id;
  
  const [storeMap, setStoreMap] = useState({});
  const [storeStats, setStoreStats] = useState({});

  useEffect(() => {
    if (isAdmin) {
      supabase.from('service_details').select('id, title').then(({ data }) => {
        if (data) {
          const m = {};
          data.forEach(d => m[d.id] = d.title);
          setStoreMap(m);
        }
      });
      supabase.from('orders').select('store_id, total_amount').then(({ data }) => {
        if (data) {
          const stats = {};
          data.forEach(o => {
            if (!stats[o.store_id]) stats[o.store_id] = { count: 0, amount: 0 };
            stats[o.store_id].count += 1;
            stats[o.store_id].amount += parseFloat(o.total_amount || 0);
          });
          setStoreStats(stats);
        }
      });
    }
  }, [isAdmin]);

  const FormWithStore = (props) => <CouponForm {...props} storeId={storeId} />;

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'coupon_img', label: 'Image', render: v => v ? <img src={v.length > 200 ? v : (v.startsWith('http') || v.startsWith('/') ? v : `/${v}`)} className="table-img" alt="coupon" /> : '—' },
    { key: 'title', label: 'Title' },
    { key: 'coupon_code', label: 'Code', render: v => <code style={{ background: 'var(--bg-input)', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{v}</code> },
    { key: 'coupon_val', label: 'Value', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'min_amt', label: 'Min Order' },
    { key: 'expire_date', label: 'Expiry' },
  ];

  if (isAdmin) {
    columns.splice(3, 0, { key: 'store_id', label: 'Store Name', render: v => storeMap[v] || v || '—' });
  }

  columns.push({ key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> });

  return (
    <CrudPage
      title="Coupons"
      subtitle={isAdmin ? "View store coupons and stats" : "Manage discount coupons"}
      table="tbl_coupon"
      columns={columns}
      searchKeys={['coupon_code', 'title']}
      FormComponent={FormWithStore}
      crudOptions={isAdmin ? {} : { filter: { store_id: storeId } }}
      canCreate={!isAdmin}
      canEdit={!isAdmin}
      canDelete={!isAdmin}
    />
  );
}

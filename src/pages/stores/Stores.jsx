// Stores CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import ImageUpload from '../../components/ImageUpload';
import { useCrud } from '../../hooks/useCrud';

function StoreForm({ initial, onSubmit, loading, onCancel }) {
  const { data: zones } = useCrud('zones', {});
  const [form, setForm] = useState({
    title: '', email: '', password: '', mobile: '', full_address: '',
    rimg: '', cover_img: '', commission: '', zone_id: '', status: '1', rate: '0', lcode: '', slogan: '', slogan_title: '', opentime: '09:00:00', closetime: '22:00:00', sdesc: '', cdesc: '', cancle_policy: '', catid: '1', pincode: '', landmark: '', lats: '0', longs: '0', charge_type: '1', dcharge: '0', ukm: '0', uprice: '0', aprice: '0', store_charge: '0', morder: '0', bank_name: '', ifsc: '', receipt_name: '', acc_number: '', paypal_id: '', upi_id: '', ...initial
  });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  
  const submitHandler = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.opentime) payload.opentime = '09:00:00';
    if (!payload.closetime) payload.closetime = '22:00:00';
    if (!payload.lats) payload.lats = '0';
    if (!payload.longs) payload.longs = '0';
    
    const numericFields = ['commission', 'rate', 'lats', 'longs', 'charge_type', 'dcharge', 'ukm', 'uprice', 'aprice', 'store_charge', 'morder'];
    numericFields.forEach(k => {
      if (payload[k] === '') payload[k] = '0';
    });
    
    // Only zone_id should be null if empty, to avoid foreign key issues
    if (payload.zone_id === '') payload.zone_id = null;
    
     // Do not allow free-text address submission from the admin UI
     delete payload.full_address;
     onSubmit(payload);
  };

  return (
    <form onSubmit={submitHandler}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Store Name</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Store name" required />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-control" type="email" value={form.email} onChange={s('email')} placeholder="store@email.com" required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-control" type="password" value={form.password} onChange={s('password')} placeholder="••••••••" />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input className="form-control" value={form.mobile} onChange={s('mobile')} placeholder="+1..." />
        </div>
        <div className="form-group full">
          <label className="form-label">Address</label>
          <input className="form-control" value={form.full_address} placeholder="Full address" disabled readOnly />
        </div>
        <ImageUpload
          label="Store Image (Logo)"
          folder="store"
          value={form.rimg}
          onChange={url => setForm(f => ({ ...f, rimg: url }))}
        />
        <ImageUpload
          label="Cover Image"
          folder="store"
          value={form.cover_img}
          onChange={url => setForm(f => ({ ...f, cover_img: url }))}
        />
        <div className="form-group">
          <label className="form-label">Commission (%)</label>
          <input className="form-control" type="number" step="0.01" value={form.commission} onChange={s('commission')} placeholder="10" />
        </div>
        <div className="form-group">
          <label className="form-label">Delivery Zone</label>
          <select className="form-control" value={form.zone_id} onChange={s('zone_id')}>
            <option value="">Select Zone</option>
            {zones.map(z => <option key={z.id} value={z.id}>{z.zone_name}</option>)}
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

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'rimg', label: 'Image', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="store" /> : '—' },
  { key: 'title', label: 'Store Name' },
  { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Phone' },
  { key: 'commission', label: 'Commission', render: v => v != null ? `${v}%` : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Stores() {
  return (
    <CrudPage
      title="Stores"
      subtitle="Manage laundry stores"
      table="service_details"
      columns={columns}
      searchKeys={['title', 'email', 'phone']}
      FormComponent={StoreForm}
    />
  );
}

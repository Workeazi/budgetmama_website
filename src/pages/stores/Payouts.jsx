import { useState, useEffect } from 'react';
import CrudPage from '../../components/CrudPage';
import ImageUpload from '../../components/ImageUpload';
import { useCrud } from '../../hooks/useCrud';
import { supabase } from '../../lib/supabase';

function PayoutForm({ initial, onSubmit, loading, onCancel, stores = [] }) {
  const [form, setForm] = useState({ proof: '', status: 'pending', ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  
  const store = stores.find(st => st.id == form.owner_id);

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Payout Details</label>
          <div style={{ padding: 12, background: 'var(--surface-light)', borderRadius: 8, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div><strong>Store:</strong> {store ? store.title : form.owner_id}</div>
            <div><strong>Amount:</strong> {form.amt}</div>
            <div><strong>Type:</strong> {form.r_type}</div>
            {form.r_type === 'UPI' && <div><strong>UPI ID:</strong> {form.upi_id}</div>}
            {form.r_type === 'BANK_Transfer' && (
              <>
                <div><strong>Bank:</strong> {form.bank_name}</div>
                <div><strong>A/C No:</strong> {form.acc_number}</div>
                <div><strong>Name:</strong> {form.receipt_name}</div>
                <div><strong>IFSC:</strong> {form.ifsc}</div>
              </>
            )}
            {form.paypal_id && form.r_type !== 'UPI' && form.r_type !== 'BANK_Transfer' && <div><strong>PayPal:</strong> {form.paypal_id}</div>}
          </div>
        </div>
        
        <ImageUpload
          label="Transfer Proof Photo"
          folder="payouts"
          value={form.proof}
          onChange={url => setForm(f => ({ ...f, proof: url }))}
        />
        
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={s('status')}>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Save Payout'}
        </button>
      </div>
    </form>
  );
}

export default function Payouts() {
  const { data: stores } = useCrud('service_details', { select: 'id, title' });
  const [revenues, setRevenues] = useState({});

  useEffect(() => {
    supabase.from('orders').select('store_id, total_amount').eq('status', 'completed').then(({ data }) => {
      if (data) {
        const revs = {};
        data.forEach(o => {
          if (!revs[o.store_id]) revs[o.store_id] = 0;
          revs[o.store_id] += parseFloat(o.total_amount || 0);
        });
        setRevenues(revs);
      }
    });
  }, []);

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'owner_id', label: 'Store', render: v => {
      const st = stores.find(s => s.id == v);
      return st ? st.title : v;
    }},
    { key: 'revenue', label: 'Store Revenue', render: (_, row) => `₹${(revenues[row.owner_id] || 0).toFixed(2)}` },
    { key: 'amt', label: 'Payout Amount', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'r_type', label: 'Transfer Type' },
    { key: 'details', label: 'Transfer Details', render: (_, row) => {
      if (row.r_type === 'UPI') return <div><strong>UPI:</strong> {row.upi_id}</div>;
      if (row.r_type === 'BANK_Transfer') return (
        <div style={{ fontSize: '12px' }}>
          <div><strong>Bank:</strong> {row.bank_name}</div>
          <div><strong>A/C:</strong> {row.acc_number} ({row.receipt_name})</div>
          <div><strong>IFSC:</strong> {row.ifsc}</div>
        </div>
      );
      return <div><strong>PayPal:</strong> {row.paypal_id}</div>;
    }},
    { key: 'proof', label: 'Proof', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="proof" /> : '—' },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${v === 'completed' ? 'badge-completed' : 'badge-pending'}`}>{v || 'Pending'}</span> },
  ];

  return (
    <CrudPage
      title="Payouts"
      subtitle="Manage vendor payout requests and upload proofs"
      table="payout_setting"
      columns={columns}
      searchKeys={['r_type', 'status', 'bank_name', 'upi_id', 'paypal_id']}
      FormComponent={props => <PayoutForm {...props} stores={stores} />}
      canCreate={false}
      canEdit={true}
    />
  );
}

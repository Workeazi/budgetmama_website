// Payment Methods Page
import { useState } from 'react';
import Topbar from '../../components/Topbar';
import { useCrud } from '../../hooks/useCrud';
import { CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../../lib/supabase';

export default function PaymentMethods() {
  const { data, loading, refetch } = useCrud('tbl_payment_list', {});
  const [saving, setSaving] = useState(null);

  const toggleStatus = async (row) => {
    setSaving(row.id);
    const newStatus = row.status == 1 ? 0 : 1;
    const { error } = await supabase.from('tbl_payment_list').update({ status: newStatus }).eq('id', row.id);
    if (error) toast.error(error.message);
    else toast.success('Status updated');
    refetch();
    setSaving(null);
  };

  return (
    <>
      <Topbar title="Payment Gateway" />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">Payment Gateway</div>
            <div className="page-title-sub">Enable or disable payment methods</div>
          </div>
        </div>
        {loading ? (
          <div className="page-loader"><div className="spinner" style={{ borderTopColor: 'var(--accent)' }} /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {data.map(method => (
              <div key={method.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, background: 'var(--accent-glow)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                  {method.img ? <img src={method.img.startsWith('http') || method.img.startsWith('/') ? method.img : `/${method.img}`} alt={method.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <CreditCard size={22} style={{ color: 'var(--accent)' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{method.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{method.subtitle || `ID: ${method.id}`}</div>
                </div>
                <button
                  className="toggle-switch"
                  style={{ outline: 'none', border: 'none' }}
                  onClick={() => toggleStatus(method)}
                  disabled={saving === method.id}
                >
                  <div className={`toggle-switch ${method.status == 1 ? 'on' : ''}`} style={{ cursor: 'pointer', border: 'none' }}>
                    <div className="toggle-knob" />
                  </div>
                </button>
              </div>
            ))}
            {data.length === 0 && (
              <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1/-1' }}>
                No payment methods found
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

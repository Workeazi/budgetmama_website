// Orders (Pending, Cancelled, Completed)
import { useState } from 'react';
import Topbar from '../../components/Topbar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { useCrud } from '../../hooks/useCrud';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { Eye, CheckCircle, XCircle } from 'lucide-react';

const statusMap = {
  pending: { title: 'Pending Orders', badge: 'badge-pending' },
  cancelled: { title: 'Cancelled Orders', badge: 'badge-cancelled' },
  completed: { title: 'Completed Orders', badge: 'badge-completed' },
};

function OrderDetail({ order, onClose, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const change = async (status) => {
    setLoading(true);
    const { error } = await supabase.from('tbl_normal_order').update({ status }).eq('id', order.id);
    if (error) toast.error(error.message);
    else { toast.success(`Order marked as ${status}`); onStatusChange(); onClose(); }
    setLoading(false);
  };
  return (
    <Modal title={`Order #${order.id}`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
        {[
          ['Customer', order.uname || order.user_id],
          ['Phone', order.phone],
          ['Address', order.address],
          ['Subtotal', order.subtotal ? `$${parseFloat(order.subtotal).toFixed(2)}` : '—'],
          ['Delivery Charge', order.d_charge ? `$${parseFloat(order.d_charge).toFixed(2)}` : '—'],
          ['Coupon Discount', order.cou_amt ? `-$${parseFloat(order.cou_amt).toFixed(2)}` : '—'],
          ['Total', order.subtotal ? `$${(parseFloat(order.subtotal) - parseFloat(order.cou_amt || 0) + parseFloat(order.d_charge || 0)).toFixed(2)}` : '—'],
          ['Status', order.status],
          ['Payment', order.p_method_id],
          ['Timeslot', order.timeslot],
          ['Date', order.created_at ? new Date(order.created_at).toLocaleString() : '—'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{k}</span>
            <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{v ?? '—'}</span>
          </div>
        ))}
      </div>
      {order.status === 'pending' && (
        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button className="btn btn-success" onClick={() => change('completed')} disabled={loading}>
            <CheckCircle size={14} /> Complete
          </button>
          <button className="btn btn-danger" onClick={() => change('cancelled')} disabled={loading}>
            <XCircle size={14} /> Cancel
          </button>
        </div>
      )}
    </Modal>
  );
}

export function Orders({ status }) {
  const { user } = useAuth();
  const filter = user?.stype === 'sowner'
    ? { store_id: user.id, status }
    : { status };
  const { data, loading, refetch } = useCrud('tbl_normal_order', { filter, orderBy: 'id', ascending: false });
  const [viewing, setViewing] = useState(null);
  const info = statusMap[status];

  const columns = [
    { key: 'id', label: 'Order ID' },
    { key: 'uname', label: 'Customer' },
    { key: 'phone', label: 'Phone' },
    { key: 'subtotal', label: 'Amount', render: v => v != null ? `$${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'timeslot', label: 'Timeslot' },
    { key: 'created_at', label: 'Date', render: v => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${info.badge}`}>{v}</span> },
  ];

  return (
    <>
      <Topbar title={info.title} />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">{info.title}</div>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          searchKeys={['uname', 'phone']}
          onView={row => setViewing(row)}
          canCreate={false}
        />
        {viewing && <OrderDetail order={viewing} onClose={() => setViewing(null)} onStatusChange={refetch} />}
      </div>
    </>
  );
}

export default Orders;

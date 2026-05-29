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
  'on route': { title: 'Assigned Orders', badge: 'badge-primary' },
  cancelled: { title: 'Cancelled Orders', badge: 'badge-cancelled' },
  completed: { title: 'Completed Orders', badge: 'badge-completed' },
};

import { useEffect } from 'react';

function OrderDetail({ order, onClose, onStatusChange }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [freeRiders, setFreeRiders] = useState([]);
  const [selectedRider, setSelectedRider] = useState('');

  useEffect(() => {
    if (order.status === 'pending') {
      Promise.all([
        supabase.from('rider_locations').select('rider_id, location').eq('rider_status', 'free'),
        supabase.from('tbl_rider').select('id, name')
      ]).then(([locRes, riderRes]) => {
        if (locRes.data && riderRes.data) {
          const names = {};
          riderRes.data.forEach(r => names[r.id] = r.name);
          setFreeRiders(locRes.data.map(r => ({ ...r, name: names[r.rider_id] || `ID: ${r.rider_id}` })));
        } else if (locRes.data) {
          setFreeRiders(locRes.data);
        }
      });
    }
  }, [order.status]);

  const change = async (status) => {
    setLoading(true);
    const updates = { status };
    if (status === 'on route' && selectedRider) {
      updates.rider_id = selectedRider;
    }
    const { error } = await supabase.from('orders').update(updates).eq('id', order.id);
    if (error) {
      toast.error(error.message);
    } else {
      if (status === 'on route' && selectedRider) {
        await supabase.from('rider_locations').update({ rider_status: 'busy', order_id: order.id }).eq('rider_id', selectedRider);
      }
      toast.success(`Order marked as ${status}`);
      onStatusChange();
      onClose();
    }
    setLoading(false);
  };
  return (
    <Modal title={`Order`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
        {[
          ['Order ID', order.id],
          ['Customer ID', order.customer_id],
          ['Rider ID', order.rider_id],
          ['User Address', order.user_address],
          ['Total Amount', order.total_amount ? `₹${parseFloat(order.total_amount).toFixed(2)}` : '—'],
          ['Status', order.status],
          ['Pickup Timeslot', order.pickup_timeslot],
          ['Drop Timeslot', order.drop_timeslot],
          ['Dress Category', order.dress_category],
          ['Quantity', order.quantity],
          ['Date', order.created_at ? new Date(order.created_at).toLocaleString() : '—'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
            <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{k}</span>
            <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{v ?? '—'}</span>
          </div>
        ))}
      </div>
      {order.status === 'pending' && user?.stype !== 'mowner' && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 15, alignItems: 'center' }}>
            <select className="form-control" value={selectedRider} onChange={e => setSelectedRider(e.target.value)}>
              <option value="">-- Assign a Free Rider --</option>
              {freeRiders.map(r => (
                <option key={r.rider_id} value={r.rider_id}>{r.name || `Rider: ${r.rider_id}`} ({r.location})</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={() => change('on route')} disabled={loading || !selectedRider} style={{ whiteSpace: 'nowrap' }}>
              Assign & Dispatch
            </button>
          </div>
          <div style={{ display: 'flex', gap: 10, paddingTop: 15, borderTop: '1px solid var(--border)' }}>
            <button className="btn btn-success" onClick={() => change('completed')} disabled={loading}>
              <CheckCircle size={14} /> Complete
            </button>
            <button className="btn btn-danger" onClick={() => change('cancelled')} disabled={loading}>
              <XCircle size={14} /> Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function Orders({ status }) {
  const { user } = useAuth();
  
  const filter = user?.stype === 'sowner' ? { store_id: user.id } : {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  
  const { data, loading, refetch } = useCrud('orders', { filter, orderBy: 'created_at', ascending: false });
  const [viewing, setViewing] = useState(null);
  const info = (status && status !== 'all' && statusMap[status]) ? statusMap[status] : { title: 'All Orders', badge: 'badge-primary' };

  const [storeMap, setStoreMap] = useState({});
  useEffect(() => {
    if (user?.stype === 'mowner') {
      supabase.from('service_details').select('id, title').then(({ data }) => {
        if (data) {
          const m = {};
          data.forEach(d => m[d.id] = d.title);
          setStoreMap(m);
        }
      });
    }
  }, [user]);

  const columns = user?.stype === 'mowner' ? [
    { key: 'store_id', label: 'Store Name', render: v => storeMap[v] || v || '—' },
    { key: 'total_amount', label: 'Amount', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'created_at', label: 'Date', render: v => v ? new Date(v).toLocaleDateString() : '—' },
    { key: 'status', label: 'Status', render: v => <span className={`badge ${info.badge}`}>{v}</span> },
  ] : [
    { key: 'customer_id', label: 'Customer ID' },
    { key: 'dress_category', label: 'Category' },
    { key: 'total_amount', label: 'Amount', render: v => v != null ? `₹${parseFloat(v).toFixed(2)}` : '—' },
    { key: 'pickup_timeslot', label: 'Pickup' },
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
          searchKeys={user?.stype === 'mowner' ? ['store_id', 'status'] : ['customer_id', 'dress_category', 'pickup_timeslot']}
          onView={user?.stype === 'mowner' ? null : row => setViewing(row)}
          canCreate={false}
        />
        {viewing && <OrderDetail order={viewing} onClose={() => setViewing(null)} onStatusChange={refetch} />}
      </div>
    </>
  );
}

export default Orders;

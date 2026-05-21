import { useEffect, useState } from 'react';
import {
  Image, FolderPlus, MapPin, ShoppingBag, Users, ShoppingCart,
  Package, Tag, Percent, HelpCircle, Camera, Truck, Clock,
  DollarSign, TrendingUp, CreditCard
} from 'lucide-react';
import StatCard from '../components/StatCard';
import Topbar from '../components/Topbar';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

async function count(table, filter = {}) {
  let q = supabase.from(table).select('id', { count: 'exact', head: true });
  Object.entries(filter).forEach(([k, v]) => { q = q.eq(k, v); });
  const { count: c } = await q;
  return c ?? 0;
}

async function sum(table, column, filter = {}) {
  let q = supabase.from(table).select(column);
  Object.entries(filter).forEach(([k, v]) => { q = q.eq(k, v); });
  const { data } = await q;
  if (!data) return 0;
  return data.reduce((a, r) => a + parseFloat(r[column] || 0), 0);
}

function useAdminStats() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const [banners, cats, zones, stores, users, orders] = await Promise.all([
        count('banner'),
        count('tbl_category'),
        count('zones'),
        count('service_details'),
        count('tbl_user'),
        count('tbl_normal_order'),
      ]);
      setStats([
        { label: 'Banners', value: banners, icon: Image },
        { label: 'Categories', value: cats, icon: FolderPlus },
        { label: 'Delivery Zones', value: zones, icon: MapPin },
        { label: 'Stores', value: stores, icon: ShoppingBag },
        { label: 'Users', value: users, icon: Users },
        { label: 'Total Orders', value: orders, icon: ShoppingCart },
      ]);
      setLoading(false);
    })();
  }, []);
  return { stats, loading };
}

function useStoreStats(storeId) {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!storeId) return;
    (async () => {
      const f = { store_id: storeId };
      const [products, cats, faqs, timeslots, coupons, riders, gallery, orders] = await Promise.all([
        count('tbl_product', f),
        count('tbl_mcat', f),
        count('tbl_faq', f),
        count('tbl_time', f),
        count('tbl_coupon', f),
        count('tbl_rider', f),
        count('tbl_photo', f),
        count('tbl_normal_order', f),
      ]);
      const earning = await sum('tbl_normal_order', 'subtotal', { store_id: storeId, status: 'completed' });
      setStats([
        { label: 'Products', value: products, icon: Package },
        { label: 'Categories', value: cats, icon: FolderPlus },
        { label: 'FAQs', value: faqs, icon: HelpCircle },
        { label: 'Timeslots', value: timeslots, icon: Clock },
        { label: 'Coupons', value: coupons, icon: Percent },
        { label: 'Riders', value: riders, icon: Truck },
        { label: 'Gallery', value: gallery, icon: Camera },
        { label: 'Orders', value: orders, icon: ShoppingCart },
        { label: 'Earning', value: earning.toFixed(2), icon: TrendingUp },
      ]);
      setLoading(false);
    })();
  }, [storeId]);
  return { stats, loading };
}

export default function Dashboard() {
  const { user } = useAuth();
  const adminS = useAdminStats();
  const storeS = useStoreStats(user?.stype === 'sowner' ? user?.id : null);
  const { stats, loading } = user?.stype === 'mowner' ? adminS : storeS;

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">
              {user?.stype === 'mowner' ? 'Admin Dashboard' : `${user?.name || 'Store'} Dashboard`}
            </div>
            <div className="page-title-sub">Welcome back, {user?.name}!</div>
          </div>
        </div>

        {loading ? (
          <div className="page-loader" style={{ minHeight: 200 }}>
            <div className="spinner" style={{ width: 40, height: 40, borderTopColor: 'var(--accent)' }} />
          </div>
        ) : (
          <div className="stats-grid">
            {stats.map((s, i) => (
              <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} index={i} />
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          <div className="card">
            <div className="section-title" style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Quick Actions</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {user?.stype === 'mowner' ? <>
                <a href="/banners/add" className="btn btn-outline btn-sm"><Image size={13} /> Add Banner</a>
                <a href="/stores/add" className="btn btn-outline btn-sm"><ShoppingBag size={13} /> Add Store</a>
                <a href="/zones/add" className="btn btn-outline btn-sm"><MapPin size={13} /> Add Zone</a>
                <a href="/users" className="btn btn-outline btn-sm"><Users size={13} /> View Users</a>
              </> : <>
                <a href="/products/add" className="btn btn-outline btn-sm"><Package size={13} /> Add Product</a>
                <a href="/riders/add" className="btn btn-outline btn-sm"><Truck size={13} /> Add Rider</a>
                <a href="/coupons/add" className="btn btn-outline btn-sm"><Percent size={13} /> Add Coupon</a>
                <a href="/orders/pending" className="btn btn-outline btn-sm"><ShoppingCart size={13} /> Pending Orders</a>
              </>}
            </div>
          </div>

          <div className="card">
            <div className="section-title" style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>System Info</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Role</span>
                <span className={`badge ${user?.stype === 'mowner' ? 'badge-admin' : 'badge-active'}`}>
                  {user?.stype === 'mowner' ? 'Master Admin' : 'Store Owner'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Backend</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>● Supabase Connected</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Version</span>
                <span>v2.0 React</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

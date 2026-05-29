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
      const [banners, cats, stores, users, orders, coupons] = await Promise.all([
        count('banner'),
        count('tbl_category'),
        count('service_details'),
        count('tbl_user'),
        count('orders'),
        count('tbl_coupon'),
      ]);
      setStats([
        { label: 'Banners', value: banners, icon: Image, to: '/banners' },
        { label: 'Categories', value: cats, icon: FolderPlus, to: '/categories' },
        { label: 'Stores', value: stores, icon: ShoppingBag, to: '/stores' },
        { label: 'Coupons', value: coupons, icon: Percent, to: '/coupons' },
        { label: 'Users', value: users, icon: Users, to: '/users' },
        { label: 'Total Orders', value: orders, icon: ShoppingCart, to: '/orders/all' },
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
        count('orders', f),
      ]);
      const earning = await sum('orders', 'total_amount', { store_id: storeId, status: 'completed' });
      setStats([
        { label: 'Products', value: products, icon: Package, to: '/products' },
        { label: 'Categories', value: cats, icon: FolderPlus, to: '/mcats' },
        { label: 'FAQs', value: faqs, icon: HelpCircle, to: '/faqs' },
        { label: 'Timeslots', value: timeslots, icon: Clock, to: '/timeslots' },
        { label: 'Coupons', value: coupons, icon: Percent, to: '/coupons' },
        { label: 'Riders', value: riders, icon: Truck, to: '/riders' },
        { label: 'Gallery', value: gallery, icon: Camera, to: '/gallery' },
        { label: 'Orders', value: orders, icon: ShoppingCart, to: '/orders/all' },
        { label: 'Earning', value: earning.toFixed(2), icon: TrendingUp },
      ]);
      setLoading(false);
    })();
  }, [storeId]);
  return { stats, loading };
}

function useStoreRanking() {
  const [ranking, setRanking] = useState([]);
  useEffect(() => {
    (async () => {
      const [ordersRes, storesRes] = await Promise.all([
        supabase.from('orders').select('store_id, total_amount').eq('status', 'completed'),
        supabase.from('service_details').select('id, title, rimg')
      ]);
      if (ordersRes.data && storesRes.data) {
        const storeMap = {};
        storesRes.data.forEach(s => {
          storeMap[s.id] = { name: s.title, img: s.rimg, totalSales: 0, orderCount: 0 };
        });
        ordersRes.data.forEach(o => {
          if (storeMap[o.store_id]) {
            storeMap[o.store_id].totalSales += parseFloat(o.total_amount || 0);
            storeMap[o.store_id].orderCount += 1;
          }
        });
        const ranked = Object.values(storeMap)
          .filter(s => s.orderCount > 0)
          .sort((a, b) => b.totalSales - a.totalSales)
          .slice(0, 5);
        setRanking(ranked);
      }
    })();
  }, []);
  return ranking;
}

export default function Dashboard() {
  const { user } = useAuth();
  const adminS = useAdminStats();
  const storeS = useStoreStats(user?.stype === 'sowner' ? user?.id : null);
  const { stats, loading } = user?.stype === 'mowner' ? adminS : storeS;
  const storeRanking = useStoreRanking();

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
              <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} index={i} to={s.to} />
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16 }}>
          {user?.stype === 'mowner' && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="section-title" style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={16} color="var(--accent)" /> Top Selling Stores
              </div>
              {storeRanking.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No completed orders found.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {storeRanking.map((store, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                        {i + 1}
                      </div>
                      <img src={store.img ? (store.img.startsWith('http') || store.img.startsWith('/') ? store.img : `/${store.img}`) : 'https://via.placeholder.com/40'} alt={store.name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{store.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{store.orderCount} Orders</div>
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--success)' }}>
                        ₹{store.totalSales.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="card">
            <div className="section-title" style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Quick Actions</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {user?.stype === 'mowner' ? <>
                <a href="/banners/add" className="btn btn-outline btn-sm"><Image size={13} /> Add Banner</a>
                <a href="/stores/add" className="btn btn-outline btn-sm"><ShoppingBag size={13} /> Add Store</a>
                <a href="/users" className="btn btn-outline btn-sm"><Users size={13} /> View Users</a>
              </> : <>
                <a href="/products/add" className="btn btn-outline btn-sm"><Package size={13} /> Add Product</a>
                <a href="/riders/add" className="btn btn-outline btn-sm"><Truck size={13} /> Add Rider</a>
                <a href="/coupons/add" className="btn btn-outline btn-sm"><Percent size={13} /> Add Coupon</a>
                <a href="/orders/all" className="btn btn-outline btn-sm"><ShoppingCart size={13} /> All Orders</a>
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

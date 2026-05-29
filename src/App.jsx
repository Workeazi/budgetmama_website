import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Banners from './pages/banners/Banners';
import Categories from './pages/categories/Categories';

import Stores from './pages/stores/Stores';
import Payouts from './pages/stores/Payouts';
import PaymentMethods from './pages/payments/PaymentMethods';
import Pages from './pages/pages/Pages';
import Users from './pages/users/Users';
import MCats from './pages/mcats/MCats';
import Products from './pages/products/Products';
import ProductAttrs from './pages/products/ProductAttrs';
import Coupons from './pages/coupons/Coupons';
import Faqs from './pages/faqs/Faqs';
import Gallery from './pages/gallery/Gallery';
import Riders from './pages/riders/Riders';
import Timeslots from './pages/timeslots/Timeslots';
import { Orders } from './pages/orders/Orders';
import Settings from './pages/settings/Settings';
import Profile from './pages/settings/Profile';
import Trash from './pages/Trash';

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: 48, height: 48, borderTopColor: 'var(--accent)' }} />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function AdminOnly({ children }) {
  const { user } = useAuth();
  if (user?.stype !== 'mowner') return <Navigate to="/dashboard" replace />;
  return children;
}

function StoreOnly({ children }) {
  const { user } = useAuth();
  if (user?.stype !== 'sowner') return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />

        {/* Common */}
        <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />

        {/* Admin routes */}
        <Route path="/banners" element={<ProtectedLayout><AdminOnly><Banners /></AdminOnly></ProtectedLayout>} />
        <Route path="/banners/add" element={<ProtectedLayout><AdminOnly><Banners /></AdminOnly></ProtectedLayout>} />
        <Route path="/categories" element={<ProtectedLayout><AdminOnly><Categories /></AdminOnly></ProtectedLayout>} />
        <Route path="/categories/add" element={<ProtectedLayout><AdminOnly><Categories /></AdminOnly></ProtectedLayout>} />

        <Route path="/stores" element={<ProtectedLayout><AdminOnly><Stores /></AdminOnly></ProtectedLayout>} />
        <Route path="/stores/add" element={<ProtectedLayout><AdminOnly><Stores /></AdminOnly></ProtectedLayout>} />
        <Route path="/payouts" element={<ProtectedLayout><AdminOnly><Payouts /></AdminOnly></ProtectedLayout>} />
        <Route path="/payments" element={<ProtectedLayout><AdminOnly><PaymentMethods /></AdminOnly></ProtectedLayout>} />
        <Route path="/pages" element={<ProtectedLayout><AdminOnly><Pages /></AdminOnly></ProtectedLayout>} />
        <Route path="/pages/add" element={<ProtectedLayout><AdminOnly><Pages /></AdminOnly></ProtectedLayout>} />
        <Route path="/users" element={<ProtectedLayout><AdminOnly><Users /></AdminOnly></ProtectedLayout>} />
        <Route path="/trash" element={<ProtectedLayout><AdminOnly><Trash /></AdminOnly></ProtectedLayout>} />

        {/* Store routes */}
        <Route path="/mcats" element={<ProtectedLayout><StoreOnly><MCats /></StoreOnly></ProtectedLayout>} />
        <Route path="/mcats/add" element={<ProtectedLayout><StoreOnly><MCats /></StoreOnly></ProtectedLayout>} />
        <Route path="/products" element={<ProtectedLayout><StoreOnly><Products /></StoreOnly></ProtectedLayout>} />
        <Route path="/products/add" element={<ProtectedLayout><StoreOnly><Products /></StoreOnly></ProtectedLayout>} />
        <Route path="/product-attrs" element={<ProtectedLayout><StoreOnly><ProductAttrs /></StoreOnly></ProtectedLayout>} />
        <Route path="/product-attrs/add" element={<ProtectedLayout><StoreOnly><ProductAttrs /></StoreOnly></ProtectedLayout>} />
        <Route path="/coupons" element={<ProtectedLayout><Coupons /></ProtectedLayout>} />
        <Route path="/coupons/add" element={<ProtectedLayout><Coupons /></ProtectedLayout>} />
        <Route path="/faqs" element={<ProtectedLayout><StoreOnly><Faqs /></StoreOnly></ProtectedLayout>} />
        <Route path="/faqs/add" element={<ProtectedLayout><StoreOnly><Faqs /></StoreOnly></ProtectedLayout>} />
        <Route path="/gallery" element={<ProtectedLayout><StoreOnly><Gallery /></StoreOnly></ProtectedLayout>} />
        <Route path="/gallery/add" element={<ProtectedLayout><StoreOnly><Gallery /></StoreOnly></ProtectedLayout>} />
        <Route path="/riders" element={<ProtectedLayout><StoreOnly><Riders /></StoreOnly></ProtectedLayout>} />
        <Route path="/riders/add" element={<ProtectedLayout><StoreOnly><Riders /></StoreOnly></ProtectedLayout>} />
        <Route path="/timeslots" element={<ProtectedLayout><StoreOnly><Timeslots /></StoreOnly></ProtectedLayout>} />
        <Route path="/timeslots/add" element={<ProtectedLayout><StoreOnly><Timeslots /></StoreOnly></ProtectedLayout>} />
        <Route path="/profile" element={<ProtectedLayout><StoreOnly><Profile /></StoreOnly></ProtectedLayout>} />

        {/* Orders (both roles) */}
        <Route path="/orders/all" element={<ProtectedLayout><Orders status="all" /></ProtectedLayout>} />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}

import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Image, FolderPlus, MapPin, ShoppingBag, CreditCard,
  FileText, Users, Package, Tag, Percent, HelpCircle, Camera, Truck,
  Clock, ShoppingCart, Settings, LogOut, ChevronRight, Shirt
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const adminMenu = [
  { section: 'General' },
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Banner', icon: Image, children: [
    { label: 'Add Banner', to: '/banners/add' },
    { label: 'List Banner', to: '/banners' },
  ]},
  { label: 'Category', icon: FolderPlus, children: [
    { label: 'Add Category', to: '/categories/add' },
    { label: 'List Category', to: '/categories' },
  ]},
  { section: 'Store Management' },

  { label: 'Store', icon: ShoppingBag, children: [
    { label: 'Add Store', to: '/stores/add' },
    { label: 'List Stores', to: '/stores' },
    { label: 'List Payout', to: '/payouts' },
  ]},
  { label: 'Payment Gateway', icon: CreditCard, to: '/payments' },
  { section: 'Page Management' },
  { label: 'Pages', icon: FileText, children: [
    { label: 'Add Page', to: '/pages/add' },
    { label: 'List Pages', to: '/pages' },
  ]},
  { section: 'User Management' },
  { label: 'User List', icon: Users, to: '/users' },
  { section: 'System' },
  { label: 'Settings', icon: Settings, to: '/settings' },
];

const storeMenu = [
  { section: 'General' },
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Category', icon: FolderPlus, children: [
    { label: 'Add Category', to: '/mcats/add' },
    { label: 'List Category', to: '/mcats' },
  ]},
  { label: 'Product', icon: Package, children: [
    { label: 'Add Product', to: '/products/add' },
    { label: 'List Product', to: '/products' },
  ]},
  { label: 'Product Attributes', icon: Tag, children: [
    { label: 'Add Attribute', to: '/product-attrs/add' },
    { label: 'List Attributes', to: '/product-attrs' },
  ]},
  { section: 'Coupon & FAQ' },
  { label: 'Coupon', icon: Percent, children: [
    { label: 'Add Coupon', to: '/coupons/add' },
    { label: 'List Coupon', to: '/coupons' },
  ]},
  { label: 'FAQ', icon: HelpCircle, children: [
    { label: 'Add FAQ', to: '/faqs/add' },
    { label: 'List FAQ', to: '/faqs' },
  ]},
  { label: 'Gallery', icon: Camera, children: [
    { label: 'Add Photo', to: '/gallery/add' },
    { label: 'List Gallery', to: '/gallery' },
  ]},
  { section: 'Rider & Timeslot' },
  { label: 'Rider', icon: Truck, children: [
    { label: 'Add Rider', to: '/riders/add' },
    { label: 'List Rider', to: '/riders' },
  ]},
  { label: 'Timeslot', icon: Clock, children: [
    { label: 'Add Timeslot', to: '/timeslots/add' },
    { label: 'List Timeslot', to: '/timeslots' },
  ]},
  { section: 'Orders' },
  { label: 'Order', icon: ShoppingCart, children: [
    { label: 'Pending Orders', to: '/orders/pending' },
    { label: 'Cancelled Orders', to: '/orders/cancelled' },
    { label: 'Completed Orders', to: '/orders/completed' },
  ]},
];

function MenuItem({ item }) {
  const location = useLocation();
  const [open, setOpen] = useState(() =>
    item.children?.some(c => location.pathname.startsWith(c.to.split('/add')[0]))
  );

  if (item.section) {
    return <div className="sidebar-section-title">{item.section}</div>;
  }

  if (!item.children) {
    return (
      <div className="sidebar-item">
        <NavLink to={item.to} className={({isActive}) => `sidebar-link${isActive ? ' active' : ''}`}>
          <item.icon size={16} />
          <span>{item.label}</span>
        </NavLink>
      </div>
    );
  }

  const isParentActive = item.children.some(c => location.pathname.startsWith(c.to.replace('/add', '')));

  return (
    <div className="sidebar-item">
      <button className={`sidebar-link${isParentActive ? ' active' : ''}`} onClick={() => setOpen(o => !o)}>
        <item.icon size={16} />
        <span>{item.label}</span>
        <ChevronRight size={13} className={`sidebar-arrow${open ? ' open' : ''}`} />
      </button>
      <div className={`sidebar-submenu${open ? ' open' : ''}`}>
        {item.children.map(c => (
          <NavLink
            key={c.to}
            to={c.to}
            className={({isActive}) => `sidebar-submenu-link${isActive ? ' active' : ''}`}
          >
            {c.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menu = user?.stype === 'mowner' ? adminMenu : storeMenu;
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('tbl_setting').select('webname, weblogo').limit(1).single();
      if (data) setSettings(data);
    })();
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        {settings?.weblogo ? (
          <img src={settings.weblogo} alt="logo" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
        ) : (
          <div className="sidebar-logo-icon">
            <Shirt size={18} color="white" />
          </div>
        )}
        <div>
          <div className="sidebar-logo-text">{settings?.webname || 'Budgetmamas'}</div>
          <div className="sidebar-logo-sub">Admin Panel v2.0</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {menu.map((item, i) => <MenuItem key={i} item={item} />)}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{(user?.name || 'A')[0].toUpperCase()}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name || 'Admin'}</div>
            <div className="sidebar-user-role">{user?.stype === 'mowner' ? 'Master Admin' : 'Store Owner'}</div>
          </div>
          <button className="sidebar-logout" onClick={handleLogout} title="Logout">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

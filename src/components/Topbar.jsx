import { Bell, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title }) {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">{title || 'Dashboard'}</span>
      </div>
      <div className="topbar-right">
        <span className={`topbar-badge ${user?.stype === 'mowner' ? 'badge-admin' : 'badge-store'}`}>
          {user?.stype === 'mowner' ? 'Master Admin' : 'Store Panel'}
        </span>
        <button className="btn btn-icon btn-outline" style={{padding:'8px'}}>
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}

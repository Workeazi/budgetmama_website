import { Bell, Sun, Moon, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';

export default function Topbar({ title }) {
  const { user } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('fl_theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('theme-light');
    } else {
      document.body.classList.remove('theme-light');
    }
    localStorage.setItem('fl_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button 
          className="btn btn-icon btn-outline mobile-menu-btn" 
          onClick={() => document.querySelector('.sidebar')?.classList.toggle('mobile-open')}
          style={{ padding: '8px', marginRight: '10px' }}
        >
          <Menu size={18} />
        </button>
        <span className="topbar-title">{title || 'Dashboard'}</span>
      </div>
      <div className="topbar-right">
        <span className={`topbar-badge ${user?.stype === 'mowner' ? 'badge-admin' : 'badge-store'}`}>
          {user?.stype === 'mowner' ? 'Master Admin' : 'Store Panel'}
        </span>
        <button className="btn btn-icon btn-outline" onClick={toggleTheme} style={{padding:'8px'}} title="Toggle Theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button className="btn btn-icon btn-outline" style={{padding:'8px'}}>
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}

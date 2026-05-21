import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Shield, Shirt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', stype: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.stype) { toast.error('Please select a login type'); return; }
    setLoading(true);
    try {
      await login(form.username, form.password, form.stype);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-orb login-bg-orb-1" />
      <div className="login-bg-orb login-bg-orb-2" />
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">
            <Shirt size={24} color="white" />
          </div>
        </div>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 800, marginBottom: 4 }}>
          Budgetmamas
        </h1>
        <p className="login-subtitle">Sign in to your admin account</p>

        <form className="login-form" onSubmit={handleSubmit} style={{ marginTop: 28 }}>
          <div className="form-group">
            <label className="form-label">Username / Email</label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-control"
                style={{ paddingLeft: 36 }}
                placeholder="Enter username"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-control"
                style={{ paddingLeft: 36 }}
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Login Type</label>
            <div style={{ position: 'relative' }}>
              <Shield size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 1 }} />
              <select
                className="form-control"
                style={{ paddingLeft: 36 }}
                value={form.stype}
                onChange={e => setForm(f => ({ ...f, stype: e.target.value }))}
                required
              >
                <option value="">Select Type</option>
                <option value="mowner">Master Admin</option>
                <option value="sowner">Store Panel</option>
              </select>
            </div>
          </div>

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

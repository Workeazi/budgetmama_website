// Profile page for Store User
import { useState, useEffect } from 'react';
import Topbar from '../../components/Topbar';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { Save, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('service_details').select('password').eq('id', user.id).single();
      if (data) setPassword(data.password);
    })();
  }, [user]);

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('service_details').update({ password }).eq('id', user.id);
    if (error) toast.error(error.message);
    else toast.success('Password updated successfully!');
    setSaving(false);
  };

  return (
    <>
      <Topbar title="Profile" />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">Store Profile</div>
            <div className="page-title-sub">Manage your store account</div>
          </div>
        </div>

        <form onSubmit={save}>
          <div className="card">
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserIcon size={16} style={{ color: 'var(--accent)' }} /> Security
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" value={user.email || ''} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-control" type="text" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Enter new password" />
              </div>
            </div>
          </div>
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" type="submit" disabled={saving || !password}>
              {saving ? <span className="spinner" /> : <><Save size={14} /> Update Password</>}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

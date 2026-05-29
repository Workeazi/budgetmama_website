// Settings page
import { useState, useEffect } from 'react';
import Topbar from '../../components/Topbar';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { Save, Settings as SettingsIcon } from 'lucide-react';
import ImageUpload from '../../components/ImageUpload';

export default function Settings() {
  const [form, setForm] = useState({
    webname: '', weblogo: '', currency: '', timezone: '',
    contact_email: '', contact_phone: '',
  });
  const [id, setId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('tbl_setting').select('*').limit(1).single();
      if (data) { setForm({ ...form, ...data }); setId(data.id); }
      setLoading(false);
    })();
  }, []);

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    const { error } = id
      ? await supabase.from('tbl_setting').update(form).eq('id', id)
      : await supabase.from('tbl_setting').insert(form);
    if (error) toast.error(error.message);
    else toast.success('Settings saved!');
    setSaving(false);
  };

  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <Topbar title="Settings" />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">Settings</div>
            <div className="page-title-sub">Configure your platform settings</div>
          </div>
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner" style={{ borderTopColor: 'var(--accent)' }} /></div>
        ) : (
          <form onSubmit={save}>
            <div className="card">
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                <SettingsIcon size={16} style={{ color: 'var(--accent)' }} /> General Settings
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Website Name</label>
                  <input className="form-control" value={form.webname || ''} onChange={s('webname')} placeholder="FastLaundry" />
                </div>
                <div className="form-group full">
                  <label className="form-label">Logo</label>
                  <ImageUpload value={form.weblogo || ''} onChange={val => setForm(f => ({ ...f, weblogo: val }))} folder="misc" />
                </div>
                <div className="form-group">
                  <label className="form-label">Currency Symbol</label>
                  <input className="form-control" value={form.currency || ''} onChange={s('currency')} placeholder="₹" />
                </div>
                <div className="form-group">
                  <label className="form-label">Timezone</label>
                  <select className="form-control" value={form.timezone || ''} onChange={s('timezone')}>
                    <option value="">Select Timezone</option>
                    {['Asia/Kolkata','UTC','America/New_York','America/Los_Angeles','Europe/London','Asia/Dubai','Asia/Riyadh'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input className="form-control" type="email" value={form.contact_email || ''} onChange={s('contact_email')} placeholder="admin@example.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input className="form-control" value={form.contact_phone || ''} onChange={s('contact_phone')} placeholder="+1..." />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? <span className="spinner" /> : <><Save size={14} /> Save Settings</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

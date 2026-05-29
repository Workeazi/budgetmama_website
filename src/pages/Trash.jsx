import { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import { supabase } from '../lib/supabase';
import { Trash2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmModal } from '../components/Modal';

const FIFTEEN_DAYS = 15 * 24 * 60 * 60 * 1000;

export default function Trash() {
  const [trashedItems, setTrashedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionItem, setActionItem] = useState(null); // { id, table, action: 'restore' | 'delete' }
  const [processing, setProcessing] = useState(false);

  const fetchTrash = async () => {
    setLoading(true);
    try {
      const stored = JSON.parse(localStorage.getItem('admin_trash') || '[]');
      const now = Date.now();
      
      const validTrash = [];
      const expiredTrash = [];

      // Separate expired (15 days old)
      for (const item of stored) {
        if (now - item.deleted_at >= FIFTEEN_DAYS) {
          expiredTrash.push(item);
        } else {
          validTrash.push(item);
        }
      }

      // Auto-delete expired items permanently
      if (expiredTrash.length > 0) {
        for (const item of expiredTrash) {
          await supabase.from(item.table).delete().eq('id', item.id);
        }
        localStorage.setItem('admin_trash', JSON.stringify(validTrash));
      }

      // Fetch details for valid items to show in UI
      const displayItems = [];
      for (const item of validTrash) {
        const { data } = await supabase.from(item.table).select('*').eq('id', item.id).single();
        if (data) {
          // Find a sensible title (title, name, or just ID)
          const itemName = data.title || data.name || data.question || `Item #${data.id}`;
          displayItems.push({
            ...item,
            name: itemName,
            daysLeft: Math.ceil((FIFTEEN_DAYS - (now - item.deleted_at)) / (1000 * 60 * 60 * 24))
          });
        }
      }
      
      setTrashedItems(displayItems);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load trash');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleAction = async () => {
    setProcessing(true);
    try {
      const { id, table, action } = actionItem;
      if (action === 'restore') {
        const { error } = await supabase.from(table).update({ status: 1 }).eq('id', id);
        if (error) throw error;
        toast.success('Item restored successfully!');
      } else {
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (error) throw error;
        toast.success('Item permanently deleted!');
      }

      // Remove from localStorage
      const stored = JSON.parse(localStorage.getItem('admin_trash') || '[]');
      const updated = stored.filter(i => !(i.id === id && i.table === table));
      localStorage.setItem('admin_trash', JSON.stringify(updated));

      setActionItem(null);
      fetchTrash();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <Topbar title="Recycle Bin" />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">Recycle Bin</div>
            <div className="page-title-sub">Items here will be permanently deleted after 15 days.</div>
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div className="page-loader" style={{ minHeight: 200 }}>
              <div className="spinner" style={{ width: 40, height: 40, borderTopColor: 'var(--accent)' }} />
            </div>
          ) : trashedItems.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              <Trash2 size={40} style={{ margin: '0 auto 15px', opacity: 0.3 }} />
              <div>The recycle bin is empty.</div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Table/Module</th>
                    <th>Item Name / ID</th>
                    <th>Time Remaining</th>
                    <th style={{ width: 200, textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trashedItems.map((item, i) => (
                    <tr key={i}>
                      <td style={{ textTransform: 'capitalize' }}>{item.table.replace('tbl_', '')}</td>
                      <td style={{ fontWeight: 500 }}>{item.name}</td>
                      <td>
                        <span className={`badge ${item.daysLeft <= 3 ? 'badge-inactive' : 'badge-primary'}`}>
                          {item.daysLeft} days left
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-outline btn-sm" 
                            style={{ color: 'var(--success)', borderColor: 'var(--success)' }}
                            onClick={() => setActionItem({ ...item, action: 'restore' })}
                          >
                            <RefreshCw size={14} /> Restore
                          </button>
                          <button 
                            className="btn btn-outline btn-sm" 
                            style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                            onClick={() => setActionItem({ ...item, action: 'delete' })}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {actionItem && (
          <ConfirmModal
            message={actionItem.action === 'restore' 
              ? `Are you sure you want to restore "${actionItem.name}"?` 
              : `Are you sure you want to PERMANENTLY delete "${actionItem.name}"? This cannot be undone.`}
            confirmText={actionItem.action === 'restore' ? 'Restore' : 'Delete Permanently'}
            confirmClass={actionItem.action === 'restore' ? 'btn-success' : 'btn-danger'}
            onConfirm={handleAction}
            onCancel={() => setActionItem(null)}
            loading={processing}
          />
        )}
      </div>
    </>
  );
}

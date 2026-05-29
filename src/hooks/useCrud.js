import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function useCrud(table, options = {}) {
  const { filter, orderBy = 'id', ascending = false, select = '*' } = options;
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      let q = supabase.from(table).select(select).order(orderBy, { ascending });
      if (filter) {
        Object.entries(filter).forEach(([k, v]) => { q = q.eq(k, v); });
      }
      const { data: rows, error } = await q;
      if (error) throw error;
      
      // Filter out trashed items (status = -1) in frontend to avoid breaking tables without status column
      const activeRows = (rows ?? []).filter(r => String(r.status) !== '-1');
      setData(activeRows);
    } catch (e) {
      toast.error('Failed to load data: ' + e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [table, JSON.stringify(filter), orderBy, ascending]);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (payload) => {
    const { data, error } = await supabase.from(table).insert(payload).select();
    if (error) { toast.error(error.message); return false; }
    
    if (table === 'tbl_rider' && data && data[0]) {
      try {
        await supabase.from('rider_locations').insert({
          rider_id: data[0].id,
          latitude: 0,
          longitude: 0,
          location: 'Unknown',
          rider_status: 'free'
        });
      } catch (err) {
        console.error('Failed to init rider location', err);
      }
    }

    toast.success('Created successfully');
    fetch();
    return true;
  };

  const update = async (id, payload) => {
    const { error } = await supabase.from(table).update(payload).eq('id', id);
    if (error) { toast.error(error.message); return false; }
    toast.success('Updated successfully');
    fetch();
    return true;
  };

  const remove = async (id) => {
    // If store owner, force hard delete
    if (user?.stype === 'sowner') {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) { toast.error(error.message); return false; }
      toast.success('Deleted successfully');
      fetch();
      return true;
    }

    // Admin: Attempt soft delete first by setting status to -1
    const { error: softError } = await supabase.from(table).update({ status: -1 }).eq('id', id);
    
    if (softError) {
      // If table doesn't have a status column (or other error), fallback to hard delete
      const { error: hardError } = await supabase.from(table).delete().eq('id', id);
      if (hardError) { toast.error(hardError.message); return false; }
    } else {
      // Store in localStorage for 15-day tracking
      try {
        const trash = JSON.parse(localStorage.getItem('admin_trash') || '[]');
        trash.push({ id, table, deleted_at: Date.now() });
        localStorage.setItem('admin_trash', JSON.stringify(trash));
      } catch (e) {
        console.error('Failed to save to trash storage', e);
      }
    }
    
    toast.success(softError ? 'Deleted successfully' : 'Moved to Trash (15 days)');
    fetch();
    return true;
  };

  return { data, loading, refetch: fetch, create, update, remove };
}

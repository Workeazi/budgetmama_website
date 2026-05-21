import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export function useCrud(table, options = {}) {
  const { filter, orderBy = 'id', ascending = false, select = '*' } = options;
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
      setData(rows ?? []);
    } catch (e) {
      toast.error('Failed to load data: ' + e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [table, JSON.stringify(filter), orderBy, ascending]);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (payload) => {
    const { error } = await supabase.from(table).insert(payload);
    if (error) { toast.error(error.message); return false; }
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
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { toast.error(error.message); return false; }
    toast.success('Deleted successfully');
    fetch();
    return true;
  };

  return { data, loading, refetch: fetch, create, update, remove };
}

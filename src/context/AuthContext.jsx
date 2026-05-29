import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('fl_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { sessionStorage.removeItem('fl_user'); }
    }
    setLoading(false);
  }, []);

  const login = async (username, password, stype) => {
    if (stype === 'mowner') {
      // Master admin check from admin table
      const { data, error } = await supabase
        .from('admin')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .limit(1);
      if (error || !data?.length) throw new Error('Invalid credentials');
      const u = { id: data[0].id, name: data[0].name || 'Admin', email: username, stype: 'mowner', store: null };
      setUser(u);
      sessionStorage.setItem('fl_user', JSON.stringify(u));
      return u;
    } else {
      // Store owner check from service_details
      const { data, error } = await supabase
        .from('service_details')
        .select('*')
        .eq('email', username)
        .eq('password', password)
        .limit(1);
      if (error || !data?.length) throw new Error('Invalid credentials');
      const u = { id: data[0].id, name: data[0].title, email: username, stype: 'sowner', store: data[0] };
      setUser(u);
      sessionStorage.setItem('fl_user', JSON.stringify(u));
      return u;
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('fl_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

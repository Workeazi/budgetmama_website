// User List (read-only)
import CrudPage from '../../components/CrudPage';

const columns = [
  { key: 'id', label: 'ID', render: v => v ? String(v).slice(0, 8) + '...' : '—' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'created_at', label: 'Joined', render: v => v ? new Date(v).toLocaleDateString() : '—' },
  { key: 'role', label: 'Role', render: v => <span className="badge badge-active" style={{ textTransform: 'capitalize' }}>{v === 'admin' ? 'Customer' : (v || 'Customer')}</span> },
];

export default function Users() {
  return (
    <CrudPage
      title="Users"
      subtitle="Manage registered app users"
      table="users"
      columns={columns}
      searchKeys={['name', 'email', 'phone']}
      canCreate={false}
      canEdit={false}
    />
  );
}

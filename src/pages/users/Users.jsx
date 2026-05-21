// User List (read-only)
import CrudPage from '../../components/CrudPage';

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Phone' },
  { key: 'registartion_date', label: 'Joined', render: v => v ? new Date(v).toLocaleDateString() : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Users() {
  return (
    <CrudPage
      title="Users"
      subtitle="Manage registered app users"
      table="tbl_user"
      columns={columns}
      searchKeys={['name', 'email', 'mobile']}
      canCreate={false}
      canEdit={false}
    />
  );
}

// CMS Pages CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';

function PageForm({ initial, onSubmit, loading, onCancel }) {
  const [form, setForm] = useState({ title: '', description: '', status: '1', ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Title</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Page title" required />
        </div>
        <div className="form-group full">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={s('status')}>
            <option value="1">Published</option>
            <option value="0">Draft</option>
          </select>
        </div>
        <div className="form-group full">
          <label className="form-label">Description (Content)</label>
          <textarea className="form-control" rows={6} value={form.description} onChange={s('description')} placeholder="Page content..." />
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Save'}
        </button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Title' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Published' : 'Draft'}</span> },
];

export default function Pages() {
  return (
    <CrudPage
      title="Pages"
      subtitle="Manage CMS pages"
      table="tbl_page"
      columns={columns}
      searchKeys={['title']}
      FormComponent={PageForm}
    />
  );
}

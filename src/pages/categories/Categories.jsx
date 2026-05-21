// Master Admin Categories (tbl_category)
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import ImageUpload from '../../components/ImageUpload';

function CategoryForm({ initial, onSubmit, loading, onCancel }) {
  const [form, setForm] = useState({ title: '', img: '', cover: '', status: '1', ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Category Title</label>
          <input className="form-control" value={form.title} onChange={s('title')} placeholder="Category title" required />
        </div>
        <div className="form-group full">
          <label className="form-label">Small Icon</label>
          <ImageUpload value={form.img} onChange={val => setForm(f => ({ ...f, img: val }))} folder="categories" />
        </div>
        <div className="form-group full">
          <label className="form-label">Cover Image</label>
          <ImageUpload value={form.cover} onChange={val => setForm(f => ({ ...f, cover: val }))} folder="categories" />
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status} onChange={s('status')}>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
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
  { key: 'img', label: 'Icon', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="category" /> : '—' },
  { key: 'cover', label: 'Cover', render: v => v ? <img src={v.startsWith('http') || v.startsWith('/') ? v : `/${v}`} className="table-img" alt="cover" /> : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Categories() {
  return (
    <CrudPage
      title="Categories"
      subtitle="Manage service categories"
      table="tbl_category"
      columns={columns}
      searchKeys={['title']}
      FormComponent={CategoryForm}
    />
  );
}

// Gallery CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function GalleryForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ image: '', status: '1', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Upload Photo</label>
          <input className="form-control" type="file" accept="image/*" required={!form.image} onChange={(e) => {
            const file = e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onloadend = () => {
                setForm(f => ({ ...f, image: reader.result }));
              };
              reader.readAsDataURL(file);
            }
          }} />
        </div>
        {form.image && (
          <div className="form-group full">
            <label className="form-label">Preview</label>
            <img src={form.image} alt="preview" style={{ maxHeight: 160, borderRadius: 10, objectFit: 'contain' }} />
          </div>
        )}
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
  { key: 'image', label: 'Photo', render: v => v ? <img src={v.length > 200 ? v : (v.startsWith('http') || v.startsWith('/') ? v : `/${v}`)} className="table-img" alt="gallery" /> : '—' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
  { key: 'created_at', label: 'Added', render: v => v ? new Date(v).toLocaleDateString() : '—' },
];

export default function Gallery() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <GalleryForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="Gallery"
      subtitle="Manage store photo gallery"
      table="tbl_gallery"
      columns={columns}
      searchKeys={[]}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

// Gallery CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function GalleryForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ photo: '', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Photo URL</label>
          <input className="form-control" value={form.photo} onChange={s('photo')} placeholder="https://..." required />
        </div>
        {form.photo && (
          <div className="form-group full">
            <label className="form-label">Preview</label>
            <img src={form.photo} alt="preview" style={{ maxHeight: 160, borderRadius: 10, objectFit: 'cover' }} />
          </div>
        )}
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
  { key: 'photo', label: 'Photo', render: v => v ? <img src={v} className="table-img" alt="gallery" /> : '—' },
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
      table="tbl_photo"
      columns={columns}
      searchKeys={[]}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

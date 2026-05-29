// FAQs CRUD
import { useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';

function FaqForm({ initial, onSubmit, loading, onCancel, storeId }) {
  const [form, setForm] = useState({ question: '', answer: '', status: '1', store_id: storeId, ...initial });
  const s = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, store_id: storeId }); }}>
      <div className="form-grid">
        <div className="form-group full">
          <label className="form-label">Question</label>
          <input className="form-control" value={form.question} onChange={s('question')} placeholder="What is..." required />
        </div>
        <div className="form-group full">
          <label className="form-label">Answer</label>
          <textarea className="form-control" rows={4} value={form.answer} onChange={s('answer')} placeholder="Answer..." required />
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
  { key: 'question', label: 'Question', render: v => v?.length > 60 ? v.slice(0, 60) + '...' : v },
  { key: 'answer', label: 'Answer', render: v => v?.length > 80 ? v.slice(0, 80) + '...' : v },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${v == 1 ? 'badge-active' : 'badge-inactive'}`}>{v == 1 ? 'Active' : 'Inactive'}</span> },
];

export default function Faqs() {
  const { user } = useAuth();
  const storeId = user?.id;
  const FormWithStore = (props) => <FaqForm {...props} storeId={storeId} />;
  return (
    <CrudPage
      title="FAQs"
      subtitle="Manage frequently asked questions"
      table="tbl_faq"
      columns={columns}
      searchKeys={['question']}
      FormComponent={FormWithStore}
      crudOptions={{ filter: { store_id: storeId } }}
    />
  );
}

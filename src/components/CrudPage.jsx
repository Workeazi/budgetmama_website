import { useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal, { ConfirmModal } from '../components/Modal';
import Topbar from '../components/Topbar';
import { useCrud } from '../hooks/useCrud';

/**
 * Generic CRUD page.
 * Props:
 *  - title, subtitle
 *  - table: supabase table name
 *  - columns: [{key, label, render?}]
 *  - searchKeys: string[]
 *  - FormComponent: React component rendered inside modal, receives {initial, onSubmit, loading}
 *  - crudOptions: passed to useCrud (filter, orderBy, etc.)
 *  - canCreate / canEdit / canDelete (defaults true)
 */
export default function CrudPage({
  title, subtitle, table, columns, searchKeys = [],
  FormComponent, crudOptions = {},
  canCreate = true, canEdit = true, canDelete = true,
  extraActions,
}) {
  const { data, loading, create, update, remove } = useCrud(table, crudOptions);
  const [modal, setModal] = useState(null); // 'add' | 'edit'
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    const ok = editing ? await update(editing.id, payload) : await create(payload);
    setSubmitting(false);
    if (ok) setModal(null);
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    await remove(deleting.id);
    setDeleteLoading(false);
    setDeleting(null);
  };

  return (
    <>
      <Topbar title={title} />
      <div className="page-body fade-in">
        <div className="page-header">
          <div className="page-header-left">
            <div className="page-title-main">{title}</div>
            {subtitle && <div className="page-title-sub">{subtitle}</div>}
          </div>
          {canCreate && FormComponent && (
            <button className="btn btn-primary" onClick={() => { setEditing(null); setModal('add'); }}>
              <Plus size={15} /> Add New
            </button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          searchKeys={searchKeys}
          onEdit={canEdit && FormComponent ? row => { setEditing(row); setModal('edit'); } : null}
          onDelete={canDelete ? row => setDeleting(row) : null}
          actions={extraActions}
        />

        {modal && FormComponent && (
          <Modal
            title={modal === 'add' ? `Add ${title}` : `Edit ${title}`}
            onClose={() => setModal(null)}
          >
            <FormComponent
              initial={editing}
              onSubmit={handleSubmit}
              loading={submitting}
              onCancel={() => setModal(null)}
            />
          </Modal>
        )}

        {deleting && (
          <ConfirmModal
            message={`Delete this ${title.toLowerCase()} record?`}
            onConfirm={handleDelete}
            onCancel={() => setDeleting(null)}
            loading={deleteLoading}
          />
        )}
      </div>
    </>
  );
}

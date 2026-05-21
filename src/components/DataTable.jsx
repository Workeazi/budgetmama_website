import { useState } from 'react';
import { Search, Trash2, Edit2, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 10;

export default function DataTable({
  columns, data = [], loading,
  onEdit, onDelete, onView,
  actions,
  searchKeys = []
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = query
    ? data.filter(row =>
        searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(query.toLowerCase()))
      )
    : data;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="table-wrapper fade-in">
      <div className="table-toolbar">
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </div>
        {searchKeys.length > 0 && (
          <div className="table-search">
            <Search size={14} />
            <input
              placeholder="Search..."
              value={query}
              onChange={e => { setQuery(e.target.value); setPage(1); }}
            />
          </div>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '44px' }}>#</th>
              {columns.map(c => <th key={c.key}>{c.label}</th>)}
              {(onEdit || onDelete || onView || actions) && <th style={{ width: '120px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length + 2} className="table-empty">
                <div className="page-loader"><div className="spinner" style={{borderTopColor:'var(--accent)'}} /></div>
              </td></tr>
            ) : paginated.length === 0 ? (
              <tr><td colSpan={columns.length + 2} className="table-empty">
                <Search size={32} style={{ margin: '0 auto 10px', opacity: 0.3 }} />
                <div>No records found</div>
              </td></tr>
            ) : paginated.map((row, i) => (
              <tr key={row.id ?? i}>
                <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                  {(currentPage - 1) * PAGE_SIZE + i + 1}
                </td>
                {columns.map(c => (
                  <td key={c.key}>
                    {c.render ? c.render(row[c.key], row) : (row[c.key] ?? '—')}
                  </td>
                ))}
                {(onEdit || onDelete || onView || actions) && (
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {onView && (
                        <button className="btn btn-sm btn-outline btn-icon" onClick={() => onView(row)} title="View">
                          <Eye size={13} />
                        </button>
                      )}
                      {onEdit && (
                        <button className="btn btn-sm btn-outline btn-icon" onClick={() => onEdit(row)} title="Edit">
                          <Edit2 size={13} />
                        </button>
                      )}
                      {onDelete && (
                        <button className="btn btn-sm btn-danger btn-icon" onClick={() => onDelete(row)} title="Delete">
                          <Trash2 size={13} />
                        </button>
                      )}
                      {actions && actions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="table-pagination">
          <span>Page {currentPage} of {totalPages}</span>
          <div className="table-pagination-btns">
            <button disabled={currentPage === 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i;
              return p <= totalPages ? (
                <button key={p} className={currentPage === p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
              ) : null;
            })}
            <button disabled={currentPage === totalPages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

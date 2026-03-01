import { useState, useMemo } from 'react';

const TYPE_COLORS = {
  book: 'bg-blue-100 text-blue-800',
  article: 'bg-green-100 text-green-800',
  chapter: 'bg-purple-100 text-purple-800',
  conference: 'bg-orange-100 text-orange-800',
};

const TYPE_LABELS = {
  book: 'Book',
  article: 'Article',
  chapter: 'Chapter',
  conference: 'Conference',
};

const PAGE_SIZE = 25;

export default function ResultsList({
  entries,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onSelect,
  authed,
  onEdit,
  onDelete,
}) {
  const [page, setPage] = useState(0);

  // Reset page when entries change
  const pageCount = Math.ceil(entries.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(0, pageCount - 1));
  const pagedEntries = useMemo(
    () => entries.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE),
    [entries, currentPage]
  );

  if (entries.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-500">No entries match your current filters.</p>
        <p className="text-sm text-gray-400 mt-1">Try adjusting your search or clearing some filters.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Select all */}
      <div className="flex items-center gap-3 mb-3">
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
          <input
            type="checkbox"
            checked={selectedIds.size === entries.length && entries.length > 0}
            onChange={onToggleSelectAll}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          Select all ({entries.length})
        </label>
        {selectedIds.size > 0 && (
          <span className="text-xs text-primary-600 font-medium">
            {selectedIds.size} selected
          </span>
        )}
      </div>

      {/* Entry cards */}
      <div className="space-y-2" role="list" aria-label="Bibliography entries">
        {pagedEntries.map((entry) => (
          <div
            key={entry.id}
            role="listitem"
            className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all"
          >
            <div className="flex items-start gap-3 p-4">
              <input
                type="checkbox"
                checked={selectedIds.has(entry.id)}
                onChange={() => onToggleSelect(entry.id)}
                className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500 shrink-0"
                aria-label={`Select ${entry.title}`}
              />

              <button
                className="flex-1 min-w-0 text-left"
                onClick={() => onSelect(entry)}
                aria-label={`View details for ${entry.title}`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${TYPE_COLORS[entry.type] || 'bg-gray-100 text-gray-700'}`}>
                    {TYPE_LABELS[entry.type] || entry.type}
                  </span>
                  {entry.year && (
                    <span className="text-xs text-gray-500">{entry.year}</span>
                  )}
                  {entry.language && (
                    <span className="text-xs text-gray-400">{entry.language}</span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">
                  {entry.title}
                </h3>
                {entry.author && entry.author.length > 0 && (
                  <p className="text-sm text-gray-600 mt-0.5 truncate">
                    {entry.author.join('; ')}
                  </p>
                )}
                {entry.journal && (
                  <p className="text-xs text-gray-500 mt-0.5 italic truncate">{entry.journal}</p>
                )}
                {entry.booktitle && !entry.journal && (
                  <p className="text-xs text-gray-500 mt-0.5 italic truncate">In: {entry.booktitle}</p>
                )}
              </button>

              {authed && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(entry); }}
                    className="p-1.5 text-gray-400 hover:text-primary-600 rounded-md hover:bg-primary-50 transition-colors"
                    aria-label={`Edit ${entry.title}`}
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete "${entry.title}"?`)) {
                        onDelete(entry.id);
                      }
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                    aria-label={`Delete ${entry.title}`}
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <nav className="flex items-center justify-center gap-2 mt-6" aria-label="Pagination">
          <button
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 0}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600 px-3">
            Page {currentPage + 1} of {pageCount}
          </span>
          <button
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= pageCount - 1}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}

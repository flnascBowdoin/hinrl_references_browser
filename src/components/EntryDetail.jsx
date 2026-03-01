import { formatChicago, formatMLA } from '../utils/citation.js';

const TYPE_LABELS = {
  book: 'Book / Monograph',
  article: 'Journal Article',
  chapter: 'Book Chapter',
  conference: 'Conference Paper',
};

function Field({ label, value }) {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;
  const display = Array.isArray(value) ? value.join('; ') : value;
  return (
    <div className="py-2 border-b border-gray-100 last:border-0">
      <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-900 whitespace-pre-wrap">{display}</dd>
    </div>
  );
}

export default function EntryDetail({ entry, onClose, authed, onEdit, onDelete }) {
  const chicago = formatChicago(entry);
  const mla = formatMLA(entry);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-lg font-bold text-gray-900 leading-snug">{entry.title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {(entry.author || []).join('; ')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <dl className="space-y-0">
            <Field label="Type" value={TYPE_LABELS[entry.type] || entry.type} />
            <Field label="Year" value={entry.year} />
            <Field label="Language" value={entry.language} />
            <Field label="Journal" value={entry.journal} />
            <Field label="Volume" value={entry.volume} />
            <Field label="Issue" value={entry.issue} />
            <Field label="Pages" value={entry.pages} />
            <Field label="Publisher" value={entry.publisher} />
            <Field label="Place" value={entry.place} />
            <Field label="Edition" value={entry.edition} />
            <Field label="Book Title" value={entry.booktitle} />
            <Field label="Editor(s)" value={entry.editor} />
            <Field label="Conference" value={entry.conference} />
            <Field label="Keywords" value={entry.keywords} />
            <Field label="Abstract" value={entry.abstract} />
            {entry.doi && (
              <div className="py-2 border-b border-gray-100">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">DOI</dt>
                <dd className="mt-0.5 text-sm">
                  <a
                    href={`https://doi.org/${entry.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 underline"
                  >
                    {entry.doi}
                  </a>
                </dd>
              </div>
            )}
            {entry.url && (
              <div className="py-2 border-b border-gray-100">
                <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider">URL</dt>
                <dd className="mt-0.5 text-sm">
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 underline break-all"
                  >
                    {entry.url}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {/* Citation previews */}
          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Formatted Citations</h3>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-400 mb-1">Chicago</p>
              <p className="text-sm text-gray-800 leading-relaxed">{chicago}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-400 mb-1">MLA</p>
              <p className="text-sm text-gray-800 leading-relaxed">{mla}</p>
            </div>
          </div>
        </div>

        {/* Footer with actions */}
        {authed && (
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
            <button
              onClick={() => onEdit()}
              className="px-4 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Delete "${entry.title}"?`)) {
                  onDelete(entry.id);
                }
              }}
              className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

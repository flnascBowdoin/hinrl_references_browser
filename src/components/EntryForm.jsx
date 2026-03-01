import { useState } from 'react';

const TYPES = [
  { value: 'book', label: 'Book / Monograph' },
  { value: 'article', label: 'Journal Article' },
  { value: 'chapter', label: 'Book Chapter' },
  { value: 'conference', label: 'Conference Paper' },
];

const TYPE_FIELDS = {
  book: ['publisher', 'place', 'edition'],
  article: ['journal', 'volume', 'issue', 'pages'],
  chapter: ['booktitle', 'editor', 'publisher', 'place', 'pages'],
  conference: ['conference', 'editor', 'pages'],
};

function arrayToText(arr) {
  return (arr || []).join('; ');
}

function textToArray(text) {
  return text
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

function keywordsToText(arr) {
  return (arr || []).join(', ');
}

function textToKeywords(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function EntryForm({ entry, onSave, onCancel }) {
  const isEdit = !!entry;
  const [form, setForm] = useState({
    type: entry?.type || 'book',
    title: entry?.title || '',
    authorText: arrayToText(entry?.author),
    year: entry?.year || '',
    language: entry?.language || '',
    keywordsText: keywordsToText(entry?.keywords),
    abstract: entry?.abstract || '',
    doi: entry?.doi || '',
    url: entry?.url || '',
    publisher: entry?.publisher || '',
    place: entry?.place || '',
    journal: entry?.journal || '',
    volume: entry?.volume || '',
    issue: entry?.issue || '',
    pages: entry?.pages || '',
    editorText: arrayToText(entry?.editor),
    booktitle: entry?.booktitle || '',
    conference: entry?.conference || '',
    edition: entry?.edition || '',
  });
  const [errors, setErrors] = useState({});

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const visibleFields = TYPE_FIELDS[form.type] || [];

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.authorText.trim()) errs.authorText = 'At least one author is required';
    if (form.type === 'article' && !form.journal.trim()) errs.journal = 'Journal is required for articles';
    if (form.type === 'chapter' && !form.booktitle.trim()) errs.booktitle = 'Book title is required for chapters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const result = {
      ...(entry || {}),
      type: form.type,
      title: form.title.trim(),
      author: textToArray(form.authorText),
      year: form.year ? Number(form.year) : null,
      language: form.language.trim(),
      keywords: textToKeywords(form.keywordsText),
      abstract: form.abstract.trim(),
      doi: form.doi.trim(),
      url: form.url.trim(),
      publisher: form.publisher.trim(),
      place: form.place.trim(),
      journal: form.journal.trim(),
      volume: form.volume.trim(),
      issue: form.issue.trim(),
      pages: form.pages.trim(),
      editor: textToArray(form.editorText),
      booktitle: form.booktitle.trim(),
      conference: form.conference.trim(),
      edition: form.edition.trim(),
    };

    // Remove empty fields
    for (const key of Object.keys(result)) {
      if (key === 'id' || key === 'type') continue;
      const val = result[key];
      if (val === '' || val === null || (Array.isArray(val) && val.length === 0)) {
        delete result[key];
      }
    }

    onSave(result);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 overflow-y-auto"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit entry' : 'Add new entry'}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            {isEdit ? 'Edit Entry' : 'Add New Entry'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type */}
          <div>
            <label htmlFor="form-type" className="block text-sm font-medium text-gray-700 mb-1">
              Reference Type <span className="text-red-500">*</span>
            </label>
            <select
              id="form-type"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500"
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="form-title" className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="form-title"
              type="text"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${errors.title ? 'border-red-400' : 'border-gray-300'}`}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          {/* Author */}
          <div>
            <label htmlFor="form-author" className="block text-sm font-medium text-gray-700 mb-1">
              Author(s) <span className="text-red-500">*</span>
              <span className="font-normal text-gray-400 ml-1">(semicolon-separated, Last, First)</span>
            </label>
            <input
              id="form-author"
              type="text"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${errors.authorText ? 'border-red-400' : 'border-gray-300'}`}
              placeholder="Last, First; Last, First"
              value={form.authorText}
              onChange={(e) => update('authorText', e.target.value)}
            />
            {errors.authorText && <p className="mt-1 text-sm text-red-600">{errors.authorText}</p>}
          </div>

          {/* Year */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="form-year" className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <input
                id="form-year"
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                value={form.year}
                onChange={(e) => update('year', e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="form-language" className="block text-sm font-medium text-gray-700 mb-1">Language</label>
              <input
                id="form-language"
                type="text"
                placeholder="e.g. en: English"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                value={form.language}
                onChange={(e) => update('language', e.target.value)}
              />
            </div>
          </div>

          {/* Conditional fields based on type */}
          {visibleFields.includes('journal') && (
            <div>
              <label htmlFor="form-journal" className="block text-sm font-medium text-gray-700 mb-1">
                Journal {form.type === 'article' && <span className="text-red-500">*</span>}
              </label>
              <input
                id="form-journal"
                type="text"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${errors.journal ? 'border-red-400' : 'border-gray-300'}`}
                value={form.journal}
                onChange={(e) => update('journal', e.target.value)}
              />
              {errors.journal && <p className="mt-1 text-sm text-red-600">{errors.journal}</p>}
            </div>
          )}

          {(visibleFields.includes('volume') || visibleFields.includes('issue')) && (
            <div className="grid grid-cols-3 gap-4">
              {visibleFields.includes('volume') && (
                <div>
                  <label htmlFor="form-volume" className="block text-sm font-medium text-gray-700 mb-1">Volume</label>
                  <input id="form-volume" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.volume} onChange={(e) => update('volume', e.target.value)} />
                </div>
              )}
              {visibleFields.includes('issue') && (
                <div>
                  <label htmlFor="form-issue" className="block text-sm font-medium text-gray-700 mb-1">Issue</label>
                  <input id="form-issue" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.issue} onChange={(e) => update('issue', e.target.value)} />
                </div>
              )}
              {visibleFields.includes('pages') && (
                <div>
                  <label htmlFor="form-pages" className="block text-sm font-medium text-gray-700 mb-1">Pages</label>
                  <input id="form-pages" type="text" placeholder="e.g. 123-145" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.pages} onChange={(e) => update('pages', e.target.value)} />
                </div>
              )}
            </div>
          )}

          {visibleFields.includes('pages') && !visibleFields.includes('volume') && (
            <div>
              <label htmlFor="form-pages-solo" className="block text-sm font-medium text-gray-700 mb-1">Pages</label>
              <input id="form-pages-solo" type="text" placeholder="e.g. 123-145" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.pages} onChange={(e) => update('pages', e.target.value)} />
            </div>
          )}

          {visibleFields.includes('booktitle') && (
            <div>
              <label htmlFor="form-booktitle" className="block text-sm font-medium text-gray-700 mb-1">
                Book Title {form.type === 'chapter' && <span className="text-red-500">*</span>}
              </label>
              <input
                id="form-booktitle"
                type="text"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${errors.booktitle ? 'border-red-400' : 'border-gray-300'}`}
                value={form.booktitle}
                onChange={(e) => update('booktitle', e.target.value)}
              />
              {errors.booktitle && <p className="mt-1 text-sm text-red-600">{errors.booktitle}</p>}
            </div>
          )}

          {visibleFields.includes('editor') && (
            <div>
              <label htmlFor="form-editor" className="block text-sm font-medium text-gray-700 mb-1">
                Editor(s) <span className="font-normal text-gray-400 ml-1">(semicolon-separated)</span>
              </label>
              <input id="form-editor" type="text" placeholder="Last, First; Last, First" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.editorText} onChange={(e) => update('editorText', e.target.value)} />
            </div>
          )}

          {visibleFields.includes('conference') && (
            <div>
              <label htmlFor="form-conference" className="block text-sm font-medium text-gray-700 mb-1">Conference Name</label>
              <input id="form-conference" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.conference} onChange={(e) => update('conference', e.target.value)} />
            </div>
          )}

          {visibleFields.includes('publisher') && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="form-publisher" className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
                <input id="form-publisher" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.publisher} onChange={(e) => update('publisher', e.target.value)} />
              </div>
              {visibleFields.includes('place') && (
                <div>
                  <label htmlFor="form-place" className="block text-sm font-medium text-gray-700 mb-1">Place</label>
                  <input id="form-place" type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.place} onChange={(e) => update('place', e.target.value)} />
                </div>
              )}
            </div>
          )}

          {visibleFields.includes('edition') && (
            <div>
              <label htmlFor="form-edition" className="block text-sm font-medium text-gray-700 mb-1">Edition</label>
              <input id="form-edition" type="text" placeholder="e.g. 2nd" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.edition} onChange={(e) => update('edition', e.target.value)} />
            </div>
          )}

          {/* Common optional fields */}
          <div>
            <label htmlFor="form-keywords" className="block text-sm font-medium text-gray-700 mb-1">
              Keywords <span className="font-normal text-gray-400 ml-1">(comma-separated)</span>
            </label>
            <input id="form-keywords" type="text" placeholder="hermeneutics, philosophy, ethics" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.keywordsText} onChange={(e) => update('keywordsText', e.target.value)} />
          </div>

          <div>
            <label htmlFor="form-abstract" className="block text-sm font-medium text-gray-700 mb-1">Abstract</label>
            <textarea id="form-abstract" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 resize-y" value={form.abstract} onChange={(e) => update('abstract', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="form-doi" className="block text-sm font-medium text-gray-700 mb-1">DOI</label>
              <input id="form-doi" type="text" placeholder="10.xxxx/xxxx" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.doi} onChange={(e) => update('doi', e.target.value)} />
            </div>
            <div>
              <label htmlFor="form-url" className="block text-sm font-medium text-gray-700 mb-1">URL</label>
              <input id="form-url" type="url" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500" value={form.url} onChange={(e) => update('url', e.target.value)} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              {isEdit ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

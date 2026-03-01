import { useState, useMemo } from 'react';

const TYPE_LABELS = {
  book: 'Book / Monograph',
  article: 'Journal Article',
  chapter: 'Book Chapter',
  conference: 'Conference Paper',
};

export default function FilterPanel({ filters, onChange, facets, onClear, hasActiveFilters }) {
  const [keywordSearch, setKeywordSearch] = useState('');

  const filteredKeywords = useMemo(() => {
    if (!keywordSearch) return facets.keywords;
    const q = keywordSearch.toLowerCase();
    return facets.keywords.filter((k) => k.toLowerCase().includes(q));
  }, [facets.keywords, keywordSearch]);

  const updateFilter = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleType = (type) => {
    const types = filters.types.includes(type)
      ? filters.types.filter((t) => t !== type)
      : [...filters.types, type];
    updateFilter('types', types);
  };

  const toggleKeyword = (keyword) => {
    const keywords = filters.keywords.includes(keyword)
      ? filters.keywords.filter((k) => k !== keyword)
      : [...filters.keywords, keyword];
    updateFilter('keywords', keywords);
  };

  return (
    <aside className="bg-white rounded-xl border border-gray-200 p-4 space-y-5" aria-label="Filters">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Reference Type */}
      <fieldset>
        <legend className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Type</legend>
        <div className="space-y-1.5">
          {facets.types.map((type) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.types.includes(type)}
                onChange={() => toggleType(type)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900">
                {TYPE_LABELS[type] || type}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Author */}
      <div>
        <label htmlFor="filter-author" className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">
          Author
        </label>
        <input
          id="filter-author"
          type="text"
          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Type to filter..."
          value={filters.author}
          onChange={(e) => updateFilter('author', e.target.value)}
        />
      </div>

      {/* Year Range */}
      <fieldset>
        <legend className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Year Range</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            aria-label="Start year"
            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder={String(facets.minYear)}
            min={facets.minYear}
            max={facets.maxYear}
            value={filters.yearStart || ''}
            onChange={(e) => updateFilter('yearStart', e.target.value ? Number(e.target.value) : null)}
          />
          <span className="text-gray-400 text-sm">&ndash;</span>
          <input
            type="number"
            aria-label="End year"
            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder={String(facets.maxYear)}
            min={facets.minYear}
            max={facets.maxYear}
            value={filters.yearEnd || ''}
            onChange={(e) => updateFilter('yearEnd', e.target.value ? Number(e.target.value) : null)}
          />
        </div>
      </fieldset>

      {/* Language */}
      <div>
        <label htmlFor="filter-language" className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">
          Language
        </label>
        <select
          id="filter-language"
          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          value={filters.language}
          onChange={(e) => updateFilter('language', e.target.value)}
        >
          <option value="">All languages</option>
          {facets.languages.map((lang) => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>
      </div>

      {/* Keywords */}
      <div>
        <label htmlFor="filter-keywords" className="text-xs font-medium text-gray-500 uppercase tracking-wider block mb-2">
          Keywords {filters.keywords.length > 0 && `(${filters.keywords.length})`}
        </label>
        <input
          id="filter-keywords"
          type="text"
          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 mb-2"
          placeholder="Search keywords..."
          value={keywordSearch}
          onChange={(e) => setKeywordSearch(e.target.value)}
        />
        <div className="max-h-40 overflow-y-auto space-y-1">
          {filteredKeywords.map((kw) => (
            <label key={kw} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.keywords.includes(kw)}
                onChange={() => toggleKeyword(kw)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 truncate">{kw}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}

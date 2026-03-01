import { useState, useEffect, useMemo, useCallback } from 'react';
import { buildSearchIndex, searchEntries, filterEntries, sortEntries } from './utils/search.js';
import { isAuthenticated, logout } from './utils/auth.js';
import { exportCSV, exportRIS, exportFormatted, downloadJSON } from './utils/export.js';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import FilterPanel from './components/FilterPanel.jsx';
import ResultsList from './components/ResultsList.jsx';
import EntryDetail from './components/EntryDetail.jsx';
import EntryForm from './components/EntryForm.jsx';
import LoginModal from './components/LoginModal.jsx';
import ExportMenu from './components/ExportMenu.jsx';
import { v4 as uuidv4 } from 'uuid';

export default function App() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    author: '',
    yearStart: null,
    yearEnd: null,
    types: [],
    keywords: [],
    language: '',
  });
  const [sortBy, setSortBy] = useState('year-desc');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [authed, setAuthed] = useState(isAuthenticated());
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    fetch('/data/bibliography.json')
      .then((r) => r.json())
      .then((data) => {
        setEntries(data);
        buildSearchIndex(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Rebuild search index when entries change
  useEffect(() => {
    if (entries.length > 0) {
      buildSearchIndex(entries);
    }
  }, [entries]);

  // Derived data for filters
  const facets = useMemo(() => {
    const languages = new Set();
    const keywords = new Set();
    const types = new Set();
    let minYear = Infinity;
    let maxYear = -Infinity;

    for (const e of entries) {
      if (e.language) languages.add(e.language);
      if (e.type) types.add(e.type);
      if (e.year) {
        if (e.year < minYear) minYear = e.year;
        if (e.year > maxYear) maxYear = e.year;
      }
      for (const k of e.keywords || []) {
        keywords.add(k);
      }
    }

    return {
      languages: [...languages].sort(),
      keywords: [...keywords].sort(),
      types: [...types].sort(),
      minYear: minYear === Infinity ? 1900 : minYear,
      maxYear: maxYear === -Infinity ? 2026 : maxYear,
    };
  }, [entries]);

  // Filter & sort
  const searchResults = useMemo(() => {
    return query.trim() ? searchEntries(query) : null;
  }, [query, entries]);

  const filteredEntries = useMemo(() => {
    const filtered = filterEntries(entries, filters, searchResults);
    if (!searchResults) {
      return sortEntries(filtered, sortBy);
    }
    if (sortBy !== 'relevance') {
      return sortEntries(filtered, sortBy);
    }
    return filtered;
  }, [entries, filters, searchResults, sortBy]);

  const clearFilters = useCallback(() => {
    setQuery('');
    setFilters({
      author: '',
      yearStart: null,
      yearEnd: null,
      types: [],
      keywords: [],
      language: '',
    });
    setSortBy('year-desc');
  }, []);

  const hasActiveFilters = query.trim() ||
    filters.author ||
    filters.yearStart ||
    filters.yearEnd ||
    filters.types.length > 0 ||
    filters.keywords.length > 0 ||
    filters.language;

  // CRUD handlers
  const handleAdd = useCallback((entry) => {
    const newEntry = { ...entry, id: uuidv4() };
    setEntries((prev) => [newEntry, ...prev]);
    setShowAddForm(false);
    setDirty(true);
  }, []);

  const handleEdit = useCallback((updated) => {
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    setEditingEntry(null);
    setSelectedEntry(updated);
    setDirty(true);
  }, []);

  const handleDelete = useCallback((id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setSelectedEntry(null);
    setDirty(true);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setAuthed(false);
  }, []);

  const handleLogin = useCallback(() => {
    setAuthed(true);
    setShowLogin(false);
  }, []);

  const handleSaveJSON = useCallback(() => {
    downloadJSON(entries);
    setDirty(false);
  }, [entries]);

  const handleExport = useCallback(
    (format, scope) => {
      const toExport =
        scope === 'selected'
          ? filteredEntries.filter((e) => selectedIds.has(e.id))
          : filteredEntries;

      switch (format) {
        case 'csv':
          exportCSV(toExport);
          break;
        case 'ris':
          exportRIS(toExport);
          break;
        case 'chicago':
          exportFormatted(toExport, 'chicago');
          break;
        case 'mla':
          exportFormatted(toExport, 'mla');
          break;
      }
    },
    [filteredEntries, selectedIds]
  );

  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === filteredEntries.length) return new Set();
      return new Set(filteredEntries.map((e) => e.id));
    });
  }, [filteredEntries]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bibliography...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        authed={authed}
        onLogin={() => setShowLogin(true)}
        onLogout={handleLogout}
        onAdd={() => setShowAddForm(true)}
        dirty={dirty}
        onSave={handleSaveJSON}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SearchBar query={query} onChange={setQuery} />

        <div className="mt-4 flex flex-col lg:flex-row gap-6">
          {/* Filter panel */}
          <div className="lg:w-72 shrink-0">
            <button
              className="lg:hidden w-full mb-3 py-2 px-4 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 flex items-center justify-between"
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
              aria-controls="filter-panel"
            >
              <span>Filters {hasActiveFilters ? '(active)' : ''}</span>
              <svg className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div id="filter-panel" className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                facets={facets}
                onClear={clearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
          </div>

          {/* Results area */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-sm text-gray-600" role="status" aria-live="polite">
                {filteredEntries.length} of {entries.length} entries
                {hasActiveFilters ? ' (filtered)' : ''}
              </p>
              <div className="flex items-center gap-3">
                <label htmlFor="sort-select" className="sr-only">Sort by</label>
                <select
                  id="sort-select"
                  className="text-sm border border-gray-300 rounded-lg py-1.5 px-3 bg-white text-gray-700"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {searchResults && <option value="relevance">Relevance</option>}
                  <option value="year-desc">Year (newest)</option>
                  <option value="year-asc">Year (oldest)</option>
                  <option value="author">Author (A-Z)</option>
                  <option value="title">Title (A-Z)</option>
                </select>
                <ExportMenu
                  onExport={handleExport}
                  hasSelection={selectedIds.size > 0}
                />
              </div>
            </div>

            <ResultsList
              entries={filteredEntries}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              onSelect={setSelectedEntry}
              authed={authed}
              onEdit={setEditingEntry}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </main>

      {selectedEntry && !editingEntry && (
        <EntryDetail
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          authed={authed}
          onEdit={() => setEditingEntry(selectedEntry)}
          onDelete={handleDelete}
        />
      )}

      {(showAddForm || editingEntry) && (
        <EntryForm
          entry={editingEntry}
          onSave={editingEntry ? handleEdit : handleAdd}
          onCancel={() => {
            setShowAddForm(false);
            setEditingEntry(null);
          }}
        />
      )}

      {showLogin && (
        <LoginModal
          onSuccess={handleLogin}
          onClose={() => setShowLogin(false)}
        />
      )}

      <footer className="border-t border-gray-200 mt-12 py-6 text-center text-sm text-gray-500">
        <p>Hermeneutics in Real Life Bibliography &mdash; Bowdoin College</p>
        {!authed && (
          <button
            onClick={() => setShowLogin(true)}
            className="mt-1 text-gray-400 hover:text-primary-600 underline text-xs"
          >
            Collaborator login
          </button>
        )}
      </footer>
    </div>
  );
}

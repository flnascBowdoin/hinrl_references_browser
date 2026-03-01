import { useState, useRef, useEffect } from 'react';

export default function ExportMenu({ onExport, hasSelection }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleExport = (format) => {
    setOpen(false);
    if (hasSelection) {
      const scope = window.confirm('Export only selected entries?\n\nOK = Selected entries\nCancel = All filtered results')
        ? 'selected'
        : 'all';
      onExport(format, scope);
    } else {
      onExport(format, 'all');
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20" role="menu">
          <button
            onClick={() => handleExport('csv')}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg"
            role="menuitem"
          >
            CSV (.csv)
          </button>
          <button
            onClick={() => handleExport('ris')}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            role="menuitem"
          >
            RIS (.ris)
          </button>
          <hr className="border-gray-100" />
          <button
            onClick={() => handleExport('chicago')}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            role="menuitem"
          >
            Chicago Style (.txt)
          </button>
          <button
            onClick={() => handleExport('mla')}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 last:rounded-b-lg"
            role="menuitem"
          >
            MLA Style (.txt)
          </button>
        </div>
      )}
    </div>
  );
}

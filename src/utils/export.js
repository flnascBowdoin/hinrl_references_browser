import { formatChicago, formatMLA } from './citation.js';

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// CSV Export
export function exportCSV(entries) {
  const fields = [
    'id', 'type', 'author', 'title', 'year', 'language', 'keywords',
    'abstract', 'doi', 'url', 'publisher', 'place', 'journal', 'volume',
    'issue', 'pages', 'editor', 'booktitle', 'conference', 'edition',
  ];

  const escapeCSV = (val) => {
    if (val == null) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = fields.join(',');
  const rows = entries.map((entry) =>
    fields
      .map((f) => {
        const val = entry[f];
        if (Array.isArray(val)) return escapeCSV(val.join('; '));
        return escapeCSV(val);
      })
      .join(',')
  );

  downloadFile([header, ...rows].join('\n'), 'bibliography.csv', 'text/csv;charset=utf-8');
}

// RIS Export
export function exportRIS(entries) {
  const typeMap = {
    book: 'BOOK',
    article: 'JOUR',
    chapter: 'CHAP',
    conference: 'CONF',
  };

  const lines = [];
  for (const entry of entries) {
    lines.push(`TY  - ${typeMap[entry.type] || 'GEN'}`);
    for (const author of entry.author || []) {
      lines.push(`AU  - ${author}`);
    }
    lines.push(`TI  - ${entry.title || ''}`);
    if (entry.year) lines.push(`PY  - ${entry.year}`);
    if (entry.journal) lines.push(`JO  - ${entry.journal}`);
    if (entry.volume) lines.push(`VL  - ${entry.volume}`);
    if (entry.issue) lines.push(`IS  - ${entry.issue}`);
    if (entry.pages) {
      const parts = entry.pages.split(/[-–]/);
      if (parts[0]) lines.push(`SP  - ${parts[0].trim()}`);
      if (parts[1]) lines.push(`EP  - ${parts[1].trim()}`);
    }
    if (entry.publisher) lines.push(`PB  - ${entry.publisher}`);
    if (entry.place) lines.push(`CY  - ${entry.place}`);
    if (entry.doi) lines.push(`DO  - ${entry.doi}`);
    if (entry.url) lines.push(`UR  - ${entry.url}`);
    if (entry.abstract) lines.push(`AB  - ${entry.abstract}`);
    if (entry.booktitle) lines.push(`T2  - ${entry.booktitle}`);
    for (const editor of entry.editor || []) {
      lines.push(`ED  - ${editor}`);
    }
    for (const kw of entry.keywords || []) {
      lines.push(`KW  - ${kw}`);
    }
    if (entry.language) lines.push(`LA  - ${entry.language}`);
    if (entry.edition) lines.push(`ET  - ${entry.edition}`);
    lines.push('ER  - ');
    lines.push('');
  }

  downloadFile(lines.join('\n'), 'bibliography.ris', 'application/x-research-info-systems');
}

// Formatted text export (Chicago or MLA)
export function exportFormatted(entries, style = 'chicago') {
  const formatter = style === 'mla' ? formatMLA : formatChicago;
  const formatted = entries.map((e) => formatter(e));
  const header = style === 'mla' ? 'Works Cited' : 'Bibliography';
  const content = `${header}\n\n${formatted.join('\n\n')}`;
  downloadFile(content, `bibliography-${style}.txt`, 'text/plain;charset=utf-8');
}

// Download updated JSON (for save mechanism)
export function downloadJSON(entries) {
  const content = JSON.stringify(entries, null, 2);
  downloadFile(content, 'bibliography.json', 'application/json');
}

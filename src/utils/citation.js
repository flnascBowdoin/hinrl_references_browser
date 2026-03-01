// Format authors for display
function formatAuthors(authors, style = 'chicago') {
  if (!authors || authors.length === 0) return '';
  if (style === 'mla') {
    if (authors.length === 1) return authors[0];
    if (authors.length === 2) return `${authors[0]}, and ${authors[1]}`;
    return `${authors[0]}, et al.`;
  }
  // Chicago
  if (authors.length === 1) return authors[0];
  if (authors.length <= 3) {
    const last = authors[authors.length - 1];
    const rest = authors.slice(0, -1).join(', ');
    return `${rest}, and ${last}`;
  }
  return `${authors[0]} et al.`;
}

function formatEditors(editors, style = 'chicago') {
  if (!editors || editors.length === 0) return '';
  const names = formatAuthors(editors, style);
  return editors.length === 1 ? `${names}, ed.` : `${names}, eds.`;
}

// Chicago 17th ed. (Notes-Bibliography style)
export function formatChicago(entry) {
  const authors = formatAuthors(entry.author, 'chicago');
  const year = entry.year ? ` ${entry.year}` : '';
  const title = entry.title || '';
  const doi = entry.doi ? ` https://doi.org/${entry.doi}.` : '';

  switch (entry.type) {
    case 'book': {
      const place = entry.place ? ` ${entry.place}:` : '';
      const publisher = entry.publisher ? ` ${entry.publisher},` : '';
      const edition = entry.edition ? ` ${entry.edition} ed.` : '';
      return `${authors}. ${title}.${edition}${place}${publisher}${year}.${doi}`;
    }
    case 'article': {
      const journal = entry.journal ? ` ${entry.journal}` : '';
      const vol = entry.volume ? ` ${entry.volume}` : '';
      const issue = entry.issue ? `, no. ${entry.issue}` : '';
      const pages = entry.pages ? `: ${entry.pages}` : '';
      return `${authors}. "${title}."${journal}${vol}${issue} (${entry.year || 'n.d.'})${pages}.${doi}`;
    }
    case 'chapter': {
      const editors = entry.editor ? ` Edited by ${formatAuthors(entry.editor, 'chicago')}.` : '';
      const bookTitle = entry.booktitle ? ` In ${entry.booktitle}.` : '';
      const pages = entry.pages ? ` ${entry.pages}.` : '';
      const place = entry.place ? ` ${entry.place}:` : '';
      const publisher = entry.publisher ? ` ${entry.publisher},` : '';
      return `${authors}. "${title}."${bookTitle}${editors}${pages}${place}${publisher}${year}.${doi}`;
    }
    case 'conference': {
      const conf = entry.conference ? ` Paper presented at ${entry.conference},` : '';
      const pages = entry.pages ? ` ${entry.pages}.` : '';
      return `${authors}. "${title}."${conf}${year}.${pages}${doi}`;
    }
    default:
      return `${authors}. ${title}.${year}.`;
  }
}

// MLA 9th ed.
export function formatMLA(entry) {
  const authors = formatAuthors(entry.author, 'mla');
  const title = entry.title || '';
  const doi = entry.doi ? ` https://doi.org/${entry.doi}.` : '';

  switch (entry.type) {
    case 'book': {
      const publisher = entry.publisher || '';
      const year = entry.year || '';
      const edition = entry.edition ? ` ${entry.edition} ed.,` : '';
      return `${authors}. ${title}.${edition} ${publisher}, ${year}.${doi}`;
    }
    case 'article': {
      const journal = entry.journal ? `${entry.journal}` : '';
      const vol = entry.volume ? `, vol. ${entry.volume}` : '';
      const issue = entry.issue ? `, no. ${entry.issue}` : '';
      const year = entry.year ? `, ${entry.year}` : '';
      const pages = entry.pages ? `, pp. ${entry.pages}` : '';
      return `${authors}. "${title}." ${journal}${vol}${issue}${year}${pages}.${doi}`;
    }
    case 'chapter': {
      const bookTitle = entry.booktitle || '';
      const editors = entry.editor ? `, edited by ${formatAuthors(entry.editor, 'mla')}` : '';
      const publisher = entry.publisher ? `, ${entry.publisher}` : '';
      const year = entry.year ? `, ${entry.year}` : '';
      const pages = entry.pages ? `, pp. ${entry.pages}` : '';
      return `${authors}. "${title}." ${bookTitle}${editors}${publisher}${year}${pages}.${doi}`;
    }
    case 'conference': {
      const conf = entry.conference || '';
      const year = entry.year ? `, ${entry.year}` : '';
      const pages = entry.pages ? `, pp. ${entry.pages}` : '';
      return `${authors}. "${title}." ${conf}${year}${pages}.${doi}`;
    }
    default:
      return `${authors}. ${title}. ${entry.year || ''}.`;
  }
}

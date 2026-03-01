# HRL Bibliography — Hermeneutics in Real Life

A web-based bibliography management system for the Hermeneutics in Real Life (HRL) project at Bowdoin College. Built as a static site deployable to Netlify or Vercel.

## Features

- Full-text search across all fields (powered by MiniSearch)
- Filter by author, year range, reference type, keyword, and language
- Sort by year, author, or title
- Export as CSV, RIS, or formatted Chicago/MLA citations
- Password-protected collaborator access for adding, editing, and deleting entries
- Responsive design (desktop, tablet, mobile)
- Keyboard accessible (WCAG 2.1 AA)

## Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Install

```bash
npm install
```

### Set the Edit Password

Create a `.env` file in the project root:

```
VITE_EDIT_PASSWORD=your-secret-password
```

For production, set `VITE_EDIT_PASSWORD` as an environment variable in your Netlify or Vercel dashboard. The password is never stored in plaintext — it is hashed client-side with SHA-256 before comparison.

### Run Locally

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

The output is in the `dist/` directory, ready for static hosting.

## Import Script

To import bibliography data from a CSV file:

```bash
node scripts/import.js path/to/your-file.csv
```

To merge with the existing bibliography:

```bash
node scripts/import.js path/to/your-file.csv --merge
```

After import, copy the updated JSON to the public directory:

```bash
cp data/bibliography.json public/data/bibliography.json
```

The CSV should have columns matching the data model (type, author, title, year, language, keywords, abstract, doi, url, publisher, place, journal, volume, issue, pages, editor, booktitle, conference, edition).

## Deployment

### Netlify

1. Connect your Git repository to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Set environment variable: `VITE_EDIT_PASSWORD=your-password`

### Vercel

1. Import your Git repository
2. Framework preset: Vite
3. Set environment variable: `VITE_EDIT_PASSWORD=your-password`

## Save Mechanism

When authenticated collaborators add, edit, or delete entries, the changes are stored in memory. Click the "Save JSON" button in the header to download the updated `bibliography.json` file. Commit this file to the repository and redeploy to persist changes.

## Data Model

Four reference types are supported:

- **Book/Monograph**: publisher, place, edition
- **Journal Article**: journal, volume, issue, pages
- **Book Chapter**: booktitle, editor, publisher, place, pages
- **Conference Paper**: conference, editor, pages

All types share: author, title, year, language, keywords, abstract, doi, url.

## Tech Stack

- React (via Vite)
- Tailwind CSS v4
- MiniSearch (client-side full-text search)
- Static site — no backend server required

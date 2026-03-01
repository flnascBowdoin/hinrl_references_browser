#!/usr/bin/env node

/**
 * Import script for HRL Bibliography
 * Accepts CSV files and outputs a valid data/bibliography.json
 *
 * Usage:
 *   node scripts/import.js input.csv
 *   node scripts/import.js input.csv --merge   (merge with existing bibliography.json)
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { randomUUID } from 'crypto';
import { resolve, extname } from 'path';

const VALID_TYPES = new Set(['book', 'article', 'chapter', 'conference']);
const OUTPUT_PATH = resolve(process.cwd(), 'data/bibliography.json');

function parseCSV(text) {
  const lines = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      lines.push(current);
      current = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      lines.push(current);
      current = '';
      // End of row
      if (lines.length > 0) {
        yield lines.splice(0);
      }
    } else {
      current += ch;
    }
  }
  if (current || lines.length > 0) {
    lines.push(current);
    yield lines.splice(0);
  }
}

function normalizeType(type) {
  const t = (type || '').trim().toLowerCase();
  if (VALID_TYPES.has(t)) return t;
  if (t.includes('article') || t.includes('journal')) return 'article';
  if (t.includes('chapter') || t.includes('section')) return 'chapter';
  if (t.includes('conference') || t.includes('proceeding')) return 'conference';
  return 'book';
}

function splitField(value, sep = ';') {
  return value
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
}

function mapRow(headers, values) {
  const raw = {};
  headers.forEach((h, i) => {
    raw[h.trim().toLowerCase()] = (values[i] || '').trim();
  });

  const entry = {
    id: randomUUID(),
    type: normalizeType(raw.type || raw['f-02 type'] || raw.reference_type),
    author: splitField(raw.author || raw['f-03 author'] || raw.authors || ''),
    title: raw.title || raw['f-04 title'] || '',
    year: null,
    language: raw.language || raw['f-06 language'] || '',
    keywords: splitField(raw.keywords || raw['f-07 keywords'] || '', /[,|]/),
    abstract: raw.abstract || raw['f-08 abstract'] || '',
    doi: raw.doi || raw['f-09 doi'] || '',
    url: raw.url || raw['f-10 url'] || '',
    publisher: raw.publisher || raw['f-11 publisher'] || '',
    place: raw.place || raw['f-12 place'] || '',
    journal: raw.journal || raw['f-13 journal'] || '',
    volume: raw.volume || raw['f-14 volume'] || '',
    issue: raw.issue || raw['f-15 issue'] || '',
    pages: raw.pages || raw['f-16 pages'] || '',
    editor: splitField(raw.editor || raw['f-17 editor'] || raw.editors || ''),
    booktitle: raw.booktitle || raw['f-18 booktitle'] || raw.book_title || '',
    conference: raw.conference || raw['f-19 conference'] || '',
    edition: raw.edition || raw['f-20 edition'] || '',
  };

  // Parse year
  const yearStr = raw.year || raw['f-05 year'] || '';
  const yearMatch = yearStr.match(/(19|20)\d{2}/);
  entry.year = yearMatch ? parseInt(yearMatch[0]) : null;

  return entry;
}

function cleanEntry(entry) {
  const cleaned = {};
  for (const [k, v] of Object.entries(entry)) {
    if (k === 'id' || k === 'type' || k === 'title' || k === 'author') {
      cleaned[k] = v;
    } else if (v && v !== '' && !(Array.isArray(v) && v.length === 0)) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

// Main
const args = process.argv.slice(2);
const inputFile = args.find((a) => !a.startsWith('--'));
const merge = args.includes('--merge');

if (!inputFile) {
  console.error('Usage: node scripts/import.js <input.csv> [--merge]');
  process.exit(1);
}

const ext = extname(inputFile).toLowerCase();
if (ext !== '.csv') {
  console.error(`Unsupported file format: ${ext}. Currently supports .csv`);
  process.exit(1);
}

console.log(`Reading ${inputFile}...`);
const text = readFileSync(resolve(inputFile), 'utf-8');

const rows = [...parseCSV(text)];
if (rows.length < 2) {
  console.error('CSV file appears to be empty or has only a header row.');
  process.exit(1);
}

const headers = rows[0];
console.log(`Found columns: ${headers.join(', ')}`);

const entries = [];
const skipped = [];

for (let i = 1; i < rows.length; i++) {
  const entry = mapRow(headers, rows[i]);
  if (!entry.title) {
    skipped.push({ row: i + 1, reason: 'Missing title' });
    continue;
  }
  entries.push(cleanEntry(entry));
}

console.log(`\nParsed ${entries.length} entries.`);
if (skipped.length > 0) {
  console.log(`Skipped ${skipped.length} entries:`);
  for (const s of skipped) {
    console.log(`  Row ${s.row}: ${s.reason}`);
  }
}

let output = entries;
if (merge && existsSync(OUTPUT_PATH)) {
  const existing = JSON.parse(readFileSync(OUTPUT_PATH, 'utf-8'));
  console.log(`Merging with ${existing.length} existing entries...`);
  output = [...existing, ...entries];
}

writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf-8');
console.log(`\nWrote ${output.length} entries to ${OUTPUT_PATH}`);

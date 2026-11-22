
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';

const CONTENT = 'content';

function readDir(dir) {
  return fs.readdirSync(path.join(CONTENT, dir)).filter(f => f.endsWith('.md'));
}

function stripMd(text) {
  return text.replace(/<[^>]*>/g, '').trim();
}

const sources = [];
for (const file of readDir('sources')) {
  const raw = fs.readFileSync(path.join(CONTENT, 'sources', file), 'utf8');
  const { data, content } = matter(raw);
  sources.push({
    id: data.id ?? file.slice(0, 2),
    order: data.order ?? Number(file.slice(0, 2)),
    title: data.title ?? file,
    author: data.author ?? 'petr',
    role: data.role ?? 'vlastni-myslenka',
    date: data.date ?? '',
    summary: data.summary ?? '',
    tags: data.tags ?? [],
    html: marked.parse(content),
    plain: stripMd(content),
    words: content.split(/\s+/).length,
    file: `content/sources/${file}`,
  });
}
sources.sort((a, b) => a.order - b.order);

const claims = [];
for (const file of readDir('claims')) {
  const raw = fs.readFileSync(path.join(CONTENT, 'claims', file), 'utf8');
  const { data, content } = matter(raw);
  // Simple extraction of bold labels
  const extract = (label) => {
    const m = content.match(new RegExp(`\\*\\*${label}:\\*\\* ([\s\S]*?)(?=\n\n\\*\\*|$)`, "u"));
    return m ? m[1].trim() : '';
  };
  claims.push({
    id: data.id,
    grade: data.grade,
    part: data.part,
    tags: data.tags ?? [],
    chapter: data.chapter,
    statement: extract('Tvrzení'),
    evidence: extract('Evidence'),
    counter: extract('Protiargument'),
    practice: extract('Praxe'),
    test: extract('Test'),
    sources: data.sources ?? [],
  });
}

const book = JSON.parse(fs.readFileSync(path.join(CONTENT, 'book.json'), 'utf8'));
// Auto-map claims to chapters
for (const part of book.parts) {
  for (const ch of part.chapters) {
    ch.claims = claims.filter(c => c.chapter === ch.id).map(c => c.id);
  }
}

const result = {
  stats: {
    sourceWords: sources.reduce((n, s) => n + s.words, 0),
    claims: claims.length,
  },
  sources,
  claims,
  book,
};

fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/content.json', JSON.stringify(result, null, 2), 'utf8');
console.log('Generated content.json from decentralised sources');

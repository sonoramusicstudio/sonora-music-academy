// Generates an idempotent seed SQL file from the authored curriculum + chapters.
import { CURRICULUM } from '../src/lib/content/curriculum';
import { CHAPTERS } from '../src/lib/content/chapters';
import fs from 'node:fs';

function esc(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

let sql = '-- SONORA seed: curriculum + authored chapters (idempotent)\n';
sql += 'begin;\n';

const courseIds: Record<string, string> = {};
for (let i = 0; i < CURRICULUM.length; i++) {
  const m = CURRICULUM[i];
  const slug = m.code.toLowerCase();
  courseIds[m.code] = "(select id from courses where slug = '" + slug + "')";
  sql += `insert into courses (slug, title, description, access, status, sort_order, level, track) values (${esc(slug)}, ${esc(m.title.en)}, ${esc(m.summary.en)}, 'public', 'published', ${i + 1}, ${m.level}, 'core') on conflict (slug) do update set title = excluded.title, description = excluded.description, sort_order = excluded.sort_order, level = excluded.level;\n`;
}

const moduleIds: Record<string, string> = {};
for (let i = 0; i < CURRICULUM.length; i++) {
  const m = CURRICULUM[i];
  moduleIds[m.code] = "(select id from course_modules where code = '" + m.code + "' and course_id = " + courseIds[m.code] + ")";
  sql += `insert into course_modules (course_id, code, title, summary, sort_order) values (${courseIds[m.code]}, ${esc(m.code)}, ${esc(m.title.en)}, ${esc(m.summary.en)}, ${i + 1}) on conflict (course_id, code) do update set title = excluded.title, summary = excluded.summary, sort_order = excluded.sort_order;\n`;
}

const textbookIds: Record<string, string> = {};
for (const m of CURRICULUM) {
  const slug = 'textbook-' + m.code.toLowerCase();
  textbookIds[m.code] = "(select id from textbooks where slug = '" + slug + "')";
  sql += `insert into textbooks (course_id, slug, title, edition, description, language) values (${courseIds[m.code]}, ${esc(slug)}, ${esc(m.title.en + ' — SONORA Textbook')}, '1.0', ${esc(m.summary.en)}, 'en') on conflict (slug) do update set title = excluded.title, description = excluded.description;\n`;
}

for (const ch of CHAPTERS) {
  const tb = textbookIds[ch.moduleCode];
  const content = {
    slug: ch.slug,
    number: ch.number,
    title: ch.title,
    subtitle: ch.subtitle,
    objectives: ch.objectives,
    sections: ch.sections,
    studioExample: ch.studioExample,
    audioDemos: ch.audioDemos,
    commonMistakes: ch.commonMistakes,
    experiment: ch.experiment,
    summary: ch.summary,
    exercises: ch.exercises,
    quiz: ch.quiz,
    glossary: ch.glossary,
  };
  sql += `insert into textbook_chapters (textbook_id, module_id, slug, chapter_number, title, subtitle, estimated_minutes, difficulty, access, status, content, formulas, references_list) values (${tb}, ${moduleIds[ch.moduleCode]}, ${esc(ch.slug)}, ${ch.number}, ${esc(ch.title.en)}, ${esc(ch.subtitle.en)}, ${ch.minutes}, ${esc(ch.difficulty)}, 'public', 'published', ${esc(JSON.stringify(content))}::jsonb, ${esc(JSON.stringify(ch.formulas))}::jsonb, ${esc(JSON.stringify(ch.references))}::jsonb) on conflict (slug) do update set chapter_number = excluded.chapter_number, title = excluded.title, subtitle = excluded.subtitle, estimated_minutes = excluded.estimated_minutes, content = excluded.content, formulas = excluded.formulas, references_list = excluded.references_list;\n`;
}

sql += 'commit;\n';
fs.writeFileSync('/tmp/sonora-seed.sql', sql);
console.log('seed.sql bytes:', sql.length);

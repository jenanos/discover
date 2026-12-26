import { COLLECTIONS, readContent, validate } from './content.ts';

const content = readContent('content');
const errors = validate(content);
if (errors.length) {
  console.error(`Fant ${errors.length} feil i innholdet:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
for (const key of COLLECTIONS) {
  const published = content.entries[key].filter((e) => e.entry.status === 'published');
  console.log(`${key}: ${published.length} oppslag, ${published.reduce((n, e) => n + e.entry.facts.length, 0)} faktatekster.`);
}
console.log(`Innholdet er i orden, med ${Object.keys(content.sources).length} kilder.`);

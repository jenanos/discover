import { readContent, validate } from './content.ts';

const content = readContent('content');
const errors = validate(content);
if (errors.length) {
  console.error(`Fant ${errors.length} feil i innholdet:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
const published = content.entries.filter((e) => e.entry.status === 'published');
console.log(`Innholdet er i orden: ${published.length} oppslag, ${published.reduce((n, e) => n + e.entry.facts.length, 0)} faktatekster, ${Object.keys(content.sources).length} kilder.`);

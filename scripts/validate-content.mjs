// Content integrity check: node scripts/validate-content.mjs
import { createServer } from 'vite';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { MODULES } = await server.ssrLoadModule('/src/content/index.ts');
  const { GLOSSARY } = await server.ssrLoadModule('/src/content/glossary/index.ts');
  const reg = await server.ssrLoadModule('/src/widgets/index.ts');
  const widgets = reg.WIDGETS;
  const problems = [];
  const ids = new Set();
  let lessons = 0, steps = 0, widgetUses = 0, quizQs = 0;
  const usedWidgets = new Set();
  for (const m of MODULES) {
    if (m.lessons.length === 0) problems.push(`${m.id}: no lessons`);
    for (const l of m.lessons) {
      lessons++;
      if (ids.has(l.id)) problems.push(`duplicate lesson id ${l.id}`);
      ids.add(l.id);
      for (const s of l.steps) {
        steps++;
        if (s.type === 'widget') { widgetUses++; usedWidgets.add(s.widget); if (!widgets[s.widget]) problems.push(`${l.id}: unknown widget ${s.widget}`); }
        if (s.type === 'quiz') for (const q of s.questions) { quizQs++; if (q.answer < 0 || q.answer >= q.choices.length) problems.push(`${l.id}: bad quiz answer index`); }
        const strings = [];
        const walk = (v) => (typeof v === 'string' ? strings.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walk));
        walk(s);
        for (const [, key] of strings.join(' ').matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
          if (!GLOSSARY[key.trim().toLowerCase()]) problems.push(`${l.id}: missing glossary term "${key}"`);
        }
      }
    }
  }
  const unused = Object.keys(widgets).filter((w) => !usedWidgets.has(w) && w !== 'ear-trainer');
  console.log(`modules ${MODULES.length} · lessons ${lessons} · steps ${steps} · widget steps ${widgetUses} · quiz questions ${quizQs}`);
  console.log(`widgets registered ${Object.keys(widgets).length} · glossary terms ${Object.keys(GLOSSARY).length}`);
  if (unused.length) console.log('widgets not used in any lesson:', unused.join(', '));
  console.log(problems.length ? `PROBLEMS (${problems.length}):\n` + problems.join('\n') : 'No problems found.');
  process.exitCode = problems.length ? 1 : 0;
} finally {
  await server.close();
}

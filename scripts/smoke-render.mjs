// Render-time smoke test (no DOM, effects don't run): node scripts/smoke-render.mjs
import { createServer } from 'vite';
import { readdirSync } from 'node:fs';
globalThis.window = globalThis.window ?? { devicePixelRatio: 1, innerWidth: 1400, innerHeight: 900, addEventListener() {}, removeEventListener() {} };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', });
const React = (await import('react')).default;
const { renderToString } = (await import('react-dom/server')).default;
const { MemoryRouter } = await import('react-router-dom');
let fails = 0, ok = 0;
for (const wing of readdirSync('src/widgets', { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const f of readdirSync(`src/widgets/${wing.name}`).filter((f) => f.endsWith('.tsx'))) {
    const path = `/src/widgets/${wing.name}/${f}`;
    try {
      const mod = await server.ssrLoadModule(path);
      if (typeof mod.default !== 'function' && typeof mod.default !== 'object') continue;
      renderToString(React.createElement(MemoryRouter, null, React.createElement(mod.default, {})));
      ok++;
    } catch (e) { fails++; console.log(`WIDGET FAIL ${path}: ${String(e.message).split('\n')[0]}`); }
  }
}
const { MODULES } = await server.ssrLoadModule('/src/content/index.ts');
const { StepView } = await server.ssrLoadModule('/src/lessons/Steps.tsx');
let steps = 0;
for (const m of MODULES) for (const l of m.lessons) l.steps.forEach((s, i) => {
  try { renderToString(React.createElement(MemoryRouter, null, React.createElement(StepView, { step: s, skey: `${l.id}:${i}` }))); steps++; }
  catch (e) { fails++; console.log(`STEP FAIL ${l.id}#${i} (${s.type}): ${String(e.message).split('\n')[0]}`); }
});
for (const p of ['HomePage', 'GlossaryPage', 'LogPage', 'AboutPage', 'LoungePage']) {
  try { const mod = await server.ssrLoadModule(`/src/pages/${p}.tsx`); renderToString(React.createElement(MemoryRouter, null, React.createElement(mod[p]))); ok++; }
  catch (e) { fails++; console.log(`PAGE FAIL ${p}: ${String(e.message).split('\n')[0]}`); }
}
for (const p of ['GearPage', 'DawsPage']) {
  try { const mod = await server.ssrLoadModule(`/src/pages/${p}.tsx`); renderToString(React.createElement(MemoryRouter, null, React.createElement(mod.default))); ok++; }
  catch (e) { fails++; console.log(`PAGE FAIL ${p}: ${String(e.message).split('\n')[0]}`); }
}
console.log(`rendered ${ok} widget/page files and ${steps} lesson steps · failures: ${fails}`);
await server.close();
process.exit(fails ? 1 : 0);

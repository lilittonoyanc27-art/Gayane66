import { registerSentences, allEntries, type Entry } from '../core/dictionary';
import { TOPICS, TRANSFORM_TEMPLATES } from './grammar';
import { DIALOGS } from './dialogs';
import { TEXTS } from './texts';
import { CASES } from './mysteries';
import { CITIES } from './travel';
import { RECIPES, stepText } from './recipes';

let done = false;
/** Registers every bilingual sentence as an example source for the translation popup. */
export function registerCorpus() {
  if (done) return;
  done = true;
  const list: { es: string; hy: string }[] = [];
  for (const t of TOPICS) {
    list.push({ es: t.example, hy: t.exampleHy });
    for (const l of (t.lines ?? '').trim().split('\n')) {
      const [s, opts, a, hy] = l.split('|');
      if (s && opts && hy) list.push({ es: s.replace('___', opts.split(';')[Number(a)]).replace(/\s*\(.*?\)\s*/g, ' ').trim(), hy });
    }
  }
  for (const d of DIALOGS) for (const n of Object.values(d.nodes)) { list.push({ es: n.es, hy: n.hy }); n.options.forEach((o) => list.push({ es: o.es, hy: o.hy })); }
  for (const t of TEXTS) t.lines.forEach((l) => list.push({ es: l.es, hy: l.hy }));
  for (const c of CASES) { c.intro.forEach((x) => list.push(x)); c.witnesses.forEach((w) => w.statement.forEach((x) => list.push(x))); c.rooms.forEach((r) => r.objects.forEach((o) => list.push(o.text))); }
  for (const c of CITIES) { list.push({ es: c.fact, hy: c.factHy }); c.tasks.forEach((t) => { list.push({ es: t.sit, hy: t.sitHy }); list.push({ es: t.npc, hy: t.npcHy }); }); }
  for (const r of RECIPES) r.steps.forEach((s) => list.push(stepText(s, r.es)));
  for (const t of TRANSFORM_TEMPLATES) list.push({ es: t.es.replace('{V}', ''), hy: t.hy });
  registerSentences(list);
}

/** Simple single-word nouns/adjectives for word games. */
export function gameWords(opts: { minLen?: number; maxLen?: number; cats?: string[] } = {}): (Entry & { word: string })[] {
  const { minLen = 3, maxLen = 10, cats } = opts;
  return allEntries()
    .filter((e) => !e.key.includes(' ') && e.key.length >= minLen && e.key.length <= maxLen && (!cats || cats.includes(e.cat)) && !['pronombres', 'artículos', 'preposiciones', 'conectores', 'preguntas'].includes(e.cat))
    .map((e) => ({ ...e, word: e.key }));
}

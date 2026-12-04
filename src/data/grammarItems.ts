import { TOPICS, TRANSFORM_TEMPLATES, TIME_MARKERS, type Topic } from './grammar';
import { conjugate, imperative, PERSONS, TENSE_NAMES, type Tense } from '../core/conjugate';
import type { QItem } from '../components/QuizRunner';
import { shuffle, pick } from '../components/ui';

export const COMMON_VERBS = ['hablar', 'comer', 'vivir', 'bailar', 'cocinar', 'estudiar', 'escribir', 'leer', 'tener', 'hacer', 'ir', 'ser', 'estar', 'poder', 'querer', 'decir', 'venir', 'poner', 'salir', 'saber', 'ver', 'dar', 'dormir', 'pedir', 'jugar', 'empezar', 'volver', 'pensar', 'preferir', 'seguir', 'conocer', 'viajar', 'comprar', 'abrir', 'beber', 'cantar', 'llegar', 'buscar', 'traer', 'oír', 'encontrar', 'servir', 'sentir', 'elegir', 'aprender', 'trabajar', 'escuchar', 'preparar', 'llevar', 'mirar'];

const PRON = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];
const HY_PERSON = ['ես', 'դու', 'նա', 'մենք', 'դուք', 'նրանք'];

/** Parse the hand-written lines of a topic into quiz items. */
export function lineItems(t: Topic): QItem[] {
  return (t.lines ?? '').trim().split('\n').filter(Boolean).map((l) => {
    const [s, opts, a, hy, why] = l.split('|');
    return { prompt: s, promptHy: hy, options: opts.split(';'), answer: Number(a), explainHy: why + ' · ' + t.rule.split('։')[0] + '։', explainEs: s.replace('___', opts.split(';')[Number(a)]), area: t.id, sub: `${t.level} · ${t.es}` };
  });
}

/** Generated conjugation question for a tense topic. */
export function conjItem(tense: Tense, area: string): QItem {
  const verb = pick(COMMON_VERBS);
  const forms = conjugate(verb, tense);
  const i = Math.floor(Math.random() * 6);
  const correct = forms[i];
  const pool = new Set<string>();
  forms.forEach((f, k) => k !== i && f !== correct && pool.add(f));
  (['presente', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'subjPresente'] as Tense[]).filter((t) => t !== tense).forEach((t) => { const f = conjugate(verb, t)[i]; if (f !== correct) pool.add(f); });
  const wrong = shuffle([...pool]).slice(0, 3);
  return {
    prompt: `(${PRON[i]}) ${verb} → ${TENSE_NAMES[tense].es}: ___`,
    promptHy: `${HY_PERSON[i]} + «${verb}» բայը, ${TENSE_NAMES[tense].hy}`,
    options: [correct, ...wrong], answer: 0, area,
    explainHy: `${TENSE_NAMES[tense].hy}: ${forms.map((f, k) => `${PRON[k]} ${f}`).join(', ')}`,
    sub: `${TENSE_NAMES[tense].level} · ${TENSE_NAMES[tense].es}`,
  };
}

export function imperativeItem(): QItem {
  const verb = pick(COMMON_VERBS.filter((v) => !['ser', 'estar', 'poder', 'saber', 'querer'].includes(v)));
  const im = imperative(verb);
  const kind = pick(['tu', 'usted', 'noTu'] as const);
  const correct = im[kind];
  const pool = [im.tu, im.usted, im.noTu, im.vosotros, conjugate(verb, 'presente')[1]].filter((f) => f !== correct);
  return {
    prompt: `Imperativo (${kind === 'tu' ? 'tú, afirmativo' : kind === 'usted' ? 'usted' : 'tú, negativo'}) de «${verb}»: ___`,
    promptHy: `«${verb}» բայի հրամայականը (${kind === 'tu' ? 'դու, հաստատական' : kind === 'usted' ? 'Դուք, քաղաքավարի' : 'դու, ժխտական'})`,
    options: [correct, ...shuffle([...new Set(pool)]).slice(0, 3)], answer: 0, area: 'imperativo',
    explainHy: 'Tú (+) = 3-րդ դեմքի ներկա, usted = subjuntivo, ժխտական = no + subjuntivo։',
  };
}

/** Transform a sentence from present into another tense. */
export function transformItem(): QItem {
  const t = pick(TRANSFORM_TEMPLATES);
  const target = pick(['indefinido', 'imperfecto', 'perfecto', 'futuro', 'condicional'] as Tense[]);
  const present = conjugate(t.verb, 'presente')[t.subj];
  const correct = conjugate(t.verb, target)[t.subj];
  const wrong = shuffle((['presente', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'perfecto', 'subjPresente'] as Tense[]).filter((x) => x !== target).map((x) => conjugate(t.verb, x)[t.subj]).filter((f) => f !== correct));
  const m = TIME_MARKERS[target];
  return {
    prompt: `«${t.es.replace('{V}', present)}» → ${m.es}: ${t.es.replace('{V}', '___')}`,
    promptHy: `${t.hy} Փոխիր ժամանակը (${TENSE_NAMES[target].hy})`,
    options: [correct, ...[...new Set(wrong)].slice(0, 3)], answer: 0, area: target,
    explainHy: `«${m.hy}» → ${TENSE_NAMES[target].hy}։`, explainEs: `${m.es}: ${t.es.replace('{V}', correct)}`,
  };
}

/** A character says a wrong sentence; choose the corrected one. */
export function correctionItem(): QItem {
  const t = pick(TOPICS.filter((x) => x.lines));
  const l = pick(lineItems(t));
  const wrongIdx = l.options.findIndex((_, k) => k !== l.answer);
  const fill = (k: number) => l.prompt.replace('___', l.options[k]).replace(/\s*\((tú|yo|usted|nosotros|vosotros|ellos|[a-z, ]+)\)\s*/g, ' ').trim();
  const who = pick(['Lucía', 'Pablo', 'el Robot', 'Marta']);
  return {
    prompt: `${who} dice: «${fill(wrongIdx)}». ¿Cómo se dice correctamente?`,
    promptHy: l.promptHy, options: l.options.map((_, k) => fill(k)), answer: l.answer, area: t.id, explainHy: l.explainHy, sub: `${t.level} · ${t.es}`,
  };
}

export function itemsFor(topicId: string, n: number, level: string): QItem[] {
  const ts = TOPICS.filter((t) => (topicId === 'todos' || t.id === topicId) && (level === 'todos' || t.level <= level));
  const out: QItem[] = [];
  for (const t of ts) out.push(...lineItems(t));
  const tenseTopics = ts.filter((t) => t.tense);
  for (let i = 0; i < n; i++) if (tenseTopics.length) { const t = pick(tenseTopics); out.push(conjItem(t.tense!, t.id)); }
  if (ts.some((t) => t.id === 'imperativo')) for (let i = 0; i < 4; i++) out.push(imperativeItem());
  return shuffle(out).slice(0, n);
}

/** Total distinct exercises available (for the content report). */
export function countExercises() {
  const hand = TOPICS.reduce((a, t) => a + lineItems(t).length, 0);
  const conj = TOPICS.filter((t) => t.tense).length * COMMON_VERBS.length * 6;
  return { hand, generated: conj + TRANSFORM_TEMPLATES.length * 5 + COMMON_VERBS.length * 3 };
}

export const ORDER_POOL = () => {
  const out: { es: string; hy: string }[] = [];
  for (const t of TOPICS) for (const l of lineItems(t)) { const s = l.explainEs!.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); if (s.split(' ').length <= 10 && !s.includes('→') && !s.includes('«')) out.push({ es: s, hy: l.promptHy! }); }
  for (const t of TRANSFORM_TEMPLATES) out.push({ es: t.es.replace('{V}', conjugate(t.verb, 'presente')[t.subj]), hy: t.hy });
  return out;
};

export { PERSONS };

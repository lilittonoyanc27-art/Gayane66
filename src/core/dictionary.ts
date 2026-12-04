import { LEX1 } from '../data/lexicon1';
import { LEX2, LEX_VERBS } from '../data/lexicon2';
import { buildFormIndex } from './conjugate';

export interface Entry {
  es: string;        // headword with article, e.g. "la manzana"
  key: string;       // lookup key without article, lowercase
  hy: string;
  cat: string;
  pos: 'sustantivo' | 'verbo' | 'adjetivo' | 'otro';
  gender?: 'm' | 'f';
}

export const CATEGORY_HY: Record<string, string> = {
  saludos: 'Ողջույններ', básico: 'Հիմնական', tiempo: 'Ժամանակ', conectores: 'Կապակցիչներ', preguntas: 'Հարցական բառեր',
  pronombres: 'Դերանուններ', artículos: 'Հոդեր', preposiciones: 'Նախդիրներ', familia: 'Ընտանիք, մարդիկ', cuerpo: 'Մարմին',
  ropa: 'Հագուստ', comida: 'Սնունդ', cocina: 'Խոհանոց', casa: 'Տուն', escuela: 'Դպրոց', tecnología: 'Տեխնոլոգիա',
  ciudad: 'Քաղաք', transporte: 'Տրանսպորտ', viajes: 'Ճանապարհորդություն', naturaleza: 'Բնություն', animales: 'Կենդանիներ',
  números: 'Թվեր, գումար', colores: 'Գույներ', adjetivos: 'Ածականներ', emociones: 'Զգացմունքներ', profesiones: 'Մասնագիտություններ',
  misterio: 'Առեղծված', baile: 'Պար', deporte: 'Սպորտ', ocio: 'Ժամանց', cine: 'Կինո, գրականություն', navidad: 'Ձմեռ և տոներ',
  vida: 'Կյանք', restaurante: 'Ռեստորան', supermercado: 'Սուպերմարկետ', verbo: 'Բայեր', propio: 'Իմ բառերը',
};

const entries: Entry[] = [];
const byKey = new Map<string, Entry>();

function addEntry(es: string, hy: string, cat: string, pos?: Entry['pos']) {
  const m = es.match(/^(el|la|los|las)\s+(.+)$/i);
  const key = (m ? m[2] : es).toLowerCase();
  if (byKey.has(key) && !pos) return;
  const e: Entry = {
    es, key, hy, cat,
    pos: pos ?? (m ? 'sustantivo' : ['adjetivos', 'emociones', 'colores'].includes(cat) ? 'adjetivo' : 'otro'),
    gender: m ? (/^(el|los)$/i.test(m[1]) ? 'm' : 'f') : undefined,
  };
  if (byKey.has(key)) return;
  entries.push(e);
  byKey.set(key, e);
}

for (const line of (LEX1 + LEX2).split('\n')) {
  const [es, hy, cat] = line.split('|');
  if (es && hy) addEntry(es.trim(), hy.trim(), (cat ?? 'básico').trim());
}
const verbList: string[] = [];
for (const line of LEX_VERBS.split('\n')) {
  const [es, hy] = line.split('|');
  if (!es || !hy) continue;
  const k = es.trim();
  if (verbList.includes(k)) continue;
  verbList.push(k);
  if (byKey.has(k)) { const ex = byKey.get(k)!; ex.pos = 'verbo'; continue; }
  addEntry(k, hy.trim(), 'verbo', 'verbo');
}

export function addCustomWords(list: { es: string; hy: string }[]) {
  for (const w of list) addEntry(w.es, w.hy, 'propio');
}

let formIndex: ReturnType<typeof buildFormIndex> | null = null;
const getFormIndex = () => (formIndex ??= buildFormIndex([...verbList.filter((v) => !v.endsWith('se')), ...verbList.filter((v) => v.endsWith('se')).map((v) => v.slice(0, -2))]));

export const allEntries = () => entries;
export const verbs = () => verbList;
export const entryCount = () => entries.length;
export const getEntry = (key: string) => byKey.get(key.toLowerCase());

const PRON_ENCLITIC = /(me|te|se|lo|la|le|nos|os|los|las|les)$/;
function stripAccents(s: string) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC'); }

export interface Lookup {
  word: string;
  entry?: Entry;
  lemma: string;
  grammar: string[];
}

/** Find the dictionary form and grammatical analysis for any clicked Spanish word. */
export function lookup(raw: string): Lookup {
  const word = raw.toLowerCase().replace(/^[¿¡"«(]+|[.,;:!?"»)…]+$/g, '');
  const grammar: string[] = [];
  const direct = byKey.get(word);
  // verb form analysis is useful even when the word is also a noun (e.g. "como")
  const forms = getFormIndex().get(word);
  if (forms) {
    for (const f of forms.slice(0, 3)) grammar.push(`${f.inf} → ${f.label}`);
  }
  if (direct) return { word, entry: direct, lemma: direct.es, grammar };
  if (forms) {
    const inf = forms[0].inf;
    const e = byKey.get(inf) ?? byKey.get(inf + 'se');
    return { word, entry: e, lemma: inf, grammar };
  }
  // plural / feminine
  const cands: [string, string][] = [];
  if (word.endsWith('ces')) cands.push([word.slice(0, -3) + 'z', 'Հոգնակի թիվ (-ces → -z)']);
  if (word.endsWith('es')) cands.push([word.slice(0, -2), 'Հոգնակի թիվ (-es)']);
  if (word.endsWith('s')) cands.push([word.slice(0, -1), 'Հոգնակի թիվ (-s)']);
  if (word.endsWith('as')) cands.push([word.slice(0, -2) + 'o', 'Իգական սեռ, հոգնակի']);
  if (word.endsWith('a')) cands.push([word.slice(0, -1) + 'o', 'Իգական սեռ (-o → -a)']);
  if (word.endsWith('ísima') || word.endsWith('ísimo')) cands.push([word.slice(0, -5) + 'o', 'Գերադրական աստիճան (-ísimo)']);
  if (word.endsWith('ita') || word.endsWith('ito')) cands.push([word.slice(0, -3) + word.slice(-1), 'Փաղաքշական ձև (-ito/-ita)']);
  for (const [c, note] of cands) {
    for (const k of [c, stripAccents(c), c.replace(/on$/, 'ón').replace(/an$/, 'án')]) {
      const e = byKey.get(k);
      if (e) return { word, entry: e, lemma: e.es, grammar: [note] };
    }
  }
  // verb + enclitic pronouns (dímelo, levántate, prepararla)
  let base = stripAccents(word);
  for (let i = 0; i < 2; i++) {
    const m = base.match(PRON_ENCLITIC);
    if (!m) break;
    base = base.slice(0, -m[1].length);
    const e = byKey.get(base) ?? byKey.get(base + 'se');
    const fx = getFormIndex().get(base);
    if (e && e.pos === 'verbo') return { word, entry: e, lemma: e.es, grammar: [`Բայ + կցված դերանուն (${word})`] };
    if (fx) {
      const inf = fx[0].inf;
      return { word, entry: byKey.get(inf) ?? byKey.get(inf + 'se'), lemma: inf, grammar: [`${fx[0].label} + կցված դերանուն`] };
    }
  }
  return { word, lemma: word, grammar };
}

/** Approximate pronunciation in Armenian letters (Castilian Spanish). */
export function transliterate(es: string): string {
  let s = es.toLowerCase();
  const out: string[] = [];
  const V = 'aeiouáéíóúü';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1] ?? '', prev = s[i - 1] ?? ' ';
    const two = c + n;
    const atStart = !/[a-záéíóúñü]/.test(prev);
    if (two === 'ch') { out.push('չ'); i++; continue; }
    if (two === 'll') { out.push('յ'); i++; continue; }
    if (two === 'rr') { out.push('ռ'); i++; continue; }
    if (two === 'qu') { out.push('կ'); i++; continue; }
    if (two === 'gu' && 'eéií'.includes(s[i + 2] ?? '')) { out.push('գ'); i++; continue; }
    switch (c) {
      case 'a': case 'á': out.push('ա'); break;
      case 'e': case 'é': out.push(atStart ? 'է' : 'ե'); break;
      case 'i': case 'í': out.push(V.includes(n) && n !== 'i' && !atStart ? 'յ' : 'ի'); break;
      case 'o': case 'ó': out.push(atStart ? 'օ' : 'ո'); break;
      case 'u': case 'ú': case 'ü': out.push(V.includes(n) && n !== 'u' ? 'վ' : 'ու'); break;
      case 'b': case 'v': out.push('բ'); break;
      case 'c': out.push('eéií'.includes(n) ? 'թ' : 'կ'); break;
      case 'z': out.push('թ'); break;
      case 'd': out.push('դ'); break;
      case 'f': out.push('ֆ'); break;
      case 'g': out.push('eéií'.includes(n) ? 'խ' : 'գ'); break;
      case 'h': break;
      case 'j': out.push('խ'); break;
      case 'k': out.push('կ'); break;
      case 'l': out.push('լ'); break;
      case 'm': out.push('մ'); break;
      case 'n': out.push('ն'); break;
      case 'ñ': out.push('նյ'); break;
      case 'p': out.push('պ'); break;
      case 'r': out.push(atStart || 'lns'.includes(prev) ? 'ռ' : 'ր'); break;
      case 's': out.push('ս'); break;
      case 't': out.push('տ'); break;
      case 'w': out.push('ու'); break;
      case 'x': out.push('կս'); break;
      case 'y': out.push(V.includes(n) ? 'յ' : 'ի'); break;
      default: out.push(c);
    }
  }
  return out.join('').replace(/^ո/, 'օ');
}

/** Short grammar hints shown for function words and categories. */
export function grammarHint(e?: Entry): string | null {
  if (!e) return null;
  if (e.pos === 'sustantivo') return e.gender === 'm' ? 'Գոյական, արական սեռ (el / los)' : 'Գոյական, իգական սեռ (la / las)';
  if (e.pos === 'adjetivo') return 'Ածական․ համաձայնվում է գոյականի սեռի և թվի հետ (-o / -a / -os / -as)';
  if (e.pos === 'verbo') return e.es.endsWith('se') ? 'Անդրադարձ բայ (me, te, se, nos, os, se)' : `Բայ, -${e.es.slice(-2)} խոնարհում`;
  const notes: Record<string, string> = {
    preposiciones: 'Նախդիր․ ցույց է տալիս կապը բառերի միջև',
    pronombres: 'Դերանուն',
    conectores: 'Կապակցիչ․ միացնում է նախադասության մասերը',
    artículos: 'Հոդ․ դրվում է գոյականից առաջ',
    preguntas: 'Հարցական բառ․ միշտ գրվում է շեշտանիշով',
  };
  return notes[e.cat] ?? null;
}

/** Example sentences registered by content modules. */
const corpus: { es: string; hy: string }[] = [];
export function registerSentences(list: { es: string; hy: string }[]) {
  for (const s of list) if (s.es && s.hy) corpus.push(s);
}
export function exampleFor(lemmaOrWord: string, exclude?: string): { es: string; hy: string } | null {
  const w = lemmaOrWord.toLowerCase().replace(/^(el|la|los|las)\s+/, '');
  const re = new RegExp(`(^|[^a-záéíóúñü])${w.replace(/[.*+?^${}()|[\]\\]/g, '')}([^a-záéíóúñü]|$)`, 'i');
  return corpus.find((s) => s.es !== exclude && re.test(s.es)) ?? null;
}

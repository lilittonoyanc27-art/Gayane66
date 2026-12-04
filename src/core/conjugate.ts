// Spanish conjugation engine: regular rules + stem changes + spelling rules + irregular tables.
export const PERSONS = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ustedes'] as const;
export const PERSONS_SHORT = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'] as const;
export type Tense =
  | 'presente' | 'perfecto' | 'indefinido' | 'imperfecto' | 'pluscuamperfecto' | 'futuro' | 'futuroPerfecto'
  | 'condicional' | 'condicionalCompuesto' | 'subjPresente' | 'subjImperfecto' | 'subjPerfecto';

export const TENSE_NAMES: Record<Tense, { es: string; hy: string; level: 'A1' | 'A2' | 'B1' | 'B2' }> = {
  presente: { es: 'Presente de indicativo', hy: 'Ներկա ժամանակ', level: 'A1' },
  perfecto: { es: 'Pretérito perfecto', hy: 'Վաղակատար անցյալ (այսօր, այս շաբաթ...)', level: 'A2' },
  indefinido: { es: 'Pretérito indefinido', hy: 'Անցյալ կատարյալ (երեկ, անցյալ տարի...)', level: 'A2' },
  imperfecto: { es: 'Pretérito imperfecto', hy: 'Անցյալ անկատար (սովորություն, նկարագրություն)', level: 'A2' },
  pluscuamperfecto: { es: 'Pretérito pluscuamperfecto', hy: 'Գերանցյալ (անցյալից առաջ)', level: 'B1' },
  futuro: { es: 'Futuro simple', hy: 'Ապառնի ժամանակ', level: 'A2' },
  futuroPerfecto: { es: 'Futuro perfecto', hy: 'Ապառնի վաղակատար', level: 'B1' },
  condicional: { es: 'Condicional simple', hy: 'Պայմանական եղանակ', level: 'B1' },
  condicionalCompuesto: { es: 'Condicional compuesto', hy: 'Պայմանական վաղակատար', level: 'B2' },
  subjPresente: { es: 'Presente de subjuntivo', hy: 'Ըղձական եղանակ, ներկա', level: 'B1' },
  subjImperfecto: { es: 'Imperfecto de subjuntivo', hy: 'Ըղձական եղանակ, անցյալ', level: 'B2' },
  subjPerfecto: { es: 'Pretérito perfecto de subjuntivo', hy: 'Ըղձական եղանակ, վաղակատար', level: 'B2' },
};

type Change = 'e>ie' | 'o>ue' | 'e>i' | 'u>ue';
interface VerbInfo {
  change?: Change;
  presYo?: string;
  pres?: string[];
  pretStem?: string;
  pret?: string[];
  imperf?: string[];
  futStem?: string;
  part?: string;
  impTu?: string;
  subj?: string[];
}

const IRR: Record<string, VerbInfo> = {
  ser: { pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'], pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'], imperf: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'], impTu: 'sé', subj: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'] },
  ir: { pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'], pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'], imperf: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'], impTu: 've', subj: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'] },
  estar: { pres: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'], pretStem: 'estuv', subj: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'] },
  haber: { pres: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'], pretStem: 'hub', futStem: 'habr', subj: ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'] },
  dar: { pres: ['doy', 'das', 'da', 'damos', 'dais', 'dan'], pret: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'], subj: ['dé', 'des', 'dé', 'demos', 'deis', 'den'] },
  ver: { presYo: 'veo', pret: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'], imperf: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'], part: 'visto' },
  saber: { pres: ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben'], pretStem: 'sup', futStem: 'sabr', subj: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'] },
  tener: { change: 'e>ie', presYo: 'tengo', pretStem: 'tuv', futStem: 'tendr', impTu: 'ten' },
  venir: { change: 'e>ie', presYo: 'vengo', pretStem: 'vin', futStem: 'vendr', impTu: 'ven' },
  poner: { presYo: 'pongo', pretStem: 'pus', futStem: 'pondr', part: 'puesto', impTu: 'pon' },
  hacer: { presYo: 'hago', pretStem: 'hic', futStem: 'har', part: 'hecho', impTu: 'haz' },
  decir: { change: 'e>i', presYo: 'digo', pretStem: 'dij', futStem: 'dir', part: 'dicho', impTu: 'di' },
  salir: { presYo: 'salgo', futStem: 'saldr', impTu: 'sal' },
  poder: { change: 'o>ue', pretStem: 'pud', futStem: 'podr' },
  querer: { change: 'e>ie', pretStem: 'quis', futStem: 'querr' },
  traer: { presYo: 'traigo', pretStem: 'traj' },
  caer: { presYo: 'caigo' },
  oír: { pres: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'], presYo: 'oigo' },
  conocer: { presYo: 'conozco' },
  parecer: { presYo: 'parezco' },
  ofrecer: { presYo: 'ofrezco' },
  conducir: { presYo: 'conduzco', pretStem: 'conduj' },
  traducir: { presYo: 'traduzco', pretStem: 'traduj' },
  andar: { pretStem: 'anduv' },
  seguir: { change: 'e>i', presYo: 'sigo' },
  escribir: { part: 'escrito' },
  abrir: { part: 'abierto' },
  volver: { change: 'o>ue', part: 'vuelto' },
  romper: { part: 'roto' },
  morir: { change: 'o>ue', part: 'muerto' },
  descubrir: { part: 'descubierto' },
  resolver: { change: 'o>ue', part: 'resuelto' },
  construir: { pres: ['construyo', 'construyes', 'construye', 'construimos', 'construís', 'construyen'], presYo: 'construyo' },
};

const CHANGES: Record<string, Change> = {
  pensar: 'e>ie', empezar: 'e>ie', cerrar: 'e>ie', entender: 'e>ie', perder: 'e>ie', preferir: 'e>ie', sentir: 'e>ie',
  despertar: 'e>ie', comenzar: 'e>ie', nevar: 'e>ie', merendar: 'e>ie', recomendar: 'e>ie', calentar: 'e>ie', divertir: 'e>ie',
  mentir: 'e>ie', encender: 'e>ie', sentar: 'e>ie', defender: 'e>ie',
  dormir: 'o>ue', encontrar: 'o>ue', costar: 'o>ue', recordar: 'o>ue', mostrar: 'o>ue', contar: 'o>ue', llover: 'o>ue',
  probar: 'o>ue', acostar: 'o>ue', soñar: 'o>ue', almorzar: 'o>ue', devolver: 'o>ue', mover: 'o>ue', colgar: 'o>ue', volar: 'o>ue',
  jugar: 'u>ue',
  pedir: 'e>i', servir: 'e>i', repetir: 'e>i', vestir: 'e>i', elegir: 'e>i', medir: 'e>i', reír: 'e>i', sonreír: 'e>i', corregir: 'e>i',
};

const accentMap: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

function info(inf: string): VerbInfo {
  const i = IRR[inf] ?? {};
  return { change: i.change ?? CHANGES[inf], ...i };
}
const cls = (inf: string) => (inf.endsWith('ar') ? 'ar' : inf.endsWith('er') ? 'er' : 'ir');
const stemOf = (inf: string) => inf.slice(0, inf.endsWith('ír') ? -2 : -2);

function applyChange(stem: string, ch: Change | undefined, mode: 'full' | 'weak'): string {
  if (!ch) return stem;
  const [from, to] = ch.split('>');
  const target = mode === 'weak' ? (from === 'e' ? 'i' : 'u') : to;
  const idx = stem.lastIndexOf(from);
  if (idx < 0) return stem;
  return stem.slice(0, idx) + target + stem.slice(idx + 1);
}

/** Attach an ending while keeping the infinitive's consonant sound. */
function attach(stem: string, ending: string, c: 'ar' | 'er' | 'ir'): string {
  const first = ending[0];
  const front = 'eéií'.includes(first);
  if (c === 'ar' && front) {
    if (stem.endsWith('c')) stem = stem.slice(0, -1) + 'qu';
    else if (stem.endsWith('g')) stem = stem.slice(0, -1) + 'gu';
    else if (stem.endsWith('z')) stem = stem.slice(0, -1) + 'c';
  } else if (c !== 'ar' && !front) {
    if (stem.endsWith('gu')) stem = stem.slice(0, -2) + 'g';
    else if (stem.endsWith('g')) stem = stem.slice(0, -1) + 'j';
    else if (stem.endsWith('c') && !stem.endsWith('qu')) stem = stem.slice(0, -1) + 'z';
  }
  return stem + ending;
}

const END = {
  pres: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
  pret: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
  imp: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'], ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
  fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  cond: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  subj: { ar: ['e', 'es', 'e', 'emos', 'éis', 'en'], er: ['a', 'as', 'a', 'amos', 'áis', 'an'], ir: ['a', 'as', 'a', 'amos', 'áis', 'an'] },
};

function simple(inf: string, tense: Tense): string[] {
  const v = info(inf);
  const c = cls(inf);
  const stem = inf.slice(0, -2);
  const vowelStem = c !== 'ar' && /[aeo]$/.test(stem);
  switch (tense) {
    case 'presente': {
      if (v.pres) return v.pres;
      return END.pres[c].map((e, i) => {
        if (i === 0 && v.presYo) return v.presYo;
        const s = i === 3 || i === 4 ? stem : applyChange(stem, v.change, 'full');
        return attach(s, e, c);
      });
    }
    case 'indefinido': {
      if (v.pret) return v.pret;
      if (v.pretStem) {
        const s = v.pretStem;
        const j = s.endsWith('j');
        const f = ['e', 'iste', 'o', 'imos', 'isteis', j ? 'eron' : 'ieron'].map((e) => s + e);
        if (inf === 'hacer') f[2] = 'hizo';
        return f;
      }
      if (vowelStem) return [stem + 'í', stem + 'íste', stem + 'yó', stem + 'ímos', stem + 'ísteis', stem + 'yeron'];
      return END.pret[c].map((e, i) => {
        const s = c === 'ir' && (i === 2 || i === 5) ? applyChange(stem, v.change, 'weak') : stem;
        return attach(s, e, c);
      });
    }
    case 'imperfecto':
      return v.imperf ?? END.imp[c].map((e) => stem + e);
    case 'futuro':
      return END.fut.map((e) => (v.futStem ?? inf.replace('ír', 'ir')) + e);
    case 'condicional':
      return END.cond.map((e) => (v.futStem ?? inf.replace('ír', 'ir')) + e);
    case 'subjPresente': {
      if (v.subj) return v.subj;
      const yo = simple(inf, 'presente')[0];
      const yoStem = yo.endsWith('o') ? yo.slice(0, -1) : stem;
      const se = END.subj[c];
      return se.map((e, i) => {
        if (i === 3 || i === 4) {
          if (v.presYo) return yoStem + e;
          const s = c === 'ir' ? applyChange(stem, v.change, 'weak') : stem;
          return attach(s, e, c);
        }
        if (v.presYo) return yoStem + e;
        return attach(applyChange(stem, v.change, 'full'), e, c);
      });
    }
    case 'subjImperfecto': {
      const p = simple(inf, 'indefinido')[5];
      const base = p.slice(0, -3);
      return ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) => {
        if (i !== 3) return base + e;
        const last = base.length - 1;
        return base.slice(0, last) + (accentMap[base[last]] ?? base[last]) + e;
      });
    }
    default:
      return [];
  }
}

export function participle(inf: string): string {
  const v = info(inf);
  if (v.part) return v.part;
  const c = cls(inf);
  const stem = inf.slice(0, -2);
  if (c === 'ar') return stem + 'ado';
  if (/[aeo]$/.test(stem)) return stem + 'ído';
  return stem + 'ido';
}

export function gerund(inf: string): string {
  if (inf === 'ir') return 'yendo';
  if (inf === 'poder') return 'pudiendo';
  const v = info(inf);
  const c = cls(inf);
  const stem = inf.slice(0, -2);
  if (c === 'ar') return stem + 'ando';
  if (/[aeo]$/.test(stem) || /[^gq]u$/.test(stem)) return stem + 'yendo';
  const s = c === 'ir' ? applyChange(stem, v.change, 'weak') : stem;
  return s + 'iendo';
}

export function conjugate(inf: string, tense: Tense): string[] {
  const reflexive = inf.endsWith('se') && inf.length > 4 && /[aeií]rse$/.test(inf);
  const base = reflexive ? inf.slice(0, -2) : inf;
  let forms: string[];
  const comp = (aux: Tense) => simple('haber', aux).map((h) => h + ' ' + participle(base));
  switch (tense) {
    case 'perfecto': forms = comp('presente'); break;
    case 'pluscuamperfecto': forms = comp('imperfecto'); break;
    case 'futuroPerfecto': forms = comp('futuro'); break;
    case 'condicionalCompuesto': forms = comp('condicional'); break;
    case 'subjPerfecto': forms = comp('subjPresente'); break;
    default: forms = simple(base, tense);
  }
  if (reflexive) {
    const pr = ['me', 'te', 'se', 'nos', 'os', 'se'];
    forms = forms.map((f, i) => pr[i] + ' ' + f);
  }
  return forms;
}

/** Affirmative imperative: [tú, usted, nosotros, vosotros, ustedes]; non-reflexive verbs only. */
export function imperative(inf: string): { tu: string; usted: string; nosotros: string; vosotros: string; ustedes: string; noTu: string } {
  const v = info(inf);
  const subj = simple(inf, 'subjPresente');
  const pres = simple(inf, 'presente');
  return {
    tu: v.impTu ?? pres[2],
    usted: subj[2],
    nosotros: inf === 'ir' ? 'vamos' : subj[3],
    vosotros: inf === 'ir' ? 'id' : inf.slice(0, -1) + 'd',
    ustedes: subj[5],
    noTu: 'no ' + subj[1],
  };
}

const ALL_TENSES = Object.keys(TENSE_NAMES) as Tense[];

/** Reverse index: conjugated form -> analyses. Built lazily for the given verbs. */
export function buildFormIndex(verbs: string[]) {
  const idx = new Map<string, { inf: string; label: string }[]>();
  const add = (form: string, inf: string, label: string) => {
    const k = form.toLowerCase();
    const arr = idx.get(k) ?? [];
    if (!arr.some((a) => a.inf === inf && a.label === label)) arr.push({ inf, label });
    idx.set(k, arr);
  };
  for (const inf of verbs) {
    if (inf.endsWith('se') && /[aeií]rse$/.test(inf)) continue;
    for (const t of ALL_TENSES) {
      if (['perfecto', 'pluscuamperfecto', 'futuroPerfecto', 'condicionalCompuesto', 'subjPerfecto'].includes(t)) continue;
      simple(inf, t).forEach((f, i) => add(f, inf, `${TENSE_NAMES[t].es} · ${PERSONS[i]}`));
    }
    add(participle(inf), inf, 'Participio · անցյալ դերբայ');
    add(gerund(inf), inf, 'Gerundio · դերբայ (-ing)');
    const im = imperative(inf);
    add(im.tu, inf, 'Imperativo · tú (հրամայական)');
    add(im.vosotros, inf, 'Imperativo · vosotros (հրամայական)');
  }
  return idx;
}

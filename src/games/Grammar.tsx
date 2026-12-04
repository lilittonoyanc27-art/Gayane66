import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import { Screen, GameCard, Tabs, Explain, Confetti, shuffle, pick, useCountdown, TimerBadge, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { QuizRunner } from '../components/QuizRunner';
import { TOPICS, LETTERS } from '../data/grammar';
import { itemsFor, lineItems, conjItem, transformItem, correctionItem, ORDER_POOL, COMMON_VERBS, imperativeItem } from '../data/grammarItems';
import { conjugate, TENSE_NAMES, PERSONS, type Tense } from '../core/conjugate';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { norm, speak } from '../core/speech';
import { sfx } from '../core/sound';

export default function Grammar({ route }: { route: string[] }) {
  const sub = route[1];
  const id = route[2];
  const back = sub ? 'escuela' : undefined;
  const { p } = useGame();
  const n = p.teacher.count;
  const titles: Record<string, [string, string, string]> = {
    tema: ['Tema', 'Թեմա', '📘'], conjugar: ['Conjugación rápida', 'Արագ խոնարհում', '⚡'], duelo: ['Duelo de gramática', 'Քերականական մենամարտ', '⚔️'],
    ordenar: ['Ordena la frase', 'Դասավորիր նախադասությունը', '🧩'], traducir: ['Traduce del armenio', 'Թարգմանիր հայերենից', '🇦🇲'], corregir: ['Corrige los errores', 'Ուղղիր սխալները', '🖍️'],
    transformar: ['Cambia el tiempo', 'Փոխիր ժամանակը', '⏳'], puertas: ['Las puertas mágicas', 'Կախարդական դռներ', '🚪'], cartas: ['Errores en las cartas', 'Սխալներ նամակներում', '✉️'],
    historia: ['Escribe tu historia', 'Գրիր քո պատմությունը', '✍️'], huecos: ['Palabras perdidas', 'Կորած բառեր', '🔍'],
  };
  const T = sub ? titles[sub] : null;
  return (
    <Screen title={T ? T[0] : 'Escuela de español'} hy={T ? T[1] : 'Իսպաներենի դպրոց · Քերականության ակադեմիա'} icon={T ? T[2] : '🏫'} back={back}>
      {!sub && <Hub />}
      {sub === 'tema' && <TopicPage id={id} />}
      {sub === 'conjugar' && <Conjugar />}
      {sub === 'duelo' && <QuizRunner gameId="duelo" area="duelo" title="Duelo" timePerQ={15} makeItems={() => shuffle([...itemsFor(p.teacher.topic, n, p.teacher.level), correctionItem(), transformItem()]).slice(0, n)} />}
      {sub === 'huecos' && <QuizRunner gameId="huecos" area="huecos" title="Palabras perdidas" makeItems={() => itemsFor(p.teacher.topic, n, p.teacher.level)} />}
      {sub === 'corregir' && <QuizRunner gameId="corregir" area="corregir" title="Corrige" makeItems={() => Array.from({ length: n }, correctionItem)} />}
      {sub === 'transformar' && <QuizRunner gameId="transformar" area="transformar" title="Cambia el tiempo" makeItems={() => Array.from({ length: n }, transformItem)} />}
      {sub === 'ordenar' && <Ordenar mode="ordenar" />}
      {sub === 'traducir' && <Ordenar mode="traducir" />}
      {sub === 'puertas' && <Doors />}
      {sub === 'cartas' && <Letters />}
      {sub === 'historia' && <Story />}
    </Screen>
  );
}

function Hub() {
  const { p, set } = useGame();
  const [lvl, setLvl] = useState<string>(p.teacher.level);
  const games = [
    ['huecos', '🔍', 'Palabras perdidas', 'Կորած բառեր'], ['conjugar', '⚡', 'Conjugación rápida', 'Արագ խոնարհում'], ['duelo', '⚔️', 'Duelo de gramática', 'Մենամարտ'],
    ['ordenar', '🧩', 'Ordena la frase', 'Դասավորիր'], ['traducir', '🇦🇲', 'Traduce del armenio', 'Թարգմանիր'], ['corregir', '🖍️', 'Corrige a los personajes', 'Ուղղիր կերպարներին'],
    ['transformar', '⏳', 'Presente → pasado/futuro', 'Փոխիր ժամանակը'], ['puertas', '🚪', 'Las puertas mágicas', 'Բացիր դռները'], ['cartas', '✉️', 'Errores en las cartas', 'Սխալներ նամակներում'], ['historia', '✍️', 'Escribe tu historia', 'Գրիր պատմություն'],
  ];
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 !p-4">
        <span className="text-5xl">👩‍🏫</span>
        <Es as="p" className="flex-1 text-lg" text="Bienvenida a la academia. Elige un tema o un juego de gramática." hy="Բարի գալուստ ակադեմիա։ Ընտրիր թեմա կամ քերականական խաղ։" />
        <Tabs value={lvl} onChange={(v) => { setLvl(v); set((q) => ({ ...q, teacher: { ...q.teacher, level: v as typeof q.teacher.level } })); }} items={['todos', 'A1', 'A2', 'B1', 'B2'].map((l) => ({ id: l, label: l }))} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {games.map(([id, i, es, hy]) => <GameCard key={id} icon={i} title={es} hy={hy} onClick={() => go('escuela/' + id)} />)}
      </div>
      <h3 className="text-lg font-bold">📚 Temas <span className="hy text-sm text-lila-500">· Թեմաներ</span></h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.filter((t) => lvl === 'todos' || t.level === lvl).map((t) => {
          const s = p.grammar[t.id];
          return (
            <button key={t.id} onClick={() => go('escuela/tema/' + t.id)} className="card !p-3 text-left transition hover:-translate-y-1">
              <div className="flex items-center justify-between"><span className="chip bg-lila-100 text-xs">{t.level}</span>{s && <span className="text-xs">{s.ok}/{s.total}</span>}</div>
              <div className="mt-1 font-bold">{t.es}</div><div className="hy text-xs text-lila-500">{t.hy}</div>
              {s && <Progress value={s.ok} max={s.total} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TopicPage({ id }: { id: string }) {
  const t = TOPICS.find((x) => x.id === id);
  const { p } = useGame();
  const [tab, setTab] = useState<'regla' | 'practica' | 'tabla'>('regla');
  const [verb, setVerb] = useState('hablar');
  if (!t) return null;
  const make = () => {
    let items = lineItems(t);
    if (t.tense) items = [...items, ...Array.from({ length: p.teacher.count }, () => conjItem(t.tense!, t.id))];
    if (t.id === 'imperativo') items = [...items, ...Array.from({ length: 6 }, imperativeItem)];
    if (t.id === 'vocabulario') return itemsFor('todos', p.teacher.count, 'A1');
    return shuffle(items).slice(0, p.teacher.count);
  };
  return (
    <div className="space-y-3">
      <Tabs value={tab} onChange={setTab} items={[{ id: 'regla', label: '📘 La regla · Կանոն' }, { id: 'practica', label: '✏️ Práctica' }, ...(t.tense ? [{ id: 'tabla' as const, label: '📊 Tabla de verbos' }] : [])]} />
      {tab === 'regla' && (
        <div className="card space-y-3">
          <div className="flex items-center gap-2"><span className="chip bg-lila-100">{t.level}</span><h2 className="text-2xl font-bold">{t.es}</h2></div>
          <p className="hy hy-keep rounded-2xl bg-rosa-50 p-4 text-lg leading-relaxed">{t.rule}</p>
          <div className="rounded-2xl bg-white/80 p-4"><div className="text-sm text-lila-500">Ejemplo · Օրինակ</div><Es as="div" className="text-xl" text={t.example} hy={t.exampleHy} /><div className="hy text-lila-500">{t.exampleHy}</div></div>
          <button className="btn-primary" onClick={() => setTab('practica')}>✏️ ¡A practicar!</button>
        </div>
      )}
      {tab === 'practica' && <QuizRunner gameId={'tema-' + t.id} area={t.id} title={t.es} makeItems={make} />}
      {tab === 'tabla' && t.tense && (
        <div className="card space-y-3">
          <select className="rounded-xl border border-lila-200 bg-white p-2" value={verb} onChange={(e) => setVerb(e.target.value)}>{COMMON_VERBS.map((v) => <option key={v}>{v}</option>)}</select>
          <table className="w-full text-left">
            <tbody>{conjugate(verb, t.tense).map((f, i) => <tr key={i} className="border-b border-lila-100"><td className="py-1 text-lila-500">{PERSONS[i]}</td><td className="font-bold">{f}</td><td><button onClick={() => speak(`${PERSONS[i].split('/')[0]} ${f}`)}>🔊</button></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const SPEED_TENSES: Tense[] = ['presente', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'perfecto', 'subjPresente'];
function Conjugar() {
  const { answer, reward, gamePlayed } = useGame();
  const [tense, setTense] = useState<Tense>('presente');
  const [running, setRunning] = useState(false);
  const [q, setQ] = useState({ verb: 'hablar', i: 0 });
  const [val, setVal] = useState('');
  const [score, setScore] = useState(0);
  const [last, setLast] = useState<{ ok: boolean; c: string } | null>(null);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const next = () => setQ({ verb: pick(COMMON_VERBS), i: Math.floor(Math.random() * 6) });
  const { left, reset } = useCountdown(60, running, () => { setRunning(false); setDone(true); reward(score * 3, score, score >= 15 ? 1 : 0); gamePlayed('conjugar', score); });
  const correct = conjugate(q.verb, tense)[q.i];
  const submit = () => {
    const ok = norm(val) === norm(correct) && val.trim().toLowerCase() === correct;
    const almost = !ok && norm(val) === norm(correct);
    answer(tense, ok, ok ? undefined : { prompt: `(${PERSONS[q.i]}) ${q.verb} – ${TENSE_NAMES[tense].es}`, given: val, correct, note: almost ? 'Ուշադրություն դարձրու շեշտանիշին (tilde)։' : TENSE_NAMES[tense].hy });
    if (ok) setScore((s) => s + 1);
    setLast({ ok, c: correct }); setVal(''); next(); input.current?.focus();
  };
  return (
    <div className="card mx-auto max-w-xl space-y-3 text-center">
      <div className="flex flex-wrap justify-center gap-1">{SPEED_TENSES.map((t) => <button key={t} disabled={running} className={`chip ${tense === t ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setTense(t)}>{TENSE_NAMES[t].es}</button>)}</div>
      {!running ? (
        <div className="space-y-2">
          {done && <div className="text-3xl font-bold">⚡ {score} formas correctas</div>}
          <p className="hy">60 վայրկյանում խոնարհիր որքան հնարավոր է շատ բայեր։</p>
          <button className="btn-primary text-lg" onClick={() => { setScore(0); setDone(false); next(); reset(60); setRunning(true); setLast(null); setTimeout(() => input.current?.focus(), 50); }}>▶ ¡Empezar!</button>
        </div>
      ) : (
        <>
          <div className="flex justify-between"><TimerBadge left={left} total={60} /><span className="chip bg-white">✓ {score}</span></div>
          <div className="text-3xl font-bold"><span className="text-lila-500">{PERSONS[q.i]}</span> · {q.verb}</div>
          <div className="hy text-sm text-lila-500">{TENSE_NAMES[tense].hy}</div>
          <input ref={input} className="w-full rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-2xl" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} autoCapitalize="none" autoCorrect="off" />
          <div className="flex flex-wrap justify-center gap-1">{'áéíóúñ'.split('').map((c) => <button key={c} className="btn-soft !px-3 !py-1" onClick={() => { setVal(val + c); input.current?.focus(); }}>{c}</button>)}<button className="btn-primary" onClick={submit}>↵</button></div>
          {last && <div className={last.ok ? 'text-emerald-600' : 'text-red-600'}>{last.ok ? '✓ ¡Bien!' : `✗ ${last.c}`}</div>}
        </>
      )}
    </div>
  );
}

function Ordenar({ mode }: { mode: 'ordenar' | 'traducir' }) {
  const { answer, reward, gamePlayed } = useGame();
  const pool = useMemo(() => shuffle(ORDER_POOL()), []);
  const [i, setI] = useState(0);
  const s = pool[i % pool.length];
  const target = s.es.replace(/[.¿?¡!]/g, '').split(' ').filter(Boolean);
  const [bank, setBank] = useState<{ id: number; w: string }[]>([]);
  const [built, setBuilt] = useState<{ id: number; w: string }[]>([]);
  const [res, setRes] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  useEffect(() => { const b = target.map((w, k) => ({ id: k, w })); setBank(shuffle(b)); setBuilt([]); setRes(null); }, [i]);
  const check = () => {
    const ok = built.map((b) => b.w).join(' ') === target.join(' ');
    setRes(ok); answer(mode, ok, ok ? undefined : { prompt: s.hy, given: built.map((b) => b.w).join(' '), correct: s.es });
    if (ok) { setScore(score + 1); reward(4, 1); speak(s.es); }
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <div className="flex justify-between text-sm"><span>{i + 1}</span><span>✓ {score}</span></div>
      {mode === 'traducir' ? <div className="hy hy-keep rounded-2xl bg-rosa-50 p-3 text-xl">🇦🇲 {s.hy}</div> : <div className="hy text-sm text-lila-500">Քաշիր կամ սեղմիր բառերը ճիշտ հերթականությամբ։ <span className="opacity-70">({s.hy})</span></div>}
      <Reorder.Group axis="x" values={built} onReorder={setBuilt} className="flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-lila-300 bg-white/60 p-3">
        {built.map((b) => (
          <Reorder.Item key={b.id} value={b} className="cursor-grab rounded-xl bg-gradient-to-r from-rosa-400 to-lila-500 px-3 py-2 font-semibold text-white" onClick={() => { if (res !== null) return; setBuilt(built.filter((x) => x.id !== b.id)); setBank([...bank, b]); }}>{b.w}</Reorder.Item>
        ))}
      </Reorder.Group>
      <div className="flex flex-wrap gap-2">
        {bank.map((b) => <motion.button layout key={b.id} className="rounded-xl bg-white px-3 py-2 font-semibold shadow" onClick={() => { sfx.click(); setBank(bank.filter((x) => x.id !== b.id)); setBuilt([...built, b]); }}>{b.w}</motion.button>)}
      </div>
      {res === null ? <button className="btn-primary w-full" disabled={bank.length > 0} onClick={check}>✓ Comprobar</button> : (
        <><Explain ok={res} correct={s.es} es={s.es} /><button className="btn-primary w-full" onClick={() => { if (i % 10 === 9) gamePlayed(mode, score); setI(i + 1); }}>Siguiente →</button></>
      )}
    </div>
  );
}

function Doors() {
  const { p } = useGame();
  const [opened, setOpened] = useState(0);
  const [items] = useState(() => itemsFor(p.teacher.topic, 7, p.teacher.level));
  const [chosen, setChosen] = useState<number | null>(null);
  const { answer, reward } = useGame();
  const it = items[opened];
  const opts = useMemo(() => (it ? shuffle(it.options.map((o, k) => ({ o, k }))) : []), [opened]);
  if (!it) return (
    <div className="card space-y-3 text-center"><Confetti run /><div className="text-7xl">👑💎</div><Es as="h2" className="text-2xl font-bold" text="¡Has abierto todas las puertas! El tesoro es tuyo." hy="Բացեցիր բոլոր դռները։ Գանձը քոնն է։" /><button className="btn-primary" onClick={() => location.reload()}>🔄</button></div>
  );
  return (
    <div className="space-y-3">
      <div className="flex justify-center gap-2">{items.map((_, k) => <motion.div key={k} animate={{ rotateY: k < opened ? -70 : 0 }} style={{ transformOrigin: 'left' }} className={`flex h-20 w-12 items-center justify-center rounded-t-xl border-4 ${k < opened ? 'border-emerald-300 bg-emerald-100' : k === opened ? 'border-oro-400 bg-amber-700' : 'border-slate-400 bg-amber-900'} text-xl`}>{k < opened ? '✓' : '🔒'}</motion.div>)}</div>
      <div className="card mx-auto max-w-xl space-y-3">
        <div className="hy text-sm text-lila-500">Դուռ {opened + 1}: պատասխանիր ճիշտ, որ բացվի</div>
        <Es as="div" className="text-xl font-semibold" text={it.prompt} hy={it.promptHy} />
        {opts.map(({ o, k }) => <div key={k} role="button" className={`opt ${chosen !== null && k === it.answer ? 'opt-ok' : chosen === k ? 'opt-bad' : ''}`} onClick={() => {
          if (chosen !== null) return; setChosen(k); const ok = k === it.answer;
          answer(it.area ?? 'puertas', ok, ok ? undefined : { prompt: it.prompt, given: o, correct: it.options[it.answer], note: it.explainHy });
          if (ok) { reward(5, 2); sfx.ding(); }
        }}><Es text={o} tools={false} /></div>)}
        {chosen !== null && (chosen === it.answer ? <button className="btn-primary w-full" onClick={() => { setOpened(opened + 1); setChosen(null); }}>🚪 Abrir la puerta</button>
          : <><Explain ok={false} correct={it.options[it.answer]} hy={it.explainHy} /><button className="btn-soft w-full" onClick={() => setChosen(null)}>🔁 Intentar otra vez</button></>)}
      </div>
    </div>
  );
}

function Letters() {
  const { answer, reward } = useGame();
  const [i, setI] = useState(0);
  const L = LETTERS[i % LETTERS.length];
  const parts = useMemo(() => L.text.split(/(\[[^\]]+\])/), [i]);
  const errs = parts.filter((x) => x.startsWith('[')).filter((x) => { const [a, b] = x.slice(1, -1).split('|'); return a !== b; }).length;
  const [marked, setMarked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const check = () => {
    setChecked(true);
    let good = 0;
    parts.forEach((x, k) => { if (!x.startsWith('[')) return; const [a, b] = x.slice(1, -1).split('|'); const isErr = a !== b; const m = marked.includes(k); if (isErr && m) good++; if (isErr !== m) answer('cartas', false, { prompt: L.title, given: m ? a + ' (marcado)' : a, correct: b }); });
    if (good) { answer('cartas', true); reward(good * 4, good * 2); }
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <div className="flex items-center justify-between"><h3 className="font-bold">✉️ {L.title} <span className="hy text-sm text-lila-500">· {L.hy}</span></h3><span className="chip bg-lila-100">{L.level}</span></div>
      <p className="hy text-sm text-lila-500">Նամակում կա {errs} սխալ։ Սեղմիր սխալ բառերի վրա։</p>
      <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-loose" style={{ fontFamily: 'Georgia, serif' }}>
        {parts.map((x, k) => {
          if (!x.startsWith('[')) return <span key={k}>{x}</span>;
          const [a, b] = x.slice(1, -1).split('|');
          const m = marked.includes(k);
          const cls = checked ? (a !== b ? (m ? 'bg-emerald-200' : 'bg-red-200') : m ? 'bg-red-200' : '') : m ? 'bg-rosa-200' : 'hover:bg-rosa-50';
          return <span key={k} role="button" className={`cursor-pointer rounded px-0.5 ${cls}`} onClick={() => !checked && setMarked(m ? marked.filter((z) => z !== k) : [...marked, k])}>{a}{checked && a !== b && <sup className="text-emerald-700"> {b}</sup>}</span>;
        })}
      </div>
      {!checked ? <button className="btn-primary w-full" onClick={check}>✓ Comprobar</button> : <button className="btn-primary w-full" onClick={() => { setI(i + 1); setMarked([]); setChecked(false); }}>✉️ Siguiente carta</button>}
    </div>
  );
}

const STORY_PROMPTS = [
  { es: 'Cuenta qué hiciste el fin de semana pasado.', hy: 'Պատմիր, թե ինչ արեցիր անցյալ շաբաթ-կիրակի։', tense: 'indefinido' as Tense, words: ['ayer', 'después', 'luego'] },
  { es: 'Describe cómo era tu vida cuando eras pequeña.', hy: 'Նկարագրիր, թե ինչպիսին էր կյանքդ, երբ փոքր էիր։', tense: 'imperfecto' as Tense, words: ['cuando', 'siempre', 'era'] },
  { es: 'Escribe tus planes para las vacaciones de invierno.', hy: 'Գրիր ձմեռային արձակուրդի ծրագրերդ։', tense: 'futuro' as Tense, words: ['mañana', 'después', 'nieve'] },
  { es: '¿Qué harías si fueras una bailarina famosa?', hy: 'Ի՞նչ կանեիր, եթե հայտնի պարուհի լինեիր։', tense: 'condicional' as Tense, words: ['si', 'viajaría', 'escenario'] },
];
function Story() {
  const { reward, set, p } = useGame();
  const [k, setK] = useState(0);
  const P = STORY_PROMPTS[k % STORY_PROMPTS.length];
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const used = P.words.filter((w) => norm(text).includes(norm(w)));
  const verbsUsed = COMMON_VERBS.filter((v) => conjugate(v, P.tense).some((f) => new RegExp(`\\b${f}\\b`, 'i').test(text)));
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Es as="div" className="text-xl font-semibold" text={P.es} hy={P.hy} />
      <div className="hy text-sm text-lila-500">Օգտագործիր՝ {P.words.join(', ')} և {TENSE_NAMES[P.tense].hy}։ Առնվազն 30 բառ։</div>
      <textarea className="h-48 w-full rounded-2xl border-2 border-lila-200 bg-white/80 p-3" value={text} onChange={(e) => setText(e.target.value)} placeholder="Había una vez..." />
      <div className="flex flex-wrap gap-2 text-sm">
        <span className={`chip ${words.length >= 30 ? 'bg-emerald-100' : 'bg-white'}`}>📝 {words.length}/30</span>
        {P.words.map((w) => <span key={w} className={`chip ${used.includes(w) ? 'bg-emerald-100' : 'bg-white'}`}>{w}</span>)}
        <span className={`chip ${verbsUsed.length >= 2 ? 'bg-emerald-100' : 'bg-white'}`}>⏳ {TENSE_NAMES[P.tense].es}: {verbsUsed.join(', ') || '—'}</span>
      </div>
      {!sent ? <button className="btn-primary w-full" disabled={words.length < 30 || used.length < 2} onClick={() => { setSent(true); reward(30, 15, 1, '¡Historia escrita!'); set((q) => ({ ...q, mistakes: q.mistakes })); speak(text); }}>📤 Enviar a la profesora</button>
        : <div className="space-y-2"><div className="rounded-2xl bg-emerald-50 p-3">✅ ¡Muy bien! Tu historia se ha leído en voz alta. La profesora puede revisarla contigo.</div><button className="btn-soft w-full" onClick={() => { setK(k + 1); setText(''); setSent(false); }}>✍️ Otro tema</button></div>}
      {p && null}
    </div>
  );
}

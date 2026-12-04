import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Tabs, shuffle, Explain } from '../components/ui';
import { Es } from '../components/Translate';
import { useGame, type WordStatus } from '../core/store';
import { allEntries, CATEGORY_HY, transliterate } from '../core/dictionary';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

type Tab = 'mis' | 'tarjetas' | 'repaso' | 'todo';
const STATUS: Record<WordStatus, { es: string; hy: string; c: string }> = {
  nuevo: { es: 'Nuevo', hy: 'Նոր', c: 'bg-sky-100 text-sky-700' },
  aprendiendo: { es: 'Aprendiendo', hy: 'Սովորում եմ', c: 'bg-amber-100 text-amber-700' },
  sabido: { es: 'Lo sé', hy: 'Գիտեմ', c: 'bg-emerald-100 text-emerald-700' },
};

export default function Dictionary() {
  const [tab, setTab] = useState<Tab>('mis');
  return (
    <Screen title="Mi diccionario" hy="Իմ իսպաներեն-հայերեն բառարանը" icon="📖" pausable={false}>
      <div className="space-y-3">
        <Tabs value={tab} onChange={setTab} items={[{ id: 'mis', label: '⭐ Mis palabras' }, { id: 'tarjetas', label: '🃏 Tarjetas' }, { id: 'repaso', label: '🔁 Repaso difícil' }, { id: 'todo', label: `📚 Todo (${allEntries().length})` }]} />
        {tab === 'mis' && <MyWords />}
        {tab === 'tarjetas' && <Flashcards />}
        {tab === 'repaso' && <Review />}
        {tab === 'todo' && <AllWords />}
      </div>
    </Screen>
  );
}

function MyWords() {
  const { p, set } = useGame();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [st, setSt] = useState<WordStatus | ''>('');
  const cats = [...new Set(p.words.map((w) => w.cat))];
  const list = p.words.filter((w) => (!q || w.es.toLowerCase().includes(q.toLowerCase()) || w.hy.includes(q)) && (!cat || w.cat === cat) && (!st || w.status === st));
  const setStatus = (es: string, s: WordStatus) => set((x) => ({ ...x, words: x.words.map((w) => (w.es === es ? { ...w, status: s } : w)) }));
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap gap-2 !p-3">
        <input className="flex-1 rounded-xl border border-lila-200 bg-white px-3 py-2" placeholder="🔎 Buscar · Որոնել" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-xl border border-lila-200 bg-white px-2" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas las categorías</option>{cats.map((c) => <option key={c} value={c}>{c} · {CATEGORY_HY[c]}</option>)}
        </select>
        <select className="rounded-xl border border-lila-200 bg-white px-2" value={st} onChange={(e) => setSt(e.target.value as WordStatus | '')}>
          <option value="">Todos</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.es} · {v.hy}</option>)}
        </select>
      </div>
      {p.words.length === 0 && <div className="card hy">Բառարանդ դեռ դատարկ է։ Սեղմիր ցանկացած իսպաներեն բառի վրա և ընտրիր «Guardar»։ Կամ ավելացրու բառեր «Todo» բաժնից։</div>}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((w) => (
          <div key={w.es} className="card !p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-lila-700">{w.es}</span>
              <button onClick={() => speak(w.es)}>🔊</button>
            </div>
            <div className="hy">{w.hy} <span className="text-xs text-lila-500">[{transliterate(w.es.replace(/^(el|la|los|las) /, ''))}]</span></div>
            {w.example && <div className="text-xs italic">«{w.example}»</div>}
            <div className="flex flex-wrap items-center gap-1 text-xs">
              <span className="chip bg-lila-100 hy">{CATEGORY_HY[w.cat] ?? w.cat}</span>
              {(Object.keys(STATUS) as WordStatus[]).map((s) => <button key={s} onClick={() => setStatus(w.es, s)} className={`chip ${w.status === s ? STATUS[s].c : 'bg-white'}`}>{STATUS[s].es}</button>)}
              <button className="ml-auto" title="Borrar" onClick={() => set((x) => ({ ...x, words: x.words.filter((y) => y.es !== w.es) }))}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Flashcards() {
  const { p, set, reward } = useGame();
  const deck = useMemo(() => shuffle(p.words.filter((w) => w.status !== 'sabido')), [p.words.length]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [dir, setDir] = useState<'es' | 'hy'>('es');
  if (deck.length === 0) return <div className="card hy">Քարտեր չկան։ Պահպանիր բառեր կամ բոլոր բառերդ արդեն «Lo sé» են։</div>;
  const w = deck[i % deck.length];
  const mark = (known: boolean) => {
    if (known) sfx.ok(); else sfx.bad();
    set((x) => ({ ...x, words: x.words.map((y) => y.es === w.es ? { ...y, ok: y.ok + (known ? 1 : 0), wrong: y.wrong + (known ? 0 : 1), status: known ? (y.ok + 1 >= 3 ? 'sabido' : 'aprendiendo') : 'aprendiendo' } : y) }));
    if (known) reward(2, 1);
    setFlip(false); setI(i + 1);
  };
  return (
    <div className="mx-auto max-w-md space-y-3 text-center">
      <Tabs value={dir} onChange={setDir} items={[{ id: 'es', label: 'Español → Հայերեն' }, { id: 'hy', label: 'Հայերեն → Español' }]} />
      <motion.div key={i + String(flip)} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} className="card flex h-56 cursor-pointer flex-col items-center justify-center" onClick={() => { setFlip(!flip); if (!flip && dir === 'hy') speak(w.es); }}>
        {(dir === 'es') !== flip ? (
          <><div className="text-3xl font-bold text-lila-700">{w.es}</div><button className="mt-2" onClick={(e) => { e.stopPropagation(); speak(w.es); }}>🔊</button></>
        ) : <div className="hy text-3xl font-bold">{w.hy}</div>}
        <div className="mt-3 text-xs text-lila-500">Toca para girar · Սեղմիր՝ շրջելու համար</div>
      </motion.div>
      <div className="flex gap-2">
        <button className="btn-soft flex-1" onClick={() => mark(false)}>😕 No lo sé</button>
        <button className="btn-primary flex-1" onClick={() => mark(true)}>😊 Lo sé</button>
      </div>
      <div className="text-sm text-lila-500">{(i % deck.length) + 1} / {deck.length}</div>
    </div>
  );
}

function Review() {
  const { p, set, answer } = useGame();
  const hard = useMemo(() => [...p.words].sort((a, b) => (b.wrong - b.ok) - (a.wrong - a.ok)).slice(0, 20), [p.words.length]);
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [res, setRes] = useState<null | boolean>(null);
  if (hard.length < 1) return <div className="card hy">Կրկնելու համար պահպանիր առնվազն մեկ բառ։</div>;
  const w = hard[i % hard.length];
  const target = w.es.replace(/^(el|la|los|las) /, '').toLowerCase();
  const check = () => {
    const ok = val.trim().toLowerCase().replace(/^(el|la|los|las) /, '') === target;
    setRes(ok);
    answer('vocabulario', ok, ok ? undefined : { prompt: w.hy, given: val, correct: w.es });
    set((x) => ({ ...x, words: x.words.map((y) => y.es === w.es ? { ...y, ok: y.ok + (ok ? 1 : 0), wrong: y.wrong + (ok ? 0 : 1) } : y) }));
  };
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <p className="hy text-sm">Գրիր իսպաներեն՝</p>
      <div className="hy text-3xl font-bold">{w.hy}</div>
      <input className="w-full rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-xl" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && res === null && check()} autoFocus />
      {res === null ? <button className="btn-primary w-full" onClick={check}>Comprobar</button> : (
        <>
          <Explain ok={res} correct={w.es} />
          <button className="btn-primary w-full" onClick={() => { setI(i + 1); setVal(''); setRes(null); }}>Siguiente →</button>
        </>
      )}
      <div className="flex flex-wrap justify-center gap-1">{'áéíóúñü'.split('').map((c) => <button key={c} className="btn-soft !px-3 !py-1" onClick={() => setVal(val + c)}>{c}</button>)}</div>
    </div>
  );
}

function AllWords() {
  const { saveWord, hasWord } = useGame();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const all = allEntries();
  const cats = [...new Set(all.map((e) => e.cat))];
  const list = all.filter((e) => (!q || e.es.toLowerCase().includes(q.toLowerCase()) || e.hy.includes(q)) && (!cat || e.cat === cat)).slice(0, 300);
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap gap-2 !p-3">
        <input className="flex-1 rounded-xl border border-lila-200 bg-white px-3 py-2" placeholder="🔎 español o հայերեն" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-xl border border-lila-200 bg-white px-2" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas · Բոլորը</option>{cats.map((c) => <option key={c} value={c}>{c} · {CATEGORY_HY[c]}</option>)}
        </select>
      </div>
      <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => (
          <div key={e.key} className="flex items-center gap-2 rounded-xl bg-white/70 px-3 py-2 text-sm">
            <button onClick={() => speak(e.es)}>🔊</button>
            <Es text={e.es} tools={false} className="font-semibold" />
            <span className="hy flex-1 truncate text-lila-500">{e.hy}</span>
            <button disabled={hasWord(e.es)} onClick={() => saveWord({ es: e.es, hy: e.hy, cat: e.cat })}>{hasWord(e.es) ? '✓' : '⭐'}</button>
          </div>
        ))}
      </div>
      {list.length === 300 && <p className="text-center text-sm text-lila-500">Mostrando 300 · usa la búsqueda</p>}
    </div>
  );
}

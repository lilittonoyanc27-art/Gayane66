import { useEffect, useMemo, useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import { PlayerSetup, type PlayMode, Confetti, shuffle, pick, makePlayers, Scoreboard, Winner, type Player, useStopwatch, Progress, Explain } from '../../components/ui';
import { Es } from '../../components/Translate';
import { useGame } from '../../core/store';
import { speak, norm } from '../../core/speech';
import { sfx } from '../../core/sound';
import { gameWords } from '../../data';
import { CATEGORY_HY } from '../../core/dictionary';
import { ORDER_POOL } from '../../data/grammarItems';

const CATS = ['comida', 'ropa', 'casa', 'animales', 'ciudad', 'viajes', 'navidad', 'emociones', 'baile', 'escuela', 'naturaleza', 'cuerpo', 'colores', 'profesiones'];
function CatPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return <div className="flex flex-wrap gap-1">{['todas', ...CATS].map((c) => <button key={c} className={`chip text-xs ${value === c ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => onChange(c)}>{c === 'todas' ? '🌈 todas' : c} {c !== 'todas' && <span className="hy text-[10px] opacity-70">{CATEGORY_HY[c]}</span>}</button>)}</div>;
}
const wordsOf = (cat: string, min = 3, max = 10) => { const w = gameWords({ minLen: min, maxLen: max, cats: cat === 'todas' ? undefined : [cat] }); return w.length >= 8 ? w : gameWords({ minLen: min, maxLen: max }); };
const upper = (s: string) => s.toUpperCase();
const plain = (s: string) => upper(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/Ñ/g, 'Ñ');

// ================= MEMORY =================
export function Memory() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [cat, setCat] = useState('todas');
  const [size, setSize] = useState(8);
  if (!mode) return <div className="mx-auto max-w-xl space-y-3"><div className="card space-y-2"><Es as="p" text="Encuentra las parejas: la palabra en español y su traducción al armenio." hy="Գտիր զույգերը՝ իսպաներեն բառը և դրա հայերեն թարգմանությունը։" /><CatPicker value={cat} onChange={setCat} /><div className="flex gap-1">{[6, 8, 12].map((n) => <button key={n} className={`chip ${size === n ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => setSize(n)}>{n} parejas</button>)}</div></div><PlayerSetup onStart={setMode} /></div>;
  return <MemoryGame key={mode + cat + size} mode={mode} cat={cat} size={size} onExit={() => setMode(null)} />;
}
function MemoryGame({ mode, cat, size, onExit }: { mode: PlayMode; cat: string; size: number; onExit: () => void }) {
  const { reward, gamePlayed, track, saveWord } = useGame();
  const cards = useMemo(() => shuffle(shuffle(wordsOf(cat)).slice(0, size).flatMap((w, k) => [{ id: k * 2, pair: k, text: w.es, es: true, w }, { id: k * 2 + 1, pair: k, text: w.hy, es: false, w }])), []);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const [turn, setTurn] = useState(0);
  const [moves, setMoves] = useState(0);
  const finished = done.length === size;
  const { t: secs } = useStopwatch(!finished);
  const seen = useMemo(() => new Map<number, number>(), []);
  useEffect(() => { if (finished) { sfx.win(); track('board'); gamePlayed('memoria', players[0].score); reward(15 + size * 2, 6 + size, moves <= size * 1.6 ? 1 : 0); } }, [finished]);
  const flip = (k: number) => {
    if (open.length === 2 || open.includes(k) || done.includes(cards[k].pair)) return;
    const c = cards[k]; seen.set(c.id, k); if (c.es) speak(c.text);
    const nx = [...open, k]; setOpen(nx);
    if (nx.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nx.map((i) => cards[i]);
      if (a.pair === b.pair) { sfx.ok(); setTimeout(() => { setDone((d) => [...d, a.pair]); setOpen([]); }, 500); setPlayers((ps) => ps.map((p, i) => (i === turn ? { ...p, score: p.score + 1, correct: p.correct + 1 } : p))); }
      else { sfx.bad(); setTimeout(() => { setOpen([]); if (mode !== 'solo') setTurn((t) => 1 - t); }, 1100); }
    }
  };
  useEffect(() => {
    if (mode !== 'bot' || turn !== 1 || finished || open.length) return;
    const id = setTimeout(() => {
      const avail = cards.map((_, i) => i).filter((i) => !done.includes(cards[i].pair));
      const known = avail.find((i) => avail.some((j) => j !== i && cards[j].pair === cards[i].pair && seen.has(cards[j].id) && seen.has(cards[i].id)) && Math.random() < 0.7);
      const a = known ?? pick(avail);
      flip(a);
      setTimeout(() => { const partner = avail.find((j) => j !== a && cards[j].pair === cards[a].pair && seen.has(cards[j].id) && Math.random() < 0.7); flip(partner ?? pick(avail.filter((j) => j !== a))); }, 700);
    }, 900);
    return () => clearTimeout(id);
  }, [turn, open, done]);
  if (finished) return <Winner players={players} onAgain={onExit} extra={<div>⏱ {secs}s · {moves} jugadas</div>} />;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><Scoreboard players={players} turn={turn} /><span className="chip bg-white">⏱ {secs}s · {moves}</span></div>
      <div className={`grid gap-2 ${size > 8 ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-4'}`}>
        {cards.map((c, k) => {
          const up = open.includes(k) || done.includes(c.pair);
          return (
            <motion.button key={c.id} onClick={() => (mode !== 'bot' || turn === 0) && flip(k)} animate={{ rotateY: up ? 0 : 180 }} className={`flex aspect-[4/3] items-center justify-center rounded-2xl p-1 text-center text-sm font-semibold shadow sm:text-base ${up ? (done.includes(c.pair) ? 'bg-emerald-100' : 'bg-white') : 'bg-gradient-to-br from-rosa-400 to-lila-500 text-transparent'}`}>
              {up ? <span className={c.es ? '' : 'hy'}>{c.text}</span> : '❄'}
            </motion.button>
          );
        })}
      </div>
      {done.length > 0 && <div className="flex flex-wrap gap-1">{cards.filter((c) => c.es && done.includes(c.pair)).map((c) => <button key={c.id} className="chip bg-white text-xs" onClick={() => saveWord({ es: c.w.es, hy: c.w.hy, cat: c.w.cat }) && sfx.coin()}>⭐ {c.text}</button>)}</div>}
    </div>
  );
}

// ================= HANGMAN =================
export function Hangman() {
  const { answer, reward, gamePlayed, track } = useGame();
  const [cat, setCat] = useState('todas');
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [w, setW] = useState(() => pick(wordsOf('todas', 4, 10)));
  const [used, setUsed] = useState<string[]>([]);
  const [players, setPlayers] = useState<Player[]>(makePlayers('solo'));
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [secret, setSecret] = useState('');
  const target = plain(w.key);
  const fails = used.filter((l) => !target.includes(l)).length;
  const won = [...target].every((c) => !/[A-ZÑ]/.test(c) || used.includes(c));
  const lost = fails >= 7;
  useEffect(() => { if (won || lost) { answer('vocabulario', won, won ? undefined : { prompt: w.hy, given: used.join(''), correct: w.key }); if (won) { setPlayers((ps) => ps.map((p, i) => (i === turn ? { ...p, score: p.score + (7 - fails), correct: p.correct + 1 } : p))); sfx.win(); } else sfx.bad(); speak(w.key); } }, [won, lost]);
  const next = () => {
    if (round >= 5) { track('board'); gamePlayed('ahorcado', players[0].score); reward(10 + players[0].score * 2, 5 + players[0].score, players[0].correct >= 4 ? 1 : 0); setRound(6); return; }
    setRound(round + 1); setUsed([]);
    if (mode === 'duo') setTurn((t) => 1 - t); else setW(pick(wordsOf(cat, 4, 10)));
    if (mode === 'duo') setSecret('');
  };
  if (!mode) return <div className="mx-auto max-w-xl space-y-3"><div className="card space-y-2"><Es as="p" text="Adivina la palabra letra a letra. Tienes siete errores. En modo de dos jugadoras, una escribe una palabra secreta y la otra la adivina." hy="Գուշակիր բառը տառ առ տառ։ Ունես յոթ սխալի իրավունք։ Երկու խաղացողի ռեժիմում մեկը գրում է գաղտնի բառ, մյուսը գուշակում է։" /><CatPicker value={cat} onChange={setCat} /></div><PlayerSetup allowBot={false} onStart={(m) => { setMode(m); setPlayers(makePlayers(m)); setW(pick(wordsOf(cat, 4, 10))); }} /></div>;
  if (round > 5) return <Winner players={players} onAgain={() => { setMode(null); setRound(1); setUsed([]); }} />;
  if (mode === 'duo' && !secret) return (
    <div className="card mx-auto max-w-md space-y-2">
      <Es as="p" text={`${players[1 - turn].name}: escribe una palabra secreta en español. ¡Que no mire ${players[turn].name}!`} hy="Գրիր գաղտնի բառ իսպաներեն։ Մյուսը թող չնայի։" />
      <SecretInput onDone={(s) => { setSecret(s); setW({ ...w, key: s.toLowerCase(), es: s.toLowerCase(), hy: '—' }); }} />
    </div>
  );
  return (
    <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
      <div className="card flex flex-col items-center">
        <svg viewBox="0 0 120 140" className="h-52 w-44">
          <path d="M10 130 H80 M30 130 V10 H85 V25" stroke="#7e22ce" strokeWidth="4" fill="none" />
          {fails > 0 && <circle cx="85" cy="35" r="10" stroke="#ec4899" strokeWidth="3" fill="#fff1f7" />}
          {fails > 1 && <line x1="85" y1="45" x2="85" y2="80" stroke="#ec4899" strokeWidth="3" />}
          {fails > 2 && <line x1="85" y1="55" x2="70" y2="68" stroke="#ec4899" strokeWidth="3" />}
          {fails > 3 && <line x1="85" y1="55" x2="100" y2="68" stroke="#ec4899" strokeWidth="3" />}
          {fails > 4 && <line x1="85" y1="80" x2="72" y2="100" stroke="#ec4899" strokeWidth="3" />}
          {fails > 5 && <line x1="85" y1="80" x2="98" y2="100" stroke="#ec4899" strokeWidth="3" />}
          {fails > 6 && <text x="76" y="39" fontSize="9">✖ ✖</text>}
        </svg>
        <div>❌ {fails} / 7 · ronda {round}/5</div>
        {mode === 'duo' && <Scoreboard players={players} turn={turn} />}
      </div>
      <div className="card space-y-3">
        {w.hy !== '—' && <div className="hy text-sm text-lila-500">Հուշում՝ {CATEGORY_HY[w.cat] ?? w.cat}{fails >= 4 && ` · ${w.hy}`}</div>}
        <div className="flex flex-wrap justify-center gap-1">{[...target].map((c, k) => <div key={k} className="flex h-12 w-9 items-end justify-center border-b-4 border-lila-500 text-2xl font-bold">{c === ' ' ? '' : used.includes(c) || won || lost ? c : ''}</div>)}</div>
        {won || lost ? <><Explain ok={won} correct={w.es} hy={w.hy !== '—' ? w.hy : undefined} /><button className="btn-primary w-full" onClick={next}>Siguiente →</button></> : (
          <div className="flex flex-wrap justify-center gap-1">{'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').map((l) => <button key={l} disabled={used.includes(l)} onClick={() => { setUsed([...used, l]); target.includes(l) ? sfx.ok() : sfx.bad(); }} className={`h-10 w-10 rounded-xl font-bold shadow disabled:opacity-30 ${used.includes(l) ? (target.includes(l) ? 'bg-emerald-200' : 'bg-red-200') : 'bg-white'}`}>{l}</button>)}</div>
        )}
      </div>
    </div>
  );
}
function SecretInput({ onDone }: { onDone: (s: string) => void }) {
  const [v, setV] = useState('');
  return <div className="flex gap-2"><input type="password" className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2" value={v} onChange={(e) => setV(e.target.value.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ ]/g, ''))} /><button className="btn-primary" disabled={v.trim().length < 3} onClick={() => onDone(v.trim())}>OK</button></div>;
}

// ================= WORD SEARCH =================
export function WordSearch() {
  const { reward, gamePlayed, track } = useGame();
  const [cat, setCat] = useState('todas');
  const [seed, setSeed] = useState(0);
  const N = 11;
  const { grid, placed } = useMemo(() => {
    const g: string[][] = Array.from({ length: N }, () => Array(N).fill(''));
    const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
    const placed: { w: string; hy: string; cells: string[] }[] = [];
    for (const w of shuffle(wordsOf(cat, 3, 9))) {
      if (placed.length >= 8) break;
      const W = plain(w.key).replace(/[^A-ZÑ]/g, '');
      for (let t = 0; t < 60; t++) {
        const [dr, dc] = pick(dirs); const r0 = Math.floor(Math.random() * N), c0 = Math.floor(Math.random() * N);
        const cells: [number, number][] = [...W].map((_, k) => [r0 + dr * k, c0 + dc * k]);
        if (cells.every(([r, c], k) => r >= 0 && r < N && c >= 0 && c < N && (!g[r][c] || g[r][c] === W[k]))) { cells.forEach(([r, c], k) => (g[r][c] = W[k])); placed.push({ w: W, hy: w.hy, cells: cells.map(([r, c]) => `${r},${c}`) }); break; }
      }
    }
    const AB = 'ABCDEFGHIJLMNOPRSTUVZ';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!g[r][c]) g[r][c] = AB[Math.floor(Math.random() * AB.length)];
    return { grid: g, placed };
  }, [cat, seed]);
  const [found, setFound] = useState<string[]>([]);
  const [start, setStart] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<string[]>([]);
  const { t: secs } = useStopwatch(found.length < placed.length);
  useEffect(() => { setFound([]); setStart(null); }, [cat, seed]);
  const line = (a: [number, number], b: [number, number]) => { const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]); const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); if (a[0] !== b[0] && a[1] !== b[1] && Math.abs(b[0] - a[0]) !== Math.abs(b[1] - a[1])) return []; return Array.from({ length: len + 1 }, (_, k) => `${a[0] + dr * k},${a[1] + dc * k}`); };
  const click = (r: number, c: number) => {
    if (!start) { setStart([r, c]); setHover([`${r},${c}`]); return; }
    const cells = line(start, [r, c]); setStart(null); setHover([]);
    const hit = placed.find((p) => !found.includes(p.w) && (p.cells.join('|') === cells.join('|') || p.cells.join('|') === [...cells].reverse().join('|')));
    if (hit) { sfx.ok(); speak(hit.w.toLowerCase()); const nf = [...found, hit.w]; setFound(nf); if (nf.length === placed.length) { sfx.win(); track('board'); gamePlayed('sopa', placed.length); reward(15 + placed.length * 2, 8 + placed.length, secs < 180 ? 1 : 0); } } else sfx.bad();
  };
  const foundCells = new Set(placed.filter((p) => found.includes(p.w)).flatMap((p) => p.cells));
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,520px)_1fr]">
      <div className="card !p-2">
        <div className="grid select-none gap-0.5" style={{ gridTemplateColumns: `repeat(${N}, minmax(0,1fr))` }}>
          {grid.map((row, r) => row.map((ch, c) => { const k = `${r},${c}`; return <button key={k} onClick={() => click(r, c)} onMouseEnter={() => start && setHover(line(start, [r, c]))} className={`aspect-square rounded-md text-base font-bold sm:text-lg ${foundCells.has(k) ? 'bg-emerald-300' : hover.includes(k) ? 'bg-amber-200' : 'bg-white'}`}>{ch}</button>; }))}
        </div>
        <p className="hy mt-1 text-xs text-lila-500">Սեղմիր բառի առաջին և վերջին տառը։</p>
      </div>
      <div className="space-y-3">
        <CatPicker value={cat} onChange={setCat} />
        <div className="hy-zone card !p-3"><div className="mb-1 font-bold">Busca ({found.length}/{placed.length}) · ⏱ {secs}s</div><p className="hy text-xs text-lila-500">Բառերը տրված են հայերեն. գտիր իսպաներենը։</p>
          {placed.map((p) => <div key={p.w} className={found.includes(p.w) ? 'text-emerald-600 line-through' : ''}><span className="hy">{p.hy}</span>{found.includes(p.w) && ` → ${p.w}`}</div>)}</div>
        {found.length === placed.length && <><Confetti run /><button className="btn-primary w-full" onClick={() => setSeed(seed + 1)}>🔄 Nueva sopa</button></>}
      </div>
    </div>
  );
}

// ================= CROSSWORD =================
export function Crossword() {
  const { reward, gamePlayed, track, answer } = useGame();
  const [seed, setSeed] = useState(0);
  const [cat, setCat] = useState('todas');
  const puzzle = useMemo(() => buildCrossword(shuffle(wordsOf(cat, 3, 8)).slice(0, 40)), [seed, cat]);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  useEffect(() => { setVals({}); setChecked(false); }, [puzzle]);
  const cells = new Map<string, string>(); puzzle.words.forEach((w) => [...w.ans].forEach((ch, k) => cells.set(`${w.r + (w.down ? k : 0)},${w.c + (w.down ? 0 : k)}`, ch)));
  const starts = new Map<string, number>(); puzzle.words.forEach((w, i) => { const k = `${w.r},${w.c}`; if (!starts.has(k)) starts.set(k, i + 1); });
  const num = (w: typeof puzzle.words[number]) => starts.get(`${w.r},${w.c}`);
  const correct = [...cells].filter(([k, v]) => plain(vals[k] ?? '') === v).length;
  const check = () => { setChecked(true); const ok = correct === cells.size; ok ? sfx.win() : sfx.bad(); answer('vocabulario', ok); track('board'); gamePlayed('crucigrama', correct); reward(10 + Math.round(correct / 2), 5 + Math.round(correct / 3), ok ? 2 : 0); };
  return (
    <div className="grid gap-3 lg:grid-cols-[auto_1fr]">
      <div className="card overflow-auto !p-2">
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${puzzle.W}, 34px)` }}>
          {Array.from({ length: puzzle.H }, (_, r) => Array.from({ length: puzzle.W }, (_, c) => {
            const k = `${r},${c}`; if (!cells.has(k)) return <div key={k} className="h-[34px] w-[34px]" />;
            const bad = checked && plain(vals[k] ?? '') !== cells.get(k);
            return <div key={k} className="relative">{starts.has(k) && <span className="absolute left-0.5 top-0 text-[9px] font-bold text-lila-700">{starts.get(k)}</span>}<input maxLength={1} value={vals[k] ?? ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value.toUpperCase() })} className={`h-[34px] w-[34px] rounded-md border-2 text-center text-lg font-bold uppercase ${bad ? 'border-red-400 bg-red-50' : checked ? 'border-emerald-400 bg-emerald-50' : 'border-lila-300 bg-white'}`} /></div>;
          }))}
        </div>
      </div>
      <div className="space-y-3">
        <CatPicker value={cat} onChange={setCat} />
        <div className="hy-zone card !p-3 text-sm">
          <div className="font-bold">➡️ Horizontales</div>{puzzle.words.filter((w) => !w.down).map((w) => <div key={w.ans + w.r}><b>{num(w)}.</b> <span className="hy">{w.hy}</span> ({w.ans.length})</div>)}
          <div className="mt-2 font-bold">⬇️ Verticales</div>{puzzle.words.filter((w) => w.down).map((w) => <div key={w.ans + w.c}><b>{num(w)}.</b> <span className="hy">{w.hy}</span> ({w.ans.length})</div>)}
        </div>
        <div className="flex gap-2"><button className="btn-gold flex-1" onClick={check}>✔ Comprobar ({correct}/{cells.size})</button><button className="btn-soft" onClick={() => setSeed(seed + 1)}>🔄 Nuevo</button></div>
        {checked && correct === cells.size && <Confetti run />}
      </div>
    </div>
  );
}
function buildCrossword(list: { key: string; hy: string }[]) {
  type W = { ans: string; hy: string; r: number; c: number; down: boolean };
  const grid = new Map<string, string>(); const words: W[] = [];
  const put = (w: W) => { [...w.ans].forEach((ch, k) => grid.set(`${w.r + (w.down ? k : 0)},${w.c + (w.down ? 0 : k)}`, ch)); words.push(w); };
  const fits = (ans: string, r: number, c: number, down: boolean) => {
    let cross = 0;
    for (let k = -1; k <= ans.length; k++) {
      const rr = r + (down ? k : 0), cc = c + (down ? 0 : k), key = `${rr},${cc}`, ex = grid.get(key);
      if (k === -1 || k === ans.length) { if (ex) return -1; continue; }
      if (ex) { if (ex !== ans[k]) return -1; cross++; }
      else { const s1 = down ? `${rr},${cc - 1}` : `${rr - 1},${cc}`, s2 = down ? `${rr},${cc + 1}` : `${rr + 1},${cc}`; if (grid.has(s1) || grid.has(s2)) return -1; }
    }
    return cross;
  };
  const items = list.map((w) => ({ ans: plain(w.key).replace(/[^A-ZÑ]/g, ''), hy: w.hy })).filter((w) => w.ans.length >= 3);
  put({ ...items[0], r: 0, c: 0, down: false });
  for (const it of items.slice(1)) {
    if (words.length >= 9 || words.some((w) => w.ans === it.ans)) continue;
    let done = false;
    for (const [key, ch] of shuffle([...grid])) {
      const [r, c] = key.split(',').map(Number);
      for (let k = 0; k < it.ans.length && !done; k++) if (it.ans[k] === ch) for (const down of [true, false]) {
        const r0 = down ? r - k : r, c0 = down ? c : c - k;
        if (!done && fits(it.ans, r0, c0, down) > 0) { put({ ...it, r: r0, c: c0, down }); done = true; }
      }
      if (done) break;
    }
  }
  const rs = [...grid.keys()].map((k) => Number(k.split(',')[0])), cs = [...grid.keys()].map((k) => Number(k.split(',')[1]));
  const minR = Math.min(...rs), minC = Math.min(...cs);
  return { words: words.map((w) => ({ ...w, r: w.r - minR, c: w.c - minC })), H: Math.max(...rs) - minR + 1, W: Math.max(...cs) - minC + 1 };
}

// ================= LOTERÍA (bingo with words) =================
export function Loteria() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="El cantante dice palabras en español. Si la palabra está en tu cartón (en armenio), márcala. ¡Gana quien complete una línea!" hy="Հաղորդավարը բառեր է ասում իսպաներեն։ Եթե բառը քո քարտում է (հայերեն), նշիր այն։ Հաղթում է նա, ով առաջինը լրացնի մեկ շարք։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <LoteriaGame key={mode} mode={mode} onExit={() => setMode(null)} />;
}
function LoteriaGame({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { reward, gamePlayed, track, answer } = useGame();
  const pool = useMemo(() => shuffle(gameWords({ minLen: 3, maxLen: 10 })).slice(0, 30), []);
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const boards = useMemo(() => players.map(() => shuffle(pool).slice(0, 9)), []);
  const [marks, setMarks] = useState<string[][]>(players.map(() => []));
  const [called, setCalled] = useState<typeof pool>([]);
  const [winner, setWinner] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  const current = called[called.length - 1];
  const callNext = () => { const rest = pool.filter((w) => !called.includes(w)); if (!rest.length) return; const w = pick(rest); setCalled([...called, w]); speak(w.es); };
  useEffect(() => { callNext(); }, []);
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const hasLine = (b: typeof pool, m: string[]) => lines.some((l) => l.every((i) => m.includes(b[i].key)));
  useEffect(() => {
    if (mode !== 'bot' || !current) return;
    const b = boards[1]; if (b.some((w) => w.key === current.key)) setTimeout(() => setMarks((ms) => ms.map((m, i) => (i === 1 ? [...m, current.key] : m))), 1200 + Math.random() * 1500);
  }, [current]);
  useEffect(() => { if (winner === null && mode === 'bot' && hasLine(boards[1], marks[1])) { setWinner(1); speak('¡Lotería! Ha ganado el robot.'); } }, [marks]);
  const mark = (pi: number, w: typeof pool[number]) => {
    if (winner !== null || marks[pi].includes(w.key)) return;
    const ok = called.some((c) => c.key === w.key);
    answer('vocabulario', ok, ok ? undefined : { prompt: current?.es ?? '', given: w.hy, correct: current?.hy ?? '' });
    if (!ok) { sfx.bad(); setWrong(wrong + 1); return; }
    sfx.ok(); const nm = marks.map((m, i) => (i === pi ? [...m, w.key] : m)); setMarks(nm);
    setPlayers((ps) => ps.map((p, i) => (i === pi ? { ...p, score: p.score + 1 } : p)));
    if (hasLine(boards[pi], nm[pi])) { setWinner(pi); sfx.win(); speak('¡Lotería!'); track('board'); gamePlayed('loteria', pi === 0 ? 1 : 0); reward(pi === 0 ? 25 : 10, pi === 0 ? 12 : 4, pi === 0 ? 1 : 0); }
  };
  if (winner !== null) return <Winner players={players.map((p, i) => ({ ...p, score: i === winner ? p.score + 10 : p.score }))} onAgain={onExit} />;
  const visible = mode === 'duo' ? [0, 1] : [0];
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3 !p-3">
        <div className="text-3xl">🎤</div><div className="flex-1 text-2xl font-bold">{current?.es}</div>
        <button className="btn-soft" onClick={() => current && speak(current.es)}>🔊</button><button className="btn-primary" onClick={callNext}>Siguiente palabra ({called.length}/{pool.length})</button>
      </div>
      <div className={`grid gap-3 ${visible.length > 1 ? 'md:grid-cols-2' : 'mx-auto max-w-md'}`}>
        {visible.map((pi) => (
          <div key={pi} className="card !p-3"><div className="mb-2 font-bold">{players[pi].icon} {players[pi].name}</div>
            <div className="grid grid-cols-3 gap-2">{boards[pi].map((w) => <button key={w.key} onClick={() => mark(pi, w)} className={`hy aspect-square rounded-2xl p-1 text-sm font-semibold shadow ${marks[pi].includes(w.key) ? 'bg-emerald-300' : 'bg-white'}`}>{w.hy}{marks[pi].includes(w.key) && <div className="text-xs">{w.key}</div>}</button>)}</div>
          </div>
        ))}
        {mode === 'bot' && <div className="text-center text-sm">🤖 {marks[1].length}/9</div>}
      </div>
      {wrong > 0 && <p className="hy text-center text-sm text-red-500">Սխալ նշումներ՝ {wrong}</p>}
    </div>
  );
}

// ================= WORD DOMINO =================
export function Domino() {
  const { reward, gamePlayed, track, answer } = useGame();
  const make = () => {
    const ws = shuffle(gameWords({ minLen: 3, maxLen: 9 })).slice(0, 7);
    // tiles: [hy of word i | es of word i+1]; the chain must alternate meaning correctly
    const tiles = ws.map((w, i) => ({ id: i, left: w.hy, right: ws[(i + 1) % ws.length].es, leftKey: w.key, rightKey: ws[(i + 1) % ws.length].key }));
    return { ws, tiles };
  };
  const [g, setG] = useState(make);
  const [chain, setChain] = useState(() => [g.tiles[0]]);
  const [hand, setHand] = useState(() => shuffle(g.tiles.slice(1)));
  const [err, setErr] = useState(0);
  useEffect(() => { setChain([g.tiles[0]]); setHand(shuffle(g.tiles.slice(1))); setErr(0); }, [g]);
  const tail = chain[chain.length - 1];
  const done = hand.length === 0;
  const place = (t: typeof hand[number]) => {
    const ok = t.leftKey === tail.rightKey;
    answer('vocabulario', ok, ok ? undefined : { prompt: tail.right, given: t.left, correct: g.tiles.find((x) => x.leftKey === tail.rightKey)!.left });
    if (!ok) { sfx.bad(); setErr(err + 1); return; }
    sfx.ok(); speak(tail.right); setChain([...chain, t]); const nh = hand.filter((x) => x.id !== t.id); setHand(nh);
    if (!nh.length) { sfx.win(); track('board'); gamePlayed('domino', 7 - err); reward(15 + Math.max(0, 7 - err) * 2, 8, err === 0 ? 1 : 0); }
  };
  return (
    <div className="space-y-3">
      <Es as="p" className="card !p-3" text="Une las fichas: la palabra en español de la derecha debe coincidir con su traducción armenia a la izquierda de la siguiente ficha." hy="Միացրու սալիկները. աջ կողմի իսպաներեն բառը պետք է համընկնի հաջորդ սալիկի ձախ կողմի հայերեն թարգմանության հետ։" />
      <div className="hy-zone flex flex-wrap items-center gap-1">
        {chain.map((t) => <motion.div key={t.id} initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex overflow-hidden rounded-xl border-2 border-[#3b2150] bg-white text-sm shadow"><span className="hy border-r-2 border-[#3b2150] px-2 py-3">{t.left}</span><span className="bg-rosa-50 px-2 py-3 font-semibold">{t.right}</span></motion.div>)}
      </div>
      {done ? <div className="card text-center"><Confetti run={err === 0} /><div className="text-2xl font-bold">¡Cadena completa! ❌ {err}</div><button className="btn-primary mt-2" onClick={() => setG(make())}>🔄 Otra</button></div> : (
        <div className="hy-zone card !p-3"><div className="mb-2 font-bold">Tus fichas · necesitas: «{tail.right}»</div>
          <div className="flex flex-wrap gap-2">{hand.map((t) => <button key={t.id} onClick={() => place(t)} className="flex overflow-hidden rounded-xl border-2 border-lila-300 bg-white text-sm shadow hover:-translate-y-1"><span className="hy border-r-2 border-lila-300 px-2 py-3">{t.left}</span><span className="bg-lila-50 px-2 py-3">{t.right}</span></button>)}</div>
          {err > 0 && <p className="hy text-sm text-red-500">Սխալներ՝ {err}</p>}
        </div>
      )}
    </div>
  );
}

// ================= SENTENCE PUZZLE =================
export function SentencePuzzle() {
  const { reward, gamePlayed, track, answer } = useGame();
  const pool = useMemo(() => shuffle(ORDER_POOL()).slice(0, 8), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const s = pool[i];
  const [items, setItems] = useState<{ id: number; w: string }[]>([]);
  const [res, setRes] = useState<boolean | null>(null);
  useEffect(() => { if (s) { setItems(shuffleNotSame(s.es.split(' ').map((w, k) => ({ id: k, w })))); setRes(null); } }, [i]);
  if (!s) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 6} /><div className="text-5xl">🧩</div><div className="text-2xl font-bold">{score} / {pool.length}</div><button className="btn-primary" onClick={() => { setI(0); setScore(0); }}>🔄 Otra vez</button></div>;
  const check = () => { const ok = items.map((x) => x.w).join(' ') === s.es; setRes(ok); ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('orden', ok, ok ? undefined : { prompt: s.hy, given: items.map((x) => x.w).join(' '), correct: s.es }); };
  const next = () => { if (i + 1 >= pool.length) { track('board'); gamePlayed('puzzle', score); reward(12 + score * 3, 5 + score, score >= 7 ? 1 : 0); } setI(i + 1); };
  return (
    <div className="card mx-auto max-w-3xl space-y-3">
      <Progress value={i} max={pool.length} />
      <div className="hy rounded-2xl bg-white p-3 text-lg">{s.hy}</div>
      <p className="hy text-sm text-lila-500">Քաշիր բառերը, որպեսզի կազմես ճիշտ նախադասություն։</p>
      <Reorder.Group axis="x" values={items} onReorder={(v) => res === null && setItems(v)} className="flex flex-wrap gap-2">
        {items.map((x) => <Reorder.Item key={x.id} value={x} className="cursor-grab rounded-xl bg-gradient-to-r from-rosa-400 to-lila-500 px-3 py-2 font-semibold text-white shadow active:cursor-grabbing">{x.w}</Reorder.Item>)}
      </Reorder.Group>
      {res === null ? <button className="btn-gold w-full" onClick={check}>✔ Comprobar</button> : <><Explain ok={res} correct={s.es} /><button className="btn-primary w-full" onClick={next}>Siguiente →</button></>}
    </div>
  );
}
function shuffleNotSame<T>(a: T[]): T[] { if (a.length < 2) return a; let s = shuffle(a); for (let k = 0; k < 5 && s.every((x, i) => x === a[i]); k++) s = shuffle(a); return s; }


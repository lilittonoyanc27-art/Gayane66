import { useEffect, useMemo, useState } from 'react';
import { PlayerSetup, type PlayMode, Confetti, pick, shuffle } from '../../components/ui';
import { Es } from '../../components/Translate';
import { useGame } from '../../core/store';
import { sfx } from '../../core/sound';
import { conjugate, PERSONS, TENSE_NAMES } from '../../core/conjugate';
import { COMMON_VERBS } from '../../data/grammarItems';

type Cell = null | { c: 'r' | 'b'; king: boolean };
type Pos = [number, number];
interface Mv { from: Pos; to: Pos; cap?: Pos }

const init = (): Cell[][] => Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => ((r + c) % 2 === 1 ? (r < 3 ? { c: 'b', king: false } : r > 4 ? { c: 'r', king: false } : null) : null)));
const inB = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

function movesFor(b: Cell[][], r: number, c: number): Mv[] {
  const p = b[r][c]; if (!p) return [];
  const dirs = p.king ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : p.c === 'r' ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]];
  const out: Mv[] = [];
  for (const [dr, dc] of dirs) {
    const r1 = r + dr, c1 = c + dc;
    if (inB(r1, c1) && !b[r1][c1]) out.push({ from: [r, c], to: [r1, c1] });
    const r2 = r + 2 * dr, c2 = c + 2 * dc;
    if (inB(r2, c2) && b[r1]?.[c1] && b[r1][c1]!.c !== p.c && !b[r2][c2]) out.push({ from: [r, c], to: [r2, c2], cap: [r1, c1] });
  }
  return out;
}
function allMoves(b: Cell[][], col: 'r' | 'b'): Mv[] {
  const ms: Mv[] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c]?.c === col) ms.push(...movesFor(b, r, c));
  const caps = ms.filter((m) => m.cap);
  return caps.length ? caps : ms; // capture is mandatory
}
function apply(b: Cell[][], m: Mv): Cell[][] {
  const n = b.map((row) => row.slice());
  const p = { ...n[m.from[0]][m.from[1]]! };
  n[m.from[0]][m.from[1]] = null;
  if (m.cap) n[m.cap[0]][m.cap[1]] = null;
  if ((p.c === 'r' && m.to[0] === 0) || (p.c === 'b' && m.to[0] === 7)) p.king = true;
  n[m.to[0]][m.to[1]] = p;
  return n;
}

/** Checkers (Spanish/English rules: mandatory capture, multi-jumps, kings). Each capture requires a conjugation answer. */
export default function Checkers() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="Damas: capturar es obligatorio, se puede saltar varias veces y la ficha que llega al final se convierte en dama. Para capturar, conjuga bien un verbo." hy="Շաշկի. վերցնելը պարտադիր է, կարելի է մի քանի անգամ թռչել, իսկ վերջին շարք հասած քարը դառնում է թագուհի։ Վերցնելու համար ճիշտ խոնարհիր բայը։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <Game key={mode} mode={mode} onExit={() => setMode(null)} />;
}

function Game({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { reward, gamePlayed, track, answer } = useGame();
  const [b, setB] = useState(init);
  const [turn, setTurn] = useState<'r' | 'b'>('r');
  const [sel, setSel] = useState<Pos | null>(null);
  const [chain, setChain] = useState<Pos | null>(null);
  const [pending, setPending] = useState<Mv | null>(null);
  const [q, setQ] = useState(mkQ);
  const [fb, setFb] = useState<string | null>(null);
  function mkQ() { const v = pick(COMMON_VERBS), t = pick(['presente', 'indefinido', 'futuro'] as const), i = Math.floor(Math.random() * 6); const f = conjugate(v, t); return { text: `${PERSONS[i]} · ${v} · ${TENSE_NAMES[t].es}`, a: f[i], opts: shuffle([...new Set([f[i], ...shuffle(f.filter((x) => x !== f[i])).slice(0, 3)])]) }; }
  const legal = useMemo(() => { const all = allMoves(b, turn); return chain ? all.filter((m) => m.cap && m.from[0] === chain[0] && m.from[1] === chain[1]) : all; }, [b, turn, chain]);
  const count = (c: 'r' | 'b') => b.flat().filter((x) => x?.c === c).length;
  const winner = count('r') === 0 || (turn === 'r' && !legal.length) ? 'b' : count('b') === 0 || (turn === 'b' && !legal.length) ? 'r' : null;
  useEffect(() => { if (winner) { sfx.win(); track('board'); gamePlayed('damas', winner === 'r' ? 1 : 0); reward(winner === 'r' ? 40 : 15, winner === 'r' ? 20 : 6, winner === 'r' ? 2 : 0); } }, [winner]);

  const commit = (m: Mv) => {
    const nb = apply(b, m); setB(nb); setSel(null); m.cap ? sfx.chop() : sfx.click();
    const promoted = !b[m.from[0]][m.from[1]]!.king && nb[m.to[0]][m.to[1]]!.king;
    if (m.cap && !promoted && movesFor(nb, m.to[0], m.to[1]).some((x) => x.cap)) { setChain(m.to); return; }
    setChain(null); setTurn(turn === 'r' ? 'b' : 'r');
  };
  useEffect(() => {
    if (mode !== 'bot' || turn !== 'b' || winner) return;
    const id = setTimeout(() => { const caps = legal.filter((m) => m.cap); const m = caps.length ? pick(caps) : pick(legal.filter((x) => !(x.to[0] === 7 && false))); if (m) commit(m); }, 650);
    return () => clearTimeout(id);
  }, [turn, b, chain, mode]);
  const click = (r: number, c: number) => {
    if (winner || pending || (mode === 'bot' && turn === 'b')) return;
    if (sel) { const m = legal.find((x) => x.from[0] === sel[0] && x.from[1] === sel[1] && x.to[0] === r && x.to[1] === c); if (m) { if (m.cap) { setPending(m); setQ(mkQ()); setFb(null); } else commit(m); return; } }
    if (b[r][c]?.c === turn && legal.some((x) => x.from[0] === r && x.from[1] === c)) setSel([r, c]); else setSel(null);
  };
  const answerQ = (o: string) => {
    const ok = o === q.a; setFb(o); answer('conjugar', ok, ok ? undefined : { prompt: q.text, given: o, correct: q.a });
    setTimeout(() => { if (ok) { sfx.ok(); commit(pending!); } else { sfx.bad(); setChain(null); setSel(null); setTurn(turn === 'r' ? 'b' : 'r'); } setPending(null); }, 700);
  };
  const targets = sel ? legal.filter((x) => x.from[0] === sel[0] && x.from[1] === sel[1]).map((x) => x.to.join()) : [];
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,520px)_1fr]">
      <div className="mx-auto grid aspect-square w-full max-w-[520px] grid-cols-8 overflow-hidden rounded-2xl border-4 border-amber-300 shadow-xl">
        {b.map((row, r) => row.map((cell, c) => (
          <button key={`${r}${c}`} onClick={() => click(r, c)} className={`relative flex items-center justify-center ${(r + c) % 2 ? 'bg-amber-700' : 'bg-amber-100'} ${sel && sel[0] === r && sel[1] === c ? 'ring-4 ring-inset ring-oro-400' : ''}`}>
            {cell && <span className={`flex h-[78%] w-[78%] items-center justify-center rounded-full border-4 text-lg shadow-md ${cell.c === 'r' ? 'border-rosa-200 bg-rosa-500' : 'border-gray-500 bg-gray-800'}`}>{cell.king && '👑'}</span>}
            {targets.includes(`${r},${c}`) && <span className="absolute h-4 w-4 rounded-full bg-emerald-400" />}
          </button>
        )))}
      </div>
      <div className="space-y-3">
        <div className="card !p-3"><div className="font-bold">{winner ? (winner === 'r' ? '¡Ganan las rosas!' : '¡Ganan las negras!') : `Turno: ${turn === 'r' ? '🩷 rosas' : '⚫ negras'}`}</div><div className="text-sm">🩷 {count('r')} · ⚫ {count('b')}</div>{chain && <div className="hy text-sm">Կարող ես շարունակել վերցնել նույն քարով։</div>}
          {winner && <><Confetti run={winner === 'r'} /><button className="btn-primary mt-2 w-full" onClick={onExit}>🔄 Otra partida</button></>}</div>
        {pending && <div className="card space-y-2 !p-3 ring-2 ring-oro-400"><div className="font-bold">⚔️ Para capturar: {q.text}</div><div className="grid grid-cols-2 gap-2">{q.opts.map((o) => <button key={o} onClick={() => !fb && answerQ(o)} className={`opt !justify-center ${fb ? (o === q.a ? 'opt-ok' : o === fb ? 'opt-bad' : '') : ''}`}>{o}</button>)}</div><p className="hy text-xs">Սխալի դեպքում հերթը անցնում է մրցակցին։</p></div>}
      </div>
    </div>
  );
}

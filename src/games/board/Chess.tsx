import { useEffect, useMemo, useState } from 'react';
import { Chess, type Square, type Move } from 'chess.js';
import { PlayerSetup, type PlayMode, Confetti, pick, shuffle } from '../../components/ui';
import { Es } from '../../components/Translate';
import { useGame } from '../../core/store';
import { speak } from '../../core/speech';
import { sfx } from '../../core/sound';
import { gameWords } from '../../data';

const PIECE: Record<string, string> = { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' };
const NAME_ES: Record<string, string> = { p: 'el peón', r: 'la torre', n: 'el caballo', b: 'el alfil', q: 'la dama', k: 'el rey' };
const NAME_HY: Record<string, string> = { p: 'զինվոր', r: 'նավակ', n: 'ձի', b: 'փիղ', q: 'թագուհի', k: 'արքա' };
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Simple 2-ply bot: material + mobility, picks among best moves with some randomness. */
function botMove(g: Chess): Move | null {
  const moves = g.moves({ verbose: true });
  if (!moves.length) return null;
  const evalBoard = (c: Chess) => {
    let s = 0;
    for (const row of c.board()) for (const sq of row) if (sq) s += (sq.color === 'b' ? 1 : -1) * VAL[sq.type];
    if (c.isCheckmate()) s += c.turn() === 'w' ? 1000 : -1000;
    return s;
  };
  let best = -Infinity; let pool: Move[] = [];
  for (const m of moves) {
    g.move(m);
    let worst = Infinity;
    const replies = g.moves({ verbose: true });
    if (!replies.length) worst = evalBoard(g);
    for (const r of replies) { g.move(r); worst = Math.min(worst, evalBoard(g)); g.undo(); }
    g.undo();
    const score = worst + Math.random() * 0.5;
    if (score > best + 0.01) { best = score; pool = [m]; } else if (Math.abs(score - best) <= 0.01) pool.push(m);
  }
  return pick(pool);
}

/** Chess with a Spanish twist: answer a vocabulary question to unlock each move (optional). */
export default function ChessGame() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [quiz, setQuiz] = useState(true);
  if (!mode) return (
    <div className="mx-auto max-w-lg space-y-3">
      <div className="card space-y-2">
        <Es as="p" text="Ajedrez completo con todas las reglas: enroque, captura al paso, coronación, jaque y jaque mate." hy="Ամբողջական շախմատ՝ բոլոր կանոններով. փոխատեղում, անցողիկ վերցնում, զինվորի վերածում, շախ և մատ։" />
        <label className="flex items-center gap-2"><input type="checkbox" checked={quiz} onChange={(e) => setQuiz(e.target.checked)} /> <Es text="Responder una pregunta antes de cada jugada" hy="Յուրաքանչյուր քայլից առաջ պատասխանել հարցի" tools={false} /></label>
      </div>
      <PlayerSetup onStart={setMode} allowBot allowDuo extra={null} />
    </div>
  );
  return <Board key={mode} mode={mode} quiz={quiz} onExit={() => setMode(null)} />;
}

function Board({ mode, quiz, onExit }: { mode: PlayMode; quiz: boolean; onExit: () => void }) {
  const { reward, gamePlayed, track, answer } = useGame();
  const [g] = useState(() => new Chess());
  const [, force] = useState(0);
  const [sel, setSel] = useState<Square | null>(null);
  const [view3d, setView3d] = useState(true);
  const [last, setLast] = useState<string>('');
  const [locked, setLocked] = useState(quiz);
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null);
  const words = useMemo(() => gameWords(), []);
  const [q, setQ] = useState(() => mkQ());
  const [qfb, setQfb] = useState<string | null>(null);
  function mkQ() { const w = pick(words); return { w, opts: shuffle([w, ...shuffle(words.filter((x) => x.hy !== w.hy)).slice(0, 3)]) }; }
  const humanTurn = mode !== 'bot' || g.turn() === 'w';
  const legal = sel ? g.moves({ square: sel, verbose: true }).map((m) => m.to) : [];
  const over = g.isGameOver();

  const describe = (m: Move) => `${m.color === 'w' ? 'Blancas' : 'Negras'}: ${NAME_ES[m.piece]} de ${m.from} a ${m.to}${m.captured ? `, captura ${NAME_ES[m.captured]}` : ''}${g.isCheckmate() ? '. ¡Jaque mate!' : g.inCheck() ? '. ¡Jaque!' : ''}`;
  const doMove = (from: Square, to: Square, promotion?: string) => {
    const m = g.move({ from, to, promotion: promotion ?? 'q' });
    if (!m) return;
    m.captured ? sfx.chop() : sfx.click();
    const d = describe(m); setLast(d); speak(d); setSel(null); setPromo(null); force((x) => x + 1);
    if (quiz) { setLocked(true); setQ(mkQ()); setQfb(null); }
    if (g.isGameOver()) finish();
  };
  const finish = () => {
    const iWon = g.isCheckmate() && g.turn() === 'b';
    sfx.win(); track('board'); gamePlayed('ajedrez', iWon ? 1 : 0);
    reward(iWon ? 60 : 20, iWon ? 30 : 10, iWon ? 3 : 1, iWon ? '¡Jaque mate!' : undefined);
  };
  useEffect(() => {
    if (mode !== 'bot' || g.turn() !== 'b' || over) return;
    const id = setTimeout(() => { const m = botMove(g); if (m) { g.move(m); setLast(describe(m)); speak(describe(m)); force((x) => x + 1); if (g.isGameOver()) finish(); } }, 600);
    return () => clearTimeout(id);
  });
  const click = (sq: Square) => {
    if (over || !humanTurn || locked) return;
    const piece = g.get(sq);
    if (sel && legal.includes(sq)) {
      const p = g.get(sel);
      if (p?.type === 'p' && (sq[1] === '8' || sq[1] === '1')) { setPromo({ from: sel, to: sq }); return; }
      doMove(sel, sq); return;
    }
    if (piece && piece.color === g.turn()) { setSel(sq); speak(NAME_ES[piece.type]); } else setSel(null);
  };
  const files = 'abcdefgh';
  const rows = mode === 'duo' && g.turn() === 'b' ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const answerQ = (o: string) => { const ok = o === q.w.es; setQfb(o); answer('vocabulario', ok, ok ? undefined : { prompt: q.w.hy, given: o, correct: q.w.es }); if (ok) { sfx.ok(); setTimeout(() => setLocked(false), 400); } else { sfx.bad(); setTimeout(() => { setQ(mkQ()); setQfb(null); }, 900); } };
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,560px)_1fr]">
      <div className="mx-auto w-full max-w-[560px]">
        <div className="mb-2 flex justify-end gap-1">
          <button className={`chip ${view3d ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => setView3d(true)}>🧊 3D</button>
          <button className={`chip ${!view3d ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => setView3d(false)}>⬜ 2D</button>
        </div>
        <div style={view3d ? { perspective: '1100px', perspectiveOrigin: '50% 0%', paddingTop: '6%' } : undefined}>
          <div
            className={`relative grid aspect-square grid-cols-8 rounded-2xl border-4 border-lila-300 ${view3d ? '' : 'overflow-hidden shadow-xl'}`}
            style={view3d ? { transform: 'rotateX(42deg)', transformStyle: 'preserve-3d', transition: 'transform .6s', boxShadow: '0 18px 0 #a78bfa, 0 30px 40px rgba(59,33,80,.45)' } : undefined}>
            {rows.map((r) => [...files].map((f, fi) => {
              const sq = `${f}${r}` as Square; const p = g.get(sq); const dark = (fi + r) % 2 === 1;
              return (
                <button key={sq} onClick={() => click(sq)} style={view3d ? { transformStyle: 'preserve-3d' } : undefined} className={`relative flex items-center justify-center leading-none ${view3d ? 'text-[min(10vw,58px)]' : 'text-[min(8vw,44px)]'} ${dark ? 'bg-lila-300' : 'bg-rosa-50'} ${sel === sq ? '!bg-amber-300' : ''} ${g.inCheck() && p?.type === 'k' && p.color === g.turn() ? '!bg-red-300' : ''}`}>
                  {p && (view3d ? (
                    <span className="pointer-events-none absolute bottom-[18%] left-1/2" style={{ transform: 'translateX(-50%) rotateX(-42deg)', transformOrigin: '50% 100%' }}>
                      <span className="absolute bottom-[-6%] left-1/2 h-[18%] w-[70%] -translate-x-1/2 rounded-full bg-black/25 blur-[2px]" />
                      <span className={`relative block ${p.color === 'w' ? 'text-white' : 'text-[#3b2150]'}`} style={{ textShadow: p.color === 'w' ? '0 0 1px #3b2150, 0 0 2px #3b2150, 0 3px 0 #d8b4fe, 0 6px 6px rgba(0,0,0,.35)' : '0 3px 0 #1e0b2e, 0 6px 6px rgba(0,0,0,.45)' }}>{PIECE[p.type]}</span>
                    </span>
                  ) : <span className={p.color === 'w' ? 'text-white [text-shadow:0_0_2px_#000,0_0_2px_#000]' : 'text-[#3b2150]'}>{PIECE[p.type]}</span>)}
                  {legal.includes(sq) && <span className="absolute h-3 w-3 rounded-full bg-emerald-500/70" />}
                  {fi === 0 && <span className="absolute left-0.5 top-0 text-[9px] text-lila-700">{r}</span>}
                  {r === rows[7] && <span className="absolute bottom-0 right-0.5 text-[9px] text-lila-700">{f}</span>}
                </button>
              );
            }))}
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <div className="card !p-3">
          <div className="font-bold">{over ? (g.isCheckmate() ? `¡Jaque mate! Ganan las ${g.turn() === 'w' ? 'negras' : 'blancas'}.` : 'Tablas.') : `Turno: ${g.turn() === 'w' ? 'blancas ♙' : 'negras ♟'}${mode === 'bot' && g.turn() === 'b' ? ' (robot pensando…)' : ''}`}</div>
          {last && <div className="text-sm"><Es text={last} tools={false} /></div>}
          {over && <><Confetti run={g.isCheckmate() && g.turn() === 'b'} /><button className="btn-primary mt-2 w-full" onClick={onExit}>🔄 Nueva partida</button></>}
        </div>
        {promo && <div className="card !p-3"><Es as="div" text="¿En qué quieres coronar el peón?" hy="Ինչի՞ վերածել զինվորը" />{['q', 'r', 'b', 'n'].map((t) => <button key={t} className="btn-soft m-1 text-2xl" onClick={() => doMove(promo.from, promo.to, t)}>{PIECE[t]} <span className="text-sm">{NAME_ES[t]}</span></button>)}</div>}
        {quiz && locked && humanTurn && !over && (
          <div className="hy-zone card space-y-2 !p-3 ring-2 ring-oro-400">
            <div className="font-bold">🔓 Para mover: ¿cómo se dice <span className="hy">«{q.w.hy}»</span>?</div>
            <div className="grid grid-cols-2 gap-2">{q.opts.map((o) => <button key={o.es} onClick={() => !qfb && answerQ(o.es)} className={`opt !justify-center ${qfb ? (o.es === q.w.es ? 'opt-ok' : o.es === qfb ? 'opt-bad' : '') : ''}`}>{o.es}</button>)}</div>
          </div>
        )}
        <div className="card !p-3 text-sm">
          <div className="font-bold">♟ Las piezas</div>
          {Object.keys(NAME_ES).map((k) => <div key={k}>{PIECE[k]} <Es text={NAME_ES[k]} tools={false} /> — <span className="hy">{NAME_HY[k]}</span></div>)}
        </div>
      </div>
    </div>
  );
}

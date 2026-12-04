import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PlayerSetup, type PlayMode, Confetti, shuffle } from '../../components/ui';
import { Es } from '../../components/Translate';
import { useGame } from '../../core/store';
import { speak, norm } from '../../core/speech';
import { sfx } from '../../core/sound';

type Color = 'rojo' | 'azul' | 'verde' | 'amarillo';
type Kind = number | 'salta' | 'roba2' | 'cambio' | 'reversa';
interface Card { id: number; color: Color | null; kind: Kind }
const COLORS: Color[] = ['rojo', 'azul', 'verde', 'amarillo'];
const COLOR_CSS: Record<Color, string> = { rojo: 'from-red-400 to-rose-500', azul: 'from-sky-400 to-blue-500', verde: 'from-emerald-400 to-green-600', amarillo: 'from-amber-300 to-yellow-500' };
const COLOR_HY: Record<Color, string> = { rojo: 'կարմիր', azul: 'կապույտ', verde: 'կանաչ', amarillo: 'դեղին' };
const NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const KIND_ES: Record<string, string> = { salta: 'Salta', roba2: 'Roba dos', cambio: 'Cambio de color', reversa: 'Cambio de sentido' };

function deck(): Card[] {
  let id = 0; const d: Card[] = [];
  for (const c of COLORS) {
    d.push({ id: id++, color: c, kind: 0 });
    for (let n = 1; n <= 9; n++) { d.push({ id: id++, color: c, kind: n }); d.push({ id: id++, color: c, kind: n }); }
    for (const k of ['salta', 'roba2', 'reversa'] as const) { d.push({ id: id++, color: c, kind: k }); d.push({ id: id++, color: c, kind: k }); }
  }
  for (let i = 0; i < 4; i++) d.push({ id: id++, color: null, kind: 'cambio' });
  return shuffle(d);
}
const label = (c: Card) => (typeof c.kind === 'number' ? c.kind : c.kind === 'salta' ? '⊘' : c.kind === 'roba2' ? '+2' : c.kind === 'reversa' ? '⇄' : '🌈');
const sayCard = (c: Card) => (typeof c.kind === 'number' ? `${NUM[c.kind]} ${c.color}` : `${KIND_ES[c.kind]}${c.color ? ' ' + c.color : ''}`);

/** UNO-style card game: to play a number card you must type its Spanish name; colours are chosen by name. */
export default function Uno() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="Juega una carta del mismo color o del mismo número. Para jugar un número, escribe su nombre en español. Cuando te quede una carta, pulsa «¡Uno!» o robarás dos." hy="Խաղա նույն գույնի կամ նույն թվի քարտ։ Թիվ խաղալու համար գրիր դրա անունը իսպաներեն։ Երբ մնա մեկ քարտ, սեղմիր «¡Uno!», թե չէ երկու քարտ կվերցնես։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <Game key={mode} mode={mode} onExit={() => setMode(null)} />;
}

function Game({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { reward, gamePlayed, track, answer, p } = useGame();
  const names = mode === 'duo' ? [p.name, 'Profesora'] : mode === 'bot' ? [p.name, 'Robot Pepe', 'Robot Lola'] : [p.name, 'Robot Pepe'];
  const [state, setState] = useState(() => {
    const d = deck();
    const hands = names.map(() => d.splice(0, 7));
    let top = d.shift()!; while (top.kind === 'cambio' || typeof top.kind !== 'number') { d.push(top); top = d.shift()!; }
    return { d, hands, pile: [top], color: top.color as Color, turn: 0, dir: 1, uno: false };
  });
  const [pendingCard, setPendingCard] = useState<Card | null>(null);
  const [typed, setTyped] = useState('');
  const [wild, setWild] = useState<Card | null>(null);
  const [msg, setMsg] = useState('');
  const [hidden, setHidden] = useState(mode === 'duo');
  const top = state.pile[state.pile.length - 1];
  const winner = state.hands.findIndex((h) => h.length === 0);
  const human = (i: number) => i === 0 || mode === 'duo';
  const playable = (c: Card) => c.kind === 'cambio' || c.color === state.color || (typeof c.kind === typeof top.kind && c.kind === top.kind);
  useEffect(() => { if (winner >= 0) { sfx.win(); track('board'); gamePlayed('uno', winner === 0 ? 1 : 0); reward(winner === 0 ? 40 : 12, winner === 0 ? 20 : 5, winner === 0 ? 2 : 0); speak(`¡${names[winner]} gana!`); } }, [winner]);

  const nextIdx = (s: typeof state, steps = 1) => (s.turn + s.dir * steps + names.length * 4) % names.length;
  const draw = (s: typeof state, who: number, n: number) => {
    for (let k = 0; k < n; k++) { if (!s.d.length) { const keep = s.pile.pop()!; s.d = shuffle(s.pile); s.pile = [keep]; } const c = s.d.shift(); if (c) s.hands[who].push(c); }
  };
  const play = (who: number, c: Card, chosen?: Color) => {
    setState((prev) => {
      const s = { ...prev, d: [...prev.d], pile: [...prev.pile, c], hands: prev.hands.map((h) => [...h]) };
      s.hands[who] = s.hands[who].filter((x) => x.id !== c.id);
      s.color = (c.color ?? chosen)!;
      let skip = 1;
      if (c.kind === 'salta') skip = 2;
      if (c.kind === 'reversa') { s.dir = -s.dir; if (names.length === 2) skip = 2; }
      if (c.kind === 'roba2') { draw(s, nextIdx(s), 2); skip = 2; }
      if (s.hands[who].length === 1 && !prev.uno && human(who)) { draw(s, who, 2); setMsg('¡No dijiste «Uno»! Robas dos cartas.'); sfx.bad(); }
      s.uno = false;
      s.turn = nextIdx(s, skip);
      return s;
    });
    speak(sayCard({ ...c, color: c.color ?? chosen ?? null })); sfx.click();
    if (mode === 'duo') setHidden(true);
  };
  const drawOne = () => {
    setState((prev) => { const s = { ...prev, d: [...prev.d], pile: [...prev.pile], hands: prev.hands.map((h) => [...h]) }; draw(s, s.turn, 1); s.turn = nextIdx(s); return s; });
    setMsg('Robas una carta y pasas.'); if (mode === 'duo') setHidden(true);
  };
  // bots
  useEffect(() => {
    if (winner >= 0 || human(state.turn)) return;
    const id = setTimeout(() => {
      const hand = state.hands[state.turn];
      const ok = hand.filter(playable);
      if (!ok.length) { setState((prev) => { const s = { ...prev, d: [...prev.d], pile: [...prev.pile], hands: prev.hands.map((h) => [...h]) }; draw(s, s.turn, 1); s.turn = nextIdx(s); return s; }); setMsg(`${names[state.turn]} roba una carta.`); return; }
      const c = ok.find((x) => x.kind !== 'cambio') ?? ok[0];
      const counts = COLORS.map((col) => hand.filter((x) => x.color === col).length);
      play(state.turn, c, c.kind === 'cambio' ? COLORS[counts.indexOf(Math.max(...counts))] : undefined);
      if (hand.length === 2) setMsg(`${names[state.turn]}: «¡Uno!»`);
    }, 1100);
    return () => clearTimeout(id);
  }, [state, winner]);

  const tryPlay = (c: Card) => {
    if (!human(state.turn) || !playable(c)) { sfx.bad(); return; }
    if (c.kind === 'cambio') { setWild(c); return; }
    if (typeof c.kind === 'number') { setPendingCard(c); setTyped(''); return; }
    play(state.turn, c);
  };
  const confirmNumber = () => {
    const c = pendingCard!; const ok = norm(typed.trim()) === norm(NUM[c.kind as number]);
    answer('números', ok, ok ? undefined : { prompt: String(c.kind), given: typed, correct: NUM[c.kind as number] });
    if (ok) { sfx.ok(); play(state.turn, c); setPendingCard(null); }
    else { sfx.bad(); setMsg(`Se escribe «${NUM[c.kind as number]}». Pierdes el turno.`); setPendingCard(null); drawOne(); }
  };
  const me = mode === 'duo' ? state.turn : 0;
  const hand = state.hands[me];
  const ordered = useMemo(() => [...hand].sort((a, b) => COLORS.indexOf(a.color ?? 'rojo') - COLORS.indexOf(b.color ?? 'rojo')), [hand]);
  if (winner >= 0) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={winner === 0 || mode === 'duo'} /><div className="text-6xl">🏆</div><div className="text-2xl font-bold">¡{names[winner]} gana!</div><button className="btn-primary" onClick={onExit}>🔄 Otra partida</button></div>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-center gap-2">{names.map((n, i) => <div key={n} className={`chip ${state.turn === i ? 'bg-rosa-400 text-white' : 'bg-white'}`}>{n}: 🂠 {state.hands[i].length}</div>)}</div>
      <div className="flex items-center justify-center gap-6">
        <button onClick={() => human(state.turn) && !hidden && drawOne()} className="flex h-32 w-[88px] items-center justify-center rounded-2xl bg-gradient-to-br from-lila-500 to-rosa-500 text-3xl text-white shadow-xl">🂠<span className="sr-only">Robar</span></button>
        <motion.div key={top.id} initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} className={`flex h-32 w-[88px] items-center justify-center rounded-2xl bg-gradient-to-br text-4xl font-bold text-white shadow-xl ${COLOR_CSS[state.color]}`}>{label(top)}</motion.div>
        <div className="text-center"><div className="text-sm">Color:</div><div className="font-bold">{state.color}</div><div className="hy text-xs">{COLOR_HY[state.color]}</div></div>
      </div>
      {msg && <div className="text-center font-semibold">{msg}</div>}
      {hidden ? (
        <div className="card mx-auto max-w-sm text-center"><div className="text-4xl">🙈</div><Es as="p" text={`Turno de ${names[state.turn]}. ¡No mires las cartas de la otra jugadora!`} hy="Մյուս խաղացողի քարտերին մի նայիր։" /><button className="btn-primary mt-2" onClick={() => setHidden(false)}>👀 Ver mis cartas</button></div>
      ) : human(state.turn) || mode !== 'duo' ? (
        <div className="card !p-3">
          <div className="mb-2 flex items-center justify-between"><b>{names[me]}</b>{human(state.turn) && <button className={`btn-gold ${state.uno ? 'ring-4 ring-emerald-400' : ''}`} onClick={() => { setState({ ...state, uno: true }); speak('¡Uno!'); }}>¡Uno!</button>}</div>
          <div className="flex flex-wrap justify-center gap-2">
            {ordered.map((c) => <motion.button whileHover={{ y: -8 }} key={c.id} onClick={() => tryPlay(c)} className={`flex h-24 w-16 items-center justify-center rounded-xl bg-gradient-to-br text-2xl font-bold text-white shadow-lg ${c.color ? COLOR_CSS[c.color] : 'from-red-400 via-amber-300 to-sky-400'} ${human(state.turn) && playable(c) ? '' : 'opacity-50'}`}>{label(c)}</motion.button>)}
          </div>
        </div>
      ) : null}
      {pendingCard && <div className="card mx-auto max-w-sm space-y-2 ring-2 ring-oro-400"><div>¿Cómo se dice <b className="text-2xl">{pendingCard.kind}</b> en español?</div><input autoFocus className="w-full rounded-xl border-2 border-lila-200 px-3 py-2" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && typed && confirmNumber()} /><button className="btn-primary w-full" disabled={!typed} onClick={confirmNumber}>Jugar</button></div>}
      {wild && <div className="card mx-auto max-w-sm space-y-2 ring-2 ring-oro-400"><Es as="p" text="Elige el nuevo color:" hy="Ընտրիր նոր գույնը" /><WildPicker onPick={(c) => { play(state.turn, wild, c); setWild(null); }} /></div>}
    </div>
  );
}

function WildPicker({ onPick }: { onPick: (c: Color) => void }) {
  const order = useMemo(() => shuffle(COLORS), []);
  return <div className="grid grid-cols-2 gap-2">{order.map((c) => <button key={c} className="btn-soft" onClick={() => onPick(c)}><span className="hy">{COLOR_HY[c]}</span></button>)}<p className="hy col-span-2 text-xs text-lila-500">Գույները գրված են հայերեն. ընտրելուց հետո կլսես իսպաներեն անունը։</p></div>;
}

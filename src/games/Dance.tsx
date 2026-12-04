import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Screen, Tabs, Confetti, Scoreboard, makePlayers, usePaused, pick, shuffle, type Player } from '../components/ui';
import { Es } from '../components/Translate';
import { Avatar } from '../components/Avatar';
import { useGame } from '../core/store';
import { speak } from '../core/speech';
import { sfx, music } from '../core/sound';
import { CLOTHES } from '../data/clothes';

const MOVES = [
  { id: 'brazos', key: 'ArrowUp', icon: '🙌', es: 'Levanta los brazos', hy: 'Բարձրացրու ձեռքերը', pose: 1 },
  { id: 'derecha', key: 'ArrowRight', icon: '↪️', es: 'Gira a la derecha', hy: 'Պտտվիր դեպի աջ', pose: 2 },
  { id: 'izquierda', key: 'ArrowLeft', icon: '↩️', es: 'Gira a la izquierda', hy: 'Պտտվիր դեպի ձախ', pose: 4 },
  { id: 'atras', key: 'ArrowDown', icon: '⬇️', es: 'Da dos pasos hacia atrás', hy: 'Երկու քայլ արա հետ', pose: 3 },
  { id: 'hombros', key: 'KeyS', icon: '🤷‍♀️', es: 'Mueve los hombros', hy: 'Շարժիր ուսերդ', pose: 0 },
  { id: 'palmas', key: 'Space', icon: '👏', es: 'Da una palmada', hy: 'Ծափ տուր', pose: 1 },
];
const STYLES = [
  { id: 'flamenco', es: 'Flamenco', hy: 'Ֆլամենկո', icon: '💃', bpm: 96, color: 'from-red-200 to-amber-100' },
  { id: 'salsa', es: 'Salsa', hy: 'Սալսա', icon: '🕺', bpm: 110, color: 'from-orange-200 to-rosa-100' },
  { id: 'bachata', es: 'Bachata', hy: 'Բաչատա', icon: '🌴', bpm: 100, color: 'from-emerald-100 to-sky-100' },
  { id: 'hiphop', es: 'Hip-hop', hy: 'Հիփ-հոփ', icon: '🧢', bpm: 92, color: 'from-slate-200 to-lila-100' },
  { id: 'contemporanea', es: 'Danza contemporánea', hy: 'Ժամանակակից պար', icon: '🩰', bpm: 80, color: 'from-lila-100 to-white' },
  { id: 'latinos', es: 'Bailes latinos', hy: 'Լատինական պարեր', icon: '🎺', bpm: 104, color: 'from-yellow-100 to-rosa-100' },
];

type Tab = 'ritmo' | 'secuencia' | 'torneo' | 'vestuario' | 'clase';

export default function Dance() {
  const [tab, setTab] = useState<Tab>('ritmo');
  const [style, setStyle] = useState(STYLES[0]);
  useEffect(() => { music.setTheme('dance'); return () => music.setTheme('map'); }, []);
  return (
    <Screen title="Academia de baile" hy="Պարի ակադեմիա" icon="💃">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => <button key={s.id} onClick={() => setStyle(s)} className={`chip text-sm ${style.id === s.id ? 'bg-gradient-to-r from-rosa-400 to-lila-500 text-white' : 'bg-white/80'}`}>{s.icon} {s.es}</button>)}
        </div>
        <Tabs value={tab} onChange={setTab} items={[{ id: 'ritmo', label: '🎵 Sigue el ritmo' }, { id: 'secuencia', label: '🧠 Repite la secuencia' }, { id: 'torneo', label: '🏆 Torneo' }, { id: 'clase', label: '👩‍🏫 Clase con Carmen' }, { id: 'vestuario', label: '👗 Vestuario' }]} />
        {tab === 'ritmo' && <Rhythm key={style.id} style={style} />}
        {tab === 'secuencia' && <Sequence />}
        {tab === 'torneo' && <Tournament style={style} />}
        {tab === 'clase' && <Lesson />}
        {tab === 'vestuario' && <Costume />}
      </div>
    </Screen>
  );
}

interface Note { t: number; move: (typeof MOVES)[number]; hit?: 'perfect' | 'good' | 'miss' }

function Rhythm({ style, onEnd, speed = 1, compact }: { style: (typeof STYLES)[number]; onEnd?: (score: number) => void; speed?: number; compact?: boolean }) {
  const { p, reward, track, gamePlayed, answer } = useGame();
  const paused = usePaused();
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [now, setNow] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [fb, setFb] = useState<string | null>(null);
  const [pose, setPose] = useState(0);
  const [showIcons, setShowIcons] = useState(true);
  const [finished, setFinished] = useState(false);
  const startRef = useRef(0);
  const pauseAt = useRef(0);
  const lastBeat = useRef(-1);
  const beat = 60000 / (style.bpm * speed);
  const LEAD = 2600;

  const start = () => {
    const n: Note[] = [];
    for (let i = 0; i < 24; i++) n.push({ t: 2500 + i * beat * 2 + (i % 4 === 3 ? beat : 0), move: pick(MOVES) });
    setNotes(n); setScore(0); setCombo(0); setFinished(false);
    startRef.current = performance.now(); lastBeat.current = -1; setRunning(true);
    speak('¡Vamos! Sigue el ritmo.');
  };

  useEffect(() => {
    if (!running) return;
    if (paused) { pauseAt.current = performance.now(); return; }
    if (pauseAt.current) { startRef.current += performance.now() - pauseAt.current; pauseAt.current = 0; }
    let raf = 0;
    const loop = () => {
      const t = performance.now() - startRef.current;
      setNow(t);
      const b = Math.floor(t / beat);
      if (b !== lastBeat.current) { lastBeat.current = b; sfx.beat(b % 4 === 0); }
      setNotes((ns) => {
        let changed = false;
        const out = ns.map((n) => { if (!n.hit && t - n.t > 300) { changed = true; return { ...n, hit: 'miss' as const }; } return n; });
        if (changed) { setCombo(0); setFb('Miss'); }
        return changed ? out : ns;
      });
      const last = notes[notes.length - 1];
      if (last && t > last.t + 1200) { setRunning(false); setFinished(true); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, paused, notes.length]);

  // speak upcoming command a bit before it arrives
  const spoken = useRef(new Set<number>());
  useEffect(() => {
    if (!running) return;
    notes.forEach((n, i) => { if (!spoken.current.has(i) && n.t - now < 1400 && n.t - now > 0) { spoken.current.add(i); speak(n.move.es, { rate: 1.15 }); } });
  }, [now]);
  useEffect(() => { spoken.current = new Set(); }, [notes]);

  const press = useCallback((id: string) => {
    if (!running) return;
    const t = performance.now() - startRef.current;
    let best = -1, bestDt = 1e9;
    notes.forEach((n, i) => { if (!n.hit && Math.abs(n.t - t) < bestDt) { bestDt = Math.abs(n.t - t); best = i; } });
    if (best < 0 || bestDt > 400) return;
    const n = notes[best];
    const ok = n.move.id === id;
    const q: Note['hit'] = !ok ? 'miss' : bestDt < 130 ? 'perfect' : 'good';
    setNotes((ns) => ns.map((x, i) => (i === best ? { ...x, hit: q } : x)));
    setPose(MOVES.find((m) => m.id === id)!.pose);
    if (q === 'miss') { setCombo(0); setFb('✗'); sfx.bad(); answer('baile', false, { prompt: n.move.es, given: MOVES.find((m) => m.id === id)!.es, correct: n.move.es, note: n.move.hy }); }
    else { const c = combo + 1; setCombo(c); setScore((s) => s + (q === 'perfect' ? 100 : 60) + c * 5); setFb(q === 'perfect' ? '¡Perfecto!' : '¡Bien!'); }
  }, [running, notes, combo]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { const m = MOVES.find((x) => x.key === e.code); if (m) { e.preventDefault(); press(m.id); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [press]);

  useEffect(() => {
    if (!finished) return;
    const hits = notes.filter((n) => n.hit && n.hit !== 'miss').length;
    if (onEnd) { onEnd(score); return; }
    reward(Math.round(score / 60), Math.round(hits / 2), hits > 20 ? 1 : 0);
    track('dance'); gamePlayed('baile-' + style.id, score);
    speak(hits > 18 ? '¡Bravo! ¡Qué bien bailas!' : '¡Muy bien! Sigue practicando.');
  }, [finished]);

  const H = compact ? 240 : 320;
  return (
    <div className={`grid gap-3 ${compact ? '' : 'lg:grid-cols-[1fr_260px]'}`}>
      <div className={`relative overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b ${style.color} p-3 shadow-xl`}>
        <div className="flex items-center justify-between text-sm font-bold"><span>{style.icon} {style.es} · {style.bpm} BPM</span><span>⭐ {score}</span><span>🔥 x{combo}</span></div>
        <div className="relative mt-2 flex gap-3">
          <div className="relative flex-1 overflow-hidden rounded-2xl bg-white/50" style={{ height: H }}>
            <div className="absolute inset-x-0 border-t-4 border-dashed border-rosa-400" style={{ top: H - 60 }} />
            {notes.map((n, i) => {
              const y = (1 - (n.t - now) / LEAD) * (H - 60) - 20;
              if (y < -60 || y > H + 20 || n.hit) return null;
              return (
                <div key={i} className="absolute left-2 right-2 flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-lg" style={{ top: y }}>
                  {showIcons && <span className="text-2xl">{n.move.icon}</span>}
                  <span className="font-bold">{n.move.es}</span>
                </div>
              );
            })}
            <AnimatePresence>{fb && <motion.div key={fb + now} initial={{ scale: 0.5, opacity: 1 }} animate={{ scale: 1.4, opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 text-center text-2xl font-bold text-rosa-500" style={{ top: H - 110 }}>{fb}</motion.div>}</AnimatePresence>
            {!running && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/60 p-4 text-center">
                {finished && <><Confetti run={score > 1500} /><div className="text-3xl font-bold">⭐ {score}</div></>}
                <button className="btn-primary text-lg" onClick={start}>{finished ? '🔄 Otra vez' : '▶ ¡A bailar!'}</button>
                <label className="text-sm"><input type="checkbox" checked={!showIcons} onChange={(e) => setShowIcons(!e.target.checked)} /> Modo difícil: solo texto en español</label>
                <p className="hy text-xs">Սեղմիր համապատասխան շարժման կոճակը, երբ հրամանը հասնի վարդագույն գծին։ Ստեղնաշար՝ ↑ → ← ↓ S Space</p>
              </div>
            )}
          </div>
          <div className="hidden w-28 flex-col items-center justify-end sm:flex">
            <motion.div animate={{ rotate: pose === 2 ? 15 : pose === 4 ? -15 : 0, y: pose === 1 ? -10 : 0 }}><Avatar outfit={p.outfit} pose={pose} size={180} /></motion.div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 self-start lg:grid-cols-2">
        {MOVES.map((m) => (
          <button key={m.id} onPointerDown={() => press(m.id)} className="rounded-2xl border-2 border-white bg-gradient-to-br from-rosa-100 to-lila-200 p-3 text-center shadow active:scale-95">
            <div className="text-3xl">{m.icon}</div><div className="text-xs font-semibold leading-tight">{m.es}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Sequence() {
  const { p, answer, reward, gamePlayed } = useGame();
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [turn, setTurn] = useState(0);
  const [seq, setSeq] = useState<(typeof MOVES)[number][]>([]);
  const [input, setInput] = useState<string[]>([]);
  const [showing, setShowing] = useState(-1);
  const [state, setState] = useState<'idle' | 'show' | 'input' | 'fail'>('idle');
  const [pose, setPose] = useState(0);

  const play = (s: typeof seq) => {
    setState('show');
    s.forEach((m, i) => setTimeout(() => { setShowing(i); setPose(m.pose); speak(m.es, { rate: 1.05 }); }, i * 1700));
    setTimeout(() => { setShowing(-1); setState('input'); setInput([]); }, s.length * 1700 + 200);
  };
  const begin = (duo: boolean) => { setPlayers(makePlayers(duo ? 'duo' : 'solo')); const s = [pick(MOVES), pick(MOVES)]; setSeq(s); play(s); };
  const tap = (id: string) => {
    if (state !== 'input') return;
    const m = MOVES.find((x) => x.id === id)!;
    setPose(m.pose);
    const k = input.length;
    if (seq[k].id !== id) {
      sfx.bad(); setState('fail');
      answer('baile', false, { prompt: seq.map((s) => s.es).join(' → '), given: m.es, correct: seq[k].es, note: seq[k].hy });
      return;
    }
    sfx.click();
    const inp = [...input, id];
    setInput(inp);
    if (inp.length === seq.length) {
      sfx.ok();
      setPlayers((ps) => ps!.map((pl, i) => (i === turn ? { ...pl, score: pl.score + seq.length * 10, correct: pl.correct + 1 } : pl)));
      reward(seq.length, 1);
      const next = [...seq, pick(MOVES)];
      setSeq(next);
      if (players!.length > 1) setTurn((t) => 1 - t);
      setTimeout(() => play(next), 900);
    }
  };
  if (!players) return (
    <div className="card mx-auto max-w-lg space-y-3 text-center">
      <Es as="p" text="Escucha a la profesora y repite los movimientos en el mismo orden." hy="Լսիր ուսուցչուհուն և կրկնիր շարժումները նույն հերթականությամբ։" />
      <div className="flex justify-center gap-2"><button className="btn-primary" onClick={() => begin(false)}>👧 Sola</button><button className="btn-gold" onClick={() => begin(true)}>👧👩‍🏫 Por turnos</button></div>
    </div>
  );
  return (
    <div className="card mx-auto max-w-2xl space-y-3 text-center">
      <Scoreboard players={players} turn={turn} />
      <div className="flex items-center justify-center gap-4">
        <span className="text-6xl">👩‍🏫</span>
        <div className="min-h-16 flex-1 rounded-2xl bg-rosa-50 p-3 text-xl font-bold">{state === 'show' && showing >= 0 ? `${seq[showing].icon} ${seq[showing].es}` : state === 'input' ? `Tu turno: ${input.length}/${seq.length}` : state === 'fail' ? '¡Oh no!' : ''}</div>
        <motion.div animate={{ rotate: pose === 2 ? 12 : pose === 4 ? -12 : 0 }}><Avatar outfit={p.outfit} pose={pose} size={140} /></motion.div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {MOVES.map((m) => <button key={m.id} disabled={state !== 'input'} onClick={() => tap(m.id)} className="rounded-2xl bg-gradient-to-br from-rosa-100 to-lila-200 p-3 disabled:opacity-50"><div className="text-3xl">{m.icon}</div><div className="text-xs font-semibold">{m.es}</div></button>)}
      </div>
      {state === 'fail' && (
        <div className="space-y-2">
          <div className="hy">Ճիշտ հերթականությունն էր՝ {seq.map((s) => s.icon).join(' ')}</div>
          <div>Récord: {seq.length - 1} movimientos</div>
          <button className="btn-primary" onClick={() => { gamePlayed('secuencia-baile', seq.length - 1); setPlayers(null); setTurn(0); setState('idle'); }}>🔄 Otra vez</button>
        </div>
      )}
    </div>
  );
}

function Tournament({ style }: { style: (typeof STYLES)[number] }) {
  const { reward, set, p } = useGame();
  const [round, setRound] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const rivals = useState(() => [{ n: 'Bea', i: '👱‍♀️', s: [1500 + Math.random() * 600, 1700 + Math.random() * 600, 1900 + Math.random() * 600] }, { n: 'Valentina', i: '👩‍🦰', s: [1300 + Math.random() * 800, 1600 + Math.random() * 700, 1800 + Math.random() * 700] }])[0];
  const total = scores.reduce((a, b) => a + b, 0);
  const done = scores.length === 3;
  const ranking = [{ n: p.name, i: '👧', t: total }, ...rivals.map((r) => ({ n: r.n, i: r.i, t: Math.round(r.s.slice(0, scores.length).reduce((a, b) => a + b, 0)) }))].sort((a, b) => b.t - a.t);
  useEffect(() => {
    if (!done) return;
    const pos = ranking.findIndex((r) => r.n === p.name);
    reward([60, 35, 20][pos], [40, 20, 10][pos], pos === 0 ? 3 : 1, pos === 0 ? '¡Campeona del torneo!' : undefined);
    if (pos === 0 && !p.room.includes('trofeo')) set((q) => ({ ...q, room: [...q.room, 'trofeo'] }));
  }, [done]);
  return (
    <div className="space-y-3">
      <div className="card !p-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-3xl">🏆</span>
          <div className="flex-1"><b>Torneo de {style.es}</b> · Ronda {Math.min(round + 1, 3)}/3 <div className="hy text-xs text-lila-500">Երեք փուլ, ամեն փուլում ավելի արագ</div></div>
          {ranking.map((r, i) => <span key={r.n} className="chip bg-white">{['🥇', '🥈', '🥉'][i]} {r.i} {r.n}: {r.t}</span>)}
        </div>
      </div>
      {!done ? <Rhythm key={round} style={style} speed={1 + round * 0.15} compact onEnd={(s) => { setScores((x) => [...x, s]); setRound((r) => r + 1); }} /> : (
        <div className="card space-y-2 text-center">
          <Confetti run={ranking[0].n === p.name} />
          <div className="text-6xl">{ranking[0].n === p.name ? '🏆' : '👏'}</div>
          <Es as="h2" className="text-2xl font-bold" text={ranking[0].n === p.name ? '¡Has ganado el torneo! El jurado está impresionado.' : '¡Muy buen trabajo! El próximo torneo es tuyo.'} hy={ranking[0].n === p.name ? 'Դու հաղթեցիր մրցաշարում։ Ժյուրին տպավորված է։' : 'Շատ լավ աշխատանք։ Հաջորդ մրցաշարը քոնն է։'} />
          <button className="btn-primary" onClick={() => { setScores([]); setRound(0); }}>🔄 Nuevo torneo</button>
        </div>
      )}
    </div>
  );
}

function Lesson() {
  const { answer, reward } = useGame();
  const [i, setI] = useState(0);
  const [res, setRes] = useState<null | string>(null);
  const LINES = [
    { es: 'Hoy vamos a aprender un paso nuevo. ¿Estás lista?', hy: 'Այսօր նոր քայլ ենք սովորելու։ Պատրա՞ստ ես։', opts: ['¡Sí, estoy lista!', 'No tengo zapatos de cocina.', 'Ayer fue lunes.'] },
    { es: 'Primero, levanta los brazos. Luego, gira a la derecha. ¿Qué haces primero?', hy: 'Նախ բարձրացրու ձեռքերը։ Հետո պտտվիր դեպի աջ։ Ի՞նչ ես անում նախ։', opts: ['Levanto los brazos.', 'Giro a la derecha.', 'Me siento.'] },
    { es: 'Muy bien. ¿Por qué te gusta bailar?', hy: 'Շատ լավ։ Ինչո՞ւ ես սիրում պարել։', opts: ['Porque me hace feliz y me relaja.', 'Porque es martes.', 'Porque el baile es una cuchara.'] },
    { es: 'El sábado hay un torneo. ¿Qué vas a llevar?', hy: 'Շաբաթ օրը մրցաշար կա։ Ի՞նչ ես հագնելու։', opts: ['Voy a llevar mi vestido rojo y los zapatos de baile.', 'Voy a llevar una sopa.', 'Llevé el torneo ayer.'] },
    { es: 'Si te pones nerviosa en el escenario, ¿qué harás?', hy: 'Եթե բեմում անհանգստանաս, ի՞նչ կանես։', opts: ['Respiraré profundamente y sonreiré.', 'Saldré corriendo del teatro.', 'Respiro ayer.'] },
  ];
  const L = LINES[i % LINES.length];
  const opts = useMemo(() => shuffle(L.opts), [i]);
  useEffect(() => { speak(L.es); }, [i]);
  return (
    <div className="card mx-auto max-w-xl space-y-3">
      <div className="flex items-start gap-3"><span className="text-5xl">💃</span><div className="flex-1 rounded-2xl bg-rosa-50 p-3"><div className="text-xs text-lila-500">Carmen, la profesora</div><Es as="div" className="text-lg" text={L.es} hy={L.hy} /></div></div>
      <div className="grid gap-2">{opts.map((o) => { const ok = o === L.opts[0]; return <div key={o} role="button" className={`opt ${res && ok ? 'opt-ok' : res === o ? 'opt-bad' : ''}`} onClick={() => { if (res) return; setRes(o); answer('baile', ok, ok ? undefined : { prompt: L.es, given: o, correct: L.opts[0] }); if (ok) reward(4, 1); }}><Es text={o} tools={false} /></div>; })}</div>
      {res && <button className="btn-primary w-full" onClick={() => { setI(i + 1); setRes(null); }}>Siguiente →</button>}
    </div>
  );
}

function Costume() {
  const { p, set } = useGame();
  const dance = CLOTHES.filter((c) => c.tags.includes('baile') && p.owned.includes(c.id));
  return (
    <div className="card grid gap-3 sm:grid-cols-[220px_1fr]">
      <div className="flex flex-col items-center rounded-3xl bg-gradient-to-b from-red-100 to-amber-50 p-3"><Avatar outfit={p.outfit} size={220} pose={1} /><div className="text-sm">🪞 El espejo de la academia</div></div>
      <div className="space-y-2">
        <Es as="p" text="Elige tu vestuario para el escenario. Compra más ropa de baile en la tienda." hy="Ընտրիր բեմական զգեստդ։ Ավելի շատ պարի հագուստ գնիր խանութում։" />
        <div className="grid grid-cols-2 gap-2">
          {dance.map((c) => <button key={c.id} onClick={() => set((q) => ({ ...q, outfit: { ...q.outfit, [c.slot]: c.id } }))} className="rounded-2xl bg-white/80 p-2 text-left text-sm"><span className="mb-1 block h-5 rounded" style={{ background: c.color }} />{c.es}</button>)}
          {dance.length === 0 && <p className="hy text-sm">Դեռ պարի հագուստ չունես։</p>}
        </div>
      </div>
    </div>
  );
}

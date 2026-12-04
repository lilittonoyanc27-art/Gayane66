import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, GameCard, Confetti, shuffle, pick, useCountdown, TimerBadge, PlayerSetup, makePlayers, Scoreboard, Winner, type PlayMode, type Player } from '../components/ui';
import { Es } from '../components/Translate';
import { QUIZ } from '../data/quiz';
import { gameWords } from '../data';
import { conjugate, TENSE_NAMES, PERSONS } from '../core/conjugate';
import { COMMON_VERBS } from '../data/grammarItems';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak, norm } from '../core/speech';
import { sfx } from '../core/sound';

export default function Casino({ route }: { route: string[] }) {
  const sub = route[1];
  const S = (t: string, hy: string, icon: string, el: React.ReactNode) => <Screen title={t} hy={hy} icon={icon} back="casino">{el}</Screen>;
  if (sub === 'rapido') return S('Quiz de velocidad', 'Արագության վիկտորինա', '⚡', <Speed />);
  if (sub === 'verdad') return S('¿Verdadero o falso?', 'Ճիշտ է, թե սխալ', '✅', <TrueFalse />);
  if (sub === 'rueda') return S('La rueda de la fortuna', 'Հրաշքների դաշտ', '🎡', <Wheel />);
  if (sub === 'pasapalabra') return S('Pasapalabra', 'Պասապալաբրա', '🔤', <Pasapalabra />);
  return (
    <Screen title="Casino intelectual" hy="Ինտելեկտուալ ակումբ · առանց խաղադրույքների" icon="🎰">
      <div className="space-y-3">
        <div className="rounded-[2rem] bg-gradient-to-br from-purple-900 to-indigo-900 p-6 text-center text-white shadow-2xl">
          <div className="text-6xl">🎡🔤⚡</div>
          <Es as="p" className="text-lg" text="Aquí solo se juega con la cabeza. No hay apuestas ni dinero real: solo puntos y monedas del juego." hy="Այստեղ խաղում են միայն գլխով։ Խաղադրույքներ և իրական գումար չկան՝ միայն խաղային միավորներ և մետաղադրամներ։" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GameCard icon="⚡" title="Quiz de velocidad" hy="60 վայրկյան, որքան հնարավոր է շատ" onClick={() => go('casino/rapido')} />
          <GameCard icon="✅" title="Verdadero o falso" hy="Ճիշտ է, թե սխալ" onClick={() => go('casino/verdad')} color="from-emerald-100 to-cielo-100" />
          <GameCard icon="🎡" title="Rueda de la fortuna" hy="Պտտիր անիվը և գուշակիր տառերը" onClick={() => go('casino/rueda')} color="from-amber-100 to-rosa-100" />
          <GameCard icon="🔤" title="Pasapalabra" hy="Այբուբենի անիվ՝ A-ից Z" onClick={() => go('casino/pasapalabra')} color="from-cielo-100 to-lila-100" />
        </div>
      </div>
    </Screen>
  );
}

interface SQ { q: string; hy?: string; opts: string[]; a: string }
function speedQ(): SQ {
  const r = Math.random();
  if (r < 0.4) { const q = pick(QUIZ); return { q: q.q, opts: shuffle(q.options), a: q.options[q.answer] }; }
  if (r < 0.7) {
    const v = pick(COMMON_VERBS), t = pick(['presente', 'indefinido', 'futuro', 'imperfecto'] as const), i = Math.floor(Math.random() * 6);
    const forms = conjugate(v, t); const others = [...new Set([...forms, ...conjugate(v, t === 'presente' ? 'indefinido' : 'presente')])].filter((f) => f !== forms[i]);
    return { q: `${PERSONS[i]} · ${v} · ${TENSE_NAMES[t].es}`, hy: TENSE_NAMES[t].hy, opts: shuffle([forms[i], ...shuffle(others).slice(0, 3)]), a: forms[i] };
  }
  const ws = gameWords(); const w = pick(ws); const others = shuffle(ws.filter((x) => x.cat === w.cat && x.hy !== w.hy)).slice(0, 3);
  const fill = others.length === 3 ? others : shuffle(ws.filter((x) => x.hy !== w.hy)).slice(0, 3);
  return { q: `«${w.hy}» = ?`, opts: shuffle([w.es, ...fill.map((x) => x.es)]), a: w.es };
}

function Speed() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="Tienes sesenta segundos. Cada respuesta correcta suma un punto; cada error resta medio." hy="Ունես 60 վայրկյան։ Ամեն ճիշտ պատասխանը +1 միավոր է, սխալը՝ −0.5։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <SpeedGame key={mode} mode={mode} onExit={() => setMode(null)} />;
}
function SpeedGame({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { answer, reward, track, gamePlayed, teacherMode } = useGame();
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const [turn, setTurn] = useState(0);
  const [running, setRunning] = useState(true);
  const [q, setQ] = useState(speedQ);
  const [flash, setFlash] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const { left, reset } = useCountdown(60, running, () => endTurn());
  useEffect(() => {
    if (mode !== 'bot' || !running || turn !== 0) return;
    const id = setInterval(() => setPlayers((ps) => ps.map((p, i) => (i === 1 ? (Math.random() < 0.7 ? { ...p, score: p.score + 1, correct: p.correct + 1 } : { ...p, score: p.score - 0.5 }) : p))), 2800);
    return () => clearInterval(id);
  }, [mode, running, turn]);
  const endTurn = () => {
    if (mode === 'duo' && round === 0) { setRound(1); setTurn(1); setQ(speedQ()); reset(60); speak('¡Cambio de jugadora!'); return; }
    setRunning(false); sfx.win(); track('quiz'); reward(10 + Math.max(0, players[0].score) * 2, 5 + Math.max(0, players[0].correct), players[0].score >= 15 ? 1 : 0); gamePlayed('rapido', players[0].score);
  };
  const choose = (o: string) => {
    const ok = o === q.a;
    setFlash(ok ? 'ok' : 'bad'); ok ? sfx.ok() : sfx.bad();
    answer('rapido', ok, ok ? undefined : { prompt: q.q, given: o, correct: q.a });
    setPlayers((ps) => ps.map((p, i) => (i === turn ? { ...p, score: p.score + (ok ? 1 : -0.5), correct: p.correct + (ok ? 1 : 0) } : p)));
    setQ(speedQ()); setTimeout(() => setFlash(null), 250);
  };
  if (!running) return <Winner players={players} onAgain={onExit} />;
  return (
    <div className={`card mx-auto max-w-2xl space-y-3 transition ${flash === 'ok' ? 'ring-4 ring-emerald-400' : flash === 'bad' ? 'ring-4 ring-red-400' : ''}`}>
      <div className="flex items-center justify-between gap-2"><Scoreboard players={players} turn={turn} /><TimerBadge left={left} total={60} /></div>
      <div className="rounded-2xl bg-white p-4 text-center text-2xl font-bold">{q.q}{q.hy && <div className="hy text-sm font-normal text-lila-500">{q.hy}</div>}</div>
      <div className="grid grid-cols-2 gap-2">{q.opts.map((o) => <button key={o} className="opt !justify-center text-lg" onClick={() => choose(o)}>{o}{teacherMode && o === q.a && ' ✓'}</button>)}</div>
    </div>
  );
}

// ---------- True / False ----------
interface TF { s: string; hy: string; ok: boolean; why: string }
function tfQ(): TF {
  const r = Math.random();
  const ws = gameWords();
  if (r < 0.45) {
    const w = pick(ws); const truth = Math.random() < 0.5; const other = pick(ws.filter((x) => x.hy !== w.hy));
    return { s: `«${w.es}» significa «${truth ? w.hy : other.hy}».`, hy: '', ok: truth, why: `${w.es} = ${w.hy}` };
  }
  if (r < 0.8) {
    const v = pick(COMMON_VERBS), t = pick(['presente', 'indefinido', 'futuro', 'imperfecto', 'perfecto'] as const), i = Math.floor(Math.random() * 6);
    const forms = conjugate(v, t); const truth = Math.random() < 0.5;
    const wrong = [...conjugate(v, t === 'presente' ? 'indefinido' : 'presente'), ...forms].filter((f) => f !== forms[i]);
    const shown = truth ? forms[i] : pick(wrong);
    return { s: `«${PERSONS[i]} ${shown}» es ${TENSE_NAMES[t].es} de «${v}».`, hy: TENSE_NAMES[t].hy, ok: truth || shown === forms[i], why: `${PERSONS[i]} ${forms[i]} (${TENSE_NAMES[t].es})` };
  }
  const q = pick(QUIZ); const truth = Math.random() < 0.5; const shown = truth ? q.options[q.answer] : pick(q.options.filter((_, k) => k !== q.answer));
  return { s: `${q.q} → ${shown}`, hy: '', ok: truth, why: q.options[q.answer] };
}
function TrueFalse() {
  const { answer, reward, track, gamePlayed } = useGame();
  const [q, setQ] = useState(tfQ);
  const [n, setN] = useState(0); const [score, setScore] = useState(0); const [streak, setStreak] = useState(0); const [fb, setFb] = useState<boolean | null>(null);
  const total = 15;
  if (n >= total) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 12} /><div className="text-5xl">✅</div><div className="text-2xl font-bold">{score} / {total}</div><button className="btn-primary" onClick={() => { setN(0); setScore(0); setStreak(0); setQ(tfQ()); }}>🔄 Otra vez</button></div>;
  const pickTF = (v: boolean) => { if (fb !== null) return; const ok = v === q.ok; setFb(ok); ok ? sfx.ok() : sfx.bad(); setScore(score + (ok ? 1 : 0)); setStreak(ok ? streak + 1 : 0); answer('verdad', ok, ok ? undefined : { prompt: q.s, given: v ? 'verdadero' : 'falso', correct: q.why }); };
  const next = () => { setFb(null); if (n + 1 >= total) { track('quiz'); reward(12 + score * 2, 5 + score, score >= 14 ? 1 : 0); gamePlayed('verdad', score); } setN(n + 1); setQ(tfQ()); };
  return (
    <div className="card mx-auto max-w-2xl space-y-3 text-center">
      <div className="flex justify-between text-sm"><span>{n + 1} / {total}</span><span>🔥 {streak}</span><span>⭐ {score}</span></div>
      <motion.div key={n} initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} className="rounded-2xl bg-white p-5 text-xl font-semibold"><Es text={q.s} tools={false} />{q.hy && <div className="hy text-sm font-normal text-lila-500">{q.hy}</div>}</motion.div>
      <div className="grid grid-cols-2 gap-3"><button className="btn !bg-emerald-400 !py-5 text-xl text-white" onClick={() => pickTF(true)}>✔ Verdadero</button><button className="btn !bg-red-400 !py-5 text-xl text-white" onClick={() => pickTF(false)}>✖ Falso</button></div>
      {fb !== null && <><div className={`hy rounded-2xl p-2 ${fb ? 'bg-emerald-50' : 'bg-red-50'}`}>{fb ? 'Ճիշտ է։' : 'Սխալ է։'} ✔ {q.why}</div><button className="btn-primary w-full" onClick={next}>Siguiente →</button></>}
    </div>
  );
}

// ---------- Wheel of fortune ----------
const PHRASES = [
  { es: 'FELIZ NAVIDAD', hy: 'Շնորհավոր Սուրբ Ծնունդ', cat: 'Fiestas' }, { es: 'MAS VALE TARDE QUE NUNCA', hy: 'Ավելի լավ է ուշ, քան երբեք', cat: 'Refrán' },
  { es: 'EL MUSEO DEL PRADO', hy: 'Պրադո թանգարան', cat: 'Lugar' }, { es: 'LA SAGRADA FAMILIA', hy: 'Սագրադա Ֆամիլիա', cat: 'Lugar' },
  { es: 'CHOCOLATE CON CHURROS', hy: 'Շոկոլադ չուրոսով', cat: 'Comida' }, { es: 'ME GUSTA BAILAR SALSA', hy: 'Սիրում եմ սալսա պարել', cat: 'Frase' },
  { es: 'EN BOCA CERRADA NO ENTRAN MOSCAS', hy: 'Փակ բերանը ճանճ չի մտնում', cat: 'Refrán' }, { es: 'MUÑECO DE NIEVE', hy: 'Ձնեմարդ', cat: 'Invierno' },
  { es: 'BUENAS NOCHES', hy: 'Բարի գիշեր', cat: 'Saludo' }, { es: 'TORTILLA DE PATATAS', hy: 'Կարտոֆիլով ձվածեղ', cat: 'Comida' },
  { es: 'QUIEN MUCHO ABARCA POCO APRIETA', hy: 'Ով շատ է գրկում, քիչ է սեղմում', cat: 'Refrán' }, { es: 'VACACIONES DE INVIERNO', hy: 'Ձմեռային արձակուրդ', cat: 'Invierno' },
  { es: 'EL FLAMENCO ES DE ANDALUCIA', hy: 'Ֆլամենկոն Անդալուզիայից է', cat: 'Cultura' }, { es: 'LA ESCUELA DE ESPAÑOL', hy: 'Իսպաներենի դպրոց', cat: 'Lugar' },
];
const SECTORS = [100, 200, 300, 500, 150, 'Quiebra', 250, 400, 'Pierde turno', 600, 50, 800];
const ALPHA = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const VOWELS = 'AEIOU';
function Wheel() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="Gira la rueda, di una consonante y gana puntos por cada letra. Las vocales cuestan cien puntos. Resuelve la frase para ganar." hy="Պտտիր անիվը, ասա բաղաձայն և ստացիր միավորներ յուրաքանչյուր տառի համար։ Ձայնավորն արժե 100 միավոր։ Գուշակիր արտահայտությունը՝ հաղթելու համար։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <WheelGame key={mode} mode={mode} onExit={() => setMode(null)} />;
}
function WheelGame({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { reward, gamePlayed, track, answer } = useGame();
  const ph = useMemo(() => pick(PHRASES), []);
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const [turn, setTurn] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [angle, setAngle] = useState(0);
  const [value, setValue] = useState<number | null>(null);
  const [msg, setMsg] = useState('Gira la rueda');
  const [solve, setSolve] = useState('');
  const [won, setWon] = useState<number | null>(null);
  const letters = ph.es.replace(/[^A-ZÑ]/g, '');
  const revealed = (c: string) => !/[A-ZÑ]/.test(c) || used.includes(c);
  const allShown = [...ph.es].every(revealed);
  const nextTurn = () => { if (players.length > 1) setTurn((t) => (t + 1) % players.length); setValue(null); };
  const add = (d: number) => setPlayers((ps) => ps.map((p, i) => (i === turn ? { ...p, score: Math.max(0, p.score + d) } : p)));
  const spin = () => {
    const k = Math.floor(Math.random() * SECTORS.length); setAngle(angle - (angle % 360) + 720 + (360 - k * 30 - 15)); sfx.suspense();
    setTimeout(() => {
      const s = SECTORS[k];
      if (s === 'Quiebra') { setPlayers((ps) => ps.map((p, i) => (i === turn ? { ...p, score: 0 } : p))); setMsg('¡Quiebra! Pierdes tus puntos.'); sfx.bad(); nextTurn(); }
      else if (s === 'Pierde turno') { setMsg('Pierdes el turno.'); sfx.bad(); nextTurn(); }
      else { setValue(s as number); setMsg(`${s} puntos por letra. Elige una consonante.`); }
    }, 1600);
  };
  const guess = (c: string) => {
    if (used.includes(c)) return;
    const vowel = VOWELS.includes(c);
    if (vowel) { if (players[turn].score < 100) { setMsg('Necesitas 100 puntos para comprar una vocal.'); return; } add(-100); }
    else if (value === null) return;
    setUsed([...used, c]);
    const cnt = letters.split('').filter((x) => x === c).length;
    if (cnt) { sfx.ok(); if (!vowel) add(cnt * value!); setMsg(`¡Hay ${cnt} ${c}!`); setValue(null); }
    else { sfx.bad(); setMsg(`No hay ninguna ${c}.`); nextTurn(); }
  };
  const doSolve = () => {
    const ok = norm(solve).replace(/\s+/g, ' ').trim() === norm(ph.es);
    answer('rueda', ok, ok ? undefined : { prompt: ph.cat, given: solve, correct: ph.es });
    if (ok) { add(500); setWon(turn); setUsed(ALPHA); sfx.win(); track('board'); reward(25, 15, 1); gamePlayed('rueda', players[turn].score + 500); speak(ph.es); }
    else { sfx.bad(); setMsg('No es correcto.'); nextTurn(); }
    setSolve('');
  };
  useEffect(() => {
    if (mode !== 'bot' || turn !== 1 || won !== null) return;
    const id = setTimeout(() => {
      const known = [...ph.es].filter((c) => /[A-ZÑ]/.test(c)).filter((c) => used.includes(c)).length / letters.length;
      if (known > 0.75 && Math.random() < 0.6) { setWon(1); setUsed(ALPHA); setMsg('El robot ha resuelto la frase.'); return; }
      const cons = ALPHA.filter((c) => !VOWELS.includes(c) && !used.includes(c));
      const c = Math.random() < 0.55 ? (cons.find((x) => letters.includes(x)) ?? pick(cons)) : pick(cons);
      setUsed((u) => [...u, c]);
      const cnt = letters.split('').filter((x) => x === c).length;
      if (cnt) { setPlayers((ps) => ps.map((p, i) => (i === 1 ? { ...p, score: p.score + cnt * 200 } : p))); setMsg(`🤖 dice ${c}: ¡hay ${cnt}!`); }
      else { setMsg(`🤖 dice ${c}: no hay.`); setTurn(0); }
    }, 1500);
    return () => clearTimeout(id);
  }, [turn, used, won]);
  if (won !== null) return <div className="space-y-3"><div className="card text-center text-2xl font-bold tracking-widest">{ph.es}<div className="hy text-base font-normal">{ph.hy}</div></div><Winner players={players.map((p, i) => (i === won ? p : p))} onAgain={onExit} /></div>;
  return (
    <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
      <div className="card flex flex-col items-center gap-2">
        <div className="relative h-60 w-60">
          <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2 text-3xl">🔻</div>
          <motion.div animate={{ rotate: angle }} transition={{ duration: 1.5, ease: 'easeOut' }} className="h-full w-full rounded-full shadow-xl" style={{ background: `conic-gradient(${SECTORS.map((_, k) => `${['#f472b6', '#a855f7', '#f5c542', '#7dc8f5'][k % 4]} ${k * 30}deg ${(k + 1) * 30}deg`).join(',')})` }}>
            {SECTORS.map((s, k) => <span key={k} className="absolute left-1/2 top-1/2 origin-[0_0] text-xs font-bold text-white" style={{ transform: `rotate(${k * 30 + 15 - 90}deg) translate(55px,-6px)` }}>{s}</span>)}
          </motion.div>
        </div>
        <button className="btn-gold w-full" disabled={value !== null || (mode === 'bot' && turn === 1)} onClick={spin}>🎡 Girar</button>
        <Scoreboard players={players} turn={turn} />
      </div>
      <div className="card space-y-3">
        <div className="chip bg-lila-100">Categoría: {ph.cat}</div>
        <div className="flex flex-wrap justify-center gap-1">
          {ph.es.split(' ').map((w, wi) => <div key={wi} className="mx-2 flex gap-1">{[...w].map((c, k) => <div key={k} className={`flex h-10 w-8 items-center justify-center rounded-md text-xl font-bold ${revealed(c) ? 'bg-white' : 'bg-gradient-to-b from-lila-500 to-rosa-500'}`}>{revealed(c) ? c : ''}</div>)}</div>)}
        </div>
        <div className="text-center font-semibold">{msg}</div>
        <div className="flex flex-wrap justify-center gap-1">{ALPHA.map((c) => <button key={c} disabled={used.includes(c) || (mode === 'bot' && turn === 1) || (!VOWELS.includes(c) && value === null)} onClick={() => guess(c)} className={`h-9 w-9 rounded-lg font-bold disabled:opacity-30 ${VOWELS.includes(c) ? 'bg-amber-100' : 'bg-white'}`}>{c}</button>)}</div>
        <div className="flex gap-2"><input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2 uppercase" value={solve} onChange={(e) => setSolve(e.target.value)} placeholder="Resolver la frase…" /><button className="btn-primary" disabled={!solve || (mode === 'bot' && turn === 1)} onClick={doSolve}>Resolver</button></div>
        {allShown && <button className="btn-primary w-full" onClick={() => { setWon(turn); }}>🏁 Terminar</button>}
      </div>
    </div>
  );
}

// ---------- Pasapalabra ----------
function Pasapalabra() {
  const { answer, reward, track, gamePlayed, teacherMode } = useGame();
  const build = () => {
    const ws = shuffle(gameWords({ minLen: 3, maxLen: 11 }));
    return 'ABCDEFGHIJLMNÑOPQRSTUVZ'.split('').map((L) => {
      const starts = ws.find((w) => norm(w.key)[0] === norm(L)[0] && (L !== 'N' || !w.key.startsWith('ñ')) && (L !== 'Ñ' || w.key.startsWith('ñ')));
      const contains = ws.find((w) => w.key.toUpperCase().includes(L));
      const w = starts ?? contains!;
      return { L, w, starts: !!starts, st: 'idle' as 'idle' | 'ok' | 'bad' | 'pass' };
    }).filter((x) => x.w);
  };
  const [ring, setRing] = useState(build);
  const [cur, setCur] = useState(0);
  const [txt, setTxt] = useState('');
  const [over, setOver] = useState(false);
  const { left, reset } = useCountdown(150, !over, () => setOver(true));
  const item = ring[cur];
  const advance = (r = ring) => { const n = r.length; for (let k = 1; k <= n; k++) { const j = (cur + k) % n; if (r[j].st === 'idle' || r[j].st === 'pass') { setCur(j); return; } } setOver(true); };
  useEffect(() => { if (over) { const ok = ring.filter((x) => x.st === 'ok').length; track('board'); reward(10 + ok * 2, 5 + ok, ok >= 18 ? 2 : ok >= 12 ? 1 : 0); gamePlayed('pasapalabra', ok); } }, [over]);
  const submit = () => {
    const ok = norm(txt.trim()) === norm(item.w.key);
    answer('pasapalabra', ok, ok ? undefined : { prompt: item.w.hy, given: txt, correct: item.w.key });
    ok ? sfx.ok() : sfx.bad();
    const r = ring.map((x, k) => (k === cur ? { ...x, st: ok ? 'ok' as const : 'bad' as const } : x));
    setRing(r); setTxt(''); advance(r);
  };
  const pass = () => { const r = ring.map((x, k) => (k === cur ? { ...x, st: 'pass' as const } : x)); setRing(r); setTxt(''); advance(r); };
  const okN = ring.filter((x) => x.st === 'ok').length, badN = ring.filter((x) => x.st === 'bad').length;
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto aspect-square w-full max-w-md">
        {ring.map((x, k) => { const a = (k / ring.length) * Math.PI * 2 - Math.PI / 2; return <div key={x.L} className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold text-white shadow ${x.st === 'ok' ? 'bg-emerald-500' : x.st === 'bad' ? 'bg-red-500' : k === cur && !over ? 'scale-125 bg-amber-400' : 'bg-cielo-400'}`} style={{ left: `${50 + 44 * Math.cos(a)}%`, top: `${50 + 44 * Math.sin(a)}%` }}>{x.L}</div>; })}
        <div className="absolute inset-0 flex flex-col items-center justify-center"><TimerBadge left={left} total={150} /><div className="mt-2 text-lg">✔ {okN} · ✖ {badN}</div></div>
      </div>
      {over ? (
        <div className="card space-y-2 text-center">
          <Confetti run={okN >= 15} /><div className="text-2xl font-bold">{okN} / {ring.length}</div>
          <div className="max-h-64 overflow-auto text-left text-sm">{ring.map((x) => <div key={x.L} className={x.st === 'ok' ? 'text-emerald-600' : 'text-red-500'}><b>{x.L}</b>: {x.w.key} — <span className="hy">{x.w.hy}</span></div>)}</div>
          <button className="btn-primary" onClick={() => { setRing(build()); setCur(0); setOver(false); reset(150); }}>🔄 Otra rosca</button>
        </div>
      ) : (
        <div className="hy-zone card space-y-3">
          <div className="text-lg"><b>{item.starts ? 'Empieza por' : 'Contiene la'} «{item.L}»</b></div>
          <div className="hy rounded-2xl bg-white p-4 text-xl">{item.w.hy}</div>
          <p className="hy text-xs text-lila-500">Գրիր իսպաներեն բառը (առանց հոդի)։</p>
          {teacherMode && <div className="text-xs">👩‍🏫 {item.w.key}</div>}
          <input autoFocus className="w-full rounded-xl border-2 border-lila-200 px-3 py-2 text-lg" value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') txt.trim() ? submit() : pass(); }} />
          <div className="flex gap-2"><button className="btn-primary flex-1" disabled={!txt.trim()} onClick={submit}>✔ Responder</button><button className="btn-gold flex-1" onClick={pass}>Pasapalabra ⏭️</button></div>
          <button className="btn-soft w-full" onClick={() => setOver(true)}>🏁 Plantarme</button>
        </div>
      )}
    </div>
  );
}

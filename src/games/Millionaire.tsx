import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Confetti, shuffle, useCountdown, TimerBadge, PlayerSetup, makePlayers, type PlayMode, type Player, Scoreboard } from '../components/ui';
import { Es } from '../components/Translate';
import { QUIZ, QUIZ_TOPICS, type QuizQ } from '../data/quiz';
import { useGame } from '../core/store';
import { speak } from '../core/speech';
import { sfx, music } from '../core/sound';

const LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
const SAFE = [4, 9];

function buildRound(custom: QuizQ[], topic: string): QuizQ[] {
  const pool = [...QUIZ, ...custom.map((c) => ({ ...c, diff: 2 }))].filter((q) => topic === 'todos' || q.topic === topic);
  const by = (d: number) => shuffle(pool.filter((q) => q.diff === d));
  const r = [...by(1).slice(0, 5), ...by(2).slice(0, 5), ...by(3).slice(0, 5)];
  if (r.length < 15) r.push(...shuffle(pool.filter((q) => !r.includes(q))).slice(0, 15 - r.length));
  return r.map(mix);
}
function mix(q: QuizQ): QuizQ { const order = shuffle([0, 1, 2, 3].slice(0, q.options.length)); return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) }; }

export default function Millionaire() {
  const { p } = useGame();
  const [topic, setTopic] = useState('todos');
  const [mode, setMode] = useState<PlayMode | null>(null);
  useEffect(() => { music.setTheme('tv'); return () => music.setTheme('map'); }, []);
  return (
    <Screen title="¿Quién quiere ser millonario?" hy="Ո՞վ է ուզում դառնալ միլիոնատեր (միավորներով)" icon="📺" bg="">
      {!mode ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-indigo-950 via-purple-900 to-indigo-950 p-6 text-center text-white shadow-2xl">
            <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(circle at 50% 0%, #f5c542 0%, transparent 50%)' }} />
            <div className="text-6xl">👩‍💼✨</div>
            <Es as="p" className="text-xl" text="¡Bienvenida al plató! Quince preguntas te separan del millón de puntos." hy="Բարի գալուստ ստուդիա։ Տասնհինգ հարց քեզ բաժանում է միլիոն միավորից։" />
            <div className="mt-1 text-4xl">👏👏👏</div>
          </div>
          <div className="flex flex-wrap justify-center gap-1">
            <button className={`chip ${topic === 'todos' ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setTopic('todos')}>🌈 Todos</button>
            {Object.entries(QUIZ_TOPICS).map(([k, v]) => <button key={k} className={`chip ${topic === k ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setTopic(k)}>{v.icon} {v.es}</button>)}
          </div>
          <PlayerSetup onStart={setMode} />
        </div>
      ) : <Game key={mode + topic} topic={topic} mode={mode} custom={p.custom.questions.map((c) => ({ q: c.q, options: c.options, answer: c.answer, topic: c.topic, diff: 2 }))} onExit={() => setMode(null)} />}
    </Screen>
  );
}

function Game({ topic, mode, custom, onExit }: { topic: string; mode: PlayMode; custom: QuizQ[]; onExit: () => void }) {
  const { answer, reward, gamePlayed, track, teacherMode, p } = useGame();
  const qs = useMemo(() => buildRound(custom, topic), []);
  const [level, setLevel] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [audience, setAudience] = useState<number[] | null>(null);
  const [life, setLife] = useState({ fifty: true, public: true, skip: true });
  const [over, setOver] = useState<null | 'lost' | 'won' | 'stop'>(null);
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const [turn, setTurn] = useState(0);
  const [botPick, setBotPick] = useState<number | null>(null);
  const q = qs[level];
  const { left, reset } = useCountdown(45, !over && chosen === null && p.teacher.timer && !!q, () => pickAns(-1));
  useEffect(() => { reset(45); setHidden([]); setAudience(null); setBotPick(null); if (q) speak(q.q); }, [level]);

  const banked = (lv: number) => { const s = [...SAFE].reverse().find((x) => x < lv); return s !== undefined ? LADDER[s] : 0; };
  const pickAns = (k: number) => {
    if (chosen !== null || !q) return;
    setChosen(k); sfx.suspense();
    const ok = k === q.answer;
    answer('quiz', ok, ok ? undefined : { prompt: q.q, given: k >= 0 ? q.options[k] : '—', correct: q.options[q.answer] });
    if (mode === 'bot') { const b = Math.random() < 0.85 - level * 0.04 ? q.answer : Math.floor(Math.random() * 4); setBotPick(b); setPlayers((ps) => ps.map((pl, i) => (i === 1 && b === q.answer ? { ...pl, score: LADDER[level], correct: pl.correct + 1 } : pl))); }
    setTimeout(() => {
      if (ok) {
        sfx.ok();
        setPlayers((ps) => ps.map((pl, i) => (i === (mode === 'duo' ? turn : 0) ? { ...pl, score: LADDER[level], correct: pl.correct + 1 } : pl)));
        if (level === 14) finish('won', LADDER[14]);
      } else {
        sfx.bad();
        if (mode === 'duo') return;
        finish('lost', banked(level));
      }
    }, 1500);
  };
  const finish = (r: 'lost' | 'won' | 'stop', pts: number) => {
    setOver(r);
    reward(Math.round(Math.log10(pts + 10) * 15), Math.round(pts / 10000) + level * 2, r === 'won' ? 5 : level >= 5 ? 1 : 0);
    gamePlayed('millonario', pts); track('quiz');
    speak(r === 'won' ? '¡Increíble! ¡Has ganado el millón de puntos!' : r === 'stop' ? `Te plantas con ${pts} puntos. ¡Muy inteligente!` : `Lo siento. Te llevas ${pts} puntos.`);
  };
  const nextQ = () => { setChosen(null); setLevel(level + 1); if (mode === 'duo') setTurn((t) => 1 - t); };

  if (over || !q) {
    const pts = over === 'won' ? LADDER[14] : over === 'stop' ? (level ? LADDER[level - 1] : 0) : banked(level);
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <Confetti run={over === 'won' || level >= 5} />
        <div className="text-6xl">{over === 'won' ? '💰👑' : over === 'stop' ? '🤝' : '🎤'}</div>
        <div className="text-3xl font-bold">{pts.toLocaleString('es-ES')} puntos</div>
        <p className="hy text-sm">Միավորները խաղային են. իրական գումար կամ խաղադրույք չկա։</p>
        {players.length > 1 && <Scoreboard players={players} />}
        <button className="btn-primary w-full" onClick={onExit}>🔄 Jugar otra vez</button>
      </div>
    );
  }
  const duoWrong = mode === 'duo' && chosen !== null && chosen !== q.answer;
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
      <div className="space-y-3 rounded-[2rem] bg-gradient-to-b from-indigo-950 via-purple-900 to-indigo-950 p-4 text-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="chip bg-white/10">{QUIZ_TOPICS[q.topic]?.icon} {QUIZ_TOPICS[q.topic]?.es}</span>
          {players.length > 1 && <div className="text-[#3b2150]"><Scoreboard players={players} turn={turn} /></div>}
          {p.teacher.timer && <TimerBadge left={left} total={45} />}
        </div>
        <motion.div key={level} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-full border-2 border-oro-400 bg-indigo-900/80 px-6 py-4 text-center text-xl font-semibold">
          <Es text={q.q} />
        </motion.div>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((o, k) => {
            if (hidden.includes(k)) return <div key={k} className="rounded-full border-2 border-white/10 px-5 py-3 opacity-20">—</div>;
            const st = chosen === null ? 'border-oro-400/60 bg-indigo-900/70 hover:bg-indigo-700' : k === q.answer && (chosen === k || true) ? 'border-emerald-300 bg-emerald-600' : chosen === k ? 'border-red-300 bg-red-600' : 'border-white/20 bg-indigo-900/40';
            return (
              <button key={k} onClick={() => pickAns(k)} className={`relative rounded-full border-2 px-5 py-3 text-left transition ${st}`}>
                <b className="text-oro-400">{'ABCD'[k]}:</b> <Es text={o} tools={false} />
                {audience && <span className="absolute right-4 text-sm text-oro-300">{audience[k]}%</span>}
                {teacherMode && chosen === null && k === q.answer && <span className="absolute -right-1 -top-2 text-sm">👩‍🏫✓</span>}
                {botPick === k && <span className="absolute -left-2 -top-2">🤖</span>}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn-gold" disabled={!life.fifty || chosen !== null} onClick={() => { setLife({ ...life, fifty: false }); setHidden(shuffle([0, 1, 2, 3].filter((k) => k !== q.answer)).slice(0, 2)); }}>50:50</button>
          <button className="btn-gold" disabled={!life.public || chosen !== null} onClick={() => {
            setLife({ ...life, public: false });
            const right = 40 + Math.floor(Math.random() * 35) - level * 2;
            const rest = [0, 1, 2, 3].filter((k) => k !== q.answer && !hidden.includes(k));
            let rem = 100 - right; const a = [0, 0, 0, 0]; a[q.answer] = right;
            rest.forEach((k, i) => { const v = i === rest.length - 1 ? rem : Math.floor(Math.random() * rem); a[k] = v; rem -= v; });
            setAudience(a); speak('El público ha votado.');
          }}>👥 Público</button>
          <button className="btn-gold" disabled={!life.skip || chosen !== null || level === 14} onClick={() => { setLife({ ...life, skip: false }); qs.splice(level, 1, ...shuffle(QUIZ.filter((x) => x.diff === q.diff && !qs.some((y) => y.q === x.q))).slice(0, 1).map(mix)); setLevel(level); setHidden([]); setAudience(null); speak(qs[level].q); }}>⏭️ Cambiar pregunta</button>
          {mode !== 'duo' && level > 0 && chosen === null && <button className="btn-soft" onClick={() => finish('stop', LADDER[level - 1])}>🤝 Plantarme</button>}
        </div>
        {chosen !== null && (chosen === q.answer || duoWrong) && level < 14 && <button className="btn-primary w-full" onClick={nextQ}>Siguiente pregunta →</button>}
        {duoWrong && level === 14 && <button className="btn-primary w-full" onClick={() => setOver('won')}>Fin</button>}
      </div>
      <div className="rounded-3xl bg-indigo-950 p-3 text-sm text-white">
        {[...LADDER].reverse().map((v, ri) => { const i = 14 - ri; return <div key={v} className={`flex justify-between rounded-full px-3 py-0.5 ${i === level ? 'bg-oro-400 font-bold text-indigo-950' : SAFE.includes(i) ? 'text-oro-300' : i < level ? 'text-emerald-300' : ''}`}><span>{i + 1}</span><span>{v.toLocaleString('es-ES')}</span></div>; })}
      </div>
    </div>
  );
}

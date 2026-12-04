import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Es } from './Translate';
import { Explain, makePlayers, PlayerSetup, Progress, Scoreboard, TimerBadge, useCountdown, Winner, shuffle, type PlayMode, type Player } from './ui';
import { useGame } from '../core/store';
import { sfx } from '../core/sound';

export interface QItem { prompt: string; promptHy?: string; options: string[]; answer: number; explainHy?: string; explainEs?: string; area?: string; sub?: string }

/**
 * Generic multiple-choice runner with solo / virtual opponent / two-player turns,
 * timer, scoring, explanations and mistake tracking.
 */
export function QuizRunner({ makeItems, area, timePerQ = 20, title, onFinish, gameId, setupExtra, botSkill = 0.65 }: {
  makeItems: () => QItem[]; area: string; timePerQ?: number; title?: string; onFinish?: (score: number) => void; gameId: string; setupExtra?: React.ReactNode; botSkill?: number;
}) {
  const { answer, reward, gamePlayed, p, teacherMode, track } = useGame();
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [items, setItems] = useState<QItem[]>([]);
  const [i, setI] = useState(0);
  const [players, setPlayers] = useState<Player[]>([]);
  const [turn, setTurn] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [botChoice, setBotChoice] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const timer = p.teacher.timer;
  const item = items[i];

  const start = (m: PlayMode) => {
    const its = makeItems().map((q) => {
      const order = shuffle(q.options.map((_, k) => k));
      return { ...q, options: order.map((k) => q.options[k]), answer: order.indexOf(q.answer) };
    });
    setItems(its); setI(0); setChosen(null); setBotChoice(null); setDone(false); setTurn(0);
    setPlayers(makePlayers(m)); setMode(m);
  };

  const { left, reset } = useCountdown(timePerQ, !!mode && !done && chosen === null && timer, () => choose(-1));

  useEffect(() => { reset(timePerQ); }, [i]);

  const choose = (k: number) => {
    if (chosen !== null || !item) return;
    setChosen(k);
    const ok = k === item.answer;
    answer(item.area ?? area, ok, ok ? undefined : { prompt: item.prompt, given: k >= 0 ? item.options[k] : '—', correct: item.options[item.answer], note: item.explainHy });
    const gained = ok ? 10 + (timer ? Math.ceil(left / 2) : 5) : 0;
    setPlayers((ps) => ps.map((pl, idx) => {
      if (mode === 'bot' && idx === 1) return pl;
      if (idx !== (mode === 'duo' ? turn : 0)) return pl;
      return { ...pl, score: pl.score + gained, correct: pl.correct + (ok ? 1 : 0), time: pl.time + (timePerQ - left) };
    }));
    if (mode === 'bot') {
      const b = Math.random() < botSkill ? item.answer : Math.floor(Math.random() * item.options.length);
      setBotChoice(b);
      const bOk = b === item.answer;
      setPlayers((ps) => ps.map((pl, idx) => idx === 1 ? { ...pl, score: pl.score + (bOk ? 10 + Math.floor(Math.random() * 8) : 0), correct: pl.correct + (bOk ? 1 : 0) } : pl));
    }
  };

  const next = () => {
    sfx.click();
    if (i + 1 >= items.length) {
      setDone(true);
      const me = players[0];
      reward(Math.round(me.score / 3), Math.round(me.correct * 2), me.correct >= items.length * 0.8 ? 1 : 0);
      gamePlayed(gameId, me.score);
      track(area === 'quiz' ? 'quiz' : 'grammar', 0);
      onFinish?.(me.score);
      return;
    }
    setI(i + 1); setChosen(null); setBotChoice(null);
    if (mode === 'duo') setTurn((t) => 1 - t);
  };

  if (!mode) return <PlayerSetup onStart={start} extra={setupExtra} />;
  if (done) return <Winner players={players} onAgain={() => setMode(null)} />;
  if (!item) return <div className="card text-center">No hay preguntas con estos filtros. <button className="btn-soft" onClick={() => setMode(null)}>Volver</button></div>;

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Scoreboard players={players} turn={mode === 'duo' ? turn : 0} />
        {timer && <TimerBadge left={left} total={timePerQ} />}
      </div>
      <Progress value={i + (chosen !== null ? 1 : 0)} max={items.length} />
      <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="card space-y-4">
        <div className="flex items-center justify-between text-sm text-lila-500">
          <span>{title} · {i + 1}/{items.length}</span>
          {mode === 'duo' && <span className="chip bg-rosa-100">Turno: {players[turn].icon} {players[turn].name}</span>}
        </div>
        {item.sub && <div className="hy text-sm text-lila-500">{item.sub}</div>}
        <Es as="div" text={item.prompt} hy={item.promptHy} className="text-xl font-semibold" />
        <div className="grid gap-2 sm:grid-cols-2">
          {item.options.map((o, k) => {
            const cls = chosen === null ? '' : k === item.answer ? 'opt-ok' : k === chosen ? 'opt-bad' : 'opacity-60';
            return (
              <div key={k} className={`opt ${cls} relative`} role="button" onClick={() => choose(k)}>
                <b className="mr-1 text-rosa-500">{'ABCD'[k]}</b>
                <Es text={o} tools={false} />
                {teacherMode && chosen === null && k === item.answer && <span className="absolute right-2 text-xs">👩‍🏫✓</span>}
                {botChoice === k && <span className="absolute right-2 top-1 text-lg">🤖</span>}
              </div>
            );
          })}
        </div>
        {chosen !== null && (
          <>
            <Explain ok={chosen === item.answer} correct={item.options[item.answer]} hy={item.explainHy} es={item.explainEs} />
            <button className="btn-primary w-full" onClick={next}>{i + 1 >= items.length ? 'Ver resultados' : 'Siguiente →'}</button>
          </>
        )}
      </motion.div>
    </div>
  );
}

export function useStable<T>(fn: () => T, deps: unknown[] = []) { return useMemo(fn, deps); }

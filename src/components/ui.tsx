import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../core/store';
import { sfx } from '../core/sound';
import { Es } from './Translate';
import { go } from '../core/router';

// ---------- Pause ----------
const PauseCtx = createContext(false);
export const usePaused = () => useContext(PauseCtx);

export function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.();
}

export function SoundToggles() {
  const { p, set } = useGame();
  const s = p.settings;
  const tog = (k: 'music' | 'sfx' | 'animations') => set((q) => ({ ...q, settings: { ...q.settings, [k]: !q.settings[k] } }));
  return (
    <div className="flex gap-1">
      <button className={`btn-soft !px-2.5 hy-keep text-xs font-bold ${s.hyAlways ? '!bg-lila-500 !text-white' : ''}`} title="Armenio siempre visible · Հայերենը միշտ երևա" onClick={() => set((q) => ({ ...q, settings: { ...q.settings, hyAlways: !q.settings.hyAlways } }))}>ՀԱՅ</button>
      <button className="btn-soft !px-2.5" title="Música" onClick={() => tog('music')}>{s.music ? '🎵' : '🔇'}</button>
      <button className="btn-soft !px-2.5" title="Sonidos" onClick={() => tog('sfx')}>{s.sfx ? '🔔' : '🔕'}</button>
      <button className="btn-soft !px-2.5 hidden sm:inline-flex" title="Animaciones" onClick={() => tog('animations')}>{s.animations ? '✨' : '⏸️'}</button>
      <button className="btn-soft !px-2.5 hidden sm:inline-flex" title="Pantalla completa" onClick={toggleFullscreen}>⛶</button>
    </div>
  );
}

/** Standard screen shell for every location/game: back to map, title, pause, hint. */
export function Screen({ title, hy, icon, children, onHint, back, bg = '', pausable = true }: {
  title: string; hy?: string; icon?: string; children: React.ReactNode; onHint?: () => void; back?: string; bg?: string; pausable?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <PauseCtx.Provider value={paused}>
      <div className={`relative z-10 mx-auto flex min-h-full max-w-6xl flex-col gap-3 p-2 sm:p-4 ${bg}`}>
        <header className="glass sticky top-2 z-30 flex items-center gap-2 rounded-3xl px-3 py-2">
          <button className="btn-soft !px-3" onClick={() => { sfx.click(); go(back ?? ''); }}>{back ? '←' : '🗺️'}<span className="hidden sm:inline">{back ? 'Atrás' : 'Mapa'}</span></button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold sm:text-xl">{icon} <Es text={title} tools={false} /></div>
            {hy && <div className="hy truncate text-xs text-lila-500">{hy}</div>}
          </div>
          {onHint && <button className="btn-gold !px-3" onClick={onHint}>💡<span className="hidden sm:inline">Pista</span></button>}
          {pausable && <button className="btn-soft !px-3" onClick={() => setPaused(true)}>⏸</button>}
          <SoundToggles />
        </header>
        <main className="flex-1">{children}</main>
      </div>
      <AnimatePresence>
        {paused && (
          <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-lila-700/30 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="card pop w-80 text-center space-y-3">
              <div className="text-5xl">⏸</div>
              <h2 className="text-2xl font-bold">Pausa</h2>
              <p className="hy text-sm">Խաղը դադարեցված է</p>
              <button className="btn-primary w-full" onClick={() => setPaused(false)}>▶ Continuar</button>
              <button className="btn-soft w-full" onClick={() => { setPaused(false); go(back ?? ''); }}>🗺️ Volver</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PauseCtx.Provider>
  );
}

// ---------- Timer ----------
export function useCountdown(seconds: number, running: boolean, onEnd?: () => void) {
  const paused = usePaused();
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  useEffect(() => { setLeft(seconds); }, [seconds]);
  useEffect(() => {
    if (!running || paused) return;
    const id = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(id); setTimeout(() => endRef.current?.(), 0); return 0; }
      return l - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running, paused]);
  return { left, reset: (s = seconds) => setLeft(s) };
}

export function useStopwatch(running: boolean) {
  const paused = usePaused();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!running || paused) return;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [running, paused]);
  return { t, reset: () => setT(0) };
}

export function TimerBadge({ left, total }: { left: number; total: number }) {
  const pct = total ? (left / total) * 100 : 0;
  return (
    <div className={`chip ${left <= 5 ? 'bg-red-100 text-red-600 shake' : 'bg-white/80 text-lila-700'}`}>
      ⏱ {left}s
      <span className="ml-1 h-1.5 w-12 overflow-hidden rounded-full bg-lila-100"><span className="block h-full bg-rosa-400" style={{ width: pct + '%' }} /></span>
    </div>
  );
}

export function Progress({ value, max, color = 'from-rosa-400 to-lila-500' }: { value: number; max: number; color?: string }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-white/70">
      <motion.div className={`h-full rounded-full bg-gradient-to-r ${color}`} animate={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
    </div>
  );
}

// ---------- Confetti ----------
export function Confetti({ run }: { run: boolean }) {
  const { p } = useGame();
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    x: Math.random() * 100, d: 1.8 + Math.random() * 1.8, r: Math.random() * 360, c: ['#ec4899', '#a855f7', '#f5c542', '#7dc8f5', '#fff'][i % 5], s: 6 + Math.random() * 8, delay: Math.random() * 0.4,
  })), [run]);
  if (!run || !p.settings.animations) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {pieces.map((c, i) => (
        <motion.div key={i} className="absolute top-0" style={{ left: c.x + '%', width: c.s, height: c.s * 0.5, background: c.c, borderRadius: 2 }}
          initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: c.r * 3, opacity: [1, 1, 0.6] }} transition={{ duration: c.d, delay: c.delay, ease: 'easeIn' }} />
      ))}
    </div>
  );
}

// ---------- Snow ----------
export function Snow({ count = 28 }: { count?: number }) {
  const { p } = useGame();
  const flakes = useMemo(() => Array.from({ length: count }, () => ({
    left: Math.random() * 100, dur: 8 + Math.random() * 10, delay: -Math.random() * 15, size: 8 + Math.random() * 12, drift: (Math.random() * 60 - 30) + 'px',
  })), [count]);
  if (!p.settings.animations) return null;
  return (
    <>
      {flakes.map((f, i) => (
        <span key={i} className="snowflake" style={{ left: f.left + '%', fontSize: f.size, animationDuration: f.dur + 's', animationDelay: f.delay + 's', ['--drift' as string]: f.drift }}>❄</span>
      ))}
    </>
  );
}

export function Garland() {
  const colors = ['#f472b6', '#fcd34d', '#7dc8f5', '#c084fc', '#fff'];
  return (
    <div className="garland pointer-events-none flex justify-around px-4">
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className="block h-3 w-3 rounded-full" style={{ background: colors[i % 5], boxShadow: `0 0 10px ${colors[i % 5]}`, animationDelay: `${(i % 5) * 0.3}s`, marginTop: Math.sin(i / 1.5) * 6 + 6 }} />
      ))}
    </div>
  );
}

// ---------- Global overlays: reward toasts, level up, achievements ----------
export function GlobalOverlays() {
  const { rewards, levelUp, clearLevelUp, newAch } = useGame();
  return (
    <>
      <div className="pointer-events-none fixed right-3 top-20 z-[95] flex flex-col items-end gap-2">
        <AnimatePresence>
          {rewards.map((r) => (
            <motion.div key={r.id} className="glass rounded-2xl px-4 py-2 font-bold" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}>
              {r.text && <div className="text-sm text-lila-700">{r.text}</div>}
              <span className="text-lila-700">+{r.xp} XP</span>
              {r.coins > 0 && <span className="ml-2 text-oro-500">+{r.coins} 🪙</span>}
              {r.stars > 0 && <span className="ml-2">+{r.stars} ⭐</span>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {newAch && <AchToast id={newAch} />}
      </AnimatePresence>
      <Confetti run={!!levelUp} />
      <AnimatePresence>
        {levelUp && (
          <motion.div className="fixed inset-0 z-[96] flex items-center justify-center bg-lila-700/30 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={clearLevelUp}>
            <motion.div className="card text-center" initial={{ scale: 0.4, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}>
              <div className="text-7xl floaty">👑</div>
              <div className="title-grad text-4xl font-bold">¡Nivel {levelUp}!</div>
              <p className="hy mt-1">Շնորհավորում ենք, Գայանե՛։ Նոր մակարդակ։</p>
              <button className="btn-primary mt-4">¡Genial!</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { ACHIEVEMENTS } from '../core/store';
function AchToast({ id }: { id: string }) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return null;
  return (
    <motion.div className="fixed left-1/2 top-4 z-[97] -translate-x-1/2 glass rounded-3xl px-5 py-3 text-center" initial={{ y: -80 }} animate={{ y: 0 }} exit={{ y: -80 }}>
      <div className="text-3xl">{a.icon}</div>
      <div className="font-bold">¡Logro desbloqueado! {a.es}</div>
      <div className="hy text-sm text-lila-500">{a.hy} · +20 🪙</div>
    </motion.div>
  );
}

// ---------- Players (solo / bot / two players) ----------
export type PlayMode = 'solo' | 'bot' | 'duo';
export interface Player { name: string; icon: string; score: number; correct: number; time: number }

export function PlayerSetup({ onStart, allowBot = true, allowDuo = true, extra }: { onStart: (m: PlayMode) => void; allowBot?: boolean; allowDuo?: boolean; extra?: React.ReactNode }) {
  return (
    <div className="card mx-auto max-w-xl space-y-3 text-center">
      <h3 className="text-xl font-bold">¿Cómo quieres jugar?</h3>
      <p className="hy text-sm text-lila-500">Ինչպե՞ս ես ուզում խաղալ</p>
      {extra}
      <div className="grid gap-2 sm:grid-cols-3">
        <button className="btn-primary py-4" onClick={() => onStart('solo')}>👧 Sola<br /><span className="hy text-xs">Մենակ</span></button>
        {allowBot && <button className="btn-blue py-4" onClick={() => onStart('bot')}>🤖 Contra la máquina<br /><span className="hy text-xs">Վիրտուալ մրցակից</span></button>}
        {allowDuo && <button className="btn-gold py-4" onClick={() => onStart('duo')}>👧👩‍🏫 Gayane vs Profesora<br /><span className="hy text-xs">Երկու խաղացող</span></button>}
      </div>
    </div>
  );
}

export function makePlayers(mode: PlayMode): Player[] {
  const base = { score: 0, correct: 0, time: 0 };
  if (mode === 'duo') return [{ name: 'Gayane', icon: '👧', ...base }, { name: 'Profesora', icon: '👩‍🏫', ...base }];
  if (mode === 'bot') return [{ name: 'Gayane', icon: '👧', ...base }, { name: 'Robotina', icon: '🤖', ...base }];
  return [{ name: 'Gayane', icon: '👧', ...base }];
}

export function Scoreboard({ players, turn }: { players: Player[]; turn?: number }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {players.map((pl, i) => (
        <div key={pl.name} className={`chip text-base ${turn === i && players.length > 1 ? 'bg-gradient-to-r from-rosa-400 to-lila-500 text-white ring-4 ring-rosa-200' : 'bg-white/80'}`}>
          {pl.icon} {pl.name}: <b>{pl.score}</b> <span className="text-xs opacity-80">✓{pl.correct}{pl.time ? ` · ${pl.time}s` : ''}</span>
        </div>
      ))}
    </div>
  );
}

export function Winner({ players, onAgain, extra }: { players: Player[]; onAgain: () => void; extra?: React.ReactNode }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const tie = players.length > 1 && sorted[0].score === sorted[1].score;
  useEffect(() => { sfx.win(); }, []);
  return (
    <div className="card pop mx-auto max-w-lg space-y-3 text-center">
      <Confetti run />
      <div className="text-6xl">{tie ? '🤝' : '🏆'}</div>
      {players.length > 1 ? (
        <h2 className="title-grad text-3xl font-bold">{tie ? '¡Empate!' : `¡Gana ${sorted[0].name}!`}</h2>
      ) : (
        <h2 className="title-grad text-3xl font-bold">¡Fin del juego!</h2>
      )}
      <p className="hy text-sm">{tie ? 'Ոչ-ոքի' : players.length > 1 ? `Հաղթող՝ ${sorted[0].name === 'Gayane' ? 'Գայանե' : sorted[0].name === 'Profesora' ? 'Ուսուցչուհի' : 'Ռոբոտինա'}` : 'Խաղն ավարտվեց'}</p>
      <div className="space-y-1">
        {sorted.map((pl) => (
          <div key={pl.name} className="flex justify-between rounded-2xl bg-white/70 px-4 py-2">
            <span>{pl.icon} {pl.name}</span>
            <span><b>{pl.score}</b> pts · ✓ {pl.correct}{pl.time ? ` · ⏱ ${pl.time}s` : ''}</span>
          </div>
        ))}
      </div>
      {extra}
      <button className="btn-primary w-full" onClick={onAgain}>🔄 Jugar otra vez · Կրկին</button>
    </div>
  );
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function Explain({ ok, correct, hy, es }: { ok: boolean; correct?: string; hy?: string; es?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`rounded-2xl p-3 ${ok ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
      <div className="font-bold">{ok ? '✅ ¡Correcto!' : '❌ No es correcto'}</div>
      {!ok && correct && <div>Respuesta correcta: <b>{correct}</b></div>}
      {hy && <div className="hy hy-keep mt-1 text-sm">📘 {hy}</div>}
      {es && <div className="mt-1 text-sm"><Es text={es} /></div>}
    </motion.div>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: React.ReactNode }[] }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-2xl bg-white/60 p-1">
      {items.map((it) => (
        <button key={it.id} className={`rounded-xl px-3 py-1.5 text-sm font-semibold transition ${value === it.id ? 'bg-gradient-to-r from-rosa-400 to-lila-500 text-white shadow' : 'hover:bg-white'}`} onClick={() => { sfx.click(); onChange(it.id); }}>{it.label}</button>
      ))}
    </div>
  );
}

export function GameCard({ icon, title, hy, onClick, badge, color = 'from-rosa-100 to-lila-100' }: { icon: string; title: string; hy: string; onClick: () => void; badge?: string; color?: string }) {
  return (
    <motion.button whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => { sfx.click(); onClick(); }}
      className={`relative flex flex-col items-center gap-1 rounded-3xl bg-gradient-to-br ${color} p-4 text-center shadow-lg shadow-lila-200/60 border border-white`}>
      {badge && <span className="absolute right-2 top-2 chip bg-white/90 text-xs">{badge}</span>}
      <span className="text-4xl drop-shadow">{icon}</span>
      <span className="font-bold leading-tight">{title}</span>
      <span className="hy text-xs text-lila-500">{hy}</span>
    </motion.button>
  );
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { music, sfx } from './sound';
import { setSpeechRate } from './speech';
import { addCustomWords } from './dictionary';

export type WordStatus = 'nuevo' | 'aprendiendo' | 'sabido';
export interface SavedWord { es: string; hy: string; cat: string; status: WordStatus; added: number; ok: number; wrong: number; example?: string }
export interface Mistake { date: number; area: string; prompt: string; given: string; correct: string; note?: string }
export interface CustomQuestion { q: string; options: string[]; answer: number; topic: string }
export type MissionEvent = 'answer' | 'grammar' | 'cook' | 'word' | 'board' | 'listen' | 'dialog' | 'dance' | 'quiz' | 'travel' | 'mystery' | 'shop';
export interface Mission { id: string; event: MissionEvent; es: string; hy: string; goal: number; progress: number; reward: number }

export interface Outfit { hair: number; hairColor: string; top: string; bottom: string; shoes: string; acc: string; skin: string }

export interface Profile {
  name: string;
  xp: number;
  coins: number;
  stars: number;
  achievements: string[];
  words: SavedWord[];
  mistakes: Mistake[];
  grammar: Record<string, { ok: number; total: number }>;
  stamps: string[];
  outfit: Outfit;
  owned: string[];
  room: string[];
  daily: { date: string; missions: Mission[] };
  visited: string[];
  games: Record<string, { played: number; best: number }>;
  recipes: string[];
  cases: string[];
  settings: { music: boolean; sfx: boolean; animations: boolean; rate: number; subtitles: boolean; hyAlways: boolean };
  custom: { words: { es: string; hy: string }[]; questions: CustomQuestion[] };
  teacher: { level: 'A1' | 'A2' | 'B1' | 'B2' | 'todos'; count: number; timer: boolean; pin: string; topic: string; dialogTopic: string };
  streak: { last: string; days: number };
}

const KEY = 'gayane-world-v1';
const today = () => new Date().toISOString().slice(0, 10);

const MISSION_POOL: Omit<Mission, 'progress'>[] = [
  { id: 'g10', event: 'grammar', es: 'Responde 10 preguntas de gramática', hy: 'Պատասխանիր քերականության 10 հարցի', goal: 10, reward: 30 },
  { id: 'c1', event: 'cook', es: 'Cocina un plato', hy: 'Պատրաստիր մեկ ուտեստ', goal: 1, reward: 25 },
  { id: 'w3', event: 'word', es: 'Guarda 3 palabras nuevas', hy: 'Պահպանիր 3 նոր բառ', goal: 3, reward: 15 },
  { id: 'b2', event: 'board', es: 'Juega 2 partidas en la Plaza', hy: 'Խաղա 2 խաղ Հրապարակում', goal: 2, reward: 20 },
  { id: 'l3', event: 'listen', es: 'Escucha 3 audios', hy: 'Լսիր 3 ձայնագրություն', goal: 3, reward: 20 },
  { id: 'd2', event: 'dialog', es: 'Termina 2 conversaciones', hy: 'Ավարտիր 2 զրույց', goal: 2, reward: 20 },
  { id: 'q1', event: 'quiz', es: 'Juega un concurso de televisión', hy: 'Խաղա հեռուստամրցույթ', goal: 1, reward: 25 },
  { id: 'a20', event: 'answer', es: 'Acierta 20 respuestas', hy: 'Ճիշտ պատասխանիր 20 անգամ', goal: 20, reward: 30 },
  { id: 'dn1', event: 'dance', es: 'Baila una coreografía', hy: 'Պարիր մեկ պարային համար', goal: 1, reward: 20 },
  { id: 't1', event: 'travel', es: 'Completa una misión de viaje', hy: 'Ավարտիր ճամփորդական առաջադրանք', goal: 1, reward: 25 },
  { id: 'm1', event: 'mystery', es: 'Avanza en un caso misterioso', hy: 'Առաջ գնա առեղծվածային գործում', goal: 1, reward: 25 },
  { id: 's1', event: 'shop', es: 'Haz una compra en una tienda', hy: 'Գնում կատարիր խանութում', goal: 1, reward: 15 },
];

function makeDaily(): Profile['daily'] {
  const d = today();
  let seed = d.split('-').reduce((a, b) => a * 31 + Number(b), 7);
  const pool = [...MISSION_POOL];
  const missions: Mission[] = [];
  for (let i = 0; i < 4; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const m = pool.splice(seed % pool.length, 1)[0];
    missions.push({ ...m, progress: 0 });
  }
  return { date: d, missions };
}

const DEFAULT: Profile = {
  name: 'Gayane', xp: 0, coins: 50, stars: 0, achievements: [], words: [], mistakes: [], grammar: {}, stamps: [],
  outfit: { hair: 0, hairColor: '#4a2c2a', top: 'top-rosa', bottom: 'falda-lila', shoes: 'botas-blancas', acc: 'ninguno', skin: '#f3d1b8' },
  owned: ['top-rosa', 'falda-lila', 'botas-blancas', 'ninguno', 'vaqueros', 'zapatillas'], room: ['cama', 'lampara'],
  daily: makeDaily(), visited: [], games: {}, recipes: [], cases: [],
  settings: { music: false, sfx: true, animations: true, rate: 0.95, subtitles: true, hyAlways: false },
  custom: { words: [], questions: [] },
  teacher: { level: 'todos', count: 10, timer: true, pin: '', topic: 'todos', dialogTopic: 'todos' },
  streak: { last: '', days: 0 },
};

export const levelFromXp = (xp: number) => Math.floor(Math.sqrt(xp / 60)) + 1;
export const xpForLevel = (lvl: number) => (lvl - 1) * (lvl - 1) * 60;

export interface Reward { id: number; xp: number; coins: number; stars: number; text?: string }

export const ACHIEVEMENTS: { id: string; es: string; hy: string; icon: string; test: (p: Profile) => boolean }[] = [
  { id: 'primeros-pasos', es: 'Primeros pasos', hy: 'Առաջին քայլեր', icon: '👣', test: (p) => p.xp >= 20 },
  { id: 'nivel5', es: 'Nivel 5', hy: '5-րդ մակարդակ', icon: '🌟', test: (p) => levelFromXp(p.xp) >= 5 },
  { id: 'nivel10', es: 'Nivel 10', hy: '10-րդ մակարդակ', icon: '👑', test: (p) => levelFromXp(p.xp) >= 10 },
  { id: 'coleccionista', es: 'Coleccionista de palabras', hy: 'Բառերի հավաքորդ', icon: '📚', test: (p) => p.words.length >= 25 },
  { id: 'diccionario100', es: '100 palabras', hy: '100 բառ', icon: '🧠', test: (p) => p.words.length >= 100 },
  { id: 'chef', es: 'MasterChef', hy: 'Մաստեր-շեֆ', icon: '👩‍🍳', test: (p) => p.recipes.length >= 5 },
  { id: 'chef20', es: 'Gran chef', hy: 'Մեծ շեֆ-խոհարար', icon: '🎂', test: (p) => p.recipes.length >= 20 },
  { id: 'viajera', es: 'Viajera', hy: 'Ճանապարհորդուհի', icon: '✈️', test: (p) => p.stamps.length >= 3 },
  { id: 'trotamundos', es: 'Trotamundos', hy: 'Աշխարհագնաց', icon: '🌍', test: (p) => p.stamps.length >= 8 },
  { id: 'detective', es: 'Detective', hy: 'Խուզարկու', icon: '🕵️‍♀️', test: (p) => p.cases.length >= 1 },
  { id: 'detective5', es: 'Gran detective', hy: 'Մեծ խուզարկու', icon: '🔎', test: (p) => p.cases.length >= 5 },
  { id: 'gramatica', es: 'Maestra de gramática', hy: 'Քերականության վարպետ', icon: '📝', test: (p) => Object.values(p.grammar).reduce((a, b) => a + b.ok, 0) >= 100 },
  { id: 'rica', es: '500 monedas', hy: '500 մետաղադրամ', icon: '💰', test: (p) => p.coins >= 500 },
  { id: 'racha3', es: '3 días seguidos', hy: '3 օր անընդմեջ', icon: '🔥', test: (p) => p.streak.days >= 3 },
  { id: 'racha7', es: '7 días seguidos', hy: '7 օր անընդմեջ', icon: '💎', test: (p) => p.streak.days >= 7 },
  { id: 'exploradora', es: 'Exploradora', hy: 'Հետազոտող', icon: '🗺️', test: (p) => p.visited.length >= 10 },
  { id: 'jugadora', es: 'Jugadora', hy: 'Խաղացող', icon: '🎲', test: (p) => Object.keys(p.games).length >= 10 },
];

interface Ctx {
  p: Profile;
  set: (fn: (p: Profile) => Profile) => void;
  reward: (xp: number, coins?: number, stars?: number, text?: string) => void;
  track: (e: MissionEvent, n?: number) => void;
  answer: (area: string, ok: boolean, m?: Omit<Mistake, 'date' | 'area'>) => void;
  saveWord: (w: { es: string; hy: string; cat: string; example?: string }) => boolean;
  hasWord: (es: string) => boolean;
  gamePlayed: (id: string, score: number) => void;
  rewards: Reward[];
  levelUp: number | null;
  clearLevelUp: () => void;
  newAch: string | null;
  teacherMode: boolean;
  setTeacherMode: (v: boolean) => void;
}

const GameCtx = createContext<Ctx>(null as unknown as Ctx);
export const useGame = () => useContext(GameCtx);

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const p = { ...DEFAULT, ...JSON.parse(raw) } as Profile;
    p.settings = { ...DEFAULT.settings, ...p.settings };
    p.teacher = { ...DEFAULT.teacher, ...p.teacher };
    if (p.daily?.date !== today()) p.daily = makeDaily();
    return p;
  } catch {
    return DEFAULT;
  }
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Profile>(load);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [newAch, setNewAch] = useState<string | null>(null);
  const [teacherMode, setTeacherMode] = useState(false);
  const rid = useRef(0);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(p)); }, [p]);
  useEffect(() => { addCustomWords(p.custom.words); }, [p.custom.words]);
  useEffect(() => {
    sfx.setEnabled(p.settings.sfx);
    music.setEnabled(p.settings.music);
    setSpeechRate(p.settings.rate);
    document.documentElement.classList.toggle('reduce-motion', !p.settings.animations);
  }, [p.settings]);
  // daily streak
  useEffect(() => {
    const t = today();
    if (p.streak.last === t) return;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    setP((q) => ({ ...q, streak: { last: t, days: q.streak.last === y ? q.streak.days + 1 : 1 } }));
  }, []);

  const set = useCallback((fn: (p: Profile) => Profile) => {
    setP((prev) => {
      const next = fn(prev);
      const lvBefore = levelFromXp(prev.xp), lvAfter = levelFromXp(next.xp);
      if (lvAfter > lvBefore) setTimeout(() => { setLevelUp(lvAfter); sfx.win(); }, 300);
      const got = ACHIEVEMENTS.filter((a) => !next.achievements.includes(a.id) && a.test(next));
      if (got.length) {
        setTimeout(() => { setNewAch(got[0].id); setTimeout(() => setNewAch(null), 3500); }, 600);
        return { ...next, achievements: [...next.achievements, ...got.map((a) => a.id)], coins: next.coins + got.length * 20 };
      }
      return next;
    });
  }, []);

  const reward = useCallback((xp: number, coins = 0, stars = 0, text?: string) => {
    if (!xp && !coins && !stars) return;
    set((q) => ({ ...q, xp: q.xp + xp, coins: q.coins + coins, stars: q.stars + stars }));
    const id = ++rid.current;
    setRewards((r) => [...r, { id, xp, coins, stars, text }]);
    if (coins) sfx.coin();
    setTimeout(() => setRewards((r) => r.filter((x) => x.id !== id)), 2200);
  }, [set]);

  const track = useCallback((e: MissionEvent, n = 1) => {
    let bonus = 0;
    set((q) => {
      const daily = q.daily.date === today() ? q.daily : makeDaily();
      const missions = daily.missions.map((m) => {
        if (m.event !== e || m.progress >= m.goal) return m;
        const progress = Math.min(m.goal, m.progress + n);
        if (progress >= m.goal) bonus += m.reward;
        return { ...m, progress };
      });
      return { ...q, daily: { ...daily, missions } };
    });
    setTimeout(() => { if (bonus) reward(bonus, bonus, 1, '¡Misión diaria completada!'); }, 50);
  }, [set, reward]);

  const answer = useCallback((area: string, ok: boolean, m?: Omit<Mistake, 'date' | 'area'>) => {
    if (ok) { sfx.ok(); track('answer'); } else sfx.bad();
    set((q) => {
      const g = q.grammar[area] ?? { ok: 0, total: 0 };
      const mistakes = !ok && m ? [{ ...m, area, date: Date.now() }, ...q.mistakes].slice(0, 300) : q.mistakes;
      return { ...q, grammar: { ...q.grammar, [area]: { ok: g.ok + (ok ? 1 : 0), total: g.total + 1 } }, mistakes, xp: q.xp + (ok ? 2 : 0) };
    });
  }, [set, track]);

  const hasWord = useCallback((es: string) => p.words.some((w) => w.es === es), [p.words]);
  const saveWord = useCallback((w: { es: string; hy: string; cat: string; example?: string }) => {
    if (p.words.some((x) => x.es === w.es)) return false;
    set((q) => ({ ...q, words: [{ ...w, status: 'nuevo', added: Date.now(), ok: 0, wrong: 0 }, ...q.words] }));
    track('word');
    reward(3, 1);
    return true;
  }, [p.words, set, track, reward]);

  const gamePlayed = useCallback((id: string, score: number) => {
    set((q) => {
      const g = q.games[id] ?? { played: 0, best: 0 };
      return { ...q, games: { ...q.games, [id]: { played: g.played + 1, best: Math.max(g.best, score) } } };
    });
  }, [set]);

  const value = useMemo(() => ({ p, set, reward, track, answer, saveWord, hasWord, gamePlayed, rewards, levelUp, clearLevelUp: () => setLevelUp(null), newAch, teacherMode, setTeacherMode }),
    [p, set, reward, track, answer, saveWord, hasWord, gamePlayed, rewards, levelUp, newAch, teacherMode]);
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

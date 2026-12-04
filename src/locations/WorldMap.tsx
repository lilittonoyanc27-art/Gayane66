import { motion } from 'framer-motion';
import { go } from '../core/router';
import { levelFromXp, useGame, xpForLevel } from '../core/store';
import { Avatar } from '../components/Avatar';
import { Garland, Progress, SoundToggles } from '../components/ui';
import { Es } from '../components/Translate';
import { sfx, music } from '../core/sound';
import { useEffect } from 'react';

export const LOCATIONS = [
  { id: 'casa', es: 'Casa', hy: 'Տուն', icon: '🏠', roof: '#f472b6', wall: '#fff1f7', desc: 'Tu habitación, armario y progreso', descHy: 'Քո սենյակը, զգեստապահարանը և առաջընթացը' },
  { id: 'cocina', es: 'Cocina', hy: 'Խոհանոց', icon: '👩‍🍳', roof: '#fb923c', wall: '#fff7ed', desc: 'MasterChef Gayane: 21 recetas', descHy: 'Մաստեր-շեֆ Գայանե՝ 21 բաղադրատոմս' },
  { id: 'restaurante', es: 'Restaurante', hy: 'Ռեստորան', icon: '🍽️', roof: '#ef4444', wall: '#fef2f2', desc: 'Atiende a los clientes', descHy: 'Սպասարկիր հաճախորդներին' },
  { id: 'supermercado', es: 'Supermercado', hy: 'Սուպերմարկետ', icon: '🛒', roof: '#22c55e', wall: '#f0fdf4', desc: 'Compra con una lista y un presupuesto', descHy: 'Գնումներ ցուցակով և բյուջեով' },
  { id: 'baile', es: 'Academia de baile', hy: 'Պարի ակադեմիա', icon: '💃', roof: '#a855f7', wall: '#faf5ff', desc: 'Ritmo, coreografías y torneos', descHy: 'Ռիթմ, պարային համարներ և մրցաշարեր' },
  { id: 'ropa', es: 'Tienda de ropa', hy: 'Հագուստի խանութ', icon: '👗', roof: '#ec4899', wall: '#fdf2f8', desc: 'Boutique, probador y caja', descHy: 'Բուտիկ, հանդերձարան և դրամարկղ' },
  { id: 'aeropuerto', es: 'Aeropuerto', hy: 'Օդանավակայան', icon: '✈️', roof: '#0ea5e9', wall: '#f0f9ff', desc: 'Anuncios y facturación', descHy: 'Հայտարարություններ և գրանցում' },
  { id: 'hotel', es: 'Hotel', hy: 'Հյուրանոց', icon: '🏨', roof: '#d9a521', wall: '#fffbeb', desc: 'Recepción y problemas', descHy: 'Ընդունարան և խնդիրներ' },
  { id: 'cine', es: 'Cine', hy: 'Կինոթատրոն', icon: '🎬', roof: '#1e1b4b', wall: '#eef2ff', desc: 'Comprensión auditiva', descHy: 'Լսողական ըմբռնում' },
  { id: 'cafeteria', es: 'Cafetería', hy: 'Սրճարան', icon: '☕', roof: '#92400e', wall: '#fef3c7', desc: 'Conversaciones reales', descHy: 'Իրական զրույցներ' },
  { id: 'biblioteca', es: 'Biblioteca', hy: 'Գրադարան', icon: '📚', roof: '#6366f1', wall: '#eef2ff', desc: 'Lectura y estudio creativo', descHy: 'Ընթերցանություն և ստեղծագործական ստուդիա' },
  { id: 'escuela', es: 'Escuela de español', hy: 'Իսպաներենի դպրոց', icon: '🏫', roof: '#e11d48', wall: '#fff1f2', desc: 'Academia de gramática A1–B2', descHy: 'Քերականության ակադեմիա A1–B2' },
  { id: 'casino', es: 'Casino intelectual', hy: 'Ինտելեկտուալ ակումբ', icon: '🎰', roof: '#7c3aed', wall: '#f5f3ff', desc: 'Rueda, Pasapalabra, rapidez (sin apuestas)', descHy: 'Անիվ, Պասապալաբրա, արագություն (առանց խաղադրույքների)' },
  { id: 'agencia', es: 'Agencia de viajes', hy: 'Տուրիստական գործակալություն', icon: '🧳', roof: '#14b8a6', wall: '#f0fdfa', desc: '8 ciudades y tu pasaporte', descHy: '8 քաղաք և քո անձնագիրը' },
  { id: 'misterio', es: 'Casa misteriosa', hy: 'Խորհրդավոր տուն', icon: '🕯️', roof: '#334155', wall: '#f1f5f9', desc: 'Detective Gayane: 6 casos', descHy: 'Խուզարկու Գայանե՝ 6 գործ' },
  { id: 'parque', es: 'Parque de aventuras', hy: 'Արկածների այգի', icon: '⛄', roof: '#38bdf8', wall: '#f0f9ff', desc: 'Aventuras de invierno', descHy: 'Ձմեռային արկածներ' },
  { id: 'tv', es: 'Estudio de televisión', hy: 'Հեռուստաստուդիա', icon: '📺', roof: '#f59e0b', wall: '#fffbeb', desc: '¿Quién quiere ser millonario?', descHy: 'Ո՞վ է ուզում դառնալ միլիոնատեր' },
  { id: 'plaza', es: 'Plaza de los juegos', hy: 'Խաղերի հրապարակ', icon: '🎲', roof: '#db2777', wall: '#fdf2f8', desc: '18 juegos de mesa', descHy: '18 սեղանի խաղ' },
] as const;

function Building({ l, i }: { l: (typeof LOCATIONS)[number]; i: number }) {
  const { p, set } = useGame();
  const visited = p.visited.includes(l.id);
  return (
    <motion.button
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
      whileHover={{ y: -8, scale: 1.04 }} whileTap={{ scale: 0.96 }}
      onClick={() => { sfx.click(); if (!visited) set((q) => ({ ...q, visited: [...q.visited, l.id] })); go(l.id); }}
      className="group relative flex flex-col items-center text-center"
    >
      {/* roof with snow */}
      <div className="relative z-10 h-0 w-0 border-x-[56px] border-b-[34px] border-x-transparent sm:border-x-[64px] sm:border-b-[40px]" style={{ borderBottomColor: l.roof }}>
        <div className="absolute -left-[48px] top-[4px] h-2 w-[96px] rounded-full bg-white/95 sm:-left-[56px] sm:w-[112px]" />
      </div>
      {/* 3D body: front + side */}
      <div className="relative flex">
        <div className="relative flex h-20 w-[100px] flex-col items-center justify-center rounded-b-xl border border-white shadow-xl sm:h-24 sm:w-[116px]" style={{ background: `linear-gradient(180deg, ${l.wall}, #fff)` }}>
          <span className="text-3xl drop-shadow sm:text-4xl">{l.icon}</span>
          <div className="absolute bottom-0 h-6 w-5 rounded-t-md" style={{ background: l.roof, opacity: 0.8 }} />
          <div className="absolute left-2 top-2 h-3 w-3 rounded-sm bg-amber-200 shadow-[0_0_8px_#fcd34d]" />
          <div className="absolute right-2 top-2 h-3 w-3 rounded-sm bg-amber-200 shadow-[0_0_8px_#fcd34d]" />
        </div>
        <div className="h-20 w-3 origin-left skew-y-[-30deg] rounded-r sm:h-24" style={{ background: l.roof, opacity: 0.35 }} />
      </div>
      <div className="mt-1 rounded-xl bg-white/85 px-2 py-0.5 shadow">
        <div className="text-xs font-bold leading-tight sm:text-sm">{l.es}</div>
        <div className="hy text-[10px] text-lila-500 sm:text-xs">{l.hy}</div>
      </div>
      {!visited && <span className="absolute -right-1 -top-1 chip bg-oro-400 text-[10px] text-[#5b3a00] floaty">¡Nuevo!</span>}
      <div className="pointer-events-none absolute -bottom-12 z-20 hidden w-48 rounded-xl bg-lila-700 px-2 py-1 text-xs text-white group-hover:block">
        {l.desc}<div className="hy opacity-80">{l.descHy}</div>
      </div>
    </motion.button>
  );
}

export function WorldMap() {
  const { p, teacherMode } = useGame();
  const lvl = levelFromXp(p.xp);
  useEffect(() => { music.setTheme('map'); }, []);
  const missionsDone = p.daily.missions.filter((m) => m.progress >= m.goal).length;
  return (
    <div className="relative z-10 mx-auto max-w-7xl p-2 sm:p-4">
      <Garland />
      <header className="glass mt-2 flex flex-wrap items-center gap-3 rounded-3xl p-3">
        <button onClick={() => go('casa')} className="flex items-center gap-2">
          <div className="rounded-2xl bg-gradient-to-b from-rosa-100 to-lila-100 p-1"><Avatar outfit={p.outfit} size={70} /></div>
          <div className="text-left">
            <div className="title-grad text-xl font-bold sm:text-2xl">Gayane World</div>
            <div className="text-sm font-semibold">Nivel {lvl} · <span className="hy">Մակարդակ {lvl}</span></div>
            <div className="w-36"><Progress value={p.xp - xpForLevel(lvl)} max={xpForLevel(lvl + 1) - xpForLevel(lvl)} /></div>
          </div>
        </button>
        <div className="flex flex-wrap gap-2">
          <span className="chip bg-lila-100">✨ {p.xp} XP</span>
          <span className="chip bg-amber-100 text-amber-800">🪙 {p.coins}</span>
          <span className="chip bg-rosa-100">⭐ {p.stars}</span>
          <span className="chip bg-orange-100">🔥 {p.streak.days} <span className="hy">օր</span></span>
          <span className="chip bg-cielo-100">📖 {p.words.length}</span>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn-gold" onClick={() => go('diccionario')}>📖 <span className="hidden sm:inline">Diccionario</span></button>
          <button className="btn-soft" onClick={() => go('profesora')}>👩‍🏫 <span className="hidden sm:inline">Profesora</span>{teacherMode && ' ✓'}</button>
          <SoundToggles />
        </div>
      </header>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_280px]">
        <section className="relative overflow-hidden rounded-[2.5rem] border-4 border-white bg-gradient-to-b from-cielo-100 via-white to-lila-100 p-4 shadow-2xl shadow-lila-200 sm:p-6">
          {/* snowy ground with roads */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white to-transparent" />
          <div className="pointer-events-none absolute left-0 right-0 top-1/3 h-3 bg-lila-200/50" />
          <div className="pointer-events-none absolute bottom-1/4 left-0 right-0 h-3 bg-lila-200/50" />
          <div className="pointer-events-none absolute right-4 top-3 text-5xl floaty">🌙</div>
          <div className="pointer-events-none absolute left-6 top-4 text-4xl">🎄</div>
          <div className="relative text-center">
            <Es as="h2" className="text-lg font-bold text-lila-700" text="¡Bienvenida a tu ciudad, Gayane! Elige un lugar." hy="Բարի գալուստ քո քաղաք, Գայանե։ Ընտրիր վայր։" />
          </div>
          <div className="relative mt-4 grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {LOCATIONS.map((l, i) => <Building key={l.id} l={l} i={i} />)}
          </div>
          <div className="pointer-events-none relative mt-6 flex justify-around text-3xl">⛄ 🌲 🎁 🌲 ⛸️ 🌲 🦌</div>
        </section>

        <aside className="space-y-3">
          <div className="card !p-4">
            <h3 className="font-bold">🎯 Misiones de hoy <span className="hy text-sm text-lila-500">· Օրվա առաջադրանքներ</span></h3>
            <div className="mt-2 space-y-2">
              {p.daily.missions.map((m) => (
                <div key={m.id} className={`rounded-2xl p-2 text-sm ${m.progress >= m.goal ? 'bg-emerald-50' : 'bg-white/70'}`}>
                  <div className="flex justify-between gap-2"><Es text={m.es} hy={m.hy} tools={false} /><span>{m.progress >= m.goal ? '✅' : `${m.progress}/${m.goal}`}</span></div>
                  <div className="hy text-xs text-lila-500">{m.hy} · +{m.reward}🪙</div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-lila-500">{missionsDone}/4 ✓</div>
          </div>
          <div className="card !p-4 text-sm">
            <h3 className="font-bold">💡 Consejo</h3>
            <p className="hy">Սեղմիր ցանկացած իսպաներեն բառի վրա՝ հայերեն թարգմանությունը, արտասանությունը և քերականությունը տեսնելու համար։ «ՀԱՅ» կոճակը թարգմանում է ամբողջ նախադասությունը։</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

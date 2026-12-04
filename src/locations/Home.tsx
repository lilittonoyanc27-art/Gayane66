import { useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Tabs, Progress, GameCard, Garland } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { Es } from '../components/Translate';
import { ACHIEVEMENTS, levelFromXp, useGame, xpForLevel } from '../core/store';
import { CLOTHES, HAIR_COLORS, HAIR_STYLES, ROOM_ITEMS, type Slot } from '../data/clothes';
import { TOPICS } from '../data/grammar';
import { CITIES } from '../data/travel';
import { sfx } from '../core/sound';
import { go } from '../core/router';

type Tab = 'perfil' | 'armario' | 'habitacion' | 'logros' | 'errores';

export default function Home() {
  const [tab, setTab] = useState<Tab>('perfil');
  return (
    <Screen title="Mi casa" hy="Իմ տունը" icon="🏠" pausable={false}>
      <div className="space-y-3">
        <Tabs value={tab} onChange={setTab} items={[
          { id: 'perfil', label: '👧 Perfil' }, { id: 'armario', label: '👗 Armario' }, { id: 'habitacion', label: '🛋️ Mi habitación' },
          { id: 'logros', label: '🏆 Logros' }, { id: 'errores', label: '📝 Errores' },
        ]} />
        {tab === 'perfil' && <Profile />}
        {tab === 'armario' && <Wardrobe />}
        {tab === 'habitacion' && <Room />}
        {tab === 'logros' && <Achievements />}
        {tab === 'errores' && <Mistakes />}
      </div>
    </Screen>
  );
}

function Profile() {
  const { p, set } = useGame();
  const lvl = levelFromXp(p.xp);
  const gTotal = Object.values(p.grammar).reduce((a, b) => a + b.total, 0);
  const gOk = Object.values(p.grammar).reduce((a, b) => a + b.ok, 0);
  return (
    <div className="grid gap-3 md:grid-cols-[260px_1fr]">
      <div className="card flex flex-col items-center gap-2 text-center">
        <Avatar outfit={p.outfit} size={220} className="floaty" />
        <input className="rounded-xl border border-lila-200 bg-white/80 px-3 py-1 text-center font-bold" value={p.name} onChange={(e) => set((q) => ({ ...q, name: e.target.value }))} />
        <div className="text-sm">Nivel {lvl}</div>
        <Progress value={p.xp - xpForLevel(lvl)} max={xpForLevel(lvl + 1) - xpForLevel(lvl)} />
        <div className="text-xs text-lila-500">{p.xp} / {xpForLevel(lvl + 1)} XP</div>
      </div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[['✨', 'XP', p.xp], ['🪙', 'Monedas · Մետաղադրամ', p.coins], ['⭐', 'Estrellas · Աստղեր', p.stars], ['📖', 'Palabras · Բառեր', p.words.length],
            ['🍳', 'Recetas · Բաղադրատոմսեր', p.recipes.length], ['🕵️', 'Casos · Գործեր', p.cases.length], ['🛂', 'Sellos · Կնիքներ', p.stamps.length], ['✅', 'Aciertos · Ճիշտ', gOk]].map(([i, l, v]) => (
            <div key={String(l)} className="card !p-3 text-center"><div className="text-2xl">{i}</div><div className="text-xl font-bold">{v}</div><div className="hy text-xs text-lila-500">{l}</div></div>
          ))}
        </div>
        <div className="card">
          <h3 className="mb-2 font-bold">📊 Estadística de gramática <span className="hy text-sm text-lila-500">· Քերականության վիճակագրություն</span></h3>
          {gTotal === 0 ? <p className="hy text-sm">Դեռ վիճակագրություն չկա։ Գնա Իսպաներենի դպրոց։</p> : (
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(p.grammar).sort((a, b) => b[1].total - a[1].total).slice(0, 16).map(([k, v]) => {
                const t = TOPICS.find((x) => x.id === k);
                return (
                  <div key={k} className="text-sm">
                    <div className="flex justify-between"><span>{t?.es ?? k}</span><span>{v.ok}/{v.total} ({Math.round((v.ok / v.total) * 100)}%)</span></div>
                    <Progress value={v.ok} max={v.total} color={v.ok / v.total > 0.7 ? 'from-emerald-300 to-emerald-500' : 'from-amber-300 to-rosa-400'} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="card">
          <h3 className="font-bold">🛂 Pasaporte <span className="hy text-sm text-lila-500">· Անձնագիր</span></h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <div key={c.id} className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-dashed text-center text-xs ${p.stamps.includes(c.id) ? 'rotate-[-8deg] border-rosa-400 bg-rosa-50' : 'border-lila-200 opacity-40'}`}>
                <span className="text-2xl">{c.flag}</span>{c.es}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Wardrobe() {
  const { p, set } = useGame();
  const slots: { id: Slot; es: string; hy: string }[] = [
    { id: 'top', es: 'Parte de arriba', hy: 'Վերնահագուստ' }, { id: 'bottom', es: 'Parte de abajo', hy: 'Ներքնահագուստ' },
    { id: 'shoes', es: 'Zapatos', hy: 'Կոշիկներ' }, { id: 'acc', es: 'Accesorios', hy: 'Աքսեսուարներ' },
  ];
  const wear = (slot: Slot, id: string) => { sfx.click(); set((q) => ({ ...q, outfit: { ...q.outfit, [slot === 'top' ? 'top' : slot === 'bottom' ? 'bottom' : slot === 'shoes' ? 'shoes' : 'acc']: id } })); };
  return (
    <div className="grid gap-3 md:grid-cols-[280px_1fr]">
      <div className="card sticky top-24 flex flex-col items-center self-start">
        <motion.div key={JSON.stringify(p.outfit)} initial={{ scale: 0.95 }} animate={{ scale: 1 }}><Avatar outfit={p.outfit} size={260} /></motion.div>
        <div className="mt-2 w-full space-y-2">
          <div className="text-sm font-semibold">Peinado · <span className="hy">Սանրվածք</span></div>
          <div className="flex flex-wrap gap-1">{HAIR_STYLES.map((h, i) => <button key={i} className={`chip ${p.outfit.hair === i ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => set((q) => ({ ...q, outfit: { ...q.outfit, hair: i } }))}><Es text={h.es} tools={false} /></button>)}</div>
          <div className="text-sm font-semibold">Color de pelo · <span className="hy">Մազերի գույն</span></div>
          <div className="flex gap-2">{HAIR_COLORS.map((c) => <button key={c} className={`h-8 w-8 rounded-full border-4 ${p.outfit.hairColor === c ? 'border-rosa-400' : 'border-white'}`} style={{ background: c }} onClick={() => set((q) => ({ ...q, outfit: { ...q.outfit, hairColor: c } }))} />)}</div>
        </div>
      </div>
      <div className="space-y-3">
        <p className="hy text-sm">Այստեղ ես կրում քո գնած հագուստը։ Նոր հագուստ կարող ես գնել «Tienda de ropa» խանութում։</p>
        {slots.map((s) => (
          <div key={s.id} className="card">
            <h3 className="font-bold">{s.es} <span className="hy text-sm text-lila-500">· {s.hy}</span></h3>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CLOTHES.filter((c) => c.slot === s.id).map((c) => {
                const owned = p.owned.includes(c.id);
                const on = Object.values(p.outfit).includes(c.id);
                return (
                  <button key={c.id} disabled={!owned} onClick={() => wear(s.id, c.id)} className={`rounded-2xl border-2 p-2 text-left text-sm ${on ? 'border-rosa-400 bg-rosa-50' : 'border-lila-100 bg-white/70'} ${owned ? '' : 'opacity-40'}`}>
                    <span className="mb-1 block h-6 w-full rounded-lg border" style={{ background: c.color }} />
                    <Es text={c.es} tools={false} /><div className="hy text-xs text-lila-500">{c.hy}</div>
                    {!owned && <div className="text-xs">🔒 {c.price}🪙</div>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Room() {
  const { p, set } = useGame();
  const buy = (id: string, price: number) => {
    if (p.coins < price) { sfx.bad(); return; }
    sfx.coin();
    set((q) => ({ ...q, coins: q.coins - price, room: [...q.room, id] }));
  };
  return (
    <div className="space-y-3">
      <div className="relative h-72 overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-lila-100 to-rosa-100 shadow-xl sm:h-96">
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-amber-100 to-rosa-50" style={{ clipPath: 'polygon(0 30%, 100% 30%, 100% 100%, 0 100%)' }} />
        <div className="absolute left-1/2 top-6 h-24 w-32 -translate-x-1/2 rounded-xl border-8 border-white bg-gradient-to-b from-sky-200 to-sky-100 shadow-inner">
          <span className="absolute inset-0 flex items-center justify-center text-3xl">❄️🌙</span>
        </div>
        <Garland />
        <div className="absolute bottom-4 left-0 right-0 flex flex-wrap items-end justify-center gap-3 px-4 text-5xl sm:text-6xl">
          {p.room.map((id, i) => {
            const it = ROOM_ITEMS.find((r) => r.id === id);
            return it ? <motion.span key={id} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} title={it.es}>{it.icon}</motion.span> : null;
          })}
          <span className="text-4xl"><Avatar outfit={p.outfit} size={110} /></span>
        </div>
      </div>
      <div className="card">
        <h3 className="font-bold">🛍️ Tienda de decoración <span className="hy text-sm text-lila-500">· Զարդարանքի խանութ (🪙 {p.coins})</span></h3>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ROOM_ITEMS.map((it) => {
            const has = p.room.includes(it.id);
            return (
              <div key={it.id} className="rounded-2xl bg-white/70 p-3 text-center">
                <div className="text-4xl">{it.icon}</div>
                <Es text={it.es} tools={false} className="font-semibold" />
                <div className="hy text-xs text-lila-500">{it.hy}</div>
                {has ? <button className="btn-soft mt-1 w-full text-xs" onClick={() => set((q) => ({ ...q, room: q.room.filter((r) => r !== it.id) }))}>Quitar</button>
                  : <button className="btn-gold mt-1 w-full text-sm" disabled={p.coins < it.price} onClick={() => buy(it.id, it.price)}>{it.price} 🪙</button>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Achievements() {
  const { p } = useGame();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ACHIEVEMENTS.map((a) => {
          const got = p.achievements.includes(a.id);
          return (
            <div key={a.id} className={`card !p-3 text-center ${got ? '' : 'opacity-40 grayscale'}`}>
              <div className="text-4xl">{a.icon}</div><div className="font-bold">{a.es}</div><div className="hy text-xs text-lila-500">{a.hy}</div>
            </div>
          );
        })}
      </div>
      <div className="card">
        <h3 className="font-bold">🎮 Juegos jugados</h3>
        <div className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {Object.entries(p.games).map(([k, v]) => <div key={k} className="rounded-xl bg-white/70 p-2">{k}: <b>{v.played}</b>× · 🏅 {v.best}</div>)}
          {Object.keys(p.games).length === 0 && <span className="hy">Դեռ ոչինչ</span>}
        </div>
      </div>
    </div>
  );
}

function Mistakes() {
  const { p, set } = useGame();
  return (
    <div className="card space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">📝 Historial de errores <span className="hy text-sm text-lila-500">· Սխալների պատմություն ({p.mistakes.length})</span></h3>
        {p.mistakes.length > 0 && <button className="btn-soft text-sm" onClick={() => set((q) => ({ ...q, mistakes: [] }))}>🗑️ Borrar</button>}
      </div>
      {p.mistakes.length === 0 && <p className="hy">Սխալներ դեռ չկան։ Հիանալի է։</p>}
      {p.mistakes.slice(0, 80).map((m, i) => (
        <div key={i} className="rounded-2xl bg-white/70 p-3 text-sm">
          <div className="text-xs text-lila-500">{new Date(m.date).toLocaleString()} · {m.area}</div>
          <Es text={m.prompt} />
          <div>❌ <s>{m.given}</s> → ✅ <b>{m.correct}</b></div>
          {m.note && <div className="hy hy-keep text-lila-700">📘 {m.note}</div>}
        </div>
      ))}
      <GameCard icon="🏫" title="Practicar en la escuela" hy="Պարապել դպրոցում" onClick={() => go('escuela')} />
    </div>
  );
}

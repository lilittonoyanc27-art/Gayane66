import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Confetti, shuffle, Tabs } from '../components/ui';
import { Es } from '../components/Translate';
import { useGame } from '../core/store';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

interface Prod { id: string; es: string; hy: string; icon: string; price: number; unit: string; aisle: string; offer?: '2x1' | '-20%' }
const PRODUCTS: Prod[] = [
  { id: 'leche', es: 'leche', hy: 'կաթ', icon: '🥛', price: 1.2, unit: 'litro', aisle: 'lacteos' },
  { id: 'yogur', es: 'yogures', hy: 'յոգուրտներ', icon: '🥣', price: 2.5, unit: 'paquete', aisle: 'lacteos', offer: '2x1' },
  { id: 'queso', es: 'queso', hy: 'պանիր', icon: '🧀', price: 4, unit: 'paquete', aisle: 'lacteos' },
  { id: 'huevos', es: 'huevos', hy: 'ձվեր', icon: '🥚', price: 2.2, unit: 'docena', aisle: 'lacteos' },
  { id: 'mantequilla', es: 'mantequilla', hy: 'կարագ', icon: '🧈', price: 1.8, unit: 'paquete', aisle: 'lacteos' },
  { id: 'manzanas', es: 'manzanas', hy: 'խնձոր', icon: '🍎', price: 2, unit: 'kilo', aisle: 'fruta' },
  { id: 'platanos', es: 'plátanos', hy: 'բանան', icon: '🍌', price: 1.5, unit: 'kilo', aisle: 'fruta', offer: '-20%' },
  { id: 'fresas', es: 'fresas', hy: 'ելակ', icon: '🍓', price: 3, unit: 'caja', aisle: 'fruta' },
  { id: 'tomates', es: 'tomates', hy: 'լոլիկ', icon: '🍅', price: 2.4, unit: 'kilo', aisle: 'fruta' },
  { id: 'zanahorias', es: 'zanahorias', hy: 'գազար', icon: '🥕', price: 1, unit: 'kilo', aisle: 'fruta' },
  { id: 'naranjas', es: 'naranjas', hy: 'նարինջ', icon: '🍊', price: 1.8, unit: 'kilo', aisle: 'fruta' },
  { id: 'pan', es: 'pan', hy: 'հաց', icon: '🥖', price: 1, unit: 'barra', aisle: 'panaderia' },
  { id: 'galletas', es: 'galletas', hy: 'թխվածքաբլիթներ', icon: '🍪', price: 2, unit: 'paquete', aisle: 'panaderia', offer: '2x1' },
  { id: 'harina', es: 'harina', hy: 'ալյուր', icon: '🌾', price: 1.1, unit: 'kilo', aisle: 'despensa' },
  { id: 'arroz', es: 'arroz', hy: 'բրինձ', icon: '🍚', price: 1.5, unit: 'kilo', aisle: 'despensa' },
  { id: 'pasta', es: 'pasta', hy: 'մակարոն', icon: '🍝', price: 1.3, unit: 'paquete', aisle: 'despensa' },
  { id: 'aceite', es: 'aceite de oliva', hy: 'ձիթապտղի յուղ', icon: '🫒', price: 6, unit: 'botella', aisle: 'despensa', offer: '-20%' },
  { id: 'chocolate', es: 'chocolate', hy: 'շոկոլադ', icon: '🍫', price: 2, unit: 'tableta', aisle: 'despensa' },
  { id: 'azucar', es: 'azúcar', hy: 'շաքար', icon: '🍬', price: 1.2, unit: 'kilo', aisle: 'despensa' },
  { id: 'agua', es: 'agua', hy: 'ջուր', icon: '💧', price: 0.6, unit: 'botella', aisle: 'bebidas' },
  { id: 'zumo', es: 'zumo de naranja', hy: 'նարնջի հյութ', icon: '🧃', price: 1.9, unit: 'botella', aisle: 'bebidas' },
  { id: 'pollo', es: 'pollo', hy: 'հավ', icon: '🍗', price: 5.5, unit: 'kilo', aisle: 'carne' },
  { id: 'pescado', es: 'pescado', hy: 'ձուկ', icon: '🐟', price: 8, unit: 'kilo', aisle: 'carne' },
];
const AISLES: Record<string, { es: string; hy: string; icon: string }> = {
  fruta: { es: 'Frutas y verduras', hy: 'Մրգեր և բանջարեղեն', icon: '🍎' }, lacteos: { es: 'Lácteos y huevos', hy: 'Կաթնամթերք և ձու', icon: '🥛' },
  panaderia: { es: 'Panadería', hy: 'Հացաբուլկեղեն', icon: '🥖' }, despensa: { es: 'Despensa', hy: 'Չոր մթերքներ', icon: '🥫' },
  bebidas: { es: 'Bebidas', hy: 'Ըմպելիքներ', icon: '🧃' }, carne: { es: 'Carne y pescado', hy: 'Միս և ձուկ', icon: '🍗' },
};
const NUM = ['', 'un', 'dos', 'tres', 'cuatro'];
const UNIT_PL: Record<string, string> = { litro: 'litros', paquete: 'paquetes', docena: 'docenas', kilo: 'kilos', caja: 'cajas', barra: 'barras', botella: 'botellas', tableta: 'tabletas' };
const UNIT_F = ['docena', 'caja', 'barra', 'botella', 'tableta'];
const UNIT_HY: Record<string, string> = { litro: 'լիտր', paquete: 'տուփ', docena: 'դյուժին', kilo: 'կիլո', caja: 'արկղ', barra: 'բոքոն', botella: 'շիշ', tableta: 'սալիկ' };

const lineCost = (p: Prod, n: number) => {
  if (p.offer === '2x1') return p.price * Math.ceil(n / 2);
  if (p.offer === '-20%') return p.price * n * 0.8;
  return p.price * n;
};
const eur = (n: number) => n.toFixed(2).replace('.', ',') + ' €';

export default function Supermarket() {
  const { answer, reward, track, gamePlayed } = useGame();
  const [round, setRound] = useState(0);
  const list = useMemo(() => shuffle(PRODUCTS).slice(0, 4 + Math.min(round, 3)).map((p) => ({ p, n: 1 + Math.floor(Math.random() * 3) })), [round]);
  const [aisle, setAisle] = useState('fruta');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [stage, setStage] = useState<'shop' | 'pay' | 'change' | 'done'>('shop');
  const [given, setGiven] = useState(0);
  const [changeIn, setChangeIn] = useState('');
  const [errors, setErrors] = useState(0);
  const total = Object.entries(cart).reduce((a, [id, n]) => a + lineCost(PRODUCTS.find((p) => p.id === id)!, n), 0);
  const budget = Math.ceil(list.reduce((a, l) => a + lineCost(l.p, l.n), 0) / 5) * 5 + 5;
  const phrase = (l: { p: Prod; n: number }) => {
    const num = l.n === 1 && UNIT_F.includes(l.p.unit) ? 'una' : NUM[l.n];
    return `${num} ${l.n === 1 ? l.p.unit : UNIT_PL[l.p.unit]} de ${l.p.es}`;
  };

  const add = (p: Prod, d: number) => { sfx.click(); setCart((c) => ({ ...c, [p.id]: Math.max(0, (c[p.id] ?? 0) + d) })); };
  const checkList = () => {
    const ok = list.every((l) => cart[l.p.id] === l.n) && Object.entries(cart).filter(([, n]) => n > 0).length === list.length;
    if (ok) { sfx.ok(); answer('supermercado', true); setStage('pay'); speak(`Son ${total.toFixed(2).replace('.', ' con ')} euros.`); }
    else { setErrors((e) => e + 1); answer('supermercado', false, { prompt: list.map(phrase).join(', '), given: Object.entries(cart).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(', '), correct: list.map(phrase).join(', '), note: 'Ստուգիր ցուցակը և քանակները։' }); }
  };
  const bills = [5, 10, 20, 50];

  return (
    <Screen title="Supermercado" hy="Սուպերմարկետ" icon="🛒">
      <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          {stage === 'shop' && (
            <>
              <Tabs value={aisle} onChange={setAisle} items={Object.entries(AISLES).map(([k, v]) => ({ id: k, label: `${v.icon} ${v.es}` }))} />
              <div className="hy text-xs text-lila-500">{AISLES[aisle].hy}</div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {PRODUCTS.filter((p) => p.aisle === aisle).map((p) => (
                  <motion.div key={p.id} whileHover={{ y: -3 }} className="relative rounded-3xl border border-white bg-white/80 p-3 text-center shadow">
                    {p.offer && <span className="absolute left-2 top-2 chip bg-red-500 text-xs text-white">{p.offer}</span>}
                    <div className="text-5xl">{p.icon}</div>
                    <Es text={p.es} tools={false} className="font-semibold" />
                    <div className="mx-auto mt-1 w-fit rounded-md bg-amber-300 px-2 text-sm font-bold text-amber-900">{eur(p.price)} / {p.unit}</div>
                    <div className="mt-2 flex items-center justify-center gap-2"><button className="btn-soft !px-3 !py-1" onClick={() => add(p, -1)}>−</button><b>{cart[p.id] ?? 0}</b><button className="btn-primary !px-3 !py-1" onClick={() => add(p, 1)}>+</button></div>
                  </motion.div>
                ))}
              </div>
            </>
          )}
          {stage === 'pay' && (
            <div className="card space-y-3 text-center">
              <div className="text-5xl">🧑‍💼🧾</div>
              <Es as="p" className="text-lg" text={`Son ${eur(total)}. ¿Cómo quiere pagar?`} hy={`${eur(total)} է։ Ինչպե՞ս եք ուզում վճարել։`} />
              <p className="hy text-sm">Ընտրիր թղթադրամը (բավարար գումար)։</p>
              <div className="flex flex-wrap justify-center gap-2">{bills.map((b) => <button key={b} className="btn-gold text-lg" onClick={() => {
                if (b < total) { sfx.bad(); answer('supermercado', false, { prompt: `Pagar ${eur(total)}`, given: b + ' €', correct: 'un billete mayor', note: 'Գումարը բավարար չէ։' }); setErrors((e) => e + 1); return; }
                setGiven(b); setStage('change'); sfx.coin();
              }}>💶 {b} €</button>)}</div>
            </div>
          )}
          {stage === 'change' && (
            <div className="card space-y-3 text-center">
              <Es as="p" className="text-lg" text={`Me da ${given} euros. ¿Cuánto es el cambio?`} hy={`Տալիս եք ${given} եվրո։ Որքա՞ն է մանրը։`} />
              <div className="font-mono text-xl">{given},00 − {total.toFixed(2).replace('.', ',')} = ?</div>
              <input className="mx-auto w-40 rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-xl" value={changeIn} placeholder="0,00" onChange={(e) => setChangeIn(e.target.value)} />
              <button className="btn-primary" onClick={() => {
                const v = Number(changeIn.replace(',', '.'));
                const ok = Math.abs(v - (given - total)) < 0.011;
                answer('supermercado', ok, ok ? undefined : { prompt: `${given} − ${total.toFixed(2)}`, given: changeIn, correct: (given - total).toFixed(2), note: 'Մանր = տրված գումար − գնումների արժեք' });
                if (ok) { setStage('done'); const stars = errors === 0 ? 3 : errors < 3 ? 2 : 1; reward(15 + stars * 5, 5 + stars * 3, stars === 3 ? 1 : 0); track('shop'); gamePlayed('supermercado', stars); }
                else setErrors((e) => e + 1);
              }}>✓ Comprobar</button>
            </div>
          )}
          {stage === 'done' && (
            <div className="card space-y-3 text-center">
              <Confetti run />
              <div className="text-6xl">🛍️</div>
              <Es as="h2" className="text-2xl font-bold" text="¡Compra perfecta! Gracias por su visita." hy="Կատարյալ գնում։ Շնորհակալություն այցելության համար։" />
              <div>{errors === 0 ? '⭐⭐⭐' : errors < 3 ? '⭐⭐' : '⭐'}</div>
              <button className="btn-primary" onClick={() => { setRound(round + 1); setCart({}); setStage('shop'); setErrors(0); setChangeIn(''); }}>🛒 Nueva lista</button>
            </div>
          )}
        </div>
        <aside className="space-y-3 self-start">
          <div className="card !p-3 -rotate-1 bg-amber-50">
            <div className="font-bold">📝 Lista de la compra</div>
            <div className="hy text-xs text-lila-500">Բյուջե՝ {budget} €</div>
            {list.map((l) => <div key={l.p.id} className={`text-sm ${cart[l.p.id] === l.n ? 'line-through opacity-50' : ''}`}>• <Es text={phrase(l)} hy={`${l.n} ${UNIT_HY[l.p.unit]} ${l.p.hy}`} tools={false} /></div>)}
            <button className="btn-soft mt-1 text-xs" onClick={() => speak(list.map(phrase).join(', '))}>🔊</button>
          </div>
          <div className="card !p-3">
            <div className="font-bold">🛒 Mi carrito</div>
            {Object.entries(cart).filter(([, n]) => n > 0).map(([id, n]) => { const p = PRODUCTS.find((x) => x.id === id)!; return <div key={id} className="flex justify-between text-sm"><span>{p.icon} {n} × {p.es}</span><span>{eur(lineCost(p, n))}</span></div>; })}
            <div className={`mt-2 border-t pt-1 font-bold ${total > budget ? 'text-red-600' : ''}`}>Total: {eur(total)}</div>
            {total > budget && <div className="hy text-xs text-red-600">Բյուջեն գերազանցված է</div>}
            {stage === 'shop' && <button className="btn-primary mt-2 w-full" onClick={checkList}>💳 Ir a la caja</button>}
          </div>
        </aside>
      </div>
    </Screen>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Tabs, Confetti, pick, shuffle } from '../components/ui';
import { Es } from '../components/Translate';
import { Avatar } from '../components/Avatar';
import { useGame, type Outfit } from '../core/store';
import { CLOTHES, OCCASIONS, type Item, type Occasion } from '../data/clothes';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

export default function ClothesShop() {
  const [tab, setTab] = useState<'compradora' | 'vendedora' | 'devolver'>('compradora');
  return (
    <Screen title="Boutique Rosa" hy="«Վարդ» բուտիկ" icon="👗">
      <div className="space-y-3">
        <Tabs value={tab} onChange={setTab} items={[{ id: 'compradora', label: '🛍️ Compradora · Գնորդ' }, { id: 'vendedora', label: '🧾 Vendedora · Վաճառող' }, { id: 'devolver', label: '↩️ Devoluciones · Վերադարձ' }]} />
        {tab === 'compradora' && <Buyer />}
        {tab === 'vendedora' && <Seller />}
        {tab === 'devolver' && <Returns />}
      </div>
    </Screen>
  );
}

function Buyer() {
  const { p, set, reward, track, answer } = useGame();
  const [occ, setOcc] = useState<Occasion | null>(null);
  const [trial, setTrial] = useState<Outfit>(p.outfit);
  const [bag, setBag] = useState<string[]>([]);
  const [size, setSize] = useState<Record<string, string>>({});
  const [stage, setStage] = useState<'shop' | 'mirror' | 'caja' | 'done'>('shop');
  const discount = useMemo(() => pick([0, 10, 20, 30]), [occ]);
  const [payIn, setPayIn] = useState('');
  const buyItems = bag.filter((id) => !p.owned.includes(id));
  const sub = buyItems.reduce((a, id) => a + CLOTHES.find((c) => c.id === id)!.price, 0);
  const total = Math.round(sub * (1 - discount / 100));
  const worn = [trial.top, trial.bottom, trial.shoes, trial.acc];
  const match = occ ? worn.filter((id) => CLOTHES.find((c) => c.id === id)?.tags.includes(occ)).length : 0;

  if (!occ) return (
    <div className="space-y-3">
      <div className="card flex items-center gap-3"><span className="text-5xl">👩‍💼</span><Es as="p" className="text-lg" text="¡Bienvenida a la boutique! ¿Para qué ocasión buscas ropa?" hy="Բարի գալուստ բուտիկ։ Ո՞ր առիթի համար ես հագուստ փնտրում։" /></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {OCCASIONS.map((o) => <motion.button whileHover={{ y: -4 }} key={o.id} onClick={() => { setOcc(o.id); setTrial(p.outfit); setBag([]); setStage('shop'); speak(o.es); }} className="card text-center"><div className="text-5xl">{o.icon}</div><div className="font-bold">{o.es}</div><div className="hy text-xs text-lila-500">{o.hy}</div></motion.button>)}
      </div>
    </div>
  );
  const O = OCCASIONS.find((o) => o.id === occ)!;
  const tryOn = (c: Item) => { sfx.click(); setTrial((t) => ({ ...t, [c.slot]: c.id })); setBag((b) => [...b.filter((x) => CLOTHES.find((y) => y.id === x)?.slot !== c.slot), c.id]); speak(c.es); };

  return (
    <div className="grid gap-3 md:grid-cols-[280px_1fr]">
      <div className="card sticky top-24 self-start text-center">
        <div className="rounded-3xl border-8 border-amber-200 bg-gradient-to-b from-white to-lila-100 p-2"><Avatar outfit={trial} size={250} /></div>
        <div className="mt-1 text-sm">🪞 El espejo del probador</div>
        <div className="mt-2 font-bold">{O.icon} {O.es}</div>
        <div className="mt-1">{'💖'.repeat(match)}{'🤍'.repeat(4 - match)}</div>
      </div>
      <div className="space-y-3">
        {stage === 'shop' && (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {CLOTHES.filter((c) => c.id !== 'ninguno').map((c) => (
                <div key={c.id} className={`rounded-2xl border-2 bg-white/80 p-2 text-sm ${bag.includes(c.id) ? 'border-rosa-400' : 'border-transparent'}`}>
                  <div className="h-10 rounded-xl border" style={{ background: c.color }} />
                  <Es text={c.es} tools={false} className="mt-1 block font-semibold" />
                  <div className="hy text-xs text-lila-500">{c.hy}</div>
                  <div className="flex items-center justify-between"><span className="rounded bg-amber-200 px-1 text-xs font-bold">{p.owned.includes(c.id) ? 'Ya es tuyo' : c.price + ' 🪙'}</span>
                    <select className="rounded border text-xs" value={size[c.id] ?? ''} onChange={(e) => setSize({ ...size, [c.id]: e.target.value })}><option value="">Talla</option>{['S', 'M', 'L'].map((s) => <option key={s}>{s}</option>)}</select></div>
                  <button className="btn-soft mt-1 w-full !py-1 text-xs" onClick={() => tryOn(c)}>👗 Probar</button>
                </div>
              ))}
            </div>
            <button className="btn-primary w-full" disabled={bag.length === 0} onClick={() => { setStage('mirror'); speak(match >= 3 ? `¡Te queda genial! Es perfecto para ${O.es.toLowerCase()}.` : 'Mmm... no es la mejor ropa para esta ocasión.'); }}>🪞 Mirarme en el espejo</button>
          </>
        )}
        {stage === 'mirror' && (
          <div className="card space-y-3">
            <div className="flex items-start gap-2"><span className="text-4xl">👩‍💼</span><Es as="div" className="flex-1 rounded-2xl bg-rosa-50 p-3 text-lg" text={match >= 3 ? `¡Te queda genial! Es perfecto para ${O.es.toLowerCase()}.` : 'Mmm... no es la mejor ropa para esta ocasión. ¿Quieres probar otra cosa?'} hy={match >= 3 ? `Հիանալի է նստում։ Կատարյալ է «${O.hy}»-ի համար։` : 'Մմմ... սա այդ առիթի համար լավագույն հագուստը չէ։ Կուզե՞ս այլ բան փորձել։'} /></div>
            {buyItems.some((id) => !size[id]) && <p className="hy text-sm text-red-600">⚠️ Ընտրիր չափսը (talla) բոլոր իրերի համար։</p>}
            <div className="flex gap-2">
              <button className="btn-soft flex-1" onClick={() => setStage('shop')}>← Probar otra cosa</button>
              <button className="btn-primary flex-1" disabled={match < 3 || buyItems.some((id) => !size[id])} onClick={() => { setStage('caja'); speak(discount ? `Hoy tenemos un descuento del ${discount} por ciento.` : 'Hoy no hay descuentos.'); }}>🧾 Ir a la caja</button>
            </div>
          </div>
        )}
        {stage === 'caja' && (
          <div className="card space-y-3">
            <div className="flex items-start gap-2"><span className="text-4xl">🧑‍💼</span><Es as="div" className="flex-1 rounded-2xl bg-rosa-50 p-3" text={discount ? `Hoy tenemos un descuento del ${discount} %. ¿Cuánto tienes que pagar?` : 'Hoy no hay descuentos. ¿Cuánto es en total?'} hy={discount ? `Այսօր ${discount}% զեղչ ունենք։ Որքա՞ն պետք է վճարես։` : 'Այսօր զեղչ չկա։ Որքա՞ն է ընդհանուրը։'} /></div>
            <div className="rounded-2xl bg-white p-3 font-mono text-sm">
              {buyItems.map((id) => { const c = CLOTHES.find((x) => x.id === id)!; return <div key={id} className="flex justify-between"><span>{c.es} ({size[id]})</span><span>{c.price}</span></div>; })}
              {buyItems.length === 0 && <div>Todo ya es tuyo 😊</div>}
              <div className="border-t pt-1">Subtotal: {sub} 🪙 {discount ? `· −${discount}%` : ''}</div>
            </div>
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-xl" inputMode="numeric" value={payIn} onChange={(e) => setPayIn(e.target.value.replace(/\D/g, ''))} placeholder="🪙" />
              <button className="btn-primary" onClick={() => {
                const ok = Number(payIn) === total;
                answer('compras', ok, ok ? undefined : { prompt: `${sub} − ${discount}%`, given: payIn, correct: String(total), note: `${sub} × (100 − ${discount}) ÷ 100 = ${total} (կլորացված)` });
                if (!ok) { setPayIn(''); return; }
                if (p.coins < total) { speak('Lo siento, no tienes suficientes monedas.'); sfx.bad(); return; }
                set((q) => ({ ...q, coins: q.coins - total, owned: [...new Set([...q.owned, ...buyItems])], outfit: trial }));
                reward(15, 0, 1); track('shop'); setStage('done'); sfx.coin();
              }}>💳 Pagar</button>
            </div>
            {p.coins < total && <p className="hy text-sm text-red-600">Քեզ մոտ {p.coins} 🪙 կա։ Վաստակիր ավելին խաղերում։</p>}
          </div>
        )}
        {stage === 'done' && (
          <div className="card space-y-2 text-center">
            <Confetti run />
            <Es as="h2" className="text-2xl font-bold" text="¡Gracias por tu compra! ¡Estás guapísima!" hy="Շնորհակալություն գնման համար։ Շատ գեղեցիկ ես։" />
            <button className="btn-primary" onClick={() => setOcc(null)}>🛍️ Otra ocasión</button>
          </div>
        )}
      </div>
    </div>
  );
}

const TYPES: Record<string, string> = { top: 'parte de arriba', bottom: 'parte de abajo', shoes: 'zapatos', acc: 'accesorio' };

function Seller() {
  const { answer, reward } = useGame();
  const [k, setK] = useState(0);
  const req = useMemo(() => {
    const it = pick(CLOTHES.filter((c) => c.id !== 'ninguno'));
    const sz = pick(['S', 'M', 'L']);
    const disc = pick([0, 10, 20, 50]);
    return { it, sz, disc, es: `Hola, busco ${it.es.replace(/^(el|la|los|las) /, (m) => (m.trim() === 'el' ? 'un ' : m.trim() === 'la' ? 'una ' : m.trim() === 'los' ? 'unos ' : 'unas '))}, talla ${sz}.`, hy: `Բարև, փնտրում եմ ${it.hy}, ${sz} չափսի։` };
  }, [k]);
  const opts = useMemo(() => shuffle([req.it, ...shuffle(CLOTHES.filter((c) => c.id !== req.it.id && c.id !== 'ninguno')).slice(0, 5)]), [req]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [sz, setSz] = useState('');
  const [price, setPrice] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const finalPrice = Math.round(req.it.price * (1 - req.disc / 100));
  useEffect(() => { speak(req.es); }, [req]);
  return (
    <div className="card mx-auto max-w-3xl space-y-3">
      <div className="flex items-start gap-3"><span className="text-5xl">{['👩', '👨', '👵', '🧑'][k % 4]}</span><Es as="div" className="flex-1 rounded-2xl bg-white p-3 text-lg" text={req.es} hy={req.hy} /></div>
      {step === 1 && (
        <>
          <p className="hy text-sm text-lila-500">Գտիր հաճախորդի ուզած իրը։</p>
          <div className="grid grid-cols-3 gap-2">{opts.map((c) => <button key={c.id} onClick={() => { setChosen(c.id); if (c.id === req.it.id) { sfx.ok(); answer('compras', true); setStep(2); } else { answer('compras', false, { prompt: req.es, given: c.es, correct: req.it.es }); } }} className={`rounded-2xl bg-white/80 p-2 text-sm ${chosen === c.id && c.id !== req.it.id ? 'shake bg-red-50' : ''}`}><div className="h-8 rounded-lg" style={{ background: c.color }} />{c.es}</button>)}</div>
        </>
      )}
      {step === 2 && (
        <div className="space-y-2 text-center">
          <Es as="p" text="¿Qué talla quiere el cliente?" hy="Ո՞ր չափսն է ուզում հաճախորդը։" />
          <div className="flex justify-center gap-2">{['XS', 'S', 'M', 'L', 'XL'].map((s) => <button key={s} className={`btn-soft ${sz === s ? 'opt-bad' : ''}`} onClick={() => { setSz(s); if (s === req.sz) { sfx.ok(); answer('compras', true); setStep(3); speak(req.disc ? `Esta prenda tiene un ${req.disc} por ciento de descuento.` : 'Esta prenda no tiene descuento.'); } else answer('compras', false, { prompt: req.es, given: s, correct: req.sz }); }}>{s}</button>)}</div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-2 text-center">
          <Es as="p" text={req.disc ? `Precio: ${req.it.price} monedas, con un ${req.disc} % de descuento. ¿Cuánto cuesta ahora?` : `Precio: ${req.it.price} monedas, sin descuento. ¿Cuánto cuesta?`} hy={req.disc ? `Գինը՝ ${req.it.price}, ${req.disc}% զեղչով։ Որքա՞ն արժե հիմա։` : `Գինը՝ ${req.it.price}, առանց զեղչի։`} />
          <input className="w-32 rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-xl" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} />
          <button className="btn-primary ml-2" onClick={() => {
            const ok = Number(price) === finalPrice;
            answer('compras', ok, ok ? undefined : { prompt: `${req.it.price} − ${req.disc}%`, given: price, correct: String(finalPrice) });
            if (ok) { reward(10, 4); speak(`Son ${finalPrice} monedas. ¡Gracias por su compra!`); setTimeout(() => { setK(k + 1); setStep(1); setSz(''); setPrice(''); setChosen(null); }, 1500); } else setPrice('');
          }}>✓</button>
        </div>
      )}
    </div>
  );
}

function Returns() {
  const { p, set, answer } = useGame();
  const [item, setItem] = useState<Item | null>(null);
  const [res, setRes] = useState<string | null>(null);
  const bought = CLOTHES.filter((c) => p.owned.includes(c.id) && c.price > 0 && !['top-rosa', 'falda-lila', 'botas-blancas', 'vaqueros', 'zapatillas'].includes(c.id));
  const opts = [
    { es: 'Hola, quería devolver esto. Me queda pequeño. Aquí tiene el ticket.', ok: true },
    { es: 'Dame dinero ahora.', ok: false, hy: 'Անքաղաքավարի է։' },
    { es: 'Quería comprar una sopa.', ok: false, hy: 'Կապ չունի վերադարձի հետ։' },
  ];
  if (!item) return (
    <div className="card space-y-2">
      <Es as="p" text="¿Qué prenda quieres devolver? Te devolvemos la mitad de su precio." hy="Ո՞ր իրն ես ուզում վերադարձնել։ Կվերադարձնենք գնի կեսը։" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{bought.map((c) => <button key={c.id} className="rounded-2xl bg-white/80 p-2 text-sm" onClick={() => setItem(c)}><div className="h-8 rounded" style={{ background: c.color }} />{c.es}</button>)}</div>
      {bought.length === 0 && <p className="hy text-sm">Գնված իրեր դեռ չկան։</p>}
    </div>
  );
  return (
    <div className="card mx-auto max-w-lg space-y-2">
      <div className="flex gap-2"><span className="text-4xl">🧑‍💼</span><Es as="div" className="rounded-2xl bg-rosa-50 p-3" text="Buenas tardes, ¿en qué puedo ayudarle?" hy="Բարի օր, ինչո՞վ կարող եմ օգնել։" /></div>
      {opts.map((o) => <div key={o.es} role="button" className={`opt ${res === o.es ? (o.ok ? 'opt-ok' : 'opt-bad') : ''}`} onClick={() => {
        setRes(o.es); answer('compras', o.ok, o.ok ? undefined : { prompt: 'Devolver una prenda', given: o.es, correct: opts[0].es, note: o.hy });
        if (o.ok) { const back = Math.floor(item.price / 2); set((q) => ({ ...q, coins: q.coins + back, owned: q.owned.filter((x) => x !== item.id), outfit: Object.values(q.outfit).includes(item.id) ? { ...q.outfit, [item.slot]: CLOTHES.find((c) => c.slot === item.slot && q.owned.includes(c.id) && c.id !== item.id)!.id } : q.outfit })); sfx.coin(); speak(`Muy bien. Le devolvemos ${back} monedas.`); setTimeout(() => { setItem(null); setRes(null); }, 1800); }
      }}><Es text={o.es} tools={false} /></div>)}
    </div>
  );
}

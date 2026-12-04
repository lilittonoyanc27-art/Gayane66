import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Confetti, pick, Progress, Tabs } from '../components/ui';
import { Es } from '../components/Translate';
import { useGame } from '../core/store';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

interface Dish { id: string; es: string; hy: string; icon: string; price: number; has: string[]; veg: boolean }
const MENU: Dish[] = [
  { id: 'gazpacho', es: 'gazpacho', hy: 'գասպաչո', icon: '🍅', price: 5, has: ['tomate', 'pepino', 'ajo'], veg: true },
  { id: 'ensalada', es: 'ensalada mixta', hy: 'խառը աղցան', icon: '🥗', price: 6, has: ['lechuga', 'tomate', 'queso'], veg: true },
  { id: 'sopa', es: 'sopa de pollo', hy: 'հավով ապուր', icon: '🍲', price: 6, has: ['pollo', 'zanahoria'], veg: false },
  { id: 'pasta', es: 'pasta con verduras', hy: 'մակարոն բանջարեղենով', icon: '🍝', price: 9, has: ['queso', 'tomate', 'pimiento'], veg: true },
  { id: 'paella', es: 'paella de marisco', hy: 'ծովամթերքով պաելյա', icon: '🥘', price: 14, has: ['gambas', 'arroz'], veg: false },
  { id: 'tortilla', es: 'tortilla española', hy: 'իսպանական ձվածեղ', icon: '🍳', price: 7, has: ['huevo', 'patata', 'cebolla'], veg: true },
  { id: 'pollo', es: 'pollo asado con patatas', hy: 'տապակած հավ կարտոֆիլով', icon: '🍗', price: 12, has: ['pollo', 'patata'], veg: false },
  { id: 'pescado', es: 'pescado a la plancha', hy: 'գրիլ արված ձուկ', icon: '🐟', price: 13, has: ['pescado', 'limón'], veg: false },
  { id: 'flan', es: 'flan', hy: 'ֆլան', icon: '🍮', price: 4, has: ['huevo', 'leche'], veg: true },
  { id: 'tarta', es: 'tarta de chocolate', hy: 'շոկոլադե տորթ', icon: '🍰', price: 5, has: ['chocolate', 'harina', 'huevo'], veg: true },
  { id: 'zumo', es: 'zumo de naranja', hy: 'նարնջի հյութ', icon: '🧃', price: 3, has: ['naranja'], veg: true },
  { id: 'agua', es: 'agua mineral', hy: 'հանքային ջուր', icon: '💧', price: 2, has: [], veg: true },
];
const ING_HY: Record<string, string> = { tomate: 'լոլիկ', pepino: 'վարունգ', ajo: 'սխտոր', lechuga: 'հազար', queso: 'պանիր', pollo: 'հավ', zanahoria: 'գազար', pimiento: 'բիբար', gambas: 'ծովախեցգետին', arroz: 'բրինձ', huevo: 'ձու', patata: 'կարտոֆիլ', cebolla: 'սոխ', pescado: 'ձուկ', 'limón': 'կիտրոն', leche: 'կաթ', chocolate: 'շոկոլադ', harina: 'ալյուր', naranja: 'նարինջ' };

const CUSTOMERS = ['👩', '👨', '👵', '👴', '👩‍🦰', '🧔', '👱‍♀️', '🧑‍🦱'];
const NAMES = ['la señora García', 'el señor López', 'doña Carmen', 'don Pedro', 'Marta', 'Javier', 'Elena', 'Andrés'];

type Phase = 'greet' | 'order' | 'question' | 'serve' | 'event' | 'bill' | 'bye';
interface Customer { icon: string; name: string; order: Dish[]; mood: number; askAbout: Dish; askIng: string; mixUp: boolean; event: 'frio' | 'alergia' | 'reserva' | null }

function newCustomer(): Customer {
  const i = Math.floor(Math.random() * CUSTOMERS.length);
  const mains = MENU.filter((d) => !['zumo', 'agua', 'flan', 'tarta'].includes(d.id));
  const order = [pick(mains), pick(MENU.filter((d) => ['zumo', 'agua'].includes(d.id)))];
  if (Math.random() < 0.5) order.push(pick(MENU.filter((d) => ['flan', 'tarta'].includes(d.id))));
  const askAbout = pick(MENU.filter((d) => d.has.length > 0));
  const allIngs = [...new Set(MENU.flatMap((d) => d.has))];
  const askIng = Math.random() < 0.5 && askAbout.has.length ? pick(askAbout.has) : pick(allIngs);
  const r = Math.random();
  return { icon: CUSTOMERS[i], name: NAMES[i], order, mood: 3, askAbout, askIng, mixUp: Math.random() < 0.35, event: r < 0.2 ? 'frio' : r < 0.35 ? 'alergia' : r < 0.5 ? 'reserva' : null };
}

const hash = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; };
const art = (d: Dish) => (['gazpacho', 'pollo', 'pescado', 'flan', 'zumo', 'agua'].includes(d.id) ? 'el' : 'la');
const list = (ds: Dish[]) => ds.map((d) => d.es).join(', ').replace(/, ([^,]*)$/, ' y $1');

export default function Restaurant() {
  const [tab, setTab] = useState<'camarera' | 'reservas'>('camarera');
  return (
    <Screen title="Restaurante El Sol" hy="«Արև» ռեստորան" icon="🍽️">
      <div className="space-y-3">
        <Tabs value={tab} onChange={setTab} items={[{ id: 'camarera', label: '🧑‍🍳 Camarera · Մատուցողուհի' }, { id: 'reservas', label: '📞 Gerente: reservas · Ամրագրումներ' }]} />
        {tab === 'camarera' ? <Waiter /> : <Reservations />}
      </div>
    </Screen>
  );
}

function Waiter() {
  const { answer, reward, gamePlayed, track } = useGame();
  const [served, setServed] = useState(0);
  const [tips, setTips] = useState(0);
  const [c, setC] = useState<Customer>(newCustomer);
  const [phase, setPhase] = useState<Phase>('greet');
  const [picked, setPicked] = useState<string[]>([]);
  const [bill, setBill] = useState('');
  const [msg, setMsg] = useState<{ es: string; hy: string } | null>(null);
  const [plates, setPlates] = useState<Dish[]>([]);
  const [returned, setReturned] = useState(false);
  const GOAL = 5;

  const say = (es: string, hy: string) => { setMsg({ es, hy }); speak(es); };
  const bad = (prompt: string, given: string, correct: string, note?: string) => { answer('restaurante', false, { prompt, given, correct, note }); setC((x) => ({ ...x, mood: Math.max(0, x.mood - 1) })); };

  useEffect(() => {
    if (phase === 'greet') say(`Buenas tardes. Una mesa para uno, por favor.`, 'Բարի օր։ Սեղան մեկ հոգու համար, խնդրում եմ։');
    if (phase === 'order') say(`Para mí, ${list(c.order)}, por favor.`, `Ինձ համար՝ ${c.order.map((d) => d.hy).join(', ')}, խնդրում եմ։`);
    if (phase === 'question') say(`Una pregunta: ¿${art(c.askAbout)} ${c.askAbout.es} lleva ${c.askIng}?`, `Մի հարց՝ «${c.askAbout.hy}»-ի մեջ ${ING_HY[c.askIng] ?? c.askIng} կա՞։`);
    if (phase === 'serve') {
      const correct = [...c.order];
      if (c.mixUp) { const wrong = pick(MENU.filter((d) => !c.order.includes(d))); correct[0] = wrong; }
      setPlates(correct); setReturned(false);
      say('¡Pedido listo en cocina!', 'Պատվերը պատրաստ է խոհանոցում։');
    }
    if (phase === 'event') {
      if (c.event === 'frio') say('Perdone, la sopa... bueno, el plato está frío.', 'Ներեցեք, ուտեստը սառն է։');
      if (c.event === 'alergia') say('¡Ay! Soy alérgica al queso. ¿Este plato lleva queso?', 'Վա՜յ։ Ալերգիա ունեմ պանրից։ Այս ուտեստում պանիր կա՞։');
      if (c.event === 'reserva') say('Por cierto, ¿puedo reservar una mesa para el sábado?', 'Ի դեպ, կարո՞ղ եմ սեղան ամրագրել շաբաթ օրվա համար։');
    }
    if (phase === 'bill') say('¿Me trae la cuenta, por favor?', 'Կբերե՞ք հաշիվը, խնդրում եմ։');
  }, [phase, c]);

  const total = c.order.reduce((a, d) => a + d.price, 0);

  const next = () => {
    const tip = c.mood;
    setTips((t) => t + tip);
    reward(10 + tip * 3, tip);
    const s = served + 1;
    setServed(s);
    if (s >= GOAL) { gamePlayed('restaurante', tips + tip); track('shop'); }
    setC(newCustomer()); setPhase('greet'); setPicked([]); setBill(''); setMsg(null);
  };

  const choice = (opts: { es: string; ok: boolean; hy?: string }[], onOk: () => void, prompt: string) => (
    <div className="grid gap-2">
      {[...opts].sort((a, b) => hash(a.es + c.name) - hash(b.es + c.name)).map((o) => (
        <div key={o.es} role="button" className="opt" onClick={() => {
          if (o.ok) { sfx.ok(); answer('restaurante', true); onOk(); }
          else bad(prompt, o.es, opts.find((x) => x.ok)!.es, o.hy);
        }}><Es text={o.es} tools={false} /></div>
      ))}
    </div>
  );

  if (served >= GOAL) {
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <Confetti run />
        <div className="text-6xl">🏆</div>
        <Es as="h2" className="text-2xl font-bold" text="¡Turno terminado! Eres una camarera excelente." hy="Հերթափոխն ավարտվեց։ Դու հիանալի մատուցողուհի ես։" />
        <div className="text-xl">💰 Propinas: {tips} 🪙</div>
        <button className="btn-primary w-full" onClick={() => { setServed(0); setTips(0); }}>🔄 Otro turno</button>
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-b from-amber-50 to-rosa-100 p-4 shadow-xl">
          <div className="flex items-center justify-between text-sm"><span>Cliente {served + 1}/{GOAL}</span><span>Humor: {'😊'.repeat(c.mood)}{'😐'.repeat(3 - c.mood)}</span><span>💰 {tips}</span></div>
          <div className="mt-2 flex items-end gap-4">
            <motion.div key={c.name} initial={{ x: -100 }} animate={{ x: 0 }} className="text-center"><div className="text-7xl">{c.icon}</div><div className="text-sm font-semibold">{c.name}</div></motion.div>
            {msg && <motion.div key={msg.es} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-6 flex-1 rounded-3xl rounded-bl-none bg-white p-3 shadow"><Es as="div" text={msg.es} hy={msg.hy} className="text-lg" /></motion.div>}
          </div>
          <div className="mt-2 text-6xl">🪑🍽️🪑</div>
        </div>

        <div className="card space-y-3">
          {phase === 'greet' && (<><p className="hy text-sm text-lila-500">Ողջունիր հաճախորդին և ուղեկցիր սեղանի մոտ։</p>{choice([
            { es: '¡Buenas tardes! Por aquí, por favor. Aquí tiene la carta.', ok: true },
            { es: '¡Adiós! Hasta mañana.', ok: false, hy: 'Սա հրաժեշտ է, ոչ թե ողջույն։' },
            { es: 'Sí, la cuenta son veinte euros.', ok: false, hy: 'Դեռ վաղ է հաշվի մասին խոսել։' },
          ], () => setPhase('order'), 'Saludar al cliente')}</>)}

          {phase === 'order' && (
            <div className="space-y-2">
              <p className="hy text-sm text-lila-500">Լսիր պատվերը և նշիր ճաշացանկում ճիշտ ուտեստները։ <button className="underline" onClick={() => speak(`Para mí, ${list(c.order)}, por favor.`)}>🔊 կրկնել</button></p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MENU.map((d) => (
                  <button key={d.id} onClick={() => setPicked((p) => (p.includes(d.id) ? p.filter((x) => x !== d.id) : [...p, d.id]))} className={`rounded-2xl border-2 p-2 text-left text-sm ${picked.includes(d.id) ? 'border-rosa-400 bg-rosa-50' : 'border-transparent bg-white/70'}`}>
                    <span className="text-2xl">{d.icon}</span> {d.es} <span className="float-right font-bold">{d.price}€</span>
                  </button>
                ))}
              </div>
              <button className="btn-primary w-full" onClick={() => {
                const ok = picked.length === c.order.length && c.order.every((d) => picked.includes(d.id));
                if (ok) { sfx.ok(); answer('restaurante', true); setPhase('question'); }
                else { bad('Pedido: ' + list(c.order), picked.join(', '), list(c.order), 'Ուշադիր լսիր պատվերը։'); say('No, no... He dicho: ' + list(c.order) + '.', 'Ոչ, ոչ... Ես ասացի՝ ' + c.order.map((d) => d.hy).join(', ')); setPicked([]); }
              }}>📝 Anotar pedido · Գրանցել</button>
            </div>
          )}

          {phase === 'question' && (<><p className="hy text-sm text-lila-500">Նայիր ճաշացանկի բաղադրիչներին և պատասխանիր։</p>{choice(
            c.askAbout.has.includes(c.askIng)
              ? [{ es: `Sí, lleva ${c.askIng}, pero podemos prepararlo sin ${c.askIng}.`, ok: true }, { es: `No, no lleva ${c.askIng}.`, ok: false, hy: 'Ստուգիր բաղադրիչները ճաշացանկում։' }, { es: 'No sé. No me importa.', ok: false, hy: 'Անքաղաքավարի պատասխան։' }]
              : [{ es: `No, no lleva ${c.askIng}.`, ok: true }, { es: `Sí, lleva mucho ${c.askIng}.`, ok: false, hy: 'Ստուգիր բաղադրիչները ճաշացանկում։' }, { es: 'No sé. No me importa.', ok: false, hy: 'Անքաղաքավարի պատասխան։' }],
            () => setPhase('serve'), `¿${c.askAbout.es} lleva ${c.askIng}?`)}</>)}

          {phase === 'serve' && (
            <div className="space-y-2">
              <p className="hy text-sm text-lila-500">Ստուգիր խոհանոցից եկած ափսեները։ Եթե կա սխալ ուտեստ, վերադարձրու այն։</p>
              <div className="flex flex-wrap justify-center gap-3">{plates.map((d, i) => <div key={i} className="rounded-2xl bg-white p-3 text-center"><div className="text-4xl">{d.icon}</div><div className="text-sm">{d.es}</div></div>)}</div>
              <div className="grid gap-2 sm:grid-cols-2">
                <button className="btn-primary" onClick={() => {
                  if (c.mixUp && !returned) { bad('Revisar el pedido', 'servir todo', 'devolver el plato equivocado', 'Մեկ ուտեստը պատվիրածը չէր։'); say('¡Esto no es lo que he pedido!', 'Սա այն չէ, ինչ ես պատվիրել եմ։'); setReturned(true); setPlates(c.order); return; }
                  sfx.ding(); answer('restaurante', true); setPhase(c.event ? 'event' : 'bill');
                }}>🛎️ Servir los platos</button>
                <button className="btn-soft" onClick={() => {
                  if (c.mixUp && !returned) { sfx.ok(); answer('restaurante', true); setReturned(true); setPlates(c.order); say('¡Muy bien visto! Gracias.', 'Լավ նկատեցիր։ Շնորհակալություն։'); }
                  else bad('Revisar el pedido', 'devolver', 'servir: el pedido era correcto', 'Պատվերը ճիշտ էր։');
                }}>↩️ «Este plato no es correcto»</button>
              </div>
            </div>
          )}

          {phase === 'event' && c.event === 'frio' && choice([
            { es: 'Lo siento mucho. Ahora mismo se lo cambio por uno caliente.', ok: true },
            { es: 'Pues cómalo frío.', ok: false, hy: 'Շատ անքաղաքավարի է։' },
            { es: '¿Frío? Aquí hace mucho calor.', ok: false, hy: 'Չես լուծում խնդիրը։' },
          ], () => setPhase('bill'), 'Cliente: el plato está frío')}
          {phase === 'event' && c.event === 'alergia' && choice(
            c.order.some((d) => d.has.includes('queso'))
              ? [{ es: 'Sí, lleva queso. Le preparo uno sin queso ahora mismo.', ok: true }, { es: 'No, no lleva nada.', ok: false, hy: 'Ստուգիր ճաշացանկը. ալերգիան վտանգավոր է։' }, { es: 'Un poco de queso no pasa nada.', ok: false, hy: 'Ալերգիայի դեպքում դա վտանգավոր է։' }]
              : [{ es: 'No se preocupe: su pedido no lleva queso.', ok: true }, { es: 'Sí, lleva mucho queso.', ok: false, hy: 'Ստուգիր պատվերի բաղադրիչները։' }, { es: 'No sé, pruébelo.', ok: false, hy: 'Ալերգիայի դեպքում պետք է հստակ իմանալ։' }],
            () => setPhase('bill'), 'Alergia al queso')}
          {phase === 'event' && c.event === 'reserva' && choice([
            { es: 'Claro. ¿Para cuántas personas y a qué hora?', ok: true },
            { es: 'El sábado es domingo.', ok: false, hy: 'Անիմաստ պատասխան։' },
            { es: 'No, nunca reservamos.', ok: false, hy: 'Ռեստորանը կարող է ամրագրել։' },
          ], () => setPhase('bill'), 'Reservar para el sábado')}

          {phase === 'bill' && (
            <div className="space-y-2">
              <p className="hy text-sm text-lila-500">Հաշվիր ընդհանուր գումարը (եվրոյով)։</p>
              <div className="rounded-2xl bg-white p-3 font-mono text-sm">{c.order.map((d) => <div key={d.id} className="flex justify-between"><span>{d.es}</span><span>{d.price} €</span></div>)}<div className="mt-1 border-t pt-1 font-bold">TOTAL: ? €</div></div>
              <div className="flex gap-2">
                <input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2 text-center text-xl" inputMode="numeric" value={bill} onChange={(e) => setBill(e.target.value.replace(/[^\d]/g, ''))} />
                <button className="btn-primary" onClick={() => {
                  if (Number(bill) === total) { sfx.coin(); answer('restaurante', true); setPhase('bye'); say(`Son ${total} euros. Aquí tiene. ¡Muchas gracias, todo estaba delicioso!`, `${total} եվրո է։ Ահա։ Շատ շնորհակալ եմ, ամեն ինչ համեղ էր։`); }
                  else { bad('La cuenta', bill + ' €', total + ' €', 'Գումարիր բոլոր գները։'); setBill(''); }
                }}>💶 Cobrar</button>
              </div>
            </div>
          )}

          {phase === 'bye' && (<><p className="hy text-sm text-lila-500">Հրաժեշտ տուր հաճախորդին։</p>{choice([
            { es: '¡Gracias a usted! Que tenga un buen día.', ok: true },
            { es: '¡Buenos días! ¿Qué desea?', ok: false, hy: 'Սա ողջույն է, ոչ թե հրաժեշտ։' },
            { es: 'Vale.', ok: false, hy: 'Շատ կարճ և անքաղաքավարի։' },
          ], next, 'Despedirse')}</>)}
        </div>
      </div>
      <aside className="card !p-3 self-start">
        <div className="font-bold">📜 La carta · Ճաշացանկ</div>
        {MENU.map((d) => <div key={d.id} className="border-b border-lila-100 py-1 text-sm"><div className="flex justify-between"><span>{d.icon} <Es text={d.es} tools={false} /></span><b>{d.price}€</b></div><div className="text-xs text-lila-500">{d.has.join(', ') || '—'} {d.veg && '🌱'}</div></div>)}
        <Progress value={served} max={GOAL} />
      </aside>
    </div>
  );
}

const RES_CALLS = [
  { es: 'Hola, quería reservar una mesa para cuatro personas el viernes a las nueve.', hy: 'Բարև, ուզում էի սեղան ամրագրել չորս հոգու համար ուրբաթ ժամը իննին։', day: 'viernes', people: 4, hour: '21:00' },
  { es: 'Buenas tardes, ¿tienen mesa para dos el sábado a las ocho y media?', hy: 'Բարի օր, ունե՞ք սեղան երկու հոգու համար շաբաթ ժամը ութն անց կեսին։', day: 'sábado', people: 2, hour: '20:30' },
  { es: 'Hola, somos seis. ¿Podemos ir el domingo a las dos de la tarde?', hy: 'Բարև, մենք վեց հոգի ենք։ Կարո՞ղ ենք գալ կիրակի ցերեկը ժամը երկուսին։', day: 'domingo', people: 6, hour: '14:00' },
  { es: 'Quería una mesa para tres personas el jueves a las diez de la noche.', hy: 'Սեղան էի ուզում երեք հոգու համար հինգշաբթի երեկոյան ժամը տասին։', day: 'jueves', people: 3, hour: '22:00' },
  { es: 'Buenas, una mesa para cinco el sábado a la una y media, por favor.', hy: 'Բարև, սեղան հինգ հոգու համար շաբաթ օրը ժամը մեկն անց կեսին, խնդրում եմ։', day: 'sábado', people: 5, hour: '13:30' },
];

function Reservations() {
  const { answer, reward } = useGame();
  const [i, setI] = useState(0);
  const [day, setDay] = useState('');
  const [people, setPeople] = useState(2);
  const [hour, setHour] = useState('');
  const [res, setRes] = useState<null | boolean>(null);
  const call = RES_CALLS[i % RES_CALLS.length];
  useEffect(() => { speak(call.es); }, [i]);
  return (
    <div className="card mx-auto max-w-xl space-y-3">
      <div className="flex items-center gap-3"><span className="text-5xl">📞</span><div className="flex-1 rounded-2xl bg-white p-3"><Es as="div" text={call.es} hy={call.hy} /></div></div>
      <button className="btn-soft" onClick={() => speak(call.es)}>🔊 Escuchar otra vez</button>
      <div className="grid gap-2 sm:grid-cols-3">
        <select className="rounded-xl border border-lila-200 bg-white p-2" value={day} onChange={(e) => setDay(e.target.value)}>
          <option value="">Día…</option>{['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'].map((d) => <option key={d}>{d}</option>)}
        </select>
        <div className="flex items-center justify-center gap-2 rounded-xl bg-white p-2"><button onClick={() => setPeople(Math.max(1, people - 1))}>−</button><b>{people}</b> 👤<button onClick={() => setPeople(people + 1)}>+</button></div>
        <select className="rounded-xl border border-lila-200 bg-white p-2" value={hour} onChange={(e) => setHour(e.target.value)}>
          <option value="">Hora…</option>{['13:00', '13:30', '14:00', '20:00', '20:30', '21:00', '21:30', '22:00'].map((h) => <option key={h}>{h}</option>)}
        </select>
      </div>
      {res === null ? (
        <button className="btn-primary w-full" onClick={() => {
          const ok = day === call.day && people === call.people && hour === call.hour;
          setRes(ok); answer('restaurante', ok, ok ? undefined : { prompt: call.es, given: `${day} ${people} ${hour}`, correct: `${call.day} ${call.people} ${call.hour}` });
          if (ok) reward(8, 3);
        }}>📒 Guardar la reserva</button>
      ) : (
        <div className="space-y-2">
          <div className={`rounded-2xl p-3 ${res ? 'bg-emerald-50' : 'bg-red-50'}`}>{res ? '✅ ¡Reserva correcta!' : `❌ Correcto: ${call.day}, ${call.people} personas, ${call.hour}`}</div>
          <button className="btn-primary w-full" onClick={() => { setI(i + 1); setRes(null); setDay(''); setHour(''); setPeople(2); }}>📞 Siguiente llamada</button>
        </div>
      )}
    </div>
  );
}

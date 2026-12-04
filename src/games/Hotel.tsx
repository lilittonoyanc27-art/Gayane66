import { useEffect, useMemo, useState } from 'react';
import { Screen, GameCard, Confetti, shuffle, pick, Explain, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { DialogPlayer } from './Conversation';
import { DIALOGS } from '../data/dialogs';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

interface Room { n: number; type: 'individual' | 'doble' | 'suite'; view: 'mar' | 'ciudad' | 'jardín'; floor: number; bath: 'bañera' | 'ducha'; price: number; pets: boolean; free: boolean }
const TYPE_HY = { individual: 'մեկտեղանոց', doble: 'երկտեղանոց', suite: 'լյուքս' };
const VIEW_HY = { mar: 'դեպի ծով', ciudad: 'դեպի քաղաք', 'jardín': 'դեպի այգի' };
const FLOOR_ES = ['planta baja', 'primer piso', 'segundo piso', 'tercer piso', 'cuarto piso'];

function makeRooms(): Room[] {
  const rooms: Room[] = [];
  for (let f = 0; f < 5; f++) for (let k = 1; k <= 3; k++) {
    const type = pick(['individual', 'doble', 'doble', 'suite'] as const);
    rooms.push({ n: f * 100 + k, type, view: pick(['mar', 'ciudad', 'jardín'] as const), floor: f, bath: pick(['bañera', 'ducha'] as const), price: (type === 'individual' ? 60 : type === 'doble' ? 90 : 160) + f * 5, pets: Math.random() < 0.35, free: Math.random() < 0.75 });
  }
  return rooms;
}

interface Guest { icon: string; es: string; hy: string; test: (r: Room) => boolean; nights: number }
function makeGuest(rooms: Room[]): Guest {
  const free = rooms.filter((r) => r.free);
  const target = pick(free);
  const nights = 1 + Math.floor(Math.random() * 5);
  const parts: { es: string; hy: string; t: (r: Room) => boolean }[] = shuffle([
    { es: `una habitación ${target.type}`, hy: `${TYPE_HY[target.type]} սենյակ`, t: (r: Room) => r.type === target.type },
    { es: `con vistas al ${target.view === 'jardín' ? 'jardín' : target.view === 'mar' ? 'mar' : 'centro de la ciudad'}`, hy: `տեսարանով ${VIEW_HY[target.view]}`, t: (r: Room) => r.view === target.view },
    { es: target.floor === 0 ? 'en la planta baja, porque no me gustan los ascensores' : target.floor >= 3 ? 'en un piso alto' : 'que no esté muy alta', hy: target.floor === 0 ? 'առաջին հարկում' : target.floor >= 3 ? 'բարձր հարկում' : 'ոչ շատ բարձր հարկում', t: (r: Room) => (target.floor === 0 ? r.floor === 0 : target.floor >= 3 ? r.floor >= 3 : r.floor <= 2) },
    { es: `con ${target.bath}`, hy: target.bath === 'bañera' ? 'լոգարանով (վաննա)' : 'ցնցուղով', t: (r: Room) => r.bath === target.bath },
    ...(target.pets ? [{ es: 'donde se admitan perros, viajo con mi perrito', hy: 'որտեղ շներ թույլատրվում են', t: (r: Room) => r.pets }] : []),
  ]).slice(0, 3);
  const g = pick([['👵', 'una señora mayor'], ['👨‍💼', 'un hombre de negocios'], ['👩‍🎤', 'una cantante'], ['👨‍👩‍👧', 'una familia'], ['🧑‍🎓', 'un estudiante']]);
  return { icon: g[0], nights, es: `Buenas tardes. Quería ${parts.map((p) => p.es).join(', ')}, para ${nights === 1 ? 'una noche' : ['', '', 'dos', 'tres', 'cuatro', 'cinco'][nights] + ' noches'}, por favor.`, hy: `Ցանկանում եմ ${parts.map((p) => p.hy).join(', ')}, ${nights} գիշերով։`, test: (r) => r.free && parts.every((p) => p.t(r)) };
}

export default function Hotel({ route }: { route: string[] }) {
  const sub = route[1];
  const hotelDialogs = DIALOGS.filter((d) => d.topic === 'hotel' || d.id.startsWith('hotel'));
  if (sub === 'recepcion') return <Screen title="Trabaja en recepción" hy="Աշխատիր ընդունարանում" icon="🛎️" back="hotel"><Reception /></Screen>;
  if (sub === 'huesped') {
    const d = hotelDialogs.find((x) => x.id === route[2]);
    return (
      <Screen title="Eres huésped" hy="Դու հյուր ես" icon="🧳" back={d ? 'hotel/huesped' : 'hotel'}>
        {d ? <DialogPlayer key={d.id} dialog={d} onExit={() => go('hotel/huesped')} /> : <div className="grid gap-2 sm:grid-cols-2">{hotelDialogs.map((x) => <GameCard key={x.id} icon={x.icon} title={x.es} hy={x.hy} onClick={() => go('hotel/huesped/' + x.id)} />)}</div>}
      </Screen>
    );
  }
  if (sub === 'quejas') return <Screen title="Resuelve problemas" hy="Լուծիր խնդիրները" icon="🔧" back="hotel"><Complaints /></Screen>;
  return (
    <Screen title="Hotel Estrella ★★★★" hy="«Աստղ» հյուրանոց" icon="🏨">
      <div className="space-y-3">
        <div className="rounded-[2rem] bg-gradient-to-r from-amber-100 to-rosa-100 p-6 text-center"><div className="text-6xl">🏨🛎️🔑</div><Es as="p" className="text-lg" text="Hoy trabajas en el hotel más elegante de la ciudad. ¿Recepcionista o huésped?" hy="Այսօր աշխատում ես քաղաքի ամենաէլեգանտ հյուրանոցում։ Ընդունարանի աշխատակի՞ց, թե՞ հյուր։" /></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <GameCard icon="🛎️" title="Recepcionista" hy="Գտիր յուրաքանչյուր հյուրի համար ճիշտ սենյակը և հաշվիր գինը" onClick={() => go('hotel/recepcion')} />
          <GameCard icon="🧳" title="Huésped" hy="Գրանցվիր և լուծիր խնդիրները երկխոսությամբ" onClick={() => go('hotel/huesped')} color="from-cielo-100 to-lila-100" />
          <GameCard icon="🔧" title="Problemas" hy="Ընտրիր ճիշտ լուծումը հյուրի բողոքին" onClick={() => go('hotel/quejas')} color="from-amber-100 to-rosa-100" />
        </div>
      </div>
    </Screen>
  );
}

function Reception() {
  const { answer, reward, gamePlayed, track, teacherMode } = useGame();
  const [rooms, setRooms] = useState(makeRooms);
  const [guest, setGuest] = useState(() => makeGuest(rooms));
  const [sel, setSel] = useState<Room | null>(null);
  const [stage, setStage] = useState<'room' | 'price' | 'next'>('room');
  const [price, setPrice] = useState('');
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; hy: string } | null>(null);
  useEffect(() => { speak(guest.es); }, [guest]);
  const give = () => {
    if (!sel) return;
    const ok = guest.test(sel);
    answer('hotel', ok, ok ? undefined : { prompt: guest.es, given: `habitación ${sel.n}`, correct: rooms.filter(guest.test).map((r) => r.n).join(', ') });
    if (ok) { sfx.ok(); setScore(score + 1); setStage('price'); setMsg(null); speak('¿Cuánto es en total?'); }
    else { sfx.bad(); setMsg({ ok: false, hy: 'Այս սենյակը չի համապատասխանում հյուրի խնդրանքին։ Կրկին կարդա պահանջները։ Հարմար սենյակ(ներ)՝ ' + rooms.filter(guest.test).map((r) => r.n).join(', ') }); setStage('next'); }
  };
  const checkPrice = () => {
    const total = sel!.price * guest.nights;
    const ok = Number(price) === total;
    answer('números', ok, ok ? undefined : { prompt: `${sel!.price} € × ${guest.nights}`, given: price, correct: String(total) });
    if (ok) { sfx.coin(); setScore(score + 1); }
    else sfx.bad();
    setMsg({ ok, hy: `${sel!.price} € × ${guest.nights} գիշեր = ${total} €` });
    setRooms(rooms.map((r) => (r.n === sel!.n ? { ...r, free: false } : r)));
    setStage('next'); speak(ok ? `Son ${total} euros. Aquí tiene su llave. ¡Bienvenido!` : `Perdone, son ${total} euros.`);
  };
  const next = () => {
    if (n + 1 >= 6) { track('answer'); reward(25 + score * 3, 10 + score * 2, score >= 10 ? 2 : 0); gamePlayed('recepcion', score); }
    setN(n + 1); setSel(null); setPrice(''); setStage('room'); setMsg(null);
    const fresh = rooms.filter((r) => r.free).length < 4 ? makeRooms() : rooms;
    setRooms(fresh); setGuest(makeGuest(fresh));
  };
  if (n >= 6) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 9} /><div className="text-5xl">🛎️</div><div className="text-2xl font-bold">{score} / 12</div><button className="btn-primary" onClick={() => { const r = makeRooms(); setRooms(r); setGuest(makeGuest(r)); setN(0); setScore(0); }}>🔄 Otro turno</button></div>;
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr]">
      <div className="card space-y-3">
        <Progress value={n} max={6} />
        <div className="flex items-start gap-3"><span className="text-5xl">{guest.icon}</span><div className="rounded-3xl rounded-tl-none bg-white p-3"><Es text={guest.es} hy={guest.hy} /></div></div>
        <button className="btn-soft" onClick={() => speak(guest.es)}>🔊 Repetir</button>
        {stage === 'room' && <button className="btn-gold w-full" disabled={!sel} onClick={give}>🔑 Dar la habitación {sel?.n}</button>}
        {stage === 'price' && (
          <div className="space-y-2">
            <Es as="p" text={`Habitación ${sel!.n}: ${sel!.price} euros por noche. ¿Cuánto es por ${guest.nights} ${guest.nights === 1 ? 'noche' : 'noches'}?`} hy="Հաշվիր ընդհանուր գինը" />
            <div className="flex gap-2"><input type="number" className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2" value={price} onChange={(e) => setPrice(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && price && checkPrice()} /><span className="self-center">€</span><button className="btn-primary" disabled={!price} onClick={checkPrice}>✔</button></div>
          </div>
        )}
        {msg && <Explain ok={msg.ok} hy={msg.hy} />}
        {stage === 'next' && <button className="btn-primary w-full" onClick={next}>Siguiente huésped →</button>}
      </div>
      <div className="card !p-3">
        <div className="mb-2 font-bold">🗂️ Habitaciones</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {rooms.map((r) => (
            <button key={r.n} disabled={!r.free || stage !== 'room'} onClick={() => setSel(r)} className={`rounded-2xl border-2 p-2 text-left text-xs transition ${!r.free ? 'border-transparent bg-gray-100 opacity-50' : sel?.n === r.n ? 'border-rosa-400 bg-rosa-50' : 'border-lila-200 bg-white hover:border-rosa-300'}`}>
              <div className="flex justify-between text-sm font-bold"><span>🚪 {r.n}</span><span>{r.price}€</span></div>
              <div>{r.type === 'individual' ? '🛏️' : r.type === 'doble' ? '🛏️🛏️' : '👑'} {r.type}</div>
              <div>{r.view === 'mar' ? '🌊' : r.view === 'ciudad' ? '🏙️' : '🌳'} vistas al {r.view}</div>
              <div>🛗 {FLOOR_ES[r.floor]}</div>
              <div>{r.bath === 'bañera' ? '🛁' : '🚿'} {r.bath} {r.pets && '· 🐕'}</div>
              {!r.free && <div className="font-bold text-red-500">ocupada</div>}
              {teacherMode && r.free && guest.test(r) && <div>👩‍🏫✓</div>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const COMPLAINTS = [
  { es: 'El aire acondicionado hace mucho ruido y no puedo dormir.', hy: 'Օդորակիչը շատ աղմուկ է անում, և չեմ կարողանում քնել։', ok: 'Lo siento mucho. Le cambiamos a una habitación más tranquila ahora mismo.', bad: ['¿Y qué quiere que haga yo?', 'Duerma en el pasillo, es más fresco.'] },
  { es: 'He perdido la llave de mi habitación.', hy: 'Կորցրել եմ սենյակիս բանալին։', ok: 'No se preocupe. ¿Me dice su nombre y le hago una tarjeta nueva?', bad: ['Pues tiene que comprar una puerta nueva.', 'Las llaves no existen.'] },
  { es: 'En mi reserva pone vistas al mar, pero mi ventana da al aparcamiento.', hy: 'Ամրագրման մեջ գրված է տեսարան դեպի ծով, բայց պատուհանս նայում է կայանատեղիին։', ok: 'Disculpe el error. Tenemos una habitación con vistas al mar en el cuarto piso.', bad: ['El aparcamiento también es bonito.', 'El mar está muy lejos hoy.'] },
  { es: '¿Podrían despertarme mañana a las seis? Tengo un vuelo temprano.', hy: 'Կարո՞ղ եք վաղը ժամը վեցին արթնացնել ինձ։ Վաղ թռիչք ունեմ։', ok: 'Por supuesto. Le llamamos a las seis en punto. ¿Le preparamos también un desayuno para llevar?', bad: ['No, a las seis dormimos.', 'Mejor no vaya al aeropuerto.'] },
  { es: 'El wifi no funciona en mi habitación.', hy: 'Սենյակումս wifi-ն չի աշխատում։', ok: 'Lo siento. Voy a reiniciar el router. Mientras tanto, puede usar el wifi del salón.', bad: ['El wifi es malo para la salud.', 'Lea un libro, es mejor.'] },
  { es: 'Mi hija tiene alergia a los frutos secos. ¿El desayuno tiene opciones sin frutos secos?', hy: 'Աղջիկս ալերգիա ունի ընկույզների նկատմամբ։ Նախաճաշին առանց ընկույզի տարբերակներ կա՞ն։', ok: 'Sí, claro. Avisamos a la cocina y le preparamos un desayuno especial.', bad: ['Que coma solo frutos secos.', 'No sé qué es una alergia.'] },
  { es: 'Hay una fiesta en la habitación de al lado y son las dos de la mañana.', hy: 'Կողքի սենյակում երեկույթ է, իսկ արդեն գիշերվա երկուսն է։', ok: 'Perdone las molestias. Ahora mismo subo a hablar con ellos.', bad: ['¿Por qué no va usted a la fiesta?', 'Las fiestas están incluidas en el precio.'] },
  { es: '¿Puedo dejar mi maleta aquí después de dejar la habitación?', hy: 'Կարո՞ղ եմ ճամպրուկս թողնել այստեղ սենյակը ազատելուց հետո։', ok: 'Sí, por supuesto. Se la guardamos en la consigna hasta la hora que necesite.', bad: ['No, tiene que llevarla a la playa.', 'Las maletas no pueden entrar en el hotel.'] },
];

function Complaints() {
  const { answer, reward, gamePlayed } = useGame();
  const list = useMemo(() => shuffle(COMPLAINTS), []);
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [chosen, setChosen] = useState<string | null>(null);
  const c = list[i];
  const opts = useMemo(() => (c ? shuffle([c.ok, ...c.bad]) : []), [i]);
  useEffect(() => { if (c) speak(c.es); }, [i]);
  if (!c) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 7} /><div className="text-5xl">🔧</div><div className="text-2xl font-bold">{score} / {list.length}</div><button className="btn-primary" onClick={() => { setI(0); setScore(0); }}>🔄 Otra vez</button></div>;
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === c.ok; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('hotel', ok, ok ? undefined : { prompt: c.es, given: o, correct: c.ok }); };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={i} max={list.length} />
      <div className="flex items-start gap-3"><span className="text-5xl">😟</span><div className="rounded-3xl rounded-tl-none bg-white p-3"><Es text={c.es} hy={c.hy} /></div></div>
      {opts.map((o) => <div key={o} role="button" onClick={() => choose(o)} className={`opt ${chosen ? (o === c.ok ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}><Es text={o} tools={false} /></div>)}
      {chosen && <><Explain ok={chosen === c.ok} correct={c.ok} hy="Հյուրանոցում միշտ ներողություն ենք խնդրում (Lo siento / Disculpe) և առաջարկում ենք լուծում։" /><button className="btn-primary w-full" onClick={() => { setChosen(null); if (i + 1 >= list.length) { reward(20 + score * 3, 8 + score, score >= 7 ? 1 : 0); gamePlayed('quejas', score); } setI(i + 1); }}>Siguiente →</button></>}
    </div>
  );
}

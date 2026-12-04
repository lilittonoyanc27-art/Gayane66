import { useEffect, useMemo, useState } from 'react';
import { Screen, GameCard, Confetti, shuffle, pick, Explain, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { TextPlayer } from '../components/TextPlayer';
import { TEXTS, type Text } from '../data/texts';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

const DEST = [['Madrid', 'Մադրիդ'], ['Barcelona', 'Բարսելոնա'], ['Sevilla', 'Սևիլիա'], ['Valencia', 'Վալենսիա'], ['Málaga', 'Մալագա'], ['Buenos Aires', 'Բուենոս Այրես'], ['Ciudad de México', 'Մեխիկո'], ['Bogotá', 'Բոգոտա'], ['París', 'Փարիզ'], ['Ereván', 'Երևան']];
const NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés'];
const STATUS = [
  { es: 'está embarcando por la puerta', hy: 'նստեցում է կատարում դարպասից', board: 'Embarcando' },
  { es: 'tiene un retraso de treinta minutos. Embarque por la puerta', hy: 'ուշանում է երեսուն րոպե։ Նստեցումը՝ դարպասից', board: 'Retrasado' },
  { es: 'ha cambiado de puerta. Diríjanse a la puerta', hy: 'փոխել է դարպասը։ Գնացեք դարպաս', board: 'Cambio de puerta' },
  { es: 'está en última llamada en la puerta', hy: 'վերջին կանչն է դարպասում', board: 'Última llamada' },
];
interface Flight { code: string; dest: string; destHy: string; gate: string; hour: number; min: number; st: typeof STATUS[number] }
const mkFlight = (): Flight => { const [dest, destHy] = pick(DEST); return { code: pick(['IB', 'VY', 'UX', 'AR']) + (100 + Math.floor(Math.random() * 899)), dest, destHy, gate: pick(['A', 'B', 'C']) + (1 + Math.floor(Math.random() * 20)), hour: 6 + Math.floor(Math.random() * 17), min: pick([0, 15, 30, 45]), st: pick(STATUS) }; };
const hourEs = (h: number, m: number) => `las ${NUM[h]}${m === 0 ? ' en punto' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : ' y cuarenta y cinco'}`;
const hhmm = (h: number, m: number) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const announce = (f: Flight) => `Atención, por favor. El vuelo ${f.code.slice(0, 2).split('').join(' ')} ${f.code.slice(2)} con destino a ${f.dest}, con salida a ${hourEs(f.hour, f.min)}, ${f.st.es} ${f.gate[0]} ${f.gate.slice(1)}. Gracias.`;

export default function Airport({ route }: { route: string[] }) {
  const [text, setText] = useState<Text | null>(null);
  const sub = route[1];
  if (sub === 'anuncios') return <Screen title="Anuncios por megafonía" hy="Բարձրախոսով հայտարարություններ" icon="📢" back="aeropuerto"><Announcements /></Screen>;
  if (sub === 'panel') return <Screen title="Panel de salidas" hy="Մեկնումների ցուցատախտակ" icon="🛫" back="aeropuerto"><Board /></Screen>;
  if (sub === 'facturar') return <Screen title="Facturación" hy="Գրանցում չվերթին" icon="🧳" back="aeropuerto"><CheckIn /></Screen>;
  if (sub === 'escenas') return (
    <Screen title="Escenas del aeropuerto" hy="Տեսարաններ օդանավակայանից" icon="🎧" back="aeropuerto">
      {text ? <TextPlayer key={text.id} text={text} mode="listen" onDone={() => setText(null)} /> : (
        <div className="grid gap-2 sm:grid-cols-2">{TEXTS.filter((t) => t.type === 'aeropuerto' || t.id === 'tel3').map((t) => <GameCard key={t.id} icon="🎧" title={t.es} hy={`${t.hy} · ${t.level}`} onClick={() => setText(t)} />)}</div>
      )}
    </Screen>
  );
  return (
    <Screen title="Aeropuerto Internacional" hy="Միջազգային օդանավակայան" icon="✈️">
      <div className="space-y-3">
        <div className="rounded-[2rem] bg-gradient-to-r from-cielo-200 to-white p-6 text-center"><div className="text-6xl">🛫☁️🧳</div><Es as="p" className="text-lg" text="Bienvenida al aeropuerto. Escucha los anuncios con atención para no perder tu vuelo." hy="Բարի գալուստ օդանավակայան։ Ուշադիր լսիր հայտարարությունները, որպեսզի չուշանաս չվերթից։" /></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GameCard icon="📢" title="Anuncios" hy="Լսիր և պատասխանիր՝ դարպաս, ժամ, ուղղություն" onClick={() => go('aeropuerto/anuncios')} />
          <GameCard icon="🛫" title="Panel de salidas" hy="Կարդա ցուցատախտակը" onClick={() => go('aeropuerto/panel')} color="from-cielo-100 to-lila-100" />
          <GameCard icon="🧳" title="Facturación" hy="Անցիր գրանցումը, դասավորիր ճամպրուկը" onClick={() => go('aeropuerto/facturar')} color="from-amber-100 to-rosa-100" />
          <GameCard icon="🎧" title="Escenas" hy="Երկխոսություններ և հայտարարություններ" onClick={() => go('aeropuerto/escenas')} color="from-emerald-100 to-cielo-100" />
        </div>
      </div>
    </Screen>
  );
}

function Announcements() {
  const { p, answer, reward, track, gamePlayed } = useGame();
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [f, setF] = useState(mkFlight);
  const [shown, setShown] = useState(false);
  const qs = useMemo(() => {
    const others = Array.from({ length: 6 }, mkFlight);
    return shuffle([
      { q: '¿Adónde va el vuelo?', a: f.dest, opts: shuffle([f.dest, ...[...new Set(others.map((o) => o.dest).filter((d) => d !== f.dest))].slice(0, 3)]) },
      { q: '¿Cuál es la puerta?', a: f.gate, opts: shuffle([f.gate, ...[...new Set(others.map((o) => o.gate).filter((d) => d !== f.gate))].slice(0, 3)]) },
      { q: '¿A qué hora sale?', a: hhmm(f.hour, f.min), opts: shuffle([hhmm(f.hour, f.min), hhmm(f.hour, (f.min + 15) % 60), hhmm((f.hour + 1) % 24, f.min), hhmm(f.hour > 12 ? f.hour - 12 : f.hour + 12, f.min)]) },
      { q: '¿Qué pasa con el vuelo?', a: f.st.board, opts: shuffle(STATUS.map((s) => s.board)) },
    ]).slice(0, 2);
  }, [f]);
  const [qi, setQi] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => { setTimeout(() => speak(announce(f), { rate: p.settings.rate }), 300); }, [f]);
  if (n >= 6) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 10} /><div className="text-5xl">📢</div><div className="text-2xl font-bold">{score} / 12</div><button className="btn-primary" onClick={() => { setN(0); setScore(0); setF(mkFlight()); }}>🔄 Otra vez</button></div>;
  const q = qs[qi];
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === q.a; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('audicion', ok, ok ? undefined : { prompt: announce(f), given: o, correct: q.a }); };
  const next = () => {
    setChosen(null);
    if (qi === 0) { setQi(1); return; }
    setQi(0); setShown(false);
    if (n + 1 >= 6) { track('listen'); reward(20 + score * 2, 10 + score, score >= 11 ? 2 : 0); gamePlayed('anuncios', score); }
    setN(n + 1); setF(mkFlight());
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={n} max={6} />
      <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => speak(announce(f), { rate: p.settings.rate })}>🔊 Repetir anuncio</button><button className="btn-soft" onClick={() => speak(announce(f), { rate: 0.65 })}>🐢 Despacio</button><button className="btn-soft" onClick={() => setShown(!shown)}>💬 {shown ? 'Ocultar' : 'Ver'} texto</button></div>
      {shown && <div className="rounded-2xl bg-white p-3"><Es text={announce(f)} /></div>}
      <Es as="h3" className="text-xl font-bold" text={q.q} />
      <div className="grid grid-cols-2 gap-2">{q.opts.map((o) => <button key={o} onClick={() => choose(o)} className={`opt !justify-center ${chosen ? (o === q.a ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}>{o}</button>)}</div>
      {chosen && <><Explain ok={chosen === q.a} correct={q.a} hy={`${f.code} չվերթը դեպի ${f.destHy}, ժամը ${hhmm(f.hour, f.min)}, ${f.st.hy} ${f.gate}։`} /><button className="btn-primary w-full" onClick={next}>Siguiente →</button></>}
    </div>
  );
}

function mkBoard(): Flight[] {
  const ds = new Set<string>(), ts = new Set<string>();
  return Array.from({ length: 30 }, mkFlight).filter((x) => { const t = hhmm(x.hour, x.min); if (ds.has(x.dest) || ts.has(t)) return false; ds.add(x.dest); ts.add(t); return true; }).slice(0, 7).sort((a, b) => a.hour * 60 + a.min - b.hour * 60 - b.min);
}

function Board() {
  const { answer, reward, gamePlayed } = useGame();
  const [flights, setFlights] = useState(mkBoard);
  const mkQ = (fl: Flight[] = flights) => {
    const flights = fl; const f = pick(flights);
    return pick([
      { q: `¿A qué puerta tienes que ir si vuelas a ${f.dest}?`, hy: `Ո՞ր դարպաս պետք է գնաս, եթե թռչում ես ${f.destHy}։`, a: f.gate, opts: shuffle([...new Set(flights.map((x) => x.gate))]).filter((g) => g !== f.gate).slice(0, 3).concat(f.gate) },
      { q: `¿A qué hora sale el vuelo ${f.code}?`, hy: `Ժամը քանիսի՞ն է մեկնում ${f.code} չվերթը։`, a: hhmm(f.hour, f.min), opts: shuffle(flights.map((x) => hhmm(x.hour, x.min)).filter((h) => h !== hhmm(f.hour, f.min))).slice(0, 3).concat(hhmm(f.hour, f.min)) },
      { q: `¿Adónde va el vuelo que sale a ${hourEs(f.hour, f.min)}?`, hy: `Ո՞ւր է թռչում ժամը ${hhmm(f.hour, f.min)}-ին մեկնող չվերթը։`, a: f.dest, opts: shuffle(flights.map((x) => x.dest).filter((d) => d !== f.dest)).slice(0, 3).concat(f.dest) },
      { q: `¿Qué vuelo tiene ${f.st.board === 'Retrasado' ? 'retraso' : f.st.board === 'Embarcando' ? 'el embarque abierto' : f.st.board === 'Última llamada' ? 'la última llamada' : 'un cambio de puerta'}?`, hy: 'Ո՞ր չվերթն ունի այս կարգավիճակը։', a: f.code, opts: shuffle(flights.filter((x) => x.st.board !== f.st.board).map((x) => x.code)).slice(0, 3).concat(f.code) },
    ]);
  };
  const [q, setQ] = useState(() => mkQ());
  const opts = useMemo(() => shuffle(q.opts), [q]);
  const [n, setN] = useState(0); const [score, setScore] = useState(0); const [chosen, setChosen] = useState<string | null>(null);
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === q.a; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('lectura', ok, ok ? undefined : { prompt: q.q, given: o, correct: q.a }); };
  const next = () => { setChosen(null); if (n + 1 >= 8) { reward(15 + score * 2, 6 + score, score === 8 ? 1 : 0); gamePlayed('panel', score); } setN(n + 1); setQ(mkQ()); };
  return (
    <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
      <div className="overflow-hidden rounded-3xl bg-[#111827] p-3 font-mono text-sm text-amber-300 shadow-xl">
        <div className="mb-2 grid grid-cols-[60px_1fr_60px_60px_1fr] gap-2 border-b border-amber-300/30 pb-1 text-xs text-amber-100"><span>HORA</span><span>DESTINO</span><span>VUELO</span><span>PUERTA</span><span>ESTADO</span></div>
        {flights.map((f) => <div key={f.code} className="grid grid-cols-[60px_1fr_60px_60px_1fr] gap-2 py-0.5"><span>{hhmm(f.hour, f.min)}</span><span className="truncate">{f.dest.toUpperCase()}</span><span>{f.code}</span><span>{f.gate}</span><span className={f.st.board === 'Retrasado' ? 'text-red-400' : f.st.board === 'Última llamada' ? 'animate-pulse text-rose-300' : ''}>{f.st.board}</span></div>)}
      </div>
      {n >= 8 ? <div className="card space-y-2 text-center"><Confetti run={score >= 7} /><div className="text-2xl font-bold">{score} / 8</div><button className="btn-primary" onClick={() => { const b = mkBoard(); setFlights(b); setQ(mkQ(b)); setN(0); setScore(0); }}>🔄 Nuevo panel</button></div> : (
        <div className="card space-y-2">
          <Progress value={n} max={8} />
          <Es as="h3" className="text-lg font-bold" text={q.q} hy={q.hy} />
          <div className="grid grid-cols-2 gap-2">{opts.map((o) => <button key={o} onClick={() => choose(o)} className={`opt !justify-center ${chosen ? (o === q.a ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}>{o}</button>)}</div>
          {chosen && <button className="btn-primary w-full" onClick={next}>Siguiente →</button>}
        </div>
      )}
    </div>
  );
}

const CHECKIN = [
  { npc: 'Buenos días. ¿Me deja su pasaporte y su tarjeta de embarque, por favor?', hy: 'Բարի լույս։ Ձեր անձնագիրը և նստեցման քարտը, խնդրում եմ։', ok: 'Claro, aquí los tiene.', bad: ['Sí, tengo un pasaporte azul en casa.', 'No, gracias, no tengo hambre.'], why: '«Aquí los tiene» = ահա, խնդրեմ (քաղաքավարի)։' },
  { npc: '¿Cuántas maletas va a facturar?', hy: 'Քանի՞ ճամպրուկ եք հանձնելու։', ok: 'Solo una. Y llevo una mochila de mano.', bad: ['Facturo a las nueve.', 'Mi maleta es muy simpática.'], why: 'Facturar = ուղեբեռը հանձնել։ Equipaje de mano = ձեռքի ուղեբեռ։' },
  { npc: 'Su maleta pesa veinticinco kilos. El máximo son veintitrés.', hy: 'Ձեր ճամպրուկը կշռում է 25 կգ։ Առավելագույնը 23 է։', ok: 'Vaya. ¿Puedo sacar algunas cosas y ponerlas en la mochila?', bad: ['Perfecto, pues pongo más cosas.', 'No pasa nada, mi maleta es ligera.'], why: 'Ճամպրուկը ծանր է, ուրեմն պետք է ինչ-որ բան հանել (sacar)։' },
  { npc: '¿Prefiere ventanilla o pasillo?', hy: 'Նախընտրում եք պատուհանի՞ մոտ, թե՞ միջանցքի։', ok: 'Ventanilla, por favor. Me encanta ver las nubes.', bad: ['Prefiero la cocina.', 'Pasillo, porque quiero dormir en el suelo.'], why: 'Ventanilla = պատուհանի մոտ, pasillo = միջանցքի կողմ։' },
  { npc: '¿Lleva líquidos de más de cien mililitros en el equipaje de mano?', hy: 'Ձեռքի ուղեբեռում 100 մլ-ից ավելի հեղուկներ կա՞ն։', ok: 'No, solo una botella pequeña de agua vacía.', bad: ['Sí, llevo una piscina.', 'No sé, soy una maleta.'], why: 'Ձեռքի ուղեբեռում կարելի է տանել միայն փոքր հեղուկներ։' },
  { npc: 'Muy bien. Su puerta es la B12 y el embarque empieza a las diez y cuarto. ¡Buen viaje!', hy: 'Շատ լավ։ Ձեր դարպասը B12-ն է, նստեցումը սկսվում է 10:15-ին։ Բարի ճանապարհ։', ok: 'Muchas gracias. ¿Por dónde se va a la puerta B12?', bad: ['¿Qué es una puerta?', 'Gracias, voy a la playa ahora.'], why: '«¿Por dónde se va a…?» = ինչպե՞ս գնալ դեպի…' },
];
const PACK = [
  { es: 'el pasaporte', icon: '🛂', hand: true }, { es: 'el móvil', icon: '📱', hand: true }, { es: 'el cargador', icon: '🔌', hand: true }, { es: 'los auriculares', icon: '🎧', hand: true },
  { es: 'el abrigo', icon: '🧥', hand: false }, { es: 'el champú grande', icon: '🧴', hand: false }, { es: 'los zapatos de baile', icon: '👠', hand: false }, { es: 'el vestido', icon: '👗', hand: false },
  { es: 'el libro', icon: '📕', hand: true }, { es: 'las tijeras', icon: '✂️', hand: false }, { es: 'el pijama', icon: '🩱', hand: false }, { es: 'la cartera', icon: '👛', hand: true },
];

function CheckIn() {
  const { answer, reward, track, gamePlayed } = useGame();
  const [stage, setStage] = useState<'talk' | 'pack' | 'done'>('talk');
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const step = CHECKIN[i];
  const opts = useMemo(() => shuffle([step.ok, ...step.bad]), [i]);
  useEffect(() => { if (stage === 'talk') speak(step.npc); }, [i, stage]);
  const [placed, setPlaced] = useState<Record<string, 'hand' | 'bag'>>({});
  const [checked, setChecked] = useState(false);
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === step.ok; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('dialogos', ok, ok ? undefined : { prompt: step.npc, given: o, correct: step.ok }); };
  if (stage === 'talk') return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={i} max={CHECKIN.length} />
      <div className="flex items-start gap-3"><span className="text-5xl">👩‍✈️</span><div className="rounded-3xl rounded-tl-none bg-white p-3"><Es text={step.npc} hy={step.hy} /></div></div>
      {opts.map((o) => <div key={o} role="button" onClick={() => choose(o)} className={`opt ${chosen ? (o === step.ok ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}><Es text={o} tools={false} /></div>)}
      {chosen && <><Explain ok={chosen === step.ok} correct={step.ok} hy={step.why} /><button className="btn-primary w-full" onClick={() => { setChosen(null); if (i + 1 < CHECKIN.length) setI(i + 1); else setStage('pack'); }}>Siguiente →</button></>}
    </div>
  );
  if (stage === 'pack') {
    const all = PACK.every((x) => placed[x.es]);
    const right = PACK.filter((x) => placed[x.es] === (x.hand ? 'hand' : 'bag')).length;
    return (
      <div className="card mx-auto max-w-3xl space-y-3">
        <Es as="p" className="text-lg" text="Antes del control de seguridad: ¿qué va en la mochila de mano y qué va en la maleta facturada?" hy="Անվտանգության ստուգումից առաջ. ի՞նչն է գնում ձեռքի պայուսակ, ի՞նչը՝ հանձնվող ճամպրուկ։" />
        <div className="grid gap-2 sm:grid-cols-2">
          {PACK.map((x) => (
            <div key={x.es} className={`flex items-center gap-2 rounded-2xl bg-white p-2 ${checked ? (placed[x.es] === (x.hand ? 'hand' : 'bag') ? 'ring-2 ring-emerald-400' : 'ring-2 ring-red-400') : ''}`}>
              <span className="text-3xl">{x.icon}</span><Es className="flex-1" text={x.es} tools={false} />
              <button className={`chip ${placed[x.es] === 'hand' ? 'bg-rosa-400 text-white' : 'bg-lila-100'}`} onClick={() => !checked && setPlaced({ ...placed, [x.es]: 'hand' })}>🎒 mano</button>
              <button className={`chip ${placed[x.es] === 'bag' ? 'bg-lila-500 text-white' : 'bg-lila-100'}`} onClick={() => !checked && setPlaced({ ...placed, [x.es]: 'bag' })}>🧳 maleta</button>
            </div>
          ))}
        </div>
        {!checked ? <button className="btn-gold w-full" disabled={!all} onClick={() => { setChecked(true); setScore(score + Math.round(right / 2)); right >= 10 ? sfx.ok() : sfx.bad(); }}>✔ Pasar el control</button>
          : <><p className="hy text-sm">{right}/12 ճիշտ։ Փաստաթղթերը, հեռախոսը և թանկարժեք իրերը միշտ ձեռքի պայուսակում են։ Մկրատը և մեծ շամպունը չի կարելի ձեռքի ուղեբեռով տանել։</p><button className="btn-primary w-full" onClick={() => { setStage('done'); track('travel'); reward(25 + score * 3, 12 + score, score >= 10 ? 2 : 1); gamePlayed('facturacion', score); }}>✈️ ¡A embarcar!</button></>}
      </div>
    );
  }
  return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run /><div className="text-6xl">🛫</div><Es as="p" className="text-xl font-bold" text="¡Estás en el avión! Abróchate el cinturón." hy="Ինքնաթիռում ես։ Ամրացրու ամրագոտիդ։" /><div className="text-2xl">{score} ⭐</div><button className="btn-primary" onClick={() => { setStage('talk'); setI(0); setScore(0); setPlaced({}); setChecked(false); }}>🔄 Otro viaje</button></div>;
}

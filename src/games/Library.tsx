import { useMemo, useState } from 'react';
import { Screen, GameCard, Confetti, pick, Tabs } from '../components/ui';
import { Es } from '../components/Translate';
import { TextPlayer, TextList } from '../components/TextPlayer';
import { TEXTS, type Text } from '../data/texts';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { lookup } from '../core/dictionary';
import { listen, recognitionSupported } from '../core/speech';
import { sfx } from '../core/sound';

interface Prompt { es: string; hy: string; keys: string[]; teacher: string[] }
interface Kind { id: string; es: string; hy: string; icon: string; min: number; prompts: Prompt[] }
const P = (es: string, hy: string, keys: string, teacher: string): Prompt => ({ es, hy, keys: keys.split(','), teacher: teacher.split(' / ') });

/** Creative studio: open speaking/writing tasks. Teacher discussion questions appear only in teacher mode. */
export const CREATIVE: Kind[] = [
  { id: 'harias', es: '¿Qué harías tú?', hy: 'Իսկ դու ի՞նչ կանեիր', icon: '🤔', min: 25, prompts: [
    P('Encuentras una cartera con 200 euros en la calle. ¿Qué harías?', 'Փողոցում 200 եվրոյով դրամապանակ ես գտնում։ Ի՞նչ կանեիր։', 'haría,llevaría,buscaría,policía,daría', '¿Por qué es importante la honestidad? / ¿Qué harías si nadie te viera? / ¿Has encontrado algo alguna vez?'),
    P('Tu mejor amiga copia en un examen. ¿Qué harías?', 'Լավագույն ընկերուհիդ քննության ժամանակ արտագրում է։ Ի՞նչ կանեիր։', 'hablaría,diría,profesora,amiga', '¿La amistad es más importante que las reglas? / ¿Cómo hablarías con ella?'),
    P('Ganas un viaje a cualquier país del mundo. ¿Adónde irías y qué harías allí?', 'Շահում ես ճամփորդություն աշխարհի ցանկացած երկիր։ Ո՞ւր կգնայիր և ի՞նչ կանեիր։', 'iría,visitaría,comería,bailaría', '¿Por qué ese país? / ¿Con quién viajarías?'),
    P('Puedes ser invisible un día. ¿Qué harías?', 'Կարող ես մեկ օր անտեսանելի լինել։ Ի՞նչ կանեիր։', 'sería,iría,haría,vería', '¿Usarías el poder para algo bueno? / ¿Te gustaría tenerlo para siempre?'),
    P('Una chica nueva llega a tu clase y no habla con nadie. ¿Qué harías?', 'Դասարանդ նոր աղջիկ է գալիս և ոչ մեկի հետ չի խոսում։ Ի՞նչ կանեիր։', 'hablaría,invitaría,preguntaría,ayudaría', '¿Recuerdas tu primer día en un sitio nuevo? / ¿Qué es la empatía?'),
  ] },
  { id: 'continua', es: 'Continúa la historia', hy: 'Շարունակիր պատմությունը', icon: '📜', min: 40, prompts: [
    P('Era una noche de invierno. Gayane abrió la puerta y vio una caja con su nombre…', 'Ձմեռային գիշեր էր։ Գայանեն բացեց դուռը և տեսավ իր անունով մի տուփ…', 'abrió,había,era,encontró,dentro', '¿Qué había en la caja? / ¿Quién la dejó? / ¿Cómo termina la historia?'),
    P('El día del concurso de baile, la música se paró de repente…', 'Պարային մրցույթի օրը երաժշտությունը հանկարծ դադարեց…', 'bailó,decidió,público,música,siguió', '¿Qué harías en su lugar? / ¿Cómo se sintió?'),
    P('En el aeropuerto de Madrid, alguien cogió mi maleta por error…', 'Մադրիդի օդանավակայանում ինչ-որ մեկը սխալմամբ վերցրեց իմ ճամպրուկը…', 'maleta,busqué,encontré,llamé,dentro', '¿Qué había en la otra maleta? / ¿Cómo la encontraste?'),
    P('Mi gato empezó a hablar español una mañana…', 'Մի առավոտ կատուս սկսեց իսպաներեն խոսել…', 'dijo,habló,pregunté,quería', '¿Qué te diría tu mascota? / ¿Qué le preguntarías?'),
  ] },
  { id: 'describe', es: 'Describe la imagen', hy: 'Նկարագրիր նկարը', icon: '🖼️', min: 30, prompts: [
    P('🏔️⛷️🧣☕🌲❄️👨‍👩‍👧', 'Նկարագրիր տեսարանը. ովքեր կան, ինչ են անում, ինչպիսի եղանակ է։', 'hay,nieve,están,hace frío,familia', '¿Te gusta la montaña en invierno? / ¿Qué harías allí?'),
    P('🏙️🌙💃🕺🎶🎉🌟', 'Նկարագրիր տեսարանը. որտեղ է, ով կա, ինչ է տեղի ունենում։', 'hay,bailan,fiesta,noche,música', '¿Te gustan las fiestas? / ¿Qué música prefieres?'),
    P('🍳👩‍🍳🥚🧈🍰🔥⏲️', 'Նկարագրիր խոհանոցի տեսարանը։', 'cocina,prepara,huevos,horno,tarta', '¿Sabes cocinar? / ¿Cuál es tu plato favorito?'),
    P('🏖️🌊⛱️🍦👙🐚☀️', 'Նկարագրիր ծովափը։', 'playa,mar,sol,hace calor,helado', '¿Prefieres la playa o la montaña? ¿Por qué?'),
  ] },
  { id: 'dialogo', es: 'Inventa un diálogo', hy: 'Հորինիր երկխոսություն', icon: '🎭', min: 40, prompts: [
    P('Escribe un diálogo entre una clienta y un camarero muy despistado.', 'Գրիր երկխոսություն հաճախորդուհու և շատ ցրված մատուցողի միջև։', 'quiero,por favor,la cuenta,perdone', '¿Qué es lo más gracioso del diálogo? / ¿Lo representamos juntas?'),
    P('Escribe un diálogo entre Gayane y su ídolo del baile.', 'Գրիր երկխոսություն Գայանեի և իր պարային կուռքի միջև։', 'cómo,cuándo,empezaste,consejo', '¿Qué preguntarías a tu ídolo de verdad?'),
    P('Escribe un diálogo entre dos amigas que planean las vacaciones de invierno.', 'Գրիր երկխոսություն երկու ընկերուհիների միջև, որոնք պլանավորում են ձմեռային արձակուրդը։', 'vamos,podemos,qué te parece,quieres', '¿Cuáles son tus planes reales para el invierno?'),
  ] },
  { id: 'opinion', es: 'Defiende tu opinión', hy: 'Պաշտպանիր կարծիքդ', icon: '🗣️', min: 40, prompts: [
    P('¿Los móviles deberían estar prohibidos en el colegio?', 'Արդյո՞ք հեռախոսները պետք է արգելվեն դպրոցում։', 'creo que,pienso que,porque,además,sin embargo', '¿Cuál es el argumento más fuerte del otro lado? / ¿Cambiarías de opinión?'),
    P('¿Es mejor vivir en una ciudad grande o en un pueblo?', 'Ավելի լա՞վ է ապրել մեծ քաղաքում, թե՞ գյուղում։', 'creo que,porque,por un lado,por otro lado', '¿Dónde te gustaría vivir de mayor?'),
    P('¿Aprender idiomas es más importante que aprender matemáticas?', 'Լեզուներ սովորելն ավելի կարևո՞ր է, քան մաթեմատիկան։', 'creo que,en mi opinión,porque,también', '¿Cuántos idiomas te gustaría hablar?'),
    P('¿Los deberes son útiles?', 'Տնային աշխատանքներն օգտակա՞ր են։', 'creo que,no creo que,porque,aunque', '¿Cuántos deberes son demasiados?'),
  ] },
  { id: 'imagina', es: 'Imagina que…', hy: 'Պատկերացրու, որ…', icon: '✨', min: 30, prompts: [
    P('Imagina que eres la directora de tu escuela durante un día.', 'Պատկերացրու, որ մեկ օր քո դպրոցի տնօրենն ես։', 'cambiaría,haría,permitiría,sería', '¿Qué cambiarías de verdad? / ¿Es difícil ser directora?'),
    P('Imagina que vives en el año 2080.', 'Պատկերացրու, որ ապրում ես 2080 թվականին։', 'habrá,viviremos,podremos,tendremos', '¿El futuro será mejor? / ¿Qué inventos habrá?'),
    P('Imagina que eres una bailarina famosa en Sevilla.', 'Պատկերացրու, որ Սևիլիայում հայտնի պարուհի ես։', 'bailaría,viviría,viajaría,flamenco', '¿Qué necesitas para ser famosa? / ¿Te gustaría?'),
    P('Imagina que puedes hablar con los animales.', 'Պատկերացրու, որ կարող ես խոսել կենդանիների հետ։', 'hablaría,preguntaría,diría,animales', '¿Con qué animal hablarías primero?'),
  ] },
];

export default function Library({ route }: { route: string[] }) {
  const { p } = useGame();
  const [text, setText] = useState<Text | null>(null);
  if (route[1] === 'lectura') return (
    <Screen title="Sala de lectura" hy="Ընթերցասրահ" icon="📖" back="biblioteca">
      {text ? <TextPlayer key={text.id} text={text} mode="read" onDone={() => setText(null)} /> : <TextList texts={TEXTS} onPick={setText} done={(id) => p.games['read-' + id]?.best} />}
    </Screen>
  );
  if (route[1] === 'creativo') return <Screen title="Estudio creativo" hy="Ստեղծագործական ստուդիա" icon="🎨" back="biblioteca"><Creative kindId={route[2]} /></Screen>;
  return (
    <Screen title="Biblioteca Luna" hy="«Լուսին» գրադարան" icon="📚">
      <div className="space-y-3">
        <div className="card flex items-center gap-3 !p-4"><span className="text-5xl">📚🕯️</span><Es as="p" className="text-lg" text="Aquí puedes leer historias, entrevistas y recetas, o escribir tus propias historias." hy="Այստեղ կարող ես կարդալ պատմություններ, հարցազրույցներ և բաղադրատոմսեր կամ գրել քո սեփական պատմությունները։" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <GameCard icon="📖" title="Sala de lectura" hy={`${TEXTS.length} տեքստ A1–B2 մակարդակների`} onClick={() => go('biblioteca/lectura')} />
          <GameCard icon="🎨" title="Estudio creativo" hy="Գրիր, խոսիր, քննարկիր" onClick={() => go('biblioteca/creativo')} color="from-amber-100 to-rosa-100" />
        </div>
      </div>
    </Screen>
  );
}

function Creative({ kindId }: { kindId?: string }) {
  const kind = CREATIVE.find((k) => k.id === kindId);
  if (!kind) return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CREATIVE.map((k) => <GameCard key={k.id} icon={k.icon} title={k.es} hy={`${k.hy} · ${k.prompts.length} առաջադրանք`} onClick={() => go('biblioteca/creativo/' + k.id)} />)}
    </div>
  );
  return <Writer key={kind.id} kind={kind} />;
}

function Writer({ kind }: { kind: Kind }) {
  const { reward, track, gamePlayed, teacherMode } = useGame();
  const [pr, setPr] = useState(() => pick(kind.prompts));
  const [txt, setTxt] = useState('');
  const [how, setHow] = useState<'escribir' | 'hablar'>('escribir');
  const [rec, setRec] = useState(false);
  const [done, setDone] = useState(false);
  const words = txt.trim() ? txt.trim().split(/\s+/) : [];
  const used = pr.keys.filter((k) => txt.toLowerCase().includes(k.toLowerCase()));
  const unknown = useMemo(() => [...new Set(words.map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => w.length > 2 && !lookup(w).entry))].slice(0, 12), [txt]);
  const sentences = txt.split(/[.!?]+/).filter((s) => s.trim().length > 3).length;
  const checks = [
    { ok: words.length >= kind.min, es: `Al menos ${kind.min} palabras (${words.length})`, hy: `Առնվազն ${kind.min} բառ` },
    { ok: sentences >= 3, es: `Al menos 3 frases (${sentences})`, hy: 'Առնվազն 3 նախադասություն' },
    { ok: used.length >= 2, es: `Usa 2 expresiones útiles (${used.length})`, hy: 'Օգտագործիր օգտակար արտահայտություններից 2-ը' },
  ];
  const finish = () => {
    const n = checks.filter((c) => c.ok).length;
    setDone(true); sfx.win(); track('answer'); reward(15 + n * 10 + Math.min(words.length, 120) / 4, 8 + n * 4, n === 3 ? 2 : 0);
    gamePlayed('creativo-' + kind.id, words.length);
  };
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
      <div className="card space-y-3">
        <div className="flex items-center gap-2"><span className="text-4xl">{kind.icon}</span><div><div className="font-bold">{kind.es}</div><div className="hy text-xs text-lila-500">{kind.hy}</div></div>
          <button className="btn-soft ml-auto !px-3 text-sm" onClick={() => { setPr(pick(kind.prompts.filter((x) => x !== pr))); setTxt(''); setDone(false); }}>🔀 Otro tema</button></div>
        <div className="rounded-2xl bg-gradient-to-r from-rosa-50 to-lila-100 p-4 text-xl">{/\p{L}/u.test(pr.es) ? <Es text={pr.es} hy={pr.hy} /> : <><div className="text-5xl tracking-widest">{pr.es}</div><div className="hy text-sm">{pr.hy}</div></>}</div>
        <Tabs value={how} onChange={setHow} items={[{ id: 'escribir', label: '⌨️ Escribir' }, ...(recognitionSupported() ? [{ id: 'hablar' as const, label: '🎙️ Dictar con la voz' }] : [])]} />
        {how === 'hablar' && <button className={`btn-primary w-full ${rec ? 'animate-pulse' : ''}`} onClick={() => { setRec(true); listen((t) => { setRec(false); setTxt((x) => (x ? x + ' ' : '') + t.charAt(0).toUpperCase() + t.slice(1) + '.'); }, () => setRec(false)); }}>{rec ? '🎙️ Escuchando…' : '🎙️ Pulsa y habla'}</button>}
        <textarea className="min-h-48 w-full rounded-2xl border-2 border-lila-200 p-3 text-lg" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Escribe aquí en español…" />
        {!done ? <button className="btn-gold w-full" disabled={words.length < 5} onClick={finish}>✔ Terminar</button> : (
          <div className="space-y-2 text-center"><Confetti run /><Es as="p" className="text-xl font-bold" text="¡Muy bien! Ahora puedes leerlo en voz alta a tu profesora." hy="Շատ լավ։ Հիմա կարող ես այն բարձրաձայն կարդալ ուսուցչուհուդ համար։" /><button className="btn-primary" onClick={() => { setPr(pick(kind.prompts)); setTxt(''); setDone(false); }}>✨ Otro</button></div>
        )}
      </div>
      <div className="space-y-3">
        <div className="card space-y-1 !p-3">
          <div className="font-bold">✅ Lista</div>
          {checks.map((c) => <div key={c.es} className={c.ok ? 'text-emerald-600' : ''}>{c.ok ? '✔' : '○'} {c.es}<div className="hy text-xs text-lila-500">{c.hy}</div></div>)}
        </div>
        <div className="card !p-3"><div className="font-bold">💡 Expresiones útiles</div><div className="flex flex-wrap gap-1">{pr.keys.map((k) => <span key={k} className={`chip ${used.includes(k) ? 'bg-emerald-100' : 'bg-white'}`}><Es text={k} tools={false} /></span>)}</div></div>
        {unknown.length > 0 && <div className="card !p-3 text-sm"><div className="font-bold">🔎 ¿Revisar ortografía?</div><div className="hy text-xs text-lila-500">Այս բառերը բառարանում չգտնվեցին. ստուգիր ուղղագրությունը։</div><div className="flex flex-wrap gap-1">{unknown.map((u) => <span key={u} className="chip bg-amber-50">{u}</span>)}</div></div>}
        {teacherMode && <div className="card !p-3 ring-2 ring-oro-400"><div className="font-bold">👩‍🏫 Preguntas para discutir</div><ul className="list-disc pl-5">{pr.teacher.map((q) => <li key={q}><Es text={q} tools={false} /></li>)}</ul></div>}
      </div>
    </div>
  );
}

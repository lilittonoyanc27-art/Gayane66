import { useEffect, useMemo, useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import { Screen, GameCard, Confetti, shuffle, pick, Explain, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { TextPlayer } from '../components/TextPlayer';
import { TEXTS, type Text } from '../data/texts';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak, norm } from '../core/speech';
import { sfx, music } from '../core/sound';

export default function Winter({ route }: { route: string[] }) {
  useEffect(() => { music.setTheme('winter'); return () => music.setTheme('map'); }, []);
  const sub = route[1];
  const S = (t: string, hy: string, icon: string, el: React.ReactNode) => <Screen title={t} hy={hy} icon={icon} back="parque">{el}</Screen>;
  if (sub === 'arbol') return S('Decora el árbol', 'Զարդարիր տոնածառը', '🎄', <Tree />);
  if (sub === 'galletas') return S('Galletas de Navidad', 'Ծննդյան թխվածքաբլիթներ', '🍪', <Cookies />);
  if (sub === 'regalos') return S('Regalos para todos', 'Նվերներ բոլորի համար', '🎁', <Gifts />);
  if (sub === 'maleta') return S('La maleta y el tiempo', 'Ճամպրուկը և եղանակը', '🧳', <Suitcase />);
  if (sub === 'perdidos') return S('Regalos perdidos', 'Կորած նվերները', '🔍', <Lost />);
  if (sub === 'adivinanzas') return S('Adivinanzas de invierno', 'Ձմեռային հանելուկներ', '❓', <Riddles />);
  if (sub === 'fiesta') return S('Organiza la fiesta', 'Կազմակերպիր երեկույթը', '🎉', <Party />);
  if (sub === 'cuentos') return S('Cuentos de invierno', 'Ձմեռային պատմություններ', '📖', <Stories />);
  return (
    <Screen title="Parque de aventuras de invierno" hy="Ձմեռային արկածների այգի" icon="⛄">
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-cielo-200 to-white p-6 text-center shadow-xl">
          <div className="text-6xl">⛄🎄❄️🎁</div>
          <Es as="p" className="text-lg" text="¡Ha nevado! Hay muchas aventuras esperándote en el parque." hy="Ձյուն է եկել։ Այգում քեզ շատ արկածներ են սպասում։" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GameCard icon="🎄" title="Decora el árbol" hy="Լսիր հրահանգները և զարդարիր" onClick={() => go('parque/arbol')} />
          <GameCard icon="🍪" title="Galletas" hy="Դասավորիր բաղադրատոմսի քայլերը" onClick={() => go('parque/galletas')} color="from-amber-100 to-rosa-100" />
          <GameCard icon="🎁" title="Regalos" hy="Ընտրիր յուրաքանչյուրին հարմար նվերը" onClick={() => go('parque/regalos')} color="from-rosa-100 to-lila-100" />
          <GameCard icon="🧳" title="Maleta" hy="Հավաքիր հագուստը ըստ եղանակի" onClick={() => go('parque/maleta')} color="from-cielo-100 to-lila-100" />
          <GameCard icon="🔍" title="Regalos perdidos" hy="Գտիր նվերները՝ debajo, encima, detrás…" onClick={() => go('parque/perdidos')} color="from-emerald-100 to-cielo-100" />
          <GameCard icon="❓" title="Adivinanzas" hy="Ձմեռային հանելուկներ" onClick={() => go('parque/adivinanzas')} color="from-lila-100 to-cielo-100" />
          <GameCard icon="🎉" title="Fiesta" hy="Կազմակերպիր ձմեռային երեկույթ" onClick={() => go('parque/fiesta')} color="from-amber-100 to-lila-100" />
          <GameCard icon="📖" title="Cuentos" hy="Կարդա, լսիր և շարունակիր պատմությունը" onClick={() => go('parque/cuentos')} color="from-rosa-100 to-cielo-100" />
        </div>
      </div>
    </Screen>
  );
}

function useScore(gameId: string, total: number) {
  const { answer, reward, track, gamePlayed } = useGame();
  const [score, setScore] = useState(0);
  const [n, setN] = useState(0);
  const mark = (ok: boolean, prompt = '', given = '', correct = '') => { ok ? sfx.ok() : sfx.bad(); if (ok) setScore((s) => s + 1); answer('invierno', ok, ok ? undefined : { prompt, given, correct }); };
  const step = () => { if (n + 1 >= total) { track('answer'); reward(15 + score * 3, 6 + score * 2, score >= total - 1 ? 1 : 0); gamePlayed(gameId, score); } setN(n + 1); };
  const reset = () => { setScore(0); setN(0); };
  return { score, n, mark, step, reset, done: n >= total };
}
const End = ({ score, total, onAgain, icon }: { score: number; total: number; onAgain: () => void; icon: string }) => (
  <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= total - 1} /><div className="text-6xl">{icon}</div><div className="text-2xl font-bold">{score} / {total}</div><button className="btn-primary" onClick={onAgain}>🔄 Otra vez</button></div>
);

// ---------- Tree: follow spoken instructions with positions and colours ----------
const ORN = [{ es: 'la estrella', icon: '⭐' }, { es: 'la bola roja', icon: '🔴' }, { es: 'la bola azul', icon: '🔵' }, { es: 'el lazo', icon: '🎀' }, { es: 'la campana', icon: '🔔' }, { es: 'el muñeco de nieve', icon: '⛄' }, { es: 'el bastón de caramelo', icon: '🍬' }, { es: 'el regalo', icon: '🎁' }];
const SPOTS = [
  { id: 'arriba', es: 'arriba del todo', hy: 'ամենավերևում', x: 50, y: 6 },
  { id: 'izq', es: 'a la izquierda', hy: 'ձախ կողմում', x: 30, y: 55 },
  { id: 'der', es: 'a la derecha', hy: 'աջ կողմում', x: 70, y: 55 },
  { id: 'centro', es: 'en el centro', hy: 'կենտրոնում', x: 50, y: 42 },
  { id: 'abajo', es: 'abajo, en las ramas bajas', hy: 'ներքևում՝ ցածր ճյուղերին', x: 50, y: 74 },
  { id: 'debajo', es: 'debajo del árbol', hy: 'ծառի տակ', x: 50, y: 94 },
];
function Tree() {
  const make = () => { const o = pick(ORN); const s = o.icon === '⭐' ? SPOTS[0] : o.icon === '🎁' ? SPOTS[5] : pick(SPOTS.slice(1, 5)); return { o, s, es: `Pon ${o.es} ${s.es}.` }; };
  const [task, setTask] = useState(make);
  const [placed, setPlaced] = useState<{ icon: string; x: number; y: number }[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [fb, setFb] = useState<boolean | null>(null);
  const S = useScore('arbol', 8);
  useEffect(() => { speak(task.es); }, [task]);
  if (S.done) return <End score={S.score} total={8} icon="🎄" onAgain={() => { S.reset(); setPlaced([]); setTask(make()); }} />;
  const drop = (spot: typeof SPOTS[number]) => {
    if (!sel || fb !== null) return;
    const ok = sel === task.o.icon && spot.id === task.s.id;
    S.mark(ok, task.es, `${sel} ${spot.es}`, `${task.o.icon} ${task.s.es}`);
    setFb(ok);
    if (ok) setPlaced([...placed, { icon: sel, x: spot.x + (Math.random() * 8 - 4), y: spot.y }]);
  };
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
      <div className="card space-y-3">
        <Progress value={S.n} max={8} />
        <div className="rounded-2xl bg-white p-3 text-xl"><Es text={task.es} hy={`Դիր ${task.s.hy}`} /></div>
        <button className="btn-soft" onClick={() => speak(task.es)}>🔊 Repetir</button>
        <p className="hy text-sm text-lila-500">1) Ընտրիր զարդը, 2) սեղմիր ծառի վրա ճիշտ տեղը։</p>
        <div className="grid grid-cols-4 gap-2">{ORN.map((o) => <button key={o.icon} onClick={() => setSel(o.icon)} className={`rounded-2xl border-2 p-2 text-3xl ${sel === o.icon ? 'border-rosa-400 bg-rosa-50' : 'border-lila-200 bg-white'}`} title={o.es}>{o.icon}</button>)}</div>
        {fb !== null && <><Explain ok={fb} correct={`${task.o.icon} ${task.o.es} — ${task.s.es}`} hy={`${task.s.es} = ${task.s.hy}`} /><button className="btn-primary w-full" onClick={() => { setFb(null); setSel(null); S.step(); setTask(make()); }}>Siguiente →</button></>}
      </div>
      <div className="relative mx-auto aspect-[3/4] w-full max-w-sm">
        <svg viewBox="0 0 100 130" className="absolute inset-0 h-full w-full">
          <polygon points="50,8 20,50 32,50 12,85 30,85 6,115 94,115 70,85 88,85 68,50 80,50" fill="#16a34a" />
          <rect x="44" y="115" width="12" height="12" fill="#92400e" />
        </svg>
        {placed.map((p, k) => <motion.span key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl" style={{ left: `${p.x}%`, top: `${p.y}%` }}>{p.icon}</motion.span>)}
        {SPOTS.map((s) => <button key={s.id} onClick={() => drop(s)} className="absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/70 hover:bg-white/30" style={{ left: `${s.x}%`, top: `${s.y}%` }} title={s.es} />)}
      </div>
    </div>
  );
}

// ---------- Cookies: order recipe steps ----------
const COOKIE_RECIPES = [
  { es: 'Galletas de jengibre', steps: ['Mezcla la harina con el jengibre y la canela.', 'Añade la mantequilla, el azúcar y el huevo.', 'Amasa hasta tener una masa suave.', 'Estira la masa con el rodillo.', 'Corta las galletas con forma de estrella.', 'Hornea diez minutos a ciento ochenta grados.', 'Decora con azúcar glas.'] },
  { es: 'Polvorones', steps: ['Tuesta la harina en una sartén.', 'Deja enfriar la harina.', 'Mezcla la harina con la manteca y el azúcar.', 'Forma bolitas y aplástalas un poco.', 'Hornea quince minutos.', 'Espolvorea azúcar por encima.'] },
  { es: 'Chocolate caliente', steps: ['Calienta la leche en un cazo.', 'Añade el chocolate en trozos.', 'Remueve sin parar.', 'Añade una cucharada de azúcar.', 'Sirve en tazas con nata.'] },
];
function Cookies() {
  const { answer, reward, gamePlayed, track } = useGame();
  const [ri, setRi] = useState(0);
  const r = COOKIE_RECIPES[ri];
  const [items, setItems] = useState(() => shuffle(r.steps));
  const [checked, setChecked] = useState(false);
  useEffect(() => { setItems(shuffle(r.steps)); setChecked(false); }, [ri]);
  const right = items.filter((s, k) => s === r.steps[k]).length;
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <div className="flex flex-wrap gap-1">{COOKIE_RECIPES.map((x, k) => <button key={x.es} className={`chip ${ri === k ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setRi(k)}>{x.es}</button>)}</div>
      <Es as="p" text="Ordena los pasos de la receta. Arrastra las tarjetas." hy="Դասավորիր բաղադրատոմսի քայլերը՝ քաշելով քարտերը։" />
      <Reorder.Group axis="y" values={items} onReorder={(v) => !checked && setItems(v)} className="space-y-2">
        {items.map((s, k) => (
          <Reorder.Item key={s} value={s} className={`flex cursor-grab items-center gap-2 rounded-2xl border-2 bg-white p-3 active:cursor-grabbing ${checked ? (s === r.steps[k] ? 'border-emerald-400' : 'border-red-400') : 'border-lila-200'}`}>
            <span className="font-bold text-lila-500">{k + 1}.</span><Es text={s} tools={false} /><span className="ml-auto">⠿</span>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      {!checked ? <button className="btn-gold w-full" onClick={() => { setChecked(true); const ok = right === r.steps.length; ok ? sfx.win() : sfx.bad(); answer('invierno', ok, ok ? undefined : { prompt: r.es, given: items.join(' / '), correct: r.steps.join(' / ') }); track('cook'); reward(10 + right * 3, 4 + right, ok ? 1 : 0); gamePlayed('galletas-' + ri, right); }}>✔ Comprobar</button>
        : <><div className="text-center text-xl font-bold">{right} / {r.steps.length} {right === r.steps.length ? '🍪🎉' : ''}</div><p className="hy text-sm">Բաղադրատոմսերում օգտագործում ենք հրամայական եղանակ՝ mezcla, añade, corta, hornea։</p><button className="btn-primary w-full" onClick={() => { setItems(shuffle(r.steps)); setChecked(false); }}>🔄 Otra vez</button></>}
    </div>
  );
}

// ---------- Gifts ----------
const PEOPLE = [
  { icon: '👵', es: 'A mi abuela le encanta cocinar y siempre tiene frío en las manos.', hy: 'Տատիկս սիրում է եփել, և ձեռքերը միշտ մրսում են։', ok: ['🧤', 'unos guantes de lana'], },
  { icon: '👦', es: 'Mi hermano pequeño juega al fútbol todos los días.', hy: 'Փոքր եղբայրս ամեն օր ֆուտբոլ է խաղում։', ok: ['⚽', 'un balón nuevo'] },
  { icon: '👩‍🏫', es: 'Mi profesora lee muchísimo y le gustan las novelas de misterio.', hy: 'Ուսուցչուհիս շատ է կարդում և սիրում է դետեկտիվ վեպեր։', ok: ['📚', 'una novela policíaca'] },
  { icon: '👨', es: 'Mi padre bebe café todas las mañanas, pero su taza está rota.', hy: 'Հայրս ամեն առավոտ սուրճ է խմում, բայց բաժակը կոտրված է։', ok: ['☕', 'una taza nueva'] },
  { icon: '👯‍♀️', es: 'Mi mejor amiga baila salsa y siempre lleva el pelo largo suelto.', hy: 'Լավագույն ընկերուհիս սալսա է պարում և միշտ մազերն արձակ է կրում։', ok: ['🎀', 'una goma para el pelo bonita'] },
  { icon: '👩', es: 'Mi madre hace fotos de todo cuando viajamos.', hy: 'Մայրս ճամփորդելիս ամեն ինչի լուսանկարն է անում։', ok: ['📷', 'una cámara de fotos'] },
  { icon: '🐱', es: 'Mi gato duerme todo el día y le gusta estar calentito.', hy: 'Կատուս ամբողջ օրը քնում է և սիրում է տաք լինել։', ok: ['🛏️', 'una camita suave'] },
  { icon: '👴', es: 'A mi abuelo le gusta escuchar música antigua.', hy: 'Պապիկս սիրում է հին երաժշտություն լսել։', ok: ['📻', 'una radio'] },
];
function Gifts() {
  const list = useMemo(() => shuffle(PEOPLE).slice(0, 6), []);
  const S = useScore('regalos', list.length);
  const [chosen, setChosen] = useState<string | null>(null);
  const p = list[S.n];
  const opts = useMemo(() => (p ? shuffle([p.ok, ...shuffle(PEOPLE.filter((x) => x !== p)).slice(0, 3).map((x) => x.ok)]) : []), [S.n]);
  useEffect(() => { if (p) speak(p.es); }, [S.n]);
  if (S.done) return <End score={S.score} total={list.length} icon="🎁" onAgain={() => { S.reset(); }} />;
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={S.n} max={list.length} />
      <div className="flex items-start gap-3"><span className="text-5xl">{p.icon}</span><div className="rounded-3xl bg-white p-3"><Es text={p.es} hy={p.hy} /></div></div>
      <Es as="p" className="font-bold" text="¿Qué le regalas?" hy="Ի՞նչ ես նվիրում" />
      <div className="grid grid-cols-2 gap-2">{opts.map((o) => <button key={o[1]} onClick={() => { if (!chosen) { setChosen(o[1]); S.mark(o[1] === p.ok[1], p.es, o[1], p.ok[1]); } }} className={`opt !justify-center ${chosen ? (o[1] === p.ok[1] ? 'opt-ok' : o[1] === chosen ? 'opt-bad' : '') : ''}`}><span className="text-2xl">{o[0]}</span> <Es text={o[1]} tools={false} /></button>)}</div>
      {chosen && <><Explain ok={chosen === p.ok[1]} correct={p.ok[1]} hy="Կարդա նկարագրությունը. նվերը պետք է համապատասխանի մարդու հետաքրքրություններին։" /><button className="btn-primary w-full" onClick={() => { setChosen(null); S.step(); }}>Siguiente →</button></>}
    </div>
  );
}

// ---------- Suitcase by weather ----------
const WEATHER = [
  { es: 'En Moscú hace mucho frío: diez grados bajo cero y nieva.', hy: 'Մոսկվայում շատ ցուրտ է՝ մինուս տասը, ձյուն է գալիս։', need: ['abrigo', 'bufanda', 'guantes', 'botas', 'gorro'], icon: '❄️' },
  { es: 'En Málaga hace sol y veintidós grados.', hy: 'Մալագայում արևոտ է, քսաներկու աստիճան։', need: ['camiseta', 'gafas de sol', 'sandalias', 'vaqueros'], icon: '☀️' },
  { es: 'En Londres llueve todo el día y hace fresco.', hy: 'Լոնդոնում ամբողջ օրը անձրև է գալիս, զով է։', need: ['paraguas', 'chubasquero', 'jersey', 'botas'], icon: '🌧️' },
  { es: 'En la montaña hace viento y mucho frío, pero hace sol.', hy: 'Լեռներում քամի է և շատ ցուրտ, բայց արևոտ է։', need: ['abrigo', 'gafas de sol', 'gorro', 'guantes', 'bufanda'], icon: '🏔️' },
];
const CLOTH: Record<string, string> = { abrigo: '🧥', bufanda: '🧣', guantes: '🧤', botas: '🥾', gorro: '🧢', camiseta: '👕', 'gafas de sol': '🕶️', sandalias: '🩴', vaqueros: '👖', paraguas: '☂️', chubasquero: '🦺', jersey: '🧶', bañador: '👙', vestido: '👗' };
function Suitcase() {
  const [wi, setWi] = useState(0);
  const w = WEATHER[wi];
  const [sel, setSel] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const { answer, reward, gamePlayed } = useGame();
  useEffect(() => { speak(w.es); setSel([]); setChecked(false); }, [wi]);
  const right = sel.filter((s) => w.need.includes(s)).length, wrong = sel.filter((s) => !w.need.includes(s)).length;
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <div className="flex gap-1">{WEATHER.map((x, k) => <button key={k} className={`chip ${wi === k ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setWi(k)}>{x.icon}</button>)}</div>
      <div className="rounded-2xl bg-white p-3 text-lg"><span className="text-3xl">{w.icon}</span> <Es text={w.es} hy={w.hy} /></div>
      <Es as="p" text="Elige toda la ropa que necesitas. ¡No pongas cosas inútiles!" hy="Ընտրիր անհրաժեշտ բոլոր հագուստները։ Անպետք բաներ մի դիր։" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{Object.entries(CLOTH).map(([k, ic]) => <button key={k} onClick={() => !checked && setSel(sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k])} className={`rounded-2xl border-2 p-2 text-center ${checked ? (w.need.includes(k) ? 'border-emerald-400' : sel.includes(k) ? 'border-red-400' : 'border-transparent') : sel.includes(k) ? 'border-rosa-400 bg-rosa-50' : 'border-lila-200 bg-white'}`}><div className="text-3xl">{ic}</div><div className="text-xs">{k}</div></button>)}</div>
      {!checked ? <button className="btn-gold w-full" disabled={!sel.length} onClick={() => { setChecked(true); const ok = right === w.need.length && wrong === 0; ok ? sfx.win() : sfx.bad(); answer('invierno', ok, ok ? undefined : { prompt: w.es, given: sel.join(', '), correct: w.need.join(', ') }); reward(8 + right * 2, 3 + right, ok ? 1 : 0); gamePlayed('maleta', right - wrong); }}>🧳 Cerrar la maleta</button>
        : <><div className="text-center">✔ {right}/{w.need.length} · ✖ {wrong}</div><p className="hy text-sm">Անհրաժեշտ էր՝ {w.need.join(', ')}</p><button className="btn-primary w-full" onClick={() => setWi((wi + 1) % WEATHER.length)}>Siguiente destino →</button></>}
    </div>
  );
}

// ---------- Lost gifts: prepositions of place ----------
const PLACES = [{ id: 'sofa', icon: '🛋️', es: 'el sofá' }, { id: 'mesa', icon: '🪑', es: 'la mesa' }, { id: 'arbol', icon: '🎄', es: 'el árbol' }, { id: 'cama', icon: '🛏️', es: 'la cama' }, { id: 'armario', icon: '🚪', es: 'el armario' }, { id: 'chimenea', icon: '🔥', es: 'la chimenea' }];
const PREP = [{ id: 'debajo', es: 'debajo de', hy: 'տակ' }, { id: 'encima', es: 'encima de', hy: 'վրա' }, { id: 'detras', es: 'detrás de', hy: 'հետևում' }, { id: 'delante', es: 'delante de', hy: 'առջևում' }, { id: 'al lado', es: 'al lado de', hy: 'կողքին' }];

function Lost() {
  const S = useScore('perdidos', 8);
  const make = () => { const pl = pick(PLACES), pr = pick(PREP); return { pl, pr, es: `El regalo está ${pr.es} ${pl.es}.`.replace('de el', 'del') }; };
  const [t, setT] = useState(make);
  const [pl, setPl] = useState<string | null>(null);
  const [pr, setPr] = useState<string | null>(null);
  const [fb, setFb] = useState<boolean | null>(null);
  useEffect(() => { speak(t.es); }, [t]);
  if (S.done) return <End score={S.score} total={8} icon="🔍" onAgain={() => { S.reset(); setT(make()); }} />;
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={S.n} max={8} />
      <div className="rounded-2xl bg-white p-3 text-xl"><Es text={t.es} /> <button className="btn-soft !px-2 !py-1" onClick={() => speak(t.es)}>🔊</button></div>
      <p className="hy text-sm text-lila-500">Ընտրիր կահույքը և դիրքը (որտե՞ղ է նվերը)։</p>
      <div className="grid grid-cols-3 gap-2">{PLACES.map((x) => <button key={x.id} onClick={() => fb === null && setPl(x.id)} className={`rounded-2xl border-2 p-2 ${pl === x.id ? 'border-rosa-400 bg-rosa-50' : 'border-lila-200 bg-white'}`}><div className="text-4xl">{x.icon}</div>{x.es}</button>)}</div>
      <div className="flex flex-wrap gap-2">{PREP.map((x) => <button key={x.id} onClick={() => fb === null && setPr(x.id)} className={`chip ${pr === x.id ? 'bg-lila-500 text-white' : 'bg-white'}`}>{x.es}</button>)}</div>
      {fb === null ? <button className="btn-gold w-full" disabled={!pl || !pr} onClick={() => { const ok = pl === t.pl.id && pr === t.pr.id; S.mark(ok, t.es, `${pr} ${pl}`, `${t.pr.es} ${t.pl.es}`); setFb(ok); }}>🔍 Buscar aquí</button>
        : <><Explain ok={fb} correct={t.es} hy={`${t.pr.es} = ${t.pr.hy}։ de + el = del։`} /><button className="btn-primary w-full" onClick={() => { setFb(null); setPl(null); setPr(null); S.step(); setT(make()); }}>Siguiente →</button></>}
    </div>
  );
}

// ---------- Riddles ----------
const RIDDLES = [
  { es: 'Soy blanco, me hacen con nieve, tengo nariz de zanahoria y nunca tengo frío. ¿Quién soy?', a: ['muñeco de nieve'], hy: 'Ձնեմարդ' },
  { es: 'Caigo del cielo en invierno, soy blanca y fría, y cuando hace sol, desaparezco.', a: ['nieve', 'la nieve'], hy: 'Ձյուն' },
  { es: 'Tengo agujas pero no sé coser. En Navidad me ponen luces y bolas.', a: ['árbol', 'arbol', 'el árbol de navidad', 'árbol de navidad', 'abeto'], hy: 'Տոնածառ' },
  { es: 'Me pones en el cuello cuando hace frío. Soy larga y de lana.', a: ['bufanda', 'la bufanda'], hy: 'Շարֆ' },
  { es: 'Tienen cinco dedos pero no son manos. Las manos se esconden dentro de ellos.', a: ['guantes', 'los guantes'], hy: 'Ձեռնոցներ' },
  { es: 'Soy de agua, pero dura; si me pisas, puedes resbalar.', a: ['hielo', 'el hielo'], hy: 'Սառույց' },
  { es: 'Bebida marrón y caliente; en España me tomas con churros.', a: ['chocolate', 'el chocolate', 'chocolate caliente'], hy: 'Շոկոլադ' },
  { es: 'Doce uvas a medianoche, todo el mundo mira el reloj. ¿Qué noche es?', a: ['nochevieja', 'fin de año'], hy: 'Ամանորի գիշեր' },
  { es: 'Tengo papel bonito y un lazo; dentro hay una sorpresa.', a: ['regalo', 'un regalo', 'el regalo'], hy: 'Նվեր' },
  { es: 'Sin mí no se ve en la noche del invierno; me encienden en el árbol y parpadeo.', a: ['luces', 'las luces', 'luz'], hy: 'Լույսեր' },
];
function Riddles() {
  const list = useMemo(() => shuffle(RIDDLES).slice(0, 6), []);
  const S = useScore('adivinanzas', list.length);
  const [txt, setTxt] = useState(''); const [fb, setFb] = useState<boolean | null>(null); const [hint, setHint] = useState(false);
  const r = list[S.n];
  useEffect(() => { if (r) speak(r.es); }, [S.n]);
  if (S.done) return <End score={S.score} total={list.length} icon="❓" onAgain={() => S.reset()} />;
  const check = () => { const ok = r.a.some((x) => norm(x) === norm(txt.trim()) || norm(txt).includes(norm(x))); S.mark(ok, r.es, txt, r.a[0]); setFb(ok); };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={S.n} max={list.length} />
      <div className="rounded-2xl bg-white p-4 text-xl">❓ <Es text={r.es} /></div>
      <div className="flex gap-2"><input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2" value={txt} disabled={fb !== null} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && txt && fb === null && check()} placeholder="Tu respuesta…" /><button className="btn-primary" disabled={!txt || fb !== null} onClick={check}>✔</button></div>
      {!hint && fb === null && <button className="btn-soft" onClick={() => setHint(true)}>💡 Pista</button>}
      {hint && fb === null && <p className="hy">💡 Առաջին տառը՝ «{r.a[0][0].toUpperCase()}», {r.a[0].length} տառ</p>}
      {fb !== null && <><Explain ok={fb} correct={r.a[0]} hy={r.hy} /><button className="btn-primary w-full" onClick={() => { setFb(null); setTxt(''); setHint(false); S.step(); }}>Siguiente →</button></>}
    </div>
  );
}

// ---------- Party planning ----------
const PARTY = [
  { q: 'Quieres invitar a tus amigos. ¿Qué escribes en la invitación?', hy: 'Ուզում ես հրավիրել ընկերներիդ։ Ի՞նչ ես գրում հրավերում։', ok: '¡Os invito a mi fiesta de invierno el sábado a las seis en mi casa!', bad: ['Fiesta. Sábado. No venir.', 'Os invito ayer a mi fiesta que fue.'] },
  { q: 'Lucía pregunta qué tiene que traer. ¿Qué le contestas?', hy: 'Լուսիան հարցնում է, թե ինչ պետք է բերի։ Ի՞նչ ես պատասխանում։', ok: 'Si puedes, trae unos refrescos y tu música favorita.', bad: ['Trae tu cama y una vaca.', 'No tienes que traer nada nunca jamás.'] },
  { q: 'Pablo no puede venir. Te escribe: «Lo siento, estoy enfermo». ¿Qué respondes?', hy: 'Պաբլոն չի կարող գալ։ Գրում է՝ «Ցավում եմ, հիվանդ եմ»։ Ի՞նչ ես պատասխանում։', ok: '¡Qué pena! Que te mejores pronto. Te guardo un trozo de tarta.', bad: ['¡Qué bien! Me alegro.', 'Pues ven de todas formas.'] },
  { q: 'Tienes que decorar el salón. ¿Qué necesitas?', hy: 'Պետք է զարդարես հյուրասենյակը։ Ի՞նչ է պետք։', ok: 'Guirnaldas, luces y algunos globos.', bad: ['Un coche y una bicicleta.', 'Deberes de matemáticas.'] },
  { q: 'Durante la fiesta, una amiga está sola en un rincón. ¿Qué haces?', hy: 'Երեկույթի ժամանակ ընկերուհիներից մեկը մենակ է անկյունում։ Ի՞նչ ես անում։', ok: 'Me acerco y le digo: «¿Bailamos? Ven con nosotras».', bad: ['La ignoro.', 'Le digo que se vaya a casa.'] },
  { q: 'La fiesta termina. ¿Qué dices a tus invitados?', hy: 'Երեկույթն ավարտվում է։ Ի՞նչ ես ասում հյուրերիդ։', ok: '¡Gracias por venir! Me lo he pasado genial con vosotros.', bad: ['¡Por fin os vais!', 'Mañana venís otra vez a limpiar.'] },
];
function Party() {
  const S = useScore('fiesta', PARTY.length);
  const [chosen, setChosen] = useState<string | null>(null);
  const t = PARTY[S.n];
  const opts = useMemo(() => (t ? shuffle([t.ok, ...t.bad]) : []), [S.n]);
  if (S.done) return <End score={S.score} total={PARTY.length} icon="🎉" onAgain={() => S.reset()} />;
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={S.n} max={PARTY.length} />
      <Es as="p" className="text-lg font-bold" text={t.q} hy={t.hy} />
      {opts.map((o) => <div key={o} role="button" onClick={() => { if (!chosen) { setChosen(o); S.mark(o === t.ok, t.q, o, t.ok); } }} className={`opt ${chosen ? (o === t.ok ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}><Es text={o} tools={false} /></div>)}
      {chosen && <><Explain ok={chosen === t.ok} correct={t.ok} hy="Ընտրիր քաղաքավարի և տրամաբանական պատասխանը։" /><button className="btn-primary w-full" onClick={() => { setChosen(null); S.step(); }}>Siguiente →</button></>}
    </div>
  );
}

// ---------- Stories ----------
function Stories() {
  const [text, setText] = useState<Text | null>(null);
  const list = TEXTS.filter((t) => t.type === 'invierno' || t.id === 'rec2');
  if (text) return <TextPlayer key={text.id} text={text} mode="read" onDone={() => setText(null)} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {list.map((t) => <GameCard key={t.id} icon="❄️" title={t.es} hy={`${t.hy} · ${t.level}`} onClick={() => setText(t)} />)}
      <GameCard icon="✍️" title="Continúa la historia" hy="Գրիր պատմության շարունակությունը" onClick={() => go('biblioteca/creativo/continua')} color="from-amber-100 to-rosa-100" />
    </div>
  );
}

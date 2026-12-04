import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PlayerSetup, type PlayMode, Confetti, shuffle, pick, makePlayers, Scoreboard, Winner, type Player, useCountdown, TimerBadge, Explain, Progress } from '../../components/ui';
import { Es } from '../../components/Translate';
import { useGame } from '../../core/store';
import { speak, norm } from '../../core/speech';
import { sfx } from '../../core/sound';
import { gameWords } from '../../data';
import { QUIZ } from '../../data/quiz';
import { itemsFor } from '../../data/grammarItems';

// ================= LOGIC RIDDLES =================
const LOGIC = [
  { es: 'Ana es más alta que Bea. Bea es más alta que Carla. ¿Quién es la más baja?', hy: 'Անան Բեայից բարձր է։ Բեան Կառլայից բարձր է։ Ո՞վ է ամենացածրը։', opts: ['Carla', 'Ana', 'Bea'], why: 'Ana > Bea > Carla, ուրեմն Կառլան ամենացածրն է։' },
  { es: 'Si hoy es martes, ¿qué día será pasado mañana?', hy: 'Եթե այսօր երեքշաբթի է, ի՞նչ օր կլինի վաղը չէ մյուս օրը։', opts: ['jueves', 'miércoles', 'viernes'], why: 'Pasado mañana = վաղը չէ մյուս օրը. martes + 2 = jueves։' },
  { es: 'Tengo tres manzanas. Me como una y compro cuatro más. ¿Cuántas tengo?', hy: 'Երեք խնձոր ունեմ։ Մեկն ուտում եմ և չորս էլ եմ գնում։ Քանի՞սն ունեմ։', opts: ['seis', 'siete', 'cinco'], why: '3 − 1 + 4 = 6 (seis)։' },
  { es: 'El padre de Lucía tiene cinco hijas: Lala, Lele, Lili, Lolo… ¿Cómo se llama la quinta?', hy: 'Լուսիայի հայրն ունի հինգ դուստր՝ Լալա, Լելե, Լիլի, Լոլո… Ինչպե՞ս է կոչվում հինգերորդը։', opts: ['Lucía', 'Lulu', 'Lala'], why: 'Դա Լուսիան է՝ նրա հայրն է։' },
  { es: 'Marta llega antes que Pedro, pero después que Sofía. ¿Quién llega primero?', hy: 'Մարտան գալիս է Պեդրոյից առաջ, բայց Սոֆիայից հետո։ Ո՞վ է գալիս առաջինը։', opts: ['Sofía', 'Marta', 'Pedro'], why: 'Sofía → Marta → Pedro։' },
  { es: '¿Qué pesa más: un kilo de plumas o un kilo de hierro?', hy: 'Ո՞րն է ավելի ծանր՝ մեկ կիլոգրամ փետո՞ւրը, թե՞ մեկ կիլոգրամ երկաթը։', opts: ['pesan lo mismo', 'el hierro', 'las plumas'], why: 'Երկուսն էլ մեկ կիլոգրամ են։' },
  { es: 'Si ayer fue domingo, ¿qué día es mañana?', hy: 'Եթե երեկ կիրակի էր, ի՞նչ օր է վաղը։', opts: ['martes', 'lunes', 'miércoles'], why: 'Ayer domingo → hoy lunes → mañana martes։' },
  { es: 'Un tren sale a las ocho y llega a las diez y media. ¿Cuánto dura el viaje?', hy: 'Գնացքը մեկնում է ժամը ութին և ժամանում տասն անց կեսին։ Որքա՞ն է տևում ճանապարհը։', opts: ['dos horas y media', 'tres horas', 'dos horas'], why: '8:00 → 10:30 = 2 ժամ 30 րոպե։' },
  { es: 'En una carrera adelantas al segundo. ¿En qué posición estás?', hy: 'Մրցավազքում առաջ ես անցնում երկրորդից։ Ո՞ր տեղում ես։', opts: ['segunda', 'primera', 'tercera'], why: 'Նրա տեղն ես զբաղեցնում՝ երկրորդ։' },
  { es: 'El gato es negro. El perro no es blanco ni negro. El pájaro es blanco. ¿De qué color puede ser el perro?', hy: 'Կատուն սև է։ Շունը ոչ սպիտակ է, ոչ սև։ Թռչունը սպիտակ է։ Ի՞նչ գույնի կարող է լինել շունը։', opts: ['marrón', 'negro', 'blanco'], why: 'Ոչ սև, ոչ սպիտակ → marrón (շագանակագույն)։' },
  { es: 'Laura tiene el doble de años que su hermano. Su hermano tiene siete. ¿Cuántos años tiene Laura?', hy: 'Լաուրան եղբորից երկու անգամ մեծ է։ Եղբայրը յոթ տարեկան է։ Քանի՞ տարեկան է Լաուրան։', opts: ['catorce', 'nueve', 'doce'], why: '7 × 2 = 14 (catorce)։' },
  { es: '¿Qué mes tiene veintiocho días?', hy: 'Ո՞ր ամիսն ունի քսանութ օր։', opts: ['todos', 'febrero', 'ninguno'], why: 'Բոլոր ամիսներն ունեն առնվազն 28 օր 😉' },
];
export function Logic() {
  const { answer, reward, gamePlayed, track } = useGame();
  const list = useMemo(() => shuffle(LOGIC).slice(0, 8), []);
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [chosen, setChosen] = useState<string | null>(null);
  const r = list[i];
  const opts = useMemo(() => (r ? shuffle(r.opts) : []), [i]);
  if (!r) return <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 6} /><div className="text-5xl">🧠</div><div className="text-2xl font-bold">{score} / {list.length}</div><button className="btn-primary" onClick={() => { setI(0); setScore(0); }}>🔄 Otra vez</button></div>;
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === r.opts[0]; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('logica', ok, ok ? undefined : { prompt: r.es, given: o, correct: r.opts[0] }); };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={i} max={list.length} />
      <div className="rounded-2xl bg-white p-4 text-lg">🧠 <Es text={r.es} hy={r.hy} /></div>
      {opts.map((o) => <div key={o} role="button" onClick={() => choose(o)} className={`opt ${chosen ? (o === r.opts[0] ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}><Es text={o} tools={false} /></div>)}
      {chosen && <><Explain ok={chosen === r.opts[0]} correct={r.opts[0]} hy={r.why} /><button className="btn-primary w-full" onClick={() => { setChosen(null); if (i + 1 >= list.length) { track('board'); gamePlayed('acertijos', score); reward(12 + score * 3, 5 + score, score >= 7 ? 1 : 0); } setI(i + 1); }}>Siguiente →</button></>}
    </div>
  );
}

// ================= ALIAS =================
export function Alias() {
  const { reward, gamePlayed, track, p } = useGame();
  const [players, setPlayers] = useState<Player[]>(makePlayers('duo'));
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [w, setW] = useState(() => pick(gameWords({ minLen: 4 })));
  const [log, setLog] = useState<{ w: string; ok: boolean }[]>([]);
  const [secs, setSecs] = useState(60);
  const { left, reset } = useCountdown(secs, playing, () => { setPlaying(false); sfx.ding(); });
  const ROUNDS = 4;
  const nextWord = () => setW(pick(gameWords({ minLen: 4 })));
  const mark = (ok: boolean) => { setLog([...log, { w: w.es, ok }]); setPlayers((ps) => ps.map((pl, i) => (i === turn ? { ...pl, score: pl.score + (ok ? 1 : -1 / 2), correct: pl.correct + (ok ? 1 : 0) } : pl))); ok ? sfx.ok() : sfx.bad(); nextWord(); };
  const endRound = () => { const r = round + 1; setRound(r); setTurn(1 - turn); setLog([]); if (r >= ROUNDS) { track('board'); gamePlayed('alias', players[0].score); reward(20 + Math.max(0, players[0].score) * 2, 10, 1); } };
  if (round >= ROUNDS) return <Winner players={players} onAgain={() => { setPlayers(makePlayers('duo')); setRound(0); }} />;
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <Scoreboard players={players} turn={turn} />
      {!playing && left === secs ? (
        <div className="card space-y-2 text-center">
          <Es as="p" text={`Ronda ${round + 1} de ${ROUNDS}. ${players[turn].name} explica las palabras en español sin decirlas. ${players[1 - turn].name} adivina.`} hy={`${players[turn].name === 'Gayane' ? p.name : 'Ուսուցչուհին'} բացատրում է բառերն իսպաներեն՝ առանց դրանք ասելու։ Մյուսը գուշակում է։`} />
          <p className="hy text-sm text-lila-500">Կարելի է ասել՝ «Es un animal…», «Lo usas para…», «Es lo contrario de…»</p>
          <div className="flex justify-center gap-1">{[45, 60, 90].map((s) => <button key={s} className={`chip ${secs === s ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => { setSecs(s); reset(s); }}>{s}s</button>)}</div>
          <button className="btn-primary text-lg" onClick={() => { reset(secs); setPlaying(true); nextWord(); }}>▶ Empezar</button>
        </div>
      ) : playing ? (
        <div className="card space-y-3 text-center">
          <TimerBadge left={left} total={secs} />
          <motion.div key={w.key} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} className="rounded-3xl bg-gradient-to-br from-rosa-100 to-lila-100 p-8"><div className="text-4xl font-bold">{w.es}</div><div className="hy text-sm text-lila-500">{w.hy}</div></motion.div>
          <div className="grid grid-cols-2 gap-3"><button className="btn !bg-emerald-400 !py-4 text-lg text-white" onClick={() => mark(true)}>✔ ¡Adivinada!</button><button className="btn !bg-amber-300 !py-4 text-lg" onClick={() => mark(false)}>⏭️ Pasar</button></div>
        </div>
      ) : (
        <div className="card space-y-2 text-center"><div className="text-2xl font-bold">⏰ ¡Tiempo!</div><div className="flex flex-wrap justify-center gap-1">{log.map((l, k) => <span key={k} className={`chip ${l.ok ? 'bg-emerald-100' : 'bg-red-100'}`}>{l.w}</span>)}</div><button className="btn-primary" onClick={() => { endRound(); reset(secs); }}>Siguiente ronda →</button></div>
      )}
    </div>
  );
}

// ================= DICE BOARD GAME =================
const SPECIAL: Record<number, { icon: string; es: string; hy: string; move: number }> = {
  4: { icon: '🛷', es: '¡Trineo! Avanzas tres casillas.', hy: 'Սահնակ. առաջ ես գնում երեք վանդակ։', move: 3 },
  9: { icon: '🧊', es: 'Hielo: resbalas y retrocedes dos.', hy: 'Սառույց. սահում ես և հետ գնում երկու։', move: -2 },
  13: { icon: '🎁', es: '¡Regalo! Avanzas dos.', hy: 'Նվեր. առաջ երկու։', move: 2 },
  17: { icon: '⛄', es: 'Un muñeco de nieve te bloquea: retrocedes tres.', hy: 'Ձնեմարդը փակում է ճանապարհը. հետ երեք։', move: -3 },
  21: { icon: '☕', es: 'Chocolate caliente: avanzas dos.', hy: 'Տաք շոկոլադ. առաջ երկու։', move: 2 },
  26: { icon: '🌨️', es: 'Tormenta de nieve: vuelves a la casilla veinte.', hy: 'Ձնաբուք. վերադառնում ես 20-րդ վանդակ։', move: -6 },
};
const GOAL = 30;
export function DiceGame() {
  const [mode, setMode] = useState<PlayMode | null>(null);
  if (!mode) return <div className="mx-auto max-w-lg space-y-3"><div className="card"><Es as="p" text="Tira el dado y avanza por el camino de invierno. En cada casilla hay una pregunta: si fallas, vuelves a donde estabas. ¡Gana quien llegue a la casilla treinta!" hy="Նետիր զառը և առաջ գնա ձմեռային ճանապարհով։ Յուրաքանչյուր վանդակում հարց կա. սխալվելու դեպքում վերադառնում ես նախկին տեղդ։ Հաղթում է նա, ով առաջինը հասնի 30-րդ վանդակ։" /></div><PlayerSetup onStart={setMode} /></div>;
  return <Dice key={mode} mode={mode} onExit={() => setMode(null)} />;
}
function Dice({ mode, onExit }: { mode: PlayMode; onExit: () => void }) {
  const { answer, reward, gamePlayed, track, p } = useGame();
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode));
  const [pos, setPos] = useState<number[]>(players.map(() => 0));
  const [turn, setTurn] = useState(0);
  const [die, setDie] = useState<number | null>(null);
  const [q, setQ] = useState<{ prompt: string; opts: string[]; a: string; hy?: string } | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [rolling, setRolling] = useState(false);
  const winner = pos.findIndex((x) => x >= GOAL);
  useEffect(() => { if (winner >= 0) { track('board'); gamePlayed('dados', winner === 0 ? 1 : 0); reward(winner === 0 ? 35 : 12, winner === 0 ? 15 : 5, winner === 0 ? 2 : 0); } }, [winner]);
  const mkQ = () => {
    if (Math.random() < 0.5) { const it = itemsFor('todos', 1, p.teacher.level)[0]; return { prompt: it.prompt, opts: shuffle(it.options), a: it.options[it.answer], hy: it.promptHy }; }
    const qq = pick(QUIZ); return { prompt: qq.q, opts: shuffle(qq.options), a: qq.options[qq.answer] };
  };
  const roll = () => {
    if (rolling || q) return;
    setRolling(true); sfx.beat();
    let k = 0; const id = setInterval(() => { setDie(1 + Math.floor(Math.random() * 6)); if (++k > 8) { clearInterval(id); const d = 1 + Math.floor(Math.random() * 6); setDie(d); setRolling(false); speak(['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][d - 1]); setQ(mkQ()); setChosen(null); setMsg(''); } }, 90);
  };
  const resolve = (ok: boolean) => {
    const d = die!; let np = Math.min(GOAL, pos[turn] + (ok ? d : 0)); let m = ok ? `+${d}` : 'Te quedas en tu casilla.';
    if (ok && SPECIAL[np]) { m += ' ' + SPECIAL[np].es; np = Math.max(0, np + SPECIAL[np].move); }
    setPos(pos.map((x, i) => (i === turn ? np : x))); setMsg(m);
    setPlayers((ps) => ps.map((pl, i) => (i === turn ? { ...pl, score: np, correct: pl.correct + (ok ? 1 : 0) } : pl)));
    setQ(null); setTurn(players.length > 1 ? (turn + 1) % players.length : 0);
  };
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === q!.a; ok ? sfx.ok() : sfx.bad(); answer('dados', ok, ok ? undefined : { prompt: q!.prompt, given: o, correct: q!.a }); setTimeout(() => resolve(ok), 1300); };
  useEffect(() => {
    if (mode !== 'bot' || turn !== 1 || winner >= 0) return;
    const id = setTimeout(() => { const d = 1 + Math.floor(Math.random() * 6); setDie(d); setTimeout(() => { const ok = Math.random() < 0.65; let np = Math.min(GOAL, pos[1] + (ok ? d : 0)); if (ok && SPECIAL[np]) np = Math.max(0, np + SPECIAL[np].move); setPos((ps) => [ps[0], np]); setPlayers((pl) => pl.map((x, i) => (i === 1 ? { ...x, score: np } : x))); setMsg(`🤖 ${ok ? `acierta y avanza ${d}` : 'falla y se queda'}`); setTurn(0); }, 900); }, 800);
    return () => clearTimeout(id);
  }, [turn, winner]);
  if (winner >= 0) return <Winner players={players} onAgain={onExit} />;
  return (
    <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
      <div className="card !p-3">
        <div className="grid grid-cols-6 gap-1">
          {Array.from({ length: GOAL + 1 }, (_, k) => k).map((k) => (
            <div key={k} className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs font-bold ${k === GOAL ? 'bg-oro-300' : SPECIAL[k] ? 'bg-cielo-200' : k % 2 ? 'bg-rosa-50' : 'bg-lila-100'}`}>
              <span className="absolute left-1 top-0.5 text-[10px] opacity-60">{k}</span>
              <span className="text-lg">{k === GOAL ? '🏁' : SPECIAL[k]?.icon ?? (k === 0 ? '🏠' : '❄')}</span>
              <div className="flex">{players.map((pl, i) => pos[i] === k && <motion.span layoutId={'tok' + i} key={i} className="text-lg">{pl.icon}</motion.span>)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Scoreboard players={players} turn={turn} />
        <div className="card space-y-2 text-center">
          <motion.div animate={rolling ? { rotate: [0, 90, 180, 270, 360] } : {}} transition={{ repeat: rolling ? Infinity : 0, duration: 0.4 }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-5xl shadow-lg">{die ? ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][die - 1] : '🎲'}</motion.div>
          {!q && (mode !== 'bot' || turn === 0) && <button className="btn-gold w-full" onClick={roll} disabled={rolling}>🎲 Tirar el dado ({players[turn].name})</button>}
          {msg && <Es as="p" text={msg} tools={false} />}
        </div>
        {q && (
          <div className="card space-y-2 !p-3">
            <Es as="div" className="font-semibold" text={q.prompt} hy={q.hy} />
            {q.opts.map((o) => <div key={o} role="button" onClick={() => choose(o)} className={`opt ${chosen ? (o === q.a ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}>{o}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}

// ================= ESCAPE ROOM =================
interface Lock { id: string; icon: string; title: string; hy: string; clue: string; clueHy: string; answer: string; hint: string }
const ESCAPES: { id: string; es: string; hy: string; intro: string; introHy: string; locks: Lock[] }[] = [
  { id: 'cabana', es: 'La cabaña nevada', hy: 'Ձյունապատ տնակը', intro: 'Estás encerrada en una cabaña en la montaña. Para salir, abre los cuatro candados antes de que se apague la chimenea.', introHy: 'Փակված ես լեռնային տնակում։ Դուրս գալու համար բացիր չորս կողպեքը, մինչև բուխարին կհանգչի։', locks: [
    { id: 'l1', icon: '📕', title: 'El libro', hy: 'Գիրքը', clue: 'En el libro pone: «La contraseña es el plural de "lápiz"».', clueHy: 'Գրքում գրված է՝ «Գաղտնաբառը "lápiz"-ի հոգնակին է»։', answer: 'lápices', hint: 'z → ces' },
    { id: 'l2', icon: '🕰️', title: 'El reloj', hy: 'Ժամացույցը', clue: 'El reloj marca las cinco menos cuarto. Escribe la hora en números (hh:mm), por la tarde.', clueHy: 'Ժամացույցը ցույց է տալիս 5-ից 15 պակաս։ Գրիր ժամը թվերով (hh:mm), երեկոյան։', answer: '16:45', hint: 'menos cuarto = −15 min' },
    { id: 'l3', icon: '🖼️', title: 'El cuadro', hy: 'Նկարը', clue: 'Detrás del cuadro: «Yo ___ (ser) la llave». Escribe el verbo en presente.', clueHy: 'Նկարի հետևում՝ «Yo ___ (ser) la llave»։ Գրիր բայը ներկայով։', answer: 'soy', hint: 'ser: soy, eres, es…' },
    { id: 'l4', icon: '🚪', title: 'La puerta', hy: 'Դուռը', clue: 'Lo contrario de «entrar» abre la puerta.', clueHy: '«entrar» բառի հականիշը բացում է դուռը։', answer: 'salir', hint: 'empieza por S' },
  ] },
  { id: 'museo', es: 'Noche en el museo', hy: 'Գիշերը թանգարանում', intro: 'El museo ha cerrado y tú sigues dentro. Resuelve los enigmas de las salas para encontrar la salida.', introHy: 'Թանգարանը փակվել է, իսկ դու դեռ ներսում ես։ Լուծիր սրահների հանելուկները՝ ելքը գտնելու համար։', locks: [
    { id: 'm1', icon: '🏺', title: 'La vasija', hy: 'Սափորը', clue: 'Ayer yo ___ (ir) al museo. Escribe el verbo en pretérito indefinido.', clueHy: 'Երեկ ես ___ (ir) թանգարան։ Գրիր բայը pretérito indefinido-ով։', answer: 'fui', hint: 'ir = ser en indefinido' },
    { id: 'm2', icon: '🗿', title: 'La estatua', hy: 'Արձանը', clue: 'Cuenta: siete más ocho. Escribe el número en letras.', clueHy: 'Հաշվիր՝ յոթ գումարած ութ։ Գրիր թիվը տառերով։', answer: 'quince', hint: '15' },
    { id: 'm3', icon: '🖌️', title: 'El pintor', hy: 'Նկարիչը', clue: 'El pintor de «Las Meninas» se llama Diego…', clueHy: '«Լաս Մենինաս»-ի հեղինակը Դիեգո… է։', answer: 'velázquez', hint: 'V…' },
    { id: 'm4', icon: '🔐', title: 'La salida', hy: 'Ելքը', clue: 'Si tuviera la llave, ___ (abrir) la puerta. Condicional, yo.', clueHy: 'Եթե բանալին ունենայի, ___ (abrir) դուռը։ Condicional, ես։', answer: 'abriría', hint: '-ía' },
  ] },
  { id: 'cocina', es: 'La cocina del chef', hy: 'Շեֆի խոհանոցը', intro: 'El chef ha cerrado la cocina con un código. ¡La cena es en veinte minutos!', introHy: 'Շեֆը կողպել է խոհանոցը ծածկագրով։ Ընթրիքը քսան րոպեից է։', locks: [
    { id: 'c1', icon: '🥚', title: 'La nevera', hy: 'Սառնարանը', clue: 'Para hacer una tortilla de patatas necesitas patatas y… (plural)', clueHy: 'Կարտոֆիլով ձվածեղի համար պետք է կարտոֆիլ և… (հոգնակի)', answer: 'huevos', hint: '🥚🥚' },
    { id: 'c2', icon: '🔥', title: 'El horno', hy: 'Ջեռոցը', clue: 'Imperativo de «poner» (tú) + la tarta en el horno: «___ la tarta en el horno».', clueHy: '«poner» բայի հրամայականը (դու)։', answer: 'pon', hint: 'irregular: 3 letras' },
    { id: 'c3', icon: '🧂', title: 'El especiero', hy: 'Համեմունքները', clue: 'Lo contrario de «dulce».', clueHy: '«dulce» բառի հականիշը։', answer: 'salado', hint: '🧂' },
    { id: 'c4', icon: '🍽️', title: 'La puerta de servicio', hy: 'Սպասարկման դուռը', clue: 'Ordena las letras: A-E-N-C → momento de comer por la noche.', clueHy: 'Դասավորիր տառերը՝ երեկոյան ուտելու ժամանակը։', answer: 'cena', hint: 'C…' },
  ] },
];
export function Escape() {
  const { answer, reward, gamePlayed, track, teacherMode } = useGame();
  const [room, setRoom] = useState<typeof ESCAPES[number] | null>(null);
  const [open, setOpen] = useState<string[]>([]);
  const [cur, setCur] = useState<Lock | null>(null);
  const [val, setVal] = useState('');
  const [hints, setHints] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [running, setRunning] = useState(false);
  const { left, reset } = useCountdown(300, running, () => setRunning(false));
  const escaped = room && open.length === room.locks.length;
  useEffect(() => { if (escaped) { setRunning(false); sfx.win(); track('board'); gamePlayed('escape-' + room!.id, left); reward(30 + Math.round(left / 10) - hints * 3, 15, hints === 0 ? 2 : 1, '¡Has escapado!'); } }, [escaped]);
  if (!room) return <div className="grid gap-3 sm:grid-cols-3">{ESCAPES.map((e) => <button key={e.id} className="card text-left transition hover:-translate-y-1" onClick={() => { setRoom(e); setOpen([]); setHints(0); reset(300); setRunning(true); speak(e.intro); }}><div className="text-4xl">🔐</div><div className="font-bold">{e.es}</div><div className="hy text-sm text-lila-500">{e.hy}</div></button>)}</div>;
  const timeUp = !running && !escaped;
  const tryOpen = () => {
    const ok = norm(val.trim()) === norm(cur!.answer);
    answer('escape', ok, ok ? undefined : { prompt: cur!.clue, given: val, correct: cur!.answer });
    if (ok) { sfx.ok(); setOpen([...open, cur!.id]); setCur(null); setVal(''); setShowHint(false); } else sfx.bad();
  };
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3 rounded-[2rem] bg-gradient-to-b from-slate-700 to-slate-900 p-4 text-slate-100">
        <div className="flex items-center justify-between"><b>{room.es}</b><TimerBadge left={left} total={300} /></div>
        <Es as="p" text={room.intro} hy={room.introHy} />
        <div className="grid grid-cols-2 gap-3">{room.locks.map((l) => <motion.button whileHover={{ scale: 1.04 }} key={l.id} disabled={open.includes(l.id) || timeUp} onClick={() => { setCur(l); setVal(''); setShowHint(false); speak(l.clue); }} className={`rounded-2xl p-4 text-center ${open.includes(l.id) ? 'bg-emerald-600' : cur?.id === l.id ? 'bg-amber-500' : 'bg-slate-600'}`}><div className="text-4xl">{l.icon}</div><div>{l.title}</div><div>{open.includes(l.id) ? '🔓' : '🔒'}</div></motion.button>)}</div>
      </div>
      <div className="space-y-3">
        {escaped ? <div className="card space-y-2 text-center"><Confetti run /><div className="text-5xl">🚪✨</div><Es as="p" className="text-xl font-bold" text="¡Has escapado!" hy="Դու դուրս եկար։" /><button className="btn-primary" onClick={() => setRoom(null)}>Otra sala</button></div>
          : timeUp ? <div className="card space-y-2 text-center"><div className="text-5xl">⌛</div><Es as="p" text="Se acabó el tiempo. ¡Inténtalo otra vez!" hy="Ժամանակը սպառվեց։ Փորձիր նորից։" /><button className="btn-primary" onClick={() => { setOpen([]); reset(300); setRunning(true); }}>🔄 Reintentar</button></div>
          : cur ? (
            <div className="card space-y-2">
              <div className="text-lg font-bold">{cur.icon} {cur.title}</div>
              <Es as="p" text={cur.clue} hy={cur.clueHy} />
              <input autoFocus className="w-full rounded-xl border-2 border-lila-200 px-3 py-2" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && val && tryOpen()} />
              <div className="flex gap-2"><button className="btn-primary flex-1" disabled={!val} onClick={tryOpen}>🔓 Abrir</button><button className="btn-soft" onClick={() => { if (!showHint) setHints(hints + 1); setShowHint(true); }}>💡</button></div>
              {showHint && <p className="text-sm">💡 {cur.hint}</p>}
              {teacherMode && <p className="text-xs">👩‍🏫 {cur.answer}</p>}
            </div>
          ) : <div className="card hy text-sm">Ընտրիր կողպեքներից մեկը։ Բաց՝ {open.length}/{room.locks.length}</div>}
      </div>
    </div>
  );
}

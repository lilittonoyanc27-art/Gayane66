import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Screen, Confetti, Scoreboard, makePlayers, shuffle, pick, usePaused, type PlayMode, type Player, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { INGREDIENTS, RECIPES, TOOLS, stepText, type Recipe, type Step } from '../data/recipes';
import { useGame } from '../core/store';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

type Mode = 'practica' | 'robot' | 'duo' | 'sorpresa';
const OPTIONAL = ['cebolla', 'ajo', 'queso', 'nueces', 'canela', 'albahaca', 'pimiento', 'nata', 'jamon', 'guisantes'];
const GUESTS = [
  { name: 'Señora Pilar', icon: '👵' }, { name: 'Don Ramón', icon: '👴' }, { name: 'Lucía', icon: '👱‍♀️' }, { name: 'Pablo', icon: '🧑' }, { name: 'La crítica Marta', icon: '🧐' },
];

export default function Kitchen() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [mode, setMode] = useState<Mode>('practica');
  const [without, setWithout] = useState<string | null>(null);
  const [guest, setGuest] = useState(GUESTS[0]);
  const [hint, setHint] = useState(0);
  return (
    <Screen title="MasterChef Gayane" hy="Մաստեր-շեֆ Գայանե" icon="👩‍🍳" onHint={recipe ? () => setHint((h) => h + 1) : undefined}>
      {!recipe ? (
        <Menu onPick={(r, m) => {
          setMode(m);
          const g = pick(GUESTS);
          setGuest(g);
          if (m === 'sorpresa') {
            const opt = r.ingredients.filter((i) => OPTIONAL.includes(i));
            setWithout(opt.length ? pick(opt) : null);
          } else setWithout(null);
          setRecipe(r);
        }} />
      ) : (
        <Cook key={recipe.id + mode} recipe={recipe} mode={mode} without={without} guest={guest} hint={hint} onExit={() => setRecipe(null)} />
      )}
    </Screen>
  );
}

function Menu({ onPick }: { onPick: (r: Recipe, m: Mode) => void }) {
  const { p } = useGame();
  const [mode, setMode] = useState<Mode>('practica');
  const modes: { id: Mode; icon: string; es: string; hy: string }[] = [
    { id: 'practica', icon: '👩‍🍳', es: 'Práctica', hy: 'Պարապմունք' },
    { id: 'robot', icon: '🤖', es: 'Contra el Chef Robot', hy: 'Ռոբոտ շեֆի դեմ' },
    { id: 'duo', icon: '👩‍🏫', es: 'Gayane y Profesora', hy: 'Գայանեն և ուսուցչուհին' },
    { id: 'sorpresa', icon: '🎁', es: 'Pedido sorpresa', hy: 'Անսպասելի պատվեր' },
  ];
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3">
        <span className="text-5xl">👩‍🍳</span>
        <Es as="p" className="flex-1 text-lg" text="¡Hola, Gayane! Soy la chef Carmen. Elige una receta y cocinamos juntas." hy="Բարև, Գայանե։ Ես շեֆ Կարմենն եմ։ Ընտրիր բաղադրատոմս, և միասին կեփենք։" />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {modes.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className={`rounded-2xl p-3 text-center font-semibold ${mode === m.id ? 'bg-gradient-to-r from-rosa-400 to-lila-500 text-white' : 'bg-white/70'}`}>
            <div className="text-2xl">{m.icon}</div>{m.es}<div className="hy text-xs opacity-80">{m.hy}</div>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {RECIPES.map((r) => (
          <motion.button key={r.id} whileHover={{ y: -4 }} onClick={() => { sfx.click(); onPick(r, mode); }} className="relative rounded-3xl border border-white bg-gradient-to-br from-orange-50 to-rosa-100 p-4 text-center shadow-lg">
            {p.recipes.includes(r.id) && <span className="absolute right-2 top-2">✅</span>}
            <div className="text-5xl">{r.icon}</div>
            <div className="font-bold">{r.es}</div>
            <div className="hy text-xs text-lila-500">{r.hy}</div>
            <div className="text-xs">{'⭐'.repeat(r.level)} · {r.steps.length} pasos</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

const CRITIC = [
  { min: 90, es: '¡Increíble! Es el mejor plato que he probado este año.', hy: 'Անհավատալի է։ Սա այս տարվա իմ փորձած լավագույն ուտեստն է։' },
  { min: 70, es: 'Muy rico. Con un poco más de práctica, será perfecto.', hy: 'Շատ համեղ է։ Մի քիչ էլ պարապելով՝ կատարյալ կլինի։' },
  { min: 40, es: 'Está bien, pero hay algunos errores. ¡Ánimo!', hy: 'Լավ է, բայց որոշ սխալներ կան։ Քաջություն։' },
  { min: 0, es: 'Mmm... Hoy no ha salido bien. ¡Inténtalo otra vez!', hy: 'Մմմ... Այսօր լավ չստացվեց։ Փորձիր նորից։' },
];

function Cook({ recipe, mode, without, guest, hint, onExit }: { recipe: Recipe; mode: Mode; without: string | null; guest: { name: string; icon: string }; hint: number; onExit: () => void }) {
  const { reward, set, track, gamePlayed, answer } = useGame();
  const paused = usePaused();
  const steps = useMemo<Step[]>(() => {
    const base: Step[] = recipe.steps.filter((s) => {
      if (!without) return true;
      if ((s.t === 'cut' || s.t === 'add') && s.item === without) return false;
      return true;
    }).map((s) => (s.t === 'wash' && without ? { ...s, items: s.items.filter((i) => i !== without) } : s.t === 'decorate' && without ? { ...s, toppings: s.toppings.filter((i) => i !== without) } : s))
      .filter((s) => !(s.t === 'wash' && s.items.length === 0) && !(s.t === 'decorate' && s.toppings.length === 0));
    return base;
  }, [recipe, without]);
  const needed = recipe.ingredients.filter((i) => i !== without);
  const [stage, setStage] = useState(-2); // -2 order, -1 fridge, 0..n steps, n = done
  const [mistakes, setMistakes] = useState(0);
  const [players, setPlayers] = useState<Player[]>(makePlayers(mode === 'duo' ? 'duo' : mode === 'robot' ? 'bot' : 'solo'));
  const [turn, setTurn] = useState(0);
  const [robot, setRobot] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const stepMistakes = useRef(0);
  const total = steps.length + 1;

  // robot chef and stopwatch
  useEffect(() => {
    if (stage < -1 || stage >= steps.length || paused) return;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      if (mode === 'robot') setRobot((r) => Math.min(total, r + (1 / (6 + recipe.level * 2))));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, paused, mode]);

  const current = stage >= 0 && stage < steps.length ? steps[stage] : null;
  const instr = current ? stepText(current, recipe.es) : null;
  useEffect(() => { if (instr) speak(instr.es); }, [stage]);

  const mistake = (given: string, correct: string) => {
    setMistakes((m) => m + 1);
    stepMistakes.current += 1;
    answer('cocina', false, { prompt: instr?.es ?? 'Nevera', given, correct, note: instr?.hy });
  };
  const advance = () => {
    sfx.ok();
    setPlayers((ps) => ps.map((pl, i) => (i === (mode === 'duo' ? turn : 0) ? { ...pl, score: pl.score + Math.max(2, 10 - stepMistakes.current * 3), correct: pl.correct + (stepMistakes.current === 0 ? 1 : 0) } : pl)));
    stepMistakes.current = 0;
    if (mode === 'duo') setTurn((t) => 1 - t);
    setStage((s) => s + 1);
  };

  const finished = stage >= steps.length;
  const robotWon = mode === 'robot' && robot >= total && !finished;
  const score = Math.max(0, 100 - mistakes * 8 - Math.max(0, elapsed - recipe.time) / 3);
  const stars = score >= 85 ? 3 : score >= 60 ? 2 : 1;
  const critic = CRITIC.find((c) => score >= c.min)!;

  useEffect(() => {
    if (!finished) return;
    sfx.win();
    reward(20 + stars * 10, 10 + stars * 5, stars);
    set((q) => ({ ...q, recipes: q.recipes.includes(recipe.id) ? q.recipes : [...q.recipes, recipe.id] }));
    track('cook');
    gamePlayed('cocina-' + recipe.id, Math.round(score));
    speak(critic.es);
  }, [finished]);

  if (robotWon) {
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <div className="text-6xl">🤖🍽️</div>
        <Es as="h2" className="text-2xl font-bold" text="¡El Chef Robot ha terminado primero!" hy="Ռոբոտ շեֆն առաջինն ավարտեց։" />
        <button className="btn-primary w-full" onClick={onExit}>🔄 Intentarlo otra vez</button>
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
      <div className="space-y-3">
        <div className="card !p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-3xl">{recipe.icon}</span>
            <div className="flex-1"><div className="font-bold">{recipe.es}</div><div className="hy text-xs text-lila-500">{recipe.hy}</div></div>
            <span className="chip bg-white">⏱ {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>
            <span className="chip bg-red-50 text-red-600">✗ {mistakes}</span>
            {players.length > 1 && <Scoreboard players={players} turn={mode === 'duo' ? turn : 0} />}
          </div>
          <Progress value={Math.max(0, stage + 1)} max={total} />
          {mode === 'robot' && <div className="flex items-center gap-2 text-sm">🤖 <div className="flex-1"><Progress value={robot} max={total} color="from-slate-300 to-slate-500" /></div></div>}
        </div>

        {stage === -2 && (
          <div className="card space-y-3 text-center">
            <div className="text-6xl">{guest.icon}</div>
            <div className="font-bold">{guest.name}</div>
            <Es as="p" className="text-xl" text={without ? `Hola. Quiero ${recipe.es.toLowerCase().replace(/^.*?: /, '')}, pero sin ${INGREDIENTS[without].bare}, por favor.` : `¡Hola! Hoy me apetece ${recipe.es.toLowerCase().replace(/^.*?: /, '')}.`}
              hy={without ? `Բարև։ Ուզում եմ «${recipe.hy}», բայց թող ${INGREDIENTS[without].hy} չլինի, խնդրում եմ։` : `Բարև։ Այսօր «${recipe.hy}» եմ ուզում։`} />
            {without && <p className="hy rounded-2xl bg-amber-50 p-2 text-sm">⚠️ Ուշադրություն՝ հատուկ պատվեր է։ Մի վերցրու այդ բաղադրիչը։</p>}
            <button className="btn-primary" onClick={() => setStage(-1)}>👩‍🍳 ¡Marchando! · Սկսում ենք</button>
          </div>
        )}
        {stage === -1 && <FridgeStep needed={needed} forbidden={without} hint={hint} onMistake={mistake} onDone={advance} />}
        {current && instr && (
          <AnimatePresence mode="wait">
            <motion.div key={stage} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="card space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-4xl">👩‍🍳</span>
                <div className="flex-1 rounded-2xl rounded-tl-none bg-rosa-50 p-3"><Es as="div" text={instr.es} hy={instr.hy} className="text-lg font-semibold" />{hint > 0 && <div className="hy mt-1 text-sm text-lila-500">💡 {instr.hy}</div>}</div>
              </div>
              <StepView step={current} onMistake={mistake} onDone={advance} hint={hint} />
            </motion.div>
          </AnimatePresence>
        )}
        {finished && (
          <div className="card space-y-3 text-center">
            <Confetti run />
            <div className="text-7xl floaty">{recipe.icon}</div>
            <div className="text-3xl">{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
            <div className="text-2xl font-bold">{Math.round(score)} / 100</div>
            <div className="flex items-start gap-2 text-left"><span className="text-4xl">🧐</span><div className="rounded-2xl bg-white/80 p-3"><div className="text-xs text-lila-500">La crítica Marta:</div><Es as="div" text={critic.es} hy={critic.hy} /></div></div>
            <div className="flex items-start gap-2 text-left"><span className="text-4xl">{guest.icon}</span><div className="rounded-2xl bg-white/80 p-3"><Es as="div" text={stars >= 2 ? '¡Qué rico! Muchas gracias, chef.' : 'Gracias... ¡la próxima vez seguro que está mejor!'} hy={stars >= 2 ? 'Ինչ համեղ է։ Շատ շնորհակալ եմ, շեֆ։' : 'Շնորհակալություն... հաջորդ անգամ անպայման ավելի լավ կլինի։'} /></div></div>
            {mode === 'robot' && <div className="font-bold">🏆 ¡Has ganado al Chef Robot!</div>}
            {mode === 'duo' && <Scoreboard players={players} />}
            <button className="btn-primary w-full" onClick={onExit}>🍽️ Otra receta</button>
          </div>
        )}
      </div>
      <aside className="card !p-3 space-y-2 self-start">
        <div className="font-bold">📋 Receta</div>
        <div className="flex flex-wrap gap-1">{needed.map((i) => <span key={i} className="chip bg-white text-sm"><span>{INGREDIENTS[i].icon}</span><Es text={INGREDIENTS[i].es} tools={false} /></span>)}</div>
        <ol className="space-y-1 text-sm">
          {steps.map((s, i) => { const tx = stepText(s, recipe.es); return <li key={i} className={`rounded-lg px-2 py-1 ${i === stage ? 'bg-rosa-100 font-semibold' : i < stage ? 'line-through opacity-50' : ''}`}>{i + 1}. {tx.es}</li>; })}
        </ol>
      </aside>
    </div>
  );
}

function FridgeStep({ needed, forbidden, onMistake, onDone, hint }: { needed: string[]; forbidden: string | null; onMistake: (g: string, c: string) => void; onDone: () => void; hint: number }) {
  const [open, setOpen] = useState<'nevera' | 'despensa' | null>(null);
  const [taken, setTaken] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const pool = useMemo(() => {
    const extra = shuffle(Object.keys(INGREDIENTS).filter((k) => !needed.includes(k))).slice(0, 10);
    return shuffle([...needed, ...extra]);
  }, []);
  useEffect(() => { speak('Abre la nevera y la despensa. Coge los ingredientes.'); }, []);
  const take = (id: string) => {
    if (taken.includes(id)) return;
    if (!needed.includes(id)) {
      setBad(id); setTimeout(() => setBad(null), 500);
      onMistake(INGREDIENTS[id].es, needed.map((n) => INGREDIENTS[n].bare).join(', '));
      if (id === forbidden) speak('¡No! El cliente no quiere ' + INGREDIENTS[id].bare);
      return;
    }
    sfx.click();
    speak(INGREDIENTS[id].es);
    const t = [...taken, id];
    setTaken(t);
    if (t.length === needed.length) setTimeout(onDone, 500);
  };
  return (
    <div className="card space-y-3">
      <div className="flex items-start gap-3"><span className="text-4xl">👩‍🍳</span><div className="rounded-2xl bg-rosa-50 p-3"><Es as="div" className="text-lg font-semibold" text="Abre la nevera y la despensa. Coge los ingredientes de la receta." hy="Բաց սառնարանն ու մառանը։ Վերցրու բաղադրատոմսի բաղադրիչները։" /></div></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {(['nevera', 'despensa'] as const).map((place) => (
          <div key={place} className="relative min-h-56 overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-slate-100 to-slate-200 p-2 shadow-inner">
            <div className="mb-1 text-center font-bold">{place === 'nevera' ? '🧊 La nevera' : '🗄️ La despensa'}</div>
            <AnimatePresence>
              {open !== place && (
                <motion.button initial={{ rotateY: 0 }} exit={{ rotateY: -100, opacity: 0 }} style={{ transformOrigin: 'left' }} className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-gradient-to-br from-white to-cielo-200 text-lg font-bold" onClick={() => { sfx.click(); setOpen(place); }}>
                  <span>🚪 Abrir {place === 'nevera' ? 'la nevera' : 'la despensa'}</span>
                </motion.button>
              )}
            </AnimatePresence>
            <div className="grid grid-cols-3 gap-2">
              {pool.filter((id) => INGREDIENTS[id].place === place).map((id) => {
                const ing = INGREDIENTS[id];
                const got = taken.includes(id);
                return (
                  <button key={id} onClick={() => take(id)} className={`rounded-2xl bg-white/80 p-2 text-center text-xs transition ${got ? 'opacity-20' : ''} ${bad === id ? 'shake bg-red-100' : ''} ${hint > 0 && needed.includes(id) && !got ? 'ring-4 ring-oro-300' : ''}`}>
                    <div className="text-3xl">{ing.icon}</div>{ing.es}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl bg-white/60 p-2">🧺 {taken.map((id) => <span key={id} className="text-2xl">{INGREDIENTS[id].icon}</span>)}<span className="ml-auto text-sm">{taken.length}/{needed.length}</span></div>
    </div>
  );
}

function StepView({ step, onMistake, onDone, hint }: { step: Step; onMistake: (g: string, c: string) => void; onDone: () => void; hint: number }) {
  switch (step.t) {
    case 'wash': return <Wash items={step.items} onDone={onDone} />;
    case 'cut': return <Cut item={step.item} times={step.times ?? 4} verb={step.verb ?? 'corta'} onDone={onDone} />;
    case 'tool': return <ToolPick tool={step.tool} onMistake={onMistake} onDone={onDone} hint={hint} />;
    case 'add': return <Add step={step} onMistake={onMistake} onDone={onDone} />;
    case 'mix': return <Mix n={step.n ?? 6} onDone={onDone} />;
    case 'oven': return <Heat kind="horno" temp={step.temp} min={step.min} onMistake={onMistake} onDone={onDone} />;
    case 'stove': return <Heat kind="fuego" min={step.min} onMistake={onMistake} onDone={onDone} />;
    case 'fridge': return <Heat kind="nevera" min={step.min} onMistake={onMistake} onDone={onDone} />;
    case 'decorate': return <Decorate toppings={step.toppings} onDone={onDone} />;
    case 'serve': return <Serve onDone={onDone} />;
  }
}

function Wash({ items, onDone }: { items: string[]; onDone: () => void }) {
  const [washed, setWashed] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const wash = (id: string) => {
    if (washed.includes(id) || active) return;
    setActive(id); sfx.sizzle();
    setTimeout(() => { const w = [...washed, id]; setWashed(w); setActive(null); if (w.length === items.length) setTimeout(onDone, 300); }, 900);
  };
  return (
    <div className="space-y-2 text-center">
      <div className="relative mx-auto h-32 w-56 rounded-b-[3rem] border-4 border-slate-300 bg-gradient-to-b from-sky-100 to-sky-200">
        <div className="absolute -top-8 left-1/2 h-10 w-4 -translate-x-1/2 rounded bg-slate-400" />
        {active && <motion.div className="absolute left-1/2 top-0 h-20 w-2 -translate-x-1/2 bg-sky-400/70" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 0.3 }} />}
        {active && <motion.div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-5xl" animate={{ rotate: [-10, 10, -10] }} transition={{ repeat: Infinity, duration: 0.3 }}>{INGREDIENTS[active].icon}</motion.div>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {items.map((id) => <button key={id} onClick={() => wash(id)} className={`rounded-2xl bg-white p-2 ${washed.includes(id) ? 'ring-4 ring-emerald-300' : ''}`}><div className="text-4xl">{INGREDIENTS[id].icon}</div><div className="text-xs">{washed.includes(id) ? '✨ limpio' : INGREDIENTS[id].es}</div></button>)}
      </div>
      <p className="hy text-xs text-lila-500">Սեղմիր մթերքի վրա՝ ծորակի տակ լվանալու համար</p>
    </div>
  );
}

function Cut({ item, times, verb, onDone }: { item: string; times: number; verb: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const ing = INGREDIENTS[item];
  const hit = () => {
    if (n >= times) return;
    sfx.chop();
    const k = n + 1; setN(k);
    if (k >= times) setTimeout(onDone, 400);
  };
  return (
    <div className="space-y-2 text-center">
      <button onClick={hit} className="relative mx-auto flex h-40 w-72 items-center justify-center gap-1 rounded-2xl border-4 border-amber-700/30 bg-gradient-to-br from-amber-200 to-amber-300 shadow-lg">
        {Array.from({ length: n + 1 }, (_, i) => <motion.span key={i} initial={{ scale: 1.2 }} animate={{ scale: 1, x: (i - n / 2) * 6 }} className="text-4xl" style={{ fontSize: n ? 40 - n * 2 : 64 }}>{ing.icon}</motion.span>)}
        <motion.span key={n} initial={{ y: -40, rotate: -20 }} animate={{ y: 0, rotate: 0 }} className="absolute right-4 top-2 text-4xl">{verb === 'ralla' ? '🧀' : '🔪'}</motion.span>
      </button>
      <Progress value={n} max={times} />
      <p className="hy text-xs text-lila-500">Սեղմիր տախտակին {times} անգամ ({verb === 'pela' ? 'կեղևահանել' : verb === 'ralla' ? 'քերել' : 'կտրատել'})</p>
    </div>
  );
}

function ToolPick({ tool, onMistake, onDone, hint }: { tool: string; onMistake: (g: string, c: string) => void; onDone: () => void; hint: number }) {
  const [bad, setBad] = useState<string | null>(null);
  const opts = useMemo(() => shuffle(Object.keys(TOOLS)), []);
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {opts.map((id) => (
        <button key={id} onClick={() => { if (id === tool) onDone(); else { setBad(id); onMistake(TOOLS[id].es, TOOLS[tool].es); setTimeout(() => setBad(null), 500); } }}
          className={`rounded-2xl bg-white/80 p-3 text-center ${bad === id ? 'shake bg-red-100' : ''} ${hint > 1 && id === tool ? 'ring-4 ring-oro-300' : ''}`}>
          <div className="text-4xl">{TOOLS[id].icon}</div><div className="text-xs font-semibold">{TOOLS[id].es}</div>
        </button>
      ))}
    </div>
  );
}

function Add({ step, onMistake, onDone }: { step: Extract<Step, { t: 'add' }>; onMistake: (g: string, c: string) => void; onDone: () => void }) {
  const ing = INGREDIENTS[step.item];
  const [v, setV] = useState(0);
  const isGr = step.unit === 'gramos';
  const unitIcon = { cucharada: '🥄', cucharadita: '🥄', vaso: '🥛', unidad: ing.icon, pizca: '🤏', gramos: '⚖️' }[step.unit];
  const unitEs = { cucharada: 'cucharada', cucharadita: 'cucharadita', vaso: 'vaso', unidad: 'unidad', pizca: 'pizca', gramos: 'gramos' }[step.unit];
  const confirm = () => {
    if (v === step.n) onDone();
    else { onMistake(`${v} ${unitEs}`, `${step.n} ${unitEs}`); setV(0); }
  };
  return (
    <div className="space-y-3 text-center">
      <div className="flex items-end justify-center gap-6">
        <div className="text-6xl">{ing.icon}</div>
        <div className="relative h-28 w-36 rounded-b-[3rem] border-4 border-lila-300 bg-white/80">
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap-reverse justify-center gap-0.5 p-2 text-lg">{!isGr && Array.from({ length: v }, (_, i) => <motion.span key={i} initial={{ y: -60 }} animate={{ y: 0 }}>{unitIcon}</motion.span>)}</div>
          {isGr && <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold">{v} g</div>}
        </div>
      </div>
      {isGr ? (
        <div className="flex flex-wrap justify-center gap-2">
          {[-50, -10, 10, 50, 100].map((d) => <button key={d} className="btn-soft" onClick={() => { sfx.click(); setV(Math.max(0, v + d)); }}>{d > 0 ? '+' : ''}{d} g</button>)}
        </div>
      ) : (
        <div className="flex justify-center gap-2">
          <button className="btn-soft" onClick={() => setV(Math.max(0, v - 1))}>−</button>
          <button className="btn-blue text-lg" onClick={() => { sfx.click(); setV(v + 1); }}>{unitIcon} + 1 {unitEs}</button>
        </div>
      )}
      <button className="btn-primary" onClick={confirm}>✓ Listo · Պատրաստ է</button>
    </div>
  );
}

function Mix({ n, onDone }: { n: number; onDone: () => void }) {
  const [k, setK] = useState(0);
  const turns = n * 2;
  const stir = () => {
    if (k >= turns) return;
    sfx.click();
    const x = k + 1; setK(x);
    if (x >= turns) setTimeout(onDone, 400);
  };
  return (
    <div className="space-y-2 text-center">
      <button onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') { if (Math.random() < 0.25) stir(); } }} onClick={stir}
        className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full border-8 border-lila-200 bg-gradient-to-br from-amber-50 to-amber-200 shadow-inner">
        <motion.span animate={{ rotate: k * 45 }} className="text-6xl">🥄</motion.span>
        <svg className="absolute inset-0" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#ec4899" strokeWidth="4" strokeDasharray={`${(k / turns) * 289} 289`} transform="rotate(-90 50 50)" /></svg>
      </button>
      <p className="hy text-xs text-lila-500">Սեղմիր կամ շարժիր մատդ/մկնիկը ամանի վրա՝ խառնելու համար</p>
    </div>
  );
}

function Heat({ kind, temp, min, onMistake, onDone }: { kind: 'horno' | 'fuego' | 'nevera'; temp?: number; min: number; onMistake: (g: string, c: string) => void; onDone: () => void }) {
  const paused = usePaused();
  const [on, setOn] = useState(false);
  const [t, setT] = useState(kind === 'horno' ? 150 : 0);
  const [prog, setProg] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'cooking' | 'ready' | 'burnt'>('setup');
  const ready = phase === 'ready';
  useEffect(() => {
    if (phase !== 'cooking' && phase !== 'ready') return;
    if (paused) return;
    const id = setInterval(() => setProg((p) => p + 1), 120);
    return () => clearInterval(id);
  }, [phase, paused]);
  const goal = 25;
  useEffect(() => {
    if (phase === 'cooking' && prog >= goal) { setPhase('ready'); sfx.ding(); speak(kind === 'fuego' ? '¡Ya está! Apaga el fuego.' : '¡Ya está! Sácalo.'); }
    if (phase === 'ready' && prog >= goal + 18) { setPhase('burnt'); sfx.bad(); onMistake(kind === 'fuego' ? 'olvidé apagar el fuego' : 'lo saqué tarde', kind === 'fuego' ? 'apagar el fuego a tiempo' : 'sacarlo a tiempo'); }
  }, [prog]);
  const start = () => {
    if (kind === 'horno' && t !== temp) { onMistake(`${t} grados`, `${temp} grados`); return; }
    sfx.sizzle(); setPhase('cooking'); setProg(0);
  };
  const stop = () => {
    if (phase === 'cooking') { onMistake('demasiado pronto', 'esperar a que esté listo'); return; }
    onDone();
  };
  const icon = kind === 'horno' ? '♨️' : kind === 'fuego' ? '🔥' : '🧊';
  return (
    <div className="space-y-3 text-center">
      <div className={`relative mx-auto flex h-40 w-64 items-center justify-center rounded-3xl border-8 ${kind === 'nevera' ? 'border-sky-200 bg-sky-50' : 'border-slate-500 bg-slate-800'}`}>
        {(phase === 'cooking' || ready) && <motion.span className="text-6xl" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>{icon}</motion.span>}
        {phase === 'burnt' && <span className="text-6xl">💨</span>}
        {phase === 'setup' && <span className="text-sm text-white/80">{kind === 'nevera' ? '' : on ? '🔆' : '⚫'}</span>}
        <div className="absolute bottom-2 left-2 right-2"><Progress value={Math.min(prog, goal)} max={goal} color={ready ? 'from-emerald-300 to-emerald-500' : 'from-amber-300 to-red-400'} /></div>
        <div className="absolute right-2 top-2 rounded-lg bg-black/60 px-2 font-mono text-sm text-emerald-300">{Math.round((Math.min(prog, goal) / goal) * min)}′/{min}′</div>
      </div>
      {phase === 'setup' && (
        <div className="space-y-2">
          {kind !== 'nevera' && <button className={on ? 'btn-soft' : 'btn-gold'} onClick={() => { setOn(!on); sfx.click(); }}>{on ? '✓ Encendido' : kind === 'horno' ? '🔘 Enciende el horno' : '🔘 Enciende el fuego'}</button>}
          {kind === 'horno' && on && (
            <div className="space-y-1">
              <div className="text-2xl font-bold">{t} °C</div>
              <input type="range" min={100} max={250} step={10} value={t} onChange={(e) => setT(Number(e.target.value))} className="w-64 accent-pink-500" />
              <Es as="div" className="text-sm" text={`Pon la temperatura a ${temp} grados.`} hy={`Ջերմաստիճանը դիր ${temp} աստիճան։`} />
            </div>
          )}
          <button className="btn-primary" disabled={kind !== 'nevera' && !on} onClick={start}>{kind === 'horno' ? '🫕 Meter en el horno' : kind === 'fuego' ? '🍳 Empezar a cocinar' : '🧊 Meter en la nevera'}</button>
        </div>
      )}
      {(phase === 'cooking' || ready) && <button className={ready ? 'btn-primary text-lg' : 'btn-soft'} onClick={stop}>{kind === 'fuego' ? '⏻ Apaga el fuego' : kind === 'horno' ? '🧤 Sacar del horno' : '🧊 Sacar de la nevera'}</button>}
      {phase === 'burnt' && <div className="space-y-2"><p className="hy text-red-600">Ուշացար։ Ուտեստը մի փոքր այրվեց։</p><button className="btn-primary" onClick={onDone}>Continuar</button></div>}
      <p className="hy text-xs text-lila-500">Սպասիր զանգին 🔔 և ժամանակին հանիր/անջատիր։</p>
    </div>
  );
}

function Decorate({ toppings, onDone }: { toppings: string[]; onDone: () => void }) {
  const [placed, setPlaced] = useState<{ id: string; x: number; y: number }[]>([]);
  const plate = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const extras = useMemo(() => shuffle(['fresas', 'chocolate', 'nata', 'miel', 'canela', 'albahaca', 'limon', 'azucar']).filter((x) => !toppings.includes(x)).slice(0, 2), []);
  const all = shuffle([...toppings, ...extras]);
  const done = toppings.every((t) => placed.some((p) => p.id === t));
  const drop = (id: string, cx?: number, cy?: number) => {
    const r = plate.current!.getBoundingClientRect();
    const x = cx !== undefined ? ((cx - r.left) / r.width) * 100 : 25 + Math.random() * 50;
    const y = cy !== undefined ? ((cy - r.top) / r.height) * 100 : 25 + Math.random() * 50;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    sfx.click();
    setPlaced((p) => [...p, { id, x, y }]);
  };
  return (
    <div className="space-y-3 text-center" onPointerUp={(e) => { if (drag) { drop(drag, e.clientX, e.clientY); setDrag(null); } }}>
      <div ref={plate} className="relative mx-auto h-56 w-56 rounded-full border-8 border-white bg-gradient-to-br from-amber-100 to-orange-200 shadow-xl"
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData('text'); if (id) drop(id, e.clientX, e.clientY); }}>
        {placed.map((p, i) => <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl" style={{ left: p.x + '%', top: p.y + '%' }}>{INGREDIENTS[p.id].icon}</motion.span>)}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {all.map((id) => (
          <div key={id} draggable onDragStart={(e) => e.dataTransfer.setData('text', id)} onPointerDown={(e) => { if (e.pointerType === 'touch') setDrag(id); }} onClick={() => drop(id)}
            className="cursor-grab touch-none select-none rounded-2xl bg-white p-2 text-center active:cursor-grabbing">
            <div className="text-3xl">{INGREDIENTS[id].icon}</div><div className="text-xs">{INGREDIENTS[id].bare}</div>
          </div>
        ))}
      </div>
      <p className="hy text-xs text-lila-500">Քաշիր (կամ սեղմիր) զարդարանքները ափսեի վրա։ Կարող ես ավելացնել նաև քո ընտրածները։</p>
      <button className="btn-primary" disabled={!done} onClick={onDone}>✨ ¡Precioso! Continuar</button>
    </div>
  );
}

function Serve({ onDone }: { onDone: () => void }) {
  const [served, setServed] = useState(false);
  return (
    <div className="space-y-3 text-center">
      <div className="flex items-end justify-center gap-6 text-6xl">
        <motion.span animate={served ? { x: 120, opacity: 0 } : {}} transition={{ duration: 0.8 }}>🍽️</motion.span>
        <span>🪑</span><span>🧑‍🤝‍🧑</span>
      </div>
      <button className="btn-primary text-lg" disabled={served} onClick={() => { setServed(true); sfx.ding(); speak('¡Que aproveche!'); setTimeout(onDone, 900); }}>🛎️ Servir · ¡Que aproveche!</button>
    </div>
  );
}

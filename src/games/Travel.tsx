import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Confetti, shuffle, Explain, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { CITIES, type City } from '../data/travel';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak } from '../core/speech';
import { sfx } from '../core/sound';

/** Travel agency: visit 8 cities, solve situational tasks, earn passport stamps. */
export default function Travel({ route }: { route: string[] }) {
  const { p } = useGame();
  const city = CITIES.find((c) => c.id === route[1]);
  if (city) return <Screen title={`Viaje a ${city.es}`} hy={`Ճամփորդություն դեպի ${city.hy}`} icon={city.flag} back="agencia"><Trip key={city.id} city={city} /></Screen>;
  return (
    <Screen title="Agencia de viajes Sol y Nieve" hy="«Արև և ձյուն» տուրիստական գործակալություն" icon="🧳">
      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <div className="card flex items-center gap-3 !p-4"><span className="text-5xl">👩‍💼🌍</span><Es as="p" className="text-lg" text="¡Hola! ¿Adónde quieres viajar hoy? Completa las misiones de cada ciudad para conseguir un sello en tu pasaporte." hy="Բարև։ Ո՞ւր ես ուզում ճամփորդել այսօր։ Կատարիր յուրաքանչյուր քաղաքի առաջադրանքները՝ անձնագրիդ կնիք ստանալու համար։" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {CITIES.map((c) => (
              <motion.button whileHover={{ y: -4 }} key={c.id} onClick={() => { sfx.click(); go('agencia/' + c.id); }} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${c.color} p-4 text-left shadow-lg`}>
                <div className="text-4xl">{c.flag}</div>
                <div className="text-xl font-bold">{c.es}</div>
                <div className="hy text-sm">{c.hy} · {c.countryHy}</div>
                <div className="text-xs">📍 {c.landmark}</div>
                {p.stamps.includes(c.id) && <div className="absolute right-3 top-3 rotate-12 rounded-full border-4 border-rosa-500 px-2 py-1 text-xs font-bold text-rosa-500">VISITADO</div>}
              </motion.button>
            ))}
          </div>
        </div>
        <Passport />
      </div>
    </Screen>
  );
}

function Passport() {
  const { p } = useGame();
  return (
    <div className="h-fit rounded-3xl bg-gradient-to-b from-[#7f1d1d] to-[#4c0519] p-4 text-amber-100 shadow-2xl">
      <div className="text-center text-sm tracking-widest">PASAPORTE · ԱՆՁՆԱԳԻՐ</div>
      <div className="my-2 text-center text-4xl">🛂</div>
      <div className="text-center font-bold">{p.name}</div>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-amber-50 p-3 text-[#4c0519]">
        {CITIES.map((c) => (
          <div key={c.id} className={`flex aspect-square flex-col items-center justify-center rounded-full border-4 border-dashed text-center text-xs ${p.stamps.includes(c.id) ? 'rotate-[-8deg] border-rosa-500 text-rosa-600' : 'border-gray-300 text-gray-300'}`}>
            <span className="text-2xl">{p.stamps.includes(c.id) ? c.flag : '·'}</span><b>{c.es}</b>
          </div>
        ))}
      </div>
      <div className="mt-2 text-center text-sm">{p.stamps.length} / {CITIES.length} sellos</div>
    </div>
  );
}

function Trip({ city }: { city: City }) {
  const { p, set, answer, reward, track, gamePlayed, teacherMode } = useGame();
  const [i, setI] = useState(-1);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const t = city.tasks[i];
  const opts = useMemo(() => (t ? shuffle(t.options) : []), [i]);
  useEffect(() => { if (t) speak(t.npc); else if (i === -1) speak(city.fact); }, [i]);
  if (i === -1) return (
    <div className={`mx-auto max-w-2xl space-y-3 rounded-[2rem] bg-gradient-to-br ${city.color} p-6 text-center shadow-xl`}>
      <div className="text-7xl">✈️{city.flag}</div>
      <h2 className="text-3xl font-bold">{city.es}</h2>
      <Es as="p" className="text-lg" text={city.fact} hy={city.factHy} />
      <p>📍 <Es text={city.landmark} hy={city.landmarkHy} /></p>
      <button className="btn-primary text-lg" onClick={() => setI(0)}>🛬 ¡Aterrizar!</button>
    </div>
  );
  if (!t) {
    const passed = score >= city.tasks.length - 1;
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <Confetti run={passed} />
        <div className="text-6xl">{passed ? '🛂✅' : '🧳'}</div>
        <div className="text-2xl font-bold">{score} / {city.tasks.length}</div>
        {passed ? <Es as="p" text={`¡Sello de ${city.es} conseguido!`} hy={`${city.hy}-ի կնիքը ստացված է։`} /> : <p className="hy">Կնիք ստանալու համար պետք է առնվազն {city.tasks.length - 1} ճիշտ պատասխան։ Փորձիր նորից։</p>}
        <div className="flex justify-center gap-2"><button className="btn-soft" onClick={() => { setI(-1); setScore(0); }}>🔄 Repetir</button><button className="btn-primary" onClick={() => go('agencia')}>🌍 Otra ciudad</button></div>
      </div>
    );
  }
  const choose = (o: string) => { if (chosen) return; setChosen(o); const ok = o === t.options[0]; ok ? sfx.ok() : sfx.bad(); if (ok) setScore(score + 1); answer('viajes', ok, ok ? undefined : { prompt: t.npc, given: o, correct: t.options[0], note: t.why }); };
  const next = () => {
    setChosen(null);
    if (i + 1 >= city.tasks.length) {
      const final = score;
      const passed = final >= city.tasks.length - 1;
      track('travel'); gamePlayed('viaje-' + city.id, final);
      if (passed && !p.stamps.includes(city.id)) { set((x) => ({ ...x, stamps: [...x.stamps, city.id] })); reward(40, 25, 2, `Sello: ${city.es} ${city.flag}`); sfx.win(); }
      else reward(10 + final * 4, 4 + final * 2, 0);
    }
    setI(i + 1);
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <Progress value={i} max={city.tasks.length} />
      <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-3"><span className="text-4xl">{t.icon}</span><Es text={t.sit} hy={t.sitHy} /></div>
      <div className="flex items-start gap-3"><span className="text-4xl">🧑</span><div className="rounded-3xl rounded-tl-none bg-white p-3"><Es text={t.npc} hy={t.npcHy} /></div></div>
      {opts.map((o) => <div key={o} role="button" onClick={() => choose(o)} className={`opt ${chosen ? (o === t.options[0] ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}><Es text={o} tools={false} />{teacherMode && !chosen && o === t.options[0] && ' 👩‍🏫✓'}</div>)}
      {chosen && <><Explain ok={chosen === t.options[0]} correct={t.options[0]} hy={t.why} /><button className="btn-primary w-full" onClick={next}>Siguiente →</button></>}
    </div>
  );
}

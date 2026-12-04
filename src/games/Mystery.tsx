import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Screen, Confetti, shuffle, Explain } from '../components/ui';
import { Es } from '../components/Translate';
import { CASES, type Case, type MObject } from '../data/mysteries';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak, norm } from '../core/speech';
import { sfx, music } from '../core/sound';

type Stage = 'intro' | 'explore' | 'accuse' | 'end';

export default function Mystery({ route }: { route: string[] }) {
  const { p } = useGame();
  useEffect(() => { music.setTheme('mystery'); return () => music.setTheme('map'); }, []);
  const c = CASES.find((x) => x.id === route[1]);
  if (c) return <Screen title={c.title.es} hy={c.title.hy} icon="🕵️‍♀️" back="misterio" bg="mystery"><Investigation key={c.id} c={c} /></Screen>;
  return (
    <Screen title="La casa misteriosa" hy="Խորհրդավոր տուն · Խուզարկու Գայանե" icon="🕯️">
      <div className="space-y-3">
        <div className="rounded-[2rem] bg-gradient-to-b from-slate-800 to-slate-900 p-6 text-center text-slate-100 shadow-2xl">
          <div className="text-6xl">🕯️🔎🗝️</div>
          <Es as="p" className="text-lg" text="Busca pistas en las habitaciones, abre cajones, habla con los testigos y descubre la verdad." hy="Սենյակներում հետքեր փնտրիր, դարակներ բացիր, խոսիր վկաների հետ և բացահայտիր ճշմարտությունը։" />
          <p className="hy mt-2 text-sm text-slate-300">Վկաները պատմում են անցյալ ժամանակներով (pretérito indefinido, imperfecto)։</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c, k) => (
            <motion.button whileHover={{ y: -4 }} key={c.id} onClick={() => { sfx.click(); go('misterio/' + c.id); }} className="relative rounded-3xl bg-slate-800 p-4 text-left text-slate-100 shadow-xl">
              <div className="text-4xl">{c.icon}</div>
              <div className="text-xs text-slate-400">Caso {k + 1}</div>
              <div className="text-lg font-bold">{c.title.es}</div>
              <div className="hy text-sm text-slate-300">{c.title.hy}</div>
              {p.cases.includes(c.id) && <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2 text-xs font-bold">RESUELTO</span>}
            </motion.button>
          ))}
        </div>
      </div>
    </Screen>
  );
}

function Investigation({ c }: { c: Case }) {
  const { p, set, reward, track, answer, gamePlayed, teacherMode } = useGame();
  const [stage, setStage] = useState<Stage>('intro');
  const [room, setRoom] = useState(c.rooms[0].id);
  const [clues, setClues] = useState<string[]>([]);
  const [inv, setInv] = useState<string[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const [obj, setObj] = useState<MObject | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [heard, setHeard] = useState<string[]>([]);
  const [witness, setWitness] = useState<string | null>(null);
  const [cipherIn, setCipherIn] = useState('');
  const [cipherOk, setCipherOk] = useState(false);
  const [decision, setDecision] = useState<number | null>(null);
  const [accused, setAccused] = useState<string | null>(null);
  const [why, setWhy] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const whyOpts = useMemo(() => shuffle(c.why.options.map((o, k) => ({ ...o, k }))), [c.id]);
  const notes = clues.filter((k) => c.clues[k]);
  const total = Object.keys(c.clues).length;

  const addClue = (k?: string) => { if (k && !clues.includes(k)) { setClues((x) => [...x, k]); sfx.ding(); } };
  const openObj = (o: MObject) => {
    setMsg(null); setCode(''); setObj(o);
    if (!o.lock || opened.includes(o.id)) reveal(o);
  };
  const reveal = (o: MObject) => {
    setOpened((x) => (x.includes(o.id) ? x : [...x, o.id]));
    addClue(o.clue);
    if (o.gives && !inv.includes(o.gives)) { setInv((x) => [...x, o.gives!]); sfx.coin(); }
    speak(o.text.es);
  };
  const tryCode = () => {
    if (!obj?.lock) return;
    if (norm(code) === norm(obj.lock.code ?? '')) { sfx.ok(); reveal(obj); }
    else { sfx.bad(); setMistakes((m) => m + 1); setMsg('Código incorrecto · Սխալ ծածկագիր'); }
  };
  const tryKey = () => {
    if (!obj?.lock) return;
    if (inv.includes(obj.lock.key ?? '')) { sfx.ok(); reveal(obj); }
    else { sfx.bad(); setMsg('Necesitas una llave · Բանալի է պետք'); }
  };
  const finish = () => {
    const ok = accused === c.culprit && why === c.why.answer;
    answer('misterio', ok, ok ? undefined : { prompt: c.why.q.es, given: `${accused} / ${why !== null ? c.why.options[why].es : ''}`, correct: c.why.options[c.why.answer].es });
    setStage('end');
    if (ok) {
      sfx.win(); track('mystery'); gamePlayed('caso-' + c.id, notes.length);
      if (!p.cases.includes(c.id)) set((x) => ({ ...x, cases: [...x.cases, c.id] }));
      reward(50 + notes.length * 5 - mistakes * 2, 30, 3, `Caso resuelto: ${c.title.es}`);
    } else sfx.bad();
  };

  if (stage === 'intro') return (
    <div className="mx-auto max-w-2xl space-y-3 rounded-[2rem] bg-slate-800 p-6 text-slate-100 shadow-2xl">
      <div className="text-center text-6xl">{c.icon}</div>
      {c.intro.map((l) => <Es key={l.es} as="p" className="text-lg" text={l.es} hy={l.hy} />)}
      <button className="btn-gold w-full" onClick={() => { setStage('explore'); speak(c.intro.map((x) => x.es).join(' ')); }}>🔎 Empezar la investigación</button>
    </div>
  );
  if (stage === 'end') {
    const ok = accused === c.culprit && why === c.why.answer;
    return (
      <div className="card mx-auto max-w-xl space-y-3 text-center">
        <Confetti run={ok} />
        <div className="text-6xl">{ok ? '🏅🕵️‍♀️' : '🤔'}</div>
        <Es as="p" className="text-lg" text={ok ? c.ending.good.es : c.ending.bad.es} hy={ok ? c.ending.good.hy : c.ending.bad.hy} />
        {ok ? <div>🗒️ {notes.length}/{total} pistas · ❌ {mistakes}</div> : null}
        <div className="flex justify-center gap-2">
          {!ok && <button className="btn-gold" onClick={() => { setStage('accuse'); setAccused(null); setWhy(null); }}>🔁 Revisar y acusar de nuevo</button>}
          <button className="btn-primary" onClick={() => go('misterio')}>📁 Otros casos</button>
        </div>
      </div>
    );
  }
  const r = c.rooms.find((x) => x.id === room)!;
  const w = c.witnesses.find((x) => x.id === witness);
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
      <div className="space-y-3">
        {stage === 'explore' && (
          <>
            <div className="flex flex-wrap gap-2">{c.rooms.map((x) => <button key={x.id} onClick={() => { setRoom(x.id); setObj(null); }} className={`chip ${room === x.id ? 'bg-slate-800 text-white' : 'bg-white'}`}>{x.icon} {x.name.es}</button>)}</div>
            <div className="rounded-[2rem] bg-gradient-to-b from-slate-700 to-slate-900 p-4 text-slate-100 shadow-xl">
              <div className="mb-2 text-lg font-bold">{r.icon} <Es text={r.name.es} hy={r.name.hy} /></div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {r.objects.map((o) => (
                  <motion.button whileHover={{ scale: 1.05 }} key={o.id} onClick={() => openObj(o)} className={`rounded-2xl p-3 text-center ${opened.includes(o.id) ? 'bg-slate-600' : 'bg-slate-700 ring-1 ring-amber-300/40'}`}>
                    <div className="text-4xl">{o.icon}</div><div className="text-sm">{o.name.es}</div>{o.lock && !opened.includes(o.id) && <div>🔒</div>}
                  </motion.button>
                ))}
              </div>
              <AnimatePresence>
                {obj && r.objects.includes(obj) && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3 space-y-2 rounded-2xl bg-amber-50 p-3 text-[#3b2150]">
                    {opened.includes(obj.id) ? <Es as="p" text={obj.text.es} hy={obj.text.hy} /> : obj.lock?.type === 'code' ? (
                      <>
                        <p>🔒 <Es text={obj.lock.hint.es} hy={obj.lock.hint.hy} /></p>
                        <div className="flex gap-2"><input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2 font-mono tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && tryCode()} placeholder="código" /><button className="btn-primary" onClick={tryCode}>🔓</button></div>
                        {teacherMode && <div className="text-xs">👩‍🏫 {obj.lock.code}</div>}
                      </>
                    ) : (
                      <><p>🔒 <Es text={obj.lock!.hint.es} hy={obj.lock!.hint.hy} /></p><button className="btn-primary" onClick={tryKey}>🗝️ Usar llave</button></>
                    )}
                    {msg && <p className="hy text-sm text-red-600">{msg}</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="card !p-3">
              <div className="mb-2 font-bold">🗣️ Testigos</div>
              <div className="flex flex-wrap gap-2">{c.witnesses.map((x) => <button key={x.id} className={`chip ${witness === x.id ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => { setWitness(x.id); if (!heard.includes(x.id)) setHeard([...heard, x.id]); speak(x.statement.map((s) => s.es).join(' '), { pitch: x.icon.includes('👩') ? 1.3 : 0.8 }); }}>{x.icon} {x.name} · <span className="font-normal">{x.role.es}</span></button>)}</div>
              {w && <div className="mt-2 space-y-1 rounded-2xl bg-white p-3">{w.statement.map((s) => <Es key={s.es} as="p" text={s.es} hy={s.hy} />)}{teacherMode && w.lie && <p className="text-xs">👩‍🏫 Este testigo miente.</p>}</div>}
            </div>
            {c.cipher && (
              <div className="card space-y-2 !p-3">
                <div className="font-bold">🔐 Mensaje cifrado</div>
                <Es as="p" text={c.cipher.prompt.es} hy={c.cipher.prompt.hy} />
                <div className="text-center font-mono text-2xl tracking-[0.4em]">{c.cipher.encoded}</div>
                {cipherOk ? <div className="text-center font-bold text-emerald-600">✔ {c.cipher.answer}</div> : (
                  <div className="flex gap-2"><input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2 font-mono uppercase tracking-widest" value={cipherIn} onChange={(e) => setCipherIn(e.target.value)} />
                    <button className="btn-primary" onClick={() => { if (norm(cipherIn).replace(/\s/g, '') === norm(c.cipher!.answer).replace(/\s/g, '')) { setCipherOk(true); addClue(c.cipher!.clue); } else { sfx.bad(); setMistakes((m) => m + 1); setMsg(null); } }}>✔</button>
                    <button className="btn-soft" title="Pista" onClick={() => speak(c.cipher!.hint.es)}>💡</button></div>
                )}
                {!cipherOk && <p className="hy text-xs text-lila-500">💡 {c.cipher.hint.hy}</p>}
              </div>
            )}
            {heard.length >= 2 && (
              <div className="card space-y-2 !p-3">
                <div className="font-bold">⚖️ Decisión</div>
                <Es as="p" text={c.decision.q.es} hy={c.decision.q.hy} />
                {c.decision.options.map((o, k) => <div key={k} role="button" onClick={() => { if (decision === null) { setDecision(k); o.good ? sfx.ok() : (sfx.bad(), setMistakes((m) => m + 1)); if (o.good) addClue('decision'); } }} className={`opt ${decision === k ? (o.good ? 'opt-ok' : 'opt-bad') : ''}`}><Es text={o.t.es} hy={o.t.hy} tools={false} /></div>)}
                {decision !== null && <Es as="p" className="rounded-2xl bg-white p-2" text={c.decision.options[decision].result.es} hy={c.decision.options[decision].result.hy} />}
              </div>
            )}
            <button className="btn-gold w-full" disabled={notes.length < Math.ceil(total / 2) || heard.length < c.witnesses.length} onClick={() => setStage('accuse')}>⚖️ Estoy lista para resolver el caso</button>
            {(notes.length < Math.ceil(total / 2) || heard.length < c.witnesses.length) && <p className="hy text-center text-xs text-lila-500">Գործը լուծելու համար գտիր առնվազն {Math.ceil(total / 2)} հետք և լսիր բոլոր վկաներին։</p>}
          </>
        )}
        {stage === 'accuse' && (
          <div className="card space-y-3">
            <Es as="h3" className="text-xl font-bold" text="¿Quién es el responsable?" hy="Ո՞վ է պատասխանատուն" />
            <div className="flex flex-wrap gap-2">{c.suspects.map((s) => <button key={s.id} onClick={() => setAccused(s.id)} className={`rounded-2xl border-2 p-3 text-center ${accused === s.id ? 'border-rosa-400 bg-rosa-50' : 'border-lila-200 bg-white'}`}><div className="text-4xl">{s.icon}</div>{s.name}</button>)}</div>
            <Es as="h3" className="text-lg font-bold" text={c.why.q.es} hy={c.why.q.hy} />
            {whyOpts.map((o) => <div key={o.k} role="button" onClick={() => setWhy(o.k)} className={`opt ${why === o.k ? '!border-rosa-400 !bg-rosa-50' : ''}`}><Es text={o.es} hy={o.hy} tools={false} /></div>)}
            <div className="flex gap-2"><button className="btn-soft" onClick={() => setStage('explore')}>← Seguir investigando</button><button className="btn-primary flex-1" disabled={!accused || why === null} onClick={finish}>⚖️ Acusar</button></div>
            {teacherMode && <p className="text-xs">👩‍🏫 {c.suspects.find((s) => s.id === c.culprit)?.name} · {c.why.options[c.why.answer].es}</p>}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <div className="card !p-3">
          <div className="font-bold">🗒️ Cuaderno de pistas ({notes.length}/{total})</div>
          {notes.length === 0 && <p className="hy text-sm text-lila-500">Դեռ հետքեր չկան։ Սեղմիր առարկաների վրա։</p>}
          <ul className="space-y-1">{notes.map((k) => <li key={k} className="rounded-xl bg-amber-50 p-2 text-sm"><Es text={c.clues[k].es} hy={c.clues[k].hy} tools={false} /></li>)}</ul>
        </div>
        <div className="card !p-3"><div className="font-bold">🎒 Inventario</div>{inv.length ? inv.map((x) => <span key={x} className="chip mr-1 bg-white">🗝️ {x}</span>) : <span className="text-sm text-lila-500">—</span>}</div>
        <Explain ok={mistakes === 0} hy={`Սխալներ՝ ${mistakes}։ Ուշադիր կարդա վկաների ցուցմունքները՝ ինչ-որ մեկը կարող է ստել։`} />
      </div>
    </div>
  );
}

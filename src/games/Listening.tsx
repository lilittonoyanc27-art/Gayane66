import { useEffect, useMemo, useState } from 'react';
import { Screen, GameCard, Confetti, shuffle, pick, Explain, Progress } from '../components/ui';
import { Es } from '../components/Translate';
import { TextPlayer, TextList } from '../components/TextPlayer';
import { TEXTS, type Text } from '../data/texts';
import { gameWords } from '../data';
import { useGame } from '../core/store';
import { go } from '../core/router';
import { speak, norm, ttsSupported } from '../core/speech';
import { sfx } from '../core/sound';

/** Cine Estrella: listening comprehension, dictation and "what did you hear?". */
export default function Listening({ route }: { route: string[] }) {
  const { p } = useGame();
  const sub = route[1];
  const [text, setText] = useState<Text | null>(null);
  if (sub === 'textos') return (
    <Screen title="Comprensión auditiva" hy="Լսողական ըմբռնում" icon="🎧" back="cine">
      {text ? <TextPlayer key={text.id} text={text} mode="listen" onDone={() => setText(null)} /> : <TextList texts={TEXTS} onPick={setText} done={(id) => p.games['listen-' + id]?.best} />}
    </Screen>
  );
  if (sub === 'dictado') return <Screen title="Dictado" hy="Թելադրություն" icon="✍️" back="cine"><Dictation /></Screen>;
  if (sub === 'oido') return <Screen title="¿Qué has oído?" hy="Ի՞նչ լսեցիր" icon="👂" back="cine"><WhatHeard /></Screen>;
  return (
    <Screen title="Cine Estrella" hy="«Աստղ» կինոթատրոն · Լսողական մարզումներ" icon="🎬">
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#2a1638] to-[#4b1f5c] p-6 text-center text-white">
          <div className="text-6xl">🎬🍿</div>
          <Es as="p" className="text-lg" text="Apaga el móvil, abre bien los oídos y disfruta de la película." hy="Անջատիր հեռախոսը, լավ լսիր և վայելիր ֆիլմը։" />
          {!ttsSupported() && <p className="hy mt-2 text-sm text-amber-200">Այս զննիչում իսպաներեն ձայն չգտնվեց. օգտագործիր Chrome, Edge կամ Safari։</p>}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <GameCard icon="🎧" title="Escenas y diálogos" hy={`${TEXTS.length} տեքստ՝ հարցերով`} onClick={() => go('cine/textos')} />
          <GameCard icon="✍️" title="Dictado" hy="Լսիր նախադասությունը և գրիր այն" onClick={() => go('cine/dictado')} color="from-cielo-100 to-lila-100" />
          <GameCard icon="👂" title="¿Qué has oído?" hy="Լսիր բառը և ընտրիր ճիշտը" onClick={() => go('cine/oido')} color="from-amber-100 to-rosa-100" />
        </div>
      </div>
    </Screen>
  );
}

function diffWords(given: string, target: string) {
  const g = norm(given).split(/\s+/);
  return target.split(/\s+/).map((w, i) => ({ w, ok: g[i] === norm(w) }));
}

function Dictation() {
  const { p, answer, reward, track, gamePlayed } = useGame();
  const [lvl, setLvl] = useState('A1');
  const pool = useMemo(() => shuffle(TEXTS.filter((t) => t.level <= lvl).flatMap((t) => t.lines).filter((l) => l.es.split(' ').length <= (lvl === 'A1' ? 7 : 12))).slice(0, 8), [lvl]);
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const line = pool[i];
  useEffect(() => { if (line) speak(line.es, { rate: p.settings.rate * 0.9 }); }, [i, lvl]);
  if (!line) return (
    <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 6} /><div className="text-5xl">✍️</div><div className="text-2xl font-bold">{score} / {pool.length}</div>
      <button className="btn-primary" onClick={() => { setI(0); setScore(0); setLvl(lvl === 'A1' ? 'A2' : lvl); }}>🔄 Otra vez</button></div>
  );
  const parts = diffWords(typed, line.es);
  const ok = parts.every((x) => x.ok) && norm(typed).split(/\s+/).length === parts.length;
  const check = () => {
    setChecked(true);
    const good = parts.filter((x) => x.ok).length / parts.length >= 0.85;
    answer('audicion', good, good ? undefined : { prompt: 'Dictado', given: typed, correct: line.es });
    if (good) { setScore((s) => s + 1); sfx.ok(); } else sfx.bad();
  };
  const next = () => {
    setChecked(false); setTyped('');
    if (i + 1 >= pool.length) { track('listen'); reward(15 + score * 4, 6 + score, score >= 6 ? 1 : 0); gamePlayed('dictado', score); }
    setI(i + 1);
  };
  return (
    <div className="card mx-auto max-w-2xl space-y-3">
      <div className="flex gap-1">{['A1', 'A2', 'B1', 'B2'].map((l) => <button key={l} className={`chip ${lvl === l ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => { setLvl(l); setI(0); setScore(0); setTyped(''); setChecked(false); }}>{l}</button>)}</div>
      <Progress value={i} max={pool.length} />
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => speak(line.es, { rate: p.settings.rate * 0.9 })}>🔊 Escuchar</button>
        <button className="btn-soft" onClick={() => speak(line.es, { rate: 0.6 })}>🐢 Despacio</button>
      </div>
      <p className="hy text-sm text-lila-500">Լսիր և գրիր նախադասությունը իսպաներեն։ Շեշտերը կարելի է չդնել։</p>
      <textarea className="w-full rounded-2xl border-2 border-lila-200 p-3" rows={2} value={typed} disabled={checked} onChange={(e) => setTyped(e.target.value)} placeholder="Escribe lo que oyes…" />
      {!checked ? <button className="btn-gold w-full" disabled={!typed.trim()} onClick={check}>✔ Comprobar</button> : (
        <>
          <div className="rounded-2xl bg-white p-3 text-lg">{parts.map((x, k) => <span key={k} className={`mr-1 ${x.ok ? 'text-emerald-600' : 'rounded bg-red-100 text-red-600'}`}>{x.w}</span>)}</div>
          <Explain ok={ok} correct={line.es} hy={line.hy} />
          <button className="btn-primary w-full" onClick={next}>Siguiente →</button>
        </>
      )}
    </div>
  );
}

function WhatHeard() {
  const { answer, reward, track, gamePlayed } = useGame();
  const words = useMemo(() => gameWords({ minLen: 3, maxLen: 10 }), []);
  const make = () => {
    const w = pick(words);
    const similar = shuffle(words.filter((x) => x.key !== w.key && (x.key[0] === w.key[0] || x.key.slice(-2) === w.key.slice(-2)))).slice(0, 3);
    const opts = similar.length === 3 ? similar : shuffle(words.filter((x) => x.key !== w.key)).slice(0, 3);
    return { w, opts: shuffle([w, ...opts]) };
  };
  const [round, setRound] = useState(make);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => { speak(round.w.key); }, [round]);
  if (n >= 10) return (
    <div className="card mx-auto max-w-md space-y-2 text-center"><Confetti run={score >= 8} /><div className="text-5xl">👂</div><div className="text-2xl font-bold">{score} / 10</div>
      <button className="btn-primary" onClick={() => { setN(0); setScore(0); setRound(make()); }}>🔄 Otra vez</button></div>
  );
  const choose = (k: string) => {
    if (chosen) return;
    setChosen(k); const ok = k === round.w.key;
    answer('audicion', ok, ok ? undefined : { prompt: '🔊', given: k, correct: round.w.key });
    if (ok) { setScore(score + 1); sfx.ok(); } else sfx.bad();
  };
  const next = () => {
    setChosen(null);
    if (n + 1 >= 10) { track('listen'); reward(12 + score * 2, 5 + score, score >= 9 ? 1 : 0); gamePlayed('oido', score); }
    setN(n + 1); setRound(make());
  };
  return (
    <div className="card mx-auto max-w-lg space-y-3 text-center">
      <Progress value={n} max={10} />
      <button className="btn-primary mx-auto !rounded-full !p-8 text-5xl" onClick={() => speak(round.w.key)}>🔊</button>
      <button className="btn-soft" onClick={() => speak(round.w.key, { rate: 0.55 })}>🐢 Más despacio</button>
      <div className="grid grid-cols-2 gap-2">
        {round.opts.map((o) => <button key={o.key} onClick={() => choose(o.key)} className={`opt !justify-center text-lg ${chosen ? (o.key === round.w.key ? 'opt-ok' : o.key === chosen ? 'opt-bad' : '') : ''}`}>{o.key}</button>)}
      </div>
      {chosen && <><div className="hy">{round.w.es} — {round.w.hy}</div><button className="btn-primary w-full" onClick={next}>Siguiente →</button></>}
    </div>
  );
}

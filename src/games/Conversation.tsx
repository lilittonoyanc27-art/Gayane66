import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Screen, Confetti, shuffle, Tabs } from '../components/ui';
import { Es } from '../components/Translate';
import { DIALOGS, DIALOG_TOPICS, type Dialog, type DOption } from '../data/dialogs';
import { useGame } from '../core/store';
import { listen, norm, recognitionSupported, speak } from '../core/speech';
import { sfx } from '../core/sound';

export default function Conversation() {
  const { p } = useGame();
  const [topic, setTopic] = useState<string>(p.teacher.dialogTopic);
  const [d, setD] = useState<Dialog | null>(null);
  const list = DIALOGS.filter((x) => (topic === 'todos' || x.topic === topic) && x.topic !== 'hotel');
  return (
    <Screen title="Cafetería La Estrella" hy="«Աստղ» սրճարան · Իրական զրույցներ" icon="☕" back={d ? 'cafeteria' : undefined}>
      {d ? <DialogPlayer key={d.id} dialog={d} onExit={() => setD(null)} /> : (
        <div className="space-y-3">
          <div className="card flex items-center gap-3 !p-4"><span className="text-5xl">☕</span><Es as="p" className="text-lg" text="Siéntate y habla con tus amigos. Puedes elegir, escribir o decir tu respuesta." hy="Նստիր և խոսիր ընկերներիդ հետ։ Կարող ես ընտրել, գրել կամ բարձրաձայն ասել պատասխանը։" /></div>
          <div className="flex flex-wrap gap-1">
            <button className={`chip ${topic === 'todos' ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setTopic('todos')}>Todos</button>
            {Object.entries(DIALOG_TOPICS).filter(([k]) => k !== 'hotel').map(([k, v]) => <button key={k} className={`chip ${topic === k ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setTopic(k)}>{v.es}</button>)}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((x) => (
              <motion.button whileHover={{ y: -3 }} key={x.id} className="card flex items-center gap-3 !p-3 text-left" onClick={() => { sfx.click(); setD(x); }}>
                <span className="text-4xl">{x.icon}</span>
                <div><div className="font-bold">{x.es}</div><div className="hy text-xs text-lila-500">{x.hy}</div><div className="text-xs">{x.npc} · {DIALOG_TOPICS[x.topic]?.es}</div></div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </Screen>
  );
}

interface Msg { who: 'npc' | 'me'; es: string; hy: string }

/** Branching dialogue player: choose, type or speak; the answer decides the next line. */
export function DialogPlayer({ dialog, onExit }: { dialog: Dialog; onExit: () => void }) {
  const { answer, reward, track, gamePlayed } = useGame();
  const [nodeId, setNodeId] = useState(dialog.start);
  const [log, setLog] = useState<Msg[]>([]);
  const [mode, setMode] = useState<'elegir' | 'escribir' | 'voz'>('elegir');
  const [typed, setTyped] = useState('');
  const [hint, setHint] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [good, setGood] = useState(0);
  const [ended, setEnded] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const node = dialog.nodes[nodeId];
  const opts = useMemo(() => (node ? shuffle(node.options) : []), [nodeId]);

  useEffect(() => {
    if (!node) return;
    setLog((l) => [...l, { who: 'npc', es: node.es, hy: node.hy }]);
    speak(node.es, { pitch: 1.1 });
  }, [nodeId]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [log]);

  const choose = (o: DOption, said?: string) => {
    setLog((l) => [...l, { who: 'me', es: said ?? o.es, hy: o.hy }]);
    setHint(null); setTyped('');
    answer('dialogos', o.good, o.good ? undefined : { prompt: node.es, given: said ?? o.es, correct: node.options.find((x) => x.good)?.es ?? '', note: 'Ավելի ամբողջական և քաղաքավարի պատասխան տուր։' });
    if (o.good) setGood((g) => g + 1);
    if (o.next === 'end') {
      setEnded(true); track('dialog'); reward(15 + good * 3, 8, 1); gamePlayed('dialogo-' + dialog.id, good + (o.good ? 1 : 0));
    } else setTimeout(() => setNodeId(o.next), 500);
  };
  const matchFree = (text: string) => {
    const t = norm(text);
    let best: DOption | null = null, bestScore = 0;
    for (const o of node.options) {
      const s = o.kw.filter((k) => t.includes(norm(k))).length + (norm(o.es) === t ? 5 : 0);
      if (s > bestScore) { bestScore = s; best = o; }
    }
    if (best && bestScore > 0) choose(best, text);
    else { sfx.bad(); setHint(text); speak('Perdona, no te he entendido. ¿Puedes repetirlo?'); }
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      <div className="card flex items-center gap-3 !p-3"><span className="text-5xl">{dialog.icon}</span><div className="flex-1"><div className="font-bold">{dialog.npc}</div><div className="text-sm">{dialog.es} <span className="hy text-lila-500">· {dialog.hy}</span></div></div><span className="chip bg-white">💬 {good}</span></div>
      <div className="card max-h-[45vh] space-y-2 overflow-auto !p-3">
        {log.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.who === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-3xl px-4 py-2 ${m.who === 'me' ? 'rounded-br-none bg-gradient-to-r from-rosa-400 to-lila-500 text-white' : 'rounded-bl-none bg-white'}`}>
              {m.who === 'npc' ? <Es as="div" text={m.es} hy={m.hy} /> : <div>{m.es}</div>}
            </div>
          </motion.div>
        ))}
        <div ref={bottom} />
      </div>
      {ended ? (
        <div className="card space-y-2 text-center"><Confetti run /><Es as="h2" className="text-2xl font-bold" text="¡Conversación terminada! Hablas muy bien." hy="Զրույցն ավարտվեց։ Շատ լավ ես խոսում։" /><button className="btn-primary" onClick={onExit}>💬 Otra conversación</button></div>
      ) : node && (
        <div className="card space-y-3 !p-3">
          <Tabs value={mode} onChange={setMode} items={[{ id: 'elegir', label: '👆 Elegir' }, { id: 'escribir', label: '⌨️ Escribir' }, ...(recognitionSupported() ? [{ id: 'voz' as const, label: '🎙️ Hablar' }] : [])]} />
          {mode === 'elegir' && <div className="grid gap-2">{opts.map((o) => <div key={o.es} role="button" className="opt" onClick={() => choose(o)}><Es text={o.es} hy={o.hy} /></div>)}</div>}
          {mode === 'escribir' && (
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl border-2 border-lila-200 px-3 py-2" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && typed.trim() && matchFree(typed)} placeholder="Escribe en español…" />
              <button className="btn-primary" disabled={!typed.trim()} onClick={() => matchFree(typed)}>➤</button>
            </div>
          )}
          {mode === 'voz' && (
            <button className={`btn-primary w-full text-lg ${listening ? 'animate-pulse' : ''}`} onClick={() => { setListening(true); listen((t) => { setListening(false); matchFree(t); }, () => setListening(false)); }}>{listening ? '🎙️ Escuchando…' : '🎙️ Pulsa y habla en español'}</button>
          )}
          {!recognitionSupported() && <p className="hy text-xs text-lila-500">Այս զննիչը չի աջակցում ձայնի ճանաչումը. օգտագործիր տեքստային ռեժիմը։</p>}
          {hint !== null && <div className="hy hy-keep rounded-2xl bg-amber-50 p-2 text-sm">«{hint}» — չհասկացա։ Փորձիր այս տարբերակներից մեկի նման՝ {node.options.map((o) => o.es).join(' / ')}</div>}
        </div>
      )}
    </div>
  );
}

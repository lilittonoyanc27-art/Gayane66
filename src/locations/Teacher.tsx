import { useState } from 'react';
import { Screen, Tabs, GameCard } from '../components/ui';
import { useGame } from '../core/store';
import { TOPICS } from '../data/grammar';
import { DIALOG_TOPICS } from '../data/dialogs';
import { QUIZ_TOPICS } from '../data/quiz';
import { go } from '../core/router';
import { sfx } from '../core/sound';

type Tab = 'ajustes' | 'lanzar' | 'errores' | 'contenido' | 'reset';

export default function Teacher() {
  const { p, set, teacherMode, setTeacherMode } = useGame();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<Tab>('ajustes');

  if (!teacherMode) {
    const first = !p.teacher.pin;
    return (
      <Screen title="Panel de la Profesora" hy="Ուսուցչուհու վահանակ" icon="👩‍🏫" pausable={false}>
        <div className="card mx-auto max-w-sm space-y-3 text-center">
          <div className="text-6xl">🔐</div>
          <p className="hy text-sm">{first ? 'Ստեղծիր PIN կոդ (4 թիվ), որպեսզի աշակերտուհին չտեսնի պատասխանները։' : 'Մուտքագրիր ուսուցչուհու PIN կոդը։'}</p>
          <input className={`w-full rounded-xl border-2 px-3 py-2 text-center text-2xl tracking-[0.5em] ${err ? 'border-red-400 shake' : 'border-lila-200'}`} inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
          <button className="btn-primary w-full" disabled={pin.length !== 4} onClick={() => {
            if (first) { set((q) => ({ ...q, teacher: { ...q.teacher, pin } })); setTeacherMode(true); sfx.ok(); }
            else if (pin === p.teacher.pin) { setTeacherMode(true); sfx.ok(); }
            else { setErr(true); sfx.bad(); setTimeout(() => setErr(false), 600); }
          }}>{first ? 'Crear PIN y entrar' : 'Entrar'}</button>
        </div>
      </Screen>
    );
  }

  const T = p.teacher;
  const upd = (patch: Partial<typeof T>) => set((q) => ({ ...q, teacher: { ...q.teacher, ...patch } }));
  return (
    <Screen title="Panel de la Profesora" hy="Ուսուցչուհու վահանակ" icon="👩‍🏫" pausable={false}>
      <div className="space-y-3">
        <div className="card flex flex-wrap items-center gap-2 !p-3">
          <span className="chip bg-emerald-100 text-emerald-700">✓ Modo profesora activo: las respuestas correctas se marcan con 👩‍🏫✓</span>
          <button className="btn-soft ml-auto" onClick={() => setTeacherMode(false)}>🔒 Salir del modo profesora</button>
        </div>
        <Tabs value={tab} onChange={setTab} items={[{ id: 'ajustes', label: '⚙️ Ajustes' }, { id: 'lanzar', label: '🚀 Lanzar juego' }, { id: 'errores', label: '📝 Errores de Gayane' }, { id: 'contenido', label: '➕ Mis palabras y tareas' }, { id: 'reset', label: '♻️ Reiniciar' }]} />
        {tab === 'ajustes' && (
          <div className="card grid gap-4 sm:grid-cols-2">
            <label className="space-y-1"><div className="font-semibold">Nivel · Մակարդակ</div>
              <select className="w-full rounded-xl border border-lila-200 bg-white p-2" value={T.level} onChange={(e) => upd({ level: e.target.value as typeof T.level })}>
                {['todos', 'A1', 'A2', 'B1', 'B2'].map((l) => <option key={l}>{l}</option>)}
              </select></label>
            <label className="space-y-1"><div className="font-semibold">Tema de gramática · Թեմա</div>
              <select className="w-full rounded-xl border border-lila-200 bg-white p-2" value={T.topic} onChange={(e) => upd({ topic: e.target.value })}>
                <option value="todos">Todos los temas</option>{TOPICS.map((t) => <option key={t.id} value={t.id}>{t.level} · {t.es}</option>)}
              </select></label>
            <label className="space-y-1"><div className="font-semibold">Número de preguntas: {T.count}</div>
              <input type="range" min={5} max={30} value={T.count} onChange={(e) => upd({ count: Number(e.target.value) })} className="w-full accent-pink-500" /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={T.timer} onChange={(e) => upd({ timer: e.target.checked })} className="h-5 w-5 accent-pink-500" /> <span className="font-semibold">Temporizador activado · Ժամաչափ</span></label>
            <label className="space-y-1"><div className="font-semibold">Tema de diálogo · Զրույցի թեմա</div>
              <select className="w-full rounded-xl border border-lila-200 bg-white p-2" value={T.dialogTopic} onChange={(e) => upd({ dialogTopic: e.target.value })}>
                <option value="todos">Todos</option>{Object.entries(DIALOG_TOPICS).map(([k, v]) => <option key={k} value={k}>{v.es}</option>)}
              </select></label>
            <label className="space-y-1"><div className="font-semibold">Velocidad de voz: {p.settings.rate.toFixed(2)}</div>
              <input type="range" min={0.5} max={1.3} step={0.05} value={p.settings.rate} onChange={(e) => set((q) => ({ ...q, settings: { ...q.settings, rate: Number(e.target.value) } }))} className="w-full accent-pink-500" /></label>
            <label className="space-y-1"><div className="font-semibold">Cambiar PIN</div>
              <input className="w-full rounded-xl border border-lila-200 p-2" maxLength={4} inputMode="numeric" placeholder="nuevo PIN" onBlur={(e) => e.target.value.length === 4 && upd({ pin: e.target.value })} /></label>
          </div>
        )}
        {tab === 'lanzar' && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <GameCard icon="⚔️" title="Duelo de gramática" hy="Քերականական մենամարտ" onClick={() => go('escuela/duelo')} />
            <GameCard icon="⚡" title="Conjugación rápida" hy="Արագ խոնարհում" onClick={() => go('escuela/conjugar')} />
            <GameCard icon="📺" title="Millonario" hy="Միլիոնատեր" onClick={() => go('tv')} />
            <GameCard icon="⏱️" title="Concurso rápido" hy="Արագության վիկտորինա" onClick={() => go('casino/rapido')} />
            <GameCard icon="🗣️" title="Alias" hy="Բացատրիր բառը" onClick={() => go('plaza/alias')} />
            <GameCard icon="🕵️" title="Detective juntas" hy="Համատեղ հետաքննություն" onClick={() => go('misterio')} />
            <GameCard icon="👩‍🍳" title="Cocinar juntas" hy="Միասին ճաշ եփել" onClick={() => go('cocina')} />
            <GameCard icon="🎨" title="Estudio creativo" hy="Ստեղծագործական ստուդիա" onClick={() => go('biblioteca/creativo')} />
            <GameCard icon="💬" title="Conversación" hy="Զրույց" onClick={() => go('cafeteria')} />
            <GameCard icon="♟️" title="Ajedrez" hy="Շախմատ" onClick={() => go('plaza/ajedrez')} />
            <GameCard icon="🃏" title="Cartas UNO" hy="Քարտեր" onClick={() => go('plaza/uno')} />
            <GameCard icon="✅" title="Verdad o mentira" hy="Ճիշտ թե սուտ" onClick={() => go('casino/verdad')} />
          </div>
        )}
        {tab === 'errores' && (
          <div className="card space-y-2">
            <h3 className="font-bold">Errores recientes ({p.mistakes.length})</h3>
            {p.mistakes.length === 0 && <p>Sin errores todavía.</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              {p.mistakes.slice(0, 60).map((m, i) => (
                <div key={i} className="rounded-xl bg-white/70 p-2 text-sm">
                  <div className="text-xs text-lila-500">{m.area} · {new Date(m.date).toLocaleDateString()}</div>
                  <div>{m.prompt}</div><div>❌ {m.given} → ✅ <b>{m.correct}</b></div>
                </div>
              ))}
            </div>
            <h3 className="pt-2 font-bold">Estadística por tema</h3>
            <div className="grid gap-1 text-sm sm:grid-cols-3">{Object.entries(p.grammar).map(([k, v]) => <div key={k} className="rounded-lg bg-white/60 px-2 py-1">{k}: {v.ok}/{v.total}</div>)}</div>
          </div>
        )}
        {tab === 'contenido' && <CustomContent />}
        {tab === 'reset' && (
          <div className="card space-y-2">
            <p>Reiniciar los resultados de un juego concreto (no borra el progreso general):</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(p.games).map((g) => <button key={g} className="btn-soft" onClick={() => set((q) => { const games = { ...q.games }; delete games[g]; return { ...q, games }; })}>♻️ {g}</button>)}
              {Object.keys(p.games).length === 0 && <span>No hay resultados.</span>}
            </div>
            <button className="btn-soft" onClick={() => set((q) => ({ ...q, grammar: {} }))}>♻️ Estadística de gramática</button>
            <button className="btn-soft" onClick={() => set((q) => ({ ...q, mistakes: [] }))}>♻️ Historial de errores</button>
          </div>
        )}
      </div>
    </Screen>
  );
}

function CustomContent() {
  const { p, set } = useGame();
  const [es, setEs] = useState('');
  const [hy, setHy] = useState('');
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '', '', '']);
  const [topic, setTopic] = useState('general');
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="card space-y-2">
        <h3 className="font-bold">➕ Nueva palabra · Նոր բառ</h3>
        <input className="w-full rounded-xl border border-lila-200 p-2" placeholder="Español (ej.: la mandarina)" value={es} onChange={(e) => setEs(e.target.value)} />
        <input className="hy w-full rounded-xl border border-lila-200 p-2" placeholder="Հայերեն" value={hy} onChange={(e) => setHy(e.target.value)} />
        <button className="btn-primary w-full" disabled={!es || !hy} onClick={() => { set((x) => ({ ...x, custom: { ...x.custom, words: [...x.custom.words, { es: es.trim(), hy: hy.trim() }] } })); setEs(''); setHy(''); sfx.ok(); }}>Añadir</button>
        <div className="flex flex-wrap gap-1 text-sm">{p.custom.words.map((w, i) => (
          <span key={i} className="chip bg-white">{w.es} — <span className="hy">{w.hy}</span> <button onClick={() => set((x) => ({ ...x, custom: { ...x.custom, words: x.custom.words.filter((_, j) => j !== i) } }))}>✕</button></span>
        ))}</div>
      </div>
      <div className="card space-y-2">
        <h3 className="font-bold">➕ Nueva pregunta (aparece en Millonario y en el concurso)</h3>
        <input className="w-full rounded-xl border border-lila-200 p-2" placeholder="Pregunta en español" value={q} onChange={(e) => setQ(e.target.value)} />
        {opts.map((o, i) => <input key={i} className={`w-full rounded-xl border p-2 ${i === 0 ? 'border-emerald-400' : 'border-lila-200'}`} placeholder={i === 0 ? '✅ Respuesta correcta' : `❌ Opción incorrecta ${i}`} value={o} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} />)}
        <select className="w-full rounded-xl border border-lila-200 bg-white p-2" value={topic} onChange={(e) => setTopic(e.target.value)}>{Object.entries(QUIZ_TOPICS).map(([k, v]) => <option key={k} value={k}>{v.es}</option>)}</select>
        <button className="btn-primary w-full" disabled={!q || opts.some((o) => !o)} onClick={() => { set((x) => ({ ...x, custom: { ...x.custom, questions: [...x.custom.questions, { q, options: opts, answer: 0, topic }] } })); setQ(''); setOpts(['', '', '', '']); sfx.ok(); }}>Añadir pregunta</button>
        <div className="space-y-1 text-sm">{p.custom.questions.map((cq, i) => (
          <div key={i} className="flex justify-between rounded-lg bg-white/70 px-2 py-1"><span>{cq.q}</span><button onClick={() => set((x) => ({ ...x, custom: { ...x.custom, questions: x.custom.questions.filter((_, j) => j !== i) } }))}>✕</button></div>
        ))}</div>
      </div>
    </div>
  );
}

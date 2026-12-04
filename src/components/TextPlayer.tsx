import { useEffect, useMemo, useState } from 'react';
import { Es } from './Translate';
import { Confetti, shuffle, Explain } from './ui';
import { useGame } from '../core/store';
import { speak, speakSequence, stopSpeaking, ttsSupported } from '../core/speech';
import { sfx } from '../core/sound';
import { TEXT_TYPES, type Text } from '../data/texts';

const VOICES: Record<string, number> = {};
const pitchFor = (who?: string) => { if (!who) return 1; if (!(who in VOICES)) VOICES[who] = [0.85, 1.25, 1, 1.4, 0.7][Object.keys(VOICES).length % 5]; return VOICES[who]; };

/** Listening / reading player: speed control, repeat any line, subtitles toggle, comprehension questions. */
export function TextPlayer({ text, mode, onDone }: { text: Text; mode: 'listen' | 'read'; onDone: () => void }) {
  const { p, set, answer, reward, track, gamePlayed, teacherMode } = useGame();
  const [line, setLine] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [subs, setSubs] = useState(mode === 'read' || p.settings.subtitles);
  const [showHy, setShowHy] = useState(false);
  const [stage, setStage] = useState<'text' | 'quiz' | 'done'>('text');
  const [qi, setQi] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const rate = p.settings.rate;
  const qs = useMemo(() => text.questions.map((q) => ({ ...q, correct: q.options[0], shuffled: shuffle(q.options) })), [text.id]);
  useEffect(() => () => stopSpeaking(), []);

  const playAll = () => {
    setPlaying(true);
    speakSequence(text.lines.map((l) => ({ text: l.es, pitch: pitchFor(l.who) })), rate, setLine, () => { setPlaying(false); setLine(-1); });
  };
  const stop = () => { stopSpeaking(); setPlaying(false); setLine(-1); };
  const pickOpt = (o: string) => {
    if (chosen) return;
    const q = qs[qi]; const ok = o === q.correct;
    setChosen(o); ok ? sfx.ok() : sfx.bad();
    if (ok) setScore((s) => s + 1);
    answer(mode === 'listen' ? 'audicion' : 'lectura', ok, ok ? undefined : { prompt: q.q, given: o, correct: q.correct });
  };
  const nextQ = () => {
    setChosen(null);
    if (qi + 1 < qs.length) setQi(qi + 1);
    else {
      setStage('done'); track(mode === 'listen' ? 'listen' : 'answer');
      reward(10 + score * 5, 5 + score * 2, score === qs.length ? 1 : 0);
      gamePlayed(`${mode}-${text.id}`, score);
    }
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      <div className="card space-y-3 !p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="flex-1 text-xl font-bold"><Es text={text.es} hy={text.hy} /></h2>
          <span className="chip bg-lila-100">{text.level}</span>
        </div>
        {mode === 'listen' && (
          <div className="flex flex-wrap items-center gap-2">
            {!ttsSupported() && <p className="hy text-sm text-red-500">Այս զննիչում խոսքի սինթեզ չկա. միացրու ենթագրերը և կարդա։</p>}
            {playing ? <button className="btn-soft" onClick={stop}>⏹ Parar</button> : <button className="btn-primary" onClick={playAll}>▶ Escuchar todo</button>}
            <label className="flex items-center gap-2 text-sm">🐢<input type="range" min={0.5} max={1.3} step={0.05} value={rate} onChange={(e) => set((x) => ({ ...x, settings: { ...x.settings, rate: Number(e.target.value) } }))} />🐇 <b>{rate.toFixed(2)}×</b></label>
            <button className={`chip ${subs ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setSubs(!subs)}>💬 Subtítulos</button>
          </div>
        )}
        <button className={`chip ${showHy ? 'bg-lila-500 text-white' : 'bg-white'}`} onClick={() => setShowHy(!showHy)}>ՀԱՅ թարգմանություն</button>
        <div className="space-y-1">
          {text.lines.map((l, i) => (
            <div key={i} className={`flex items-start gap-2 rounded-2xl p-2 transition ${line === i ? 'bg-rosa-100 ring-2 ring-rosa-400' : 'bg-white/70'}`}>
              <button className="btn-soft !px-2 !py-1 text-sm" title="Repetir" onClick={() => { setLine(i); speak(l.es, { rate, pitch: pitchFor(l.who), onEnd: () => setLine(-1) }); }}>🔁</button>
              <div className="flex-1">
                {l.who && <b className="mr-1 text-lila-700">{l.who}:</b>}
                {subs || teacherMode ? <Es text={l.es} tools={false} /> : <span className="tracking-widest text-lila-300">• • • • • •</span>}
                {showHy && <div className="hy text-sm text-lila-500">{l.hy}</div>}
              </div>
            </div>
          ))}
        </div>
        {stage === 'text' && <button className="btn-gold w-full" onClick={() => { stop(); setStage('quiz'); }}>❓ Responder preguntas ({qs.length})</button>}
      </div>
      {stage === 'quiz' && qs[qi] && (
        <div className="card space-y-2">
          <div className="text-sm text-lila-500">{qi + 1} / {qs.length}</div>
          <Es as="h3" className="text-lg font-bold" text={qs[qi].q} />
          {qs[qi].shuffled.map((o) => (
            <div key={o} role="button" onClick={() => pickOpt(o)} className={`opt ${chosen ? (o === qs[qi].correct ? 'opt-ok' : o === chosen ? 'opt-bad' : '') : ''}`}>
              <Es text={o} tools={false} />{teacherMode && !chosen && o === qs[qi].correct && ' 👩‍🏫✓'}
            </div>
          ))}
          {chosen && <><Explain ok={chosen === qs[qi].correct} correct={qs[qi].correct} hy="Վերադարձիր տեքստին և գտիր այն տողը, որտեղ ասվում է այս մասին։" /><button className="btn-primary w-full" onClick={nextQ}>Siguiente →</button></>}
        </div>
      )}
      {stage === 'done' && (
        <div className="card space-y-2 text-center">
          <Confetti run={score === qs.length} />
          <div className="text-5xl">{score === qs.length ? '🏆' : '👍'}</div>
          <div className="text-2xl font-bold">{score} / {qs.length}</div>
          <button className="btn-primary" onClick={onDone}>📚 Otro texto</button>
        </div>
      )}
    </div>
  );
}

export function TextList({ texts, onPick, done }: { texts: Text[]; onPick: (t: Text) => void; done: (id: string) => number | undefined }) {
  const [lvl, setLvl] = useState('todos');
  return (
    <div className="space-y-2">
      <div className="flex gap-1">{['todos', 'A1', 'A2', 'B1', 'B2'].map((l) => <button key={l} className={`chip ${lvl === l ? 'bg-rosa-400 text-white' : 'bg-white'}`} onClick={() => setLvl(l)}>{l}</button>)}</div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {texts.filter((t) => lvl === 'todos' || t.level === lvl).map((t) => {
          const best = done(t.id);
          return (
            <button key={t.id} className="card flex items-center gap-3 !p-3 text-left transition hover:-translate-y-1" onClick={() => { sfx.click(); onPick(t); }}>
              <span className="text-3xl">{TYPE_ICON[t.type] ?? '📄'}</span>
              <div className="flex-1"><div className="font-bold">{t.es}</div><div className="hy text-xs text-lila-500">{t.hy}</div></div>
              <span className="chip bg-lila-100 text-xs">{t.level}</span>
              {best !== undefined && <span title="mejor resultado">⭐{best}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
const TYPE_ICON: Record<string, string> = Object.fromEntries(Object.entries(TEXT_TYPES).map(([k, v]) => [k, v.icon]));

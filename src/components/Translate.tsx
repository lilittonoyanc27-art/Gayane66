import React, { createContext, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { exampleFor, grammarHint, lookup, transliterate, CATEGORY_HY } from '../core/dictionary';
import { speak } from '../core/speech';
import { useGame } from '../core/store';
import { sfx } from '../core/sound';

interface Target { word: string; sentence?: string; sentenceHy?: string; tab: 'word' | 'sentence' }
const Ctx = createContext<(t: Target) => void>(() => {});
export const useTranslate = () => useContext(Ctx);

export function TranslateProvider({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState<Target | null>(null);
  const { p } = useGame();
  useEffect(() => { document.body.classList.toggle('hy-hidden', !p.settings.hyAlways); }, [p.settings.hyAlways]);
  useEffect(() => hideTranslations(), []);
  return (
    <Ctx.Provider value={setT}>
      {children}
      <AnimatePresence>{t && <Popup t={t} onClose={() => setT(null)} setTab={(tab) => setT({ ...t, tab })} />}</AnimatePresence>
    </Ctx.Provider>
  );
}

function Popup({ t, onClose, setTab }: { t: Target; onClose: () => void; setTab: (tab: Target['tab']) => void }) {
  const { saveWord, hasWord } = useGame();
  const info = lookup(t.word);
  const e = info.entry;
  const ex = exampleFor(e ? e.key : info.word, t.sentence);
  const saved = e ? hasWord(e.es) : false;
  const hint = grammarHint(e);
  return (
    <motion.div className="hy-zone fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/25 p-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="glass w-full max-w-md rounded-3xl p-5 max-h-[85vh] overflow-auto"
        initial={{ y: 40, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, opacity: 0 }}
        onClick={(ev) => ev.stopPropagation()}
      >
        {t.sentence && (
          <div className="mb-3 flex rounded-2xl bg-lila-100 p-1 text-sm font-semibold">
            <button className={`flex-1 rounded-xl py-1.5 ${t.tab === 'word' ? 'bg-white shadow' : ''}`} onClick={() => setTab('word')}>Palabra · Բառ</button>
            <button className={`flex-1 rounded-xl py-1.5 ${t.tab === 'sentence' ? 'bg-white shadow' : ''}`} onClick={() => setTab('sentence')}>Frase · Նախադասություն</button>
          </div>
        )}
        {t.tab === 'sentence' && t.sentence ? (
          <div className="space-y-3">
            <p className="text-lg font-semibold">{t.sentence}</p>
            <button className="btn-soft text-sm" onClick={() => speak(t.sentence!)}>🔊 Escuchar</button>
            <p className="hy rounded-2xl bg-rosa-50 p-3 text-lg">{t.sentenceHy ?? 'Այս նախադասության թարգմանությունը չկա։ Սեղմիր առանձին բառերի վրա։'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-2xl font-bold text-lila-700">{info.word}</div>
                <div className="hy text-sm text-lila-500">[{transliterate(info.word)}]</div>
              </div>
              <button className="btn-primary h-11 w-11 !p-0 text-xl" onClick={() => speak(info.word)} aria-label="Pronunciar">🔊</button>
            </div>
            {e ? (
              <>
                <div className="hy rounded-2xl bg-rosa-50 p-3 text-xl font-semibold">{e.hy}</div>
                <div className="text-sm"><b>Forma inicial · Սկզբնաձև:</b> {e.es} <button className="ml-1" onClick={() => speak(e.es)}>🔊</button></div>
                <div className="chip bg-cielo-100 text-sky-800 hy">{CATEGORY_HY[e.cat] ?? e.cat}</div>
              </>
            ) : (
              <p className="hy rounded-2xl bg-amber-50 p-3 text-sm">Այս բառը դեռ բառարանում չկա։ Տես ամբողջ նախադասության թարգմանությունը։</p>
            )}
            {(info.grammar.length > 0 || hint) && (
              <div className="hy rounded-2xl bg-lila-100 p-3 text-sm space-y-1">
                <div className="font-semibold">📘 Քերականություն</div>
                {info.grammar.map((g) => <div key={g}>• {g}</div>)}
                {hint && <div>• {hint}</div>}
              </div>
            )}
            {ex && (
              <div className="rounded-2xl bg-white/70 p-3 text-sm">
                <div className="font-semibold">✨ Ejemplo · Օրինակ</div>
                <div className="flex items-center gap-2"><span>{ex.es}</span><button onClick={() => speak(ex.es)}>🔊</button></div>
                <div className="hy text-lila-500">{ex.hy}</div>
              </div>
            )}
            {e && (
              <button className={saved ? 'btn-soft w-full' : 'btn-gold w-full'} disabled={saved}
                onClick={() => { if (saveWord({ es: e.es, hy: e.hy, cat: e.cat, example: ex?.es })) sfx.coin(); }}>
                {saved ? '✓ Ya está en tu diccionario' : '⭐ Guardar en mi diccionario'}
              </button>
            )}
          </div>
        )}
        <button className="btn-soft mt-4 w-full" onClick={onClose}>Cerrar · Փակել</button>
      </motion.div>
    </motion.div>
  );
}

const WORD_RE = /([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)/;

/** Spanish text where every word is clickable for an Armenian translation. */
export function Es({ text, hy, className = '', tools = true, as: Tag = 'span' }: { text: string; hy?: string; className?: string; tools?: boolean; as?: 'span' | 'p' | 'div' | 'h2' | 'h3' }) {
  const open = useTranslate();
  const [showHy, setShowHy] = useState(false);
  const parts = text.split(WORD_RE);
  return (
    <Tag className={className}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="es-word" onClick={(ev) => { ev.stopPropagation(); open({ word: part, sentence: text, sentenceHy: hy, tab: 'word' }); }}>{part}</span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
      {tools && (
        <span className="ml-1 inline-flex gap-0.5 align-middle">
          <button className="rounded-full px-1 text-sm opacity-60 hover:opacity-100" title="Escuchar" onClick={(ev) => { ev.stopPropagation(); speak(text); }}>🔊</button>
          {hy && (
            <button className="rounded-full px-1 text-xs font-bold text-lila-500 opacity-70 hover:opacity-100" title="Հայերեն" onClick={(ev) => { ev.stopPropagation(); setShowHy((s) => !s); }}>ՀԱՅ</button>
          )}
        </span>
      )}
      {tools && hy && showHy && <span className="hy hy-keep block text-[0.85em] font-normal text-lila-500">{hy}</span>}
    </Tag>
  );
}

// ---------------------------------------------------------------------------
// Armenian lines that translate nearby Spanish are hidden behind a small «ՀԱՅ»
// tag and revealed when the Spanish (or the tag) is clicked. Armenian rules,
// tasks and feedback (.hy-keep / inside .hy-zone) stay visible.
const LATIN = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{3,}/;
function isTranslation(el: HTMLElement): boolean {
  if (/^#\/(diccionario|profesora)/.test(location.hash) || el.closest('.hy-zone, .hy-keep') || el.querySelector('input, button')) return false;
  const prev = el.previousElementSibling as HTMLElement | null;
  if (prev && LATIN.test(prev.textContent ?? '')) return true;
  if (el.tagName === 'SPAN' && el.parentElement) {
    let own = '';
    el.parentElement.childNodes.forEach((n) => { if (n !== el) own += n.textContent ?? ''; });
    return LATIN.test(own);
  }
  return false;
}
function classify(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.hy:not([data-hyc])').forEach((el) => {
    el.dataset.hyc = '1';
    if (isTranslation(el)) el.dataset.hyt = '1';
  });
  // a revealed line that got new text (next question) is hidden again
  document.querySelectorAll<HTMLElement>('[data-hyo]').forEach((el) => { if (el.dataset.hyo !== (el.textContent ?? '').slice(0, 80)) delete el.dataset.hyo; });
}
const reveal = (el: HTMLElement) => { el.dataset.hyo = (el.textContent ?? '').slice(0, 80); };
function hideTranslations() {
  classify(document);
  let queued = false;
  const obs = new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; classify(document); }); });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  const onClick = (ev: MouseEvent) => {
    if (!document.body.classList.contains('hy-hidden')) return;
    const target = ev.target as HTMLElement;
    if (!target?.closest) return;
    const tag = target.closest<HTMLElement>('[data-hyt]:not([data-hyo])');
    if (tag) { reveal(tag); ev.preventDefault(); ev.stopPropagation(); return; }
    if (!LATIN.test(target.textContent ?? '')) return;
    let a: HTMLElement | null = target;
    for (let k = 0; k < 4 && a; k++) {
      a = a.parentElement;
      if (!a || a === document.body) break;
      const list = [...a.querySelectorAll<HTMLElement>('[data-hyt]:not([data-hyo])')];
      if (list.length) { if (list.length <= 3) list.forEach(reveal); break; }
    }
  };
  document.addEventListener('click', onClick, true);
  return () => { obs.disconnect(); document.removeEventListener('click', onClick, true); };
}

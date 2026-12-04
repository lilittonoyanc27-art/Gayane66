import { lazy, Suspense } from 'react';
import { Screen, GameCard } from '../../components/ui';
import { Es } from '../../components/Translate';
import { go } from '../../core/router';
import { useGame } from '../../core/store';

const Chess = lazy(() => import('./Chess'));
const Checkers = lazy(() => import('./Checkers'));
const Uno = lazy(() => import('./Uno'));
const W = () => import('./WordGames');
const P = () => import('./PartyGames');
const Q = () => import('./QuizGames');
const Speed = lazy(() => Q().then((m) => ({ default: m.Speed })));
const TrueFalse = lazy(() => Q().then((m) => ({ default: m.TrueFalse })));
const Wheel = lazy(() => Q().then((m) => ({ default: m.Wheel })));
const Pasapalabra = lazy(() => Q().then((m) => ({ default: m.Pasapalabra })));
const Memory = lazy(() => W().then((m) => ({ default: m.Memory })));
const Hangman = lazy(() => W().then((m) => ({ default: m.Hangman })));
const WordSearch = lazy(() => W().then((m) => ({ default: m.WordSearch })));
const Crossword = lazy(() => W().then((m) => ({ default: m.Crossword })));
const Loteria = lazy(() => W().then((m) => ({ default: m.Loteria })));
const Domino = lazy(() => W().then((m) => ({ default: m.Domino })));
const Puzzle = lazy(() => W().then((m) => ({ default: m.SentencePuzzle })));
const Logic = lazy(() => P().then((m) => ({ default: m.Logic })));
const Alias = lazy(() => P().then((m) => ({ default: m.Alias })));
const Dice = lazy(() => P().then((m) => ({ default: m.DiceGame })));
const Escape = lazy(() => P().then((m) => ({ default: m.Escape })));

const GAMES: { id: string; icon: string; es: string; hy: string; C: React.ComponentType }[] = [
  { id: 'uno', icon: '🃏', es: 'Uno de colores', hy: 'Քարտային խաղ՝ թվեր և գույներ', C: Uno },
  { id: 'ajedrez', icon: '♟️', es: 'Ajedrez', hy: 'Շախմատ՝ բոլոր կանոններով', C: Chess },
  { id: 'damas', icon: '⚫', es: 'Damas', hy: 'Շաշկի՝ բայերի խոնարհմամբ', C: Checkers },
  { id: 'domino', icon: '🁫', es: 'Dominó de palabras', hy: 'Բառերի դոմինո', C: Domino },
  { id: 'memoria', icon: '🧠', es: 'Memoria', hy: 'Գտիր զույգերը', C: Memory },
  { id: 'crucigrama', icon: '✏️', es: 'Crucigrama', hy: 'Խաչբառ', C: Crossword },
  { id: 'loteria', icon: '🎱', es: 'Lotería de palabras', hy: 'Բառային լոտո', C: Loteria },
  { id: 'pasapalabra', icon: '🔤', es: 'Pasapalabra', hy: 'Այբուբենի անիվ', C: Pasapalabra },
  { id: 'ahorcado', icon: '🪢', es: 'El ahorcado', hy: 'Կախաղան', C: Hangman },
  { id: 'sopa', icon: '🔎', es: 'Sopa de letras', hy: 'Բառորոնում', C: WordSearch },
  { id: 'puzzle', icon: '🧩', es: 'Puzle de frases', hy: 'Նախադասությունների փազլ', C: Puzzle },
  { id: 'acertijos', icon: '💡', es: 'Acertijos lógicos', hy: 'Տրամաբանական հանելուկներ', C: Logic },
  { id: 'rueda', icon: '🎡', es: 'La rueda de la fortuna', hy: 'Հրաշքների դաշտ', C: Wheel },
  { id: 'rapido', icon: '⚡', es: 'Quiz de velocidad', hy: 'Արագության վիկտորինա', C: Speed },
  { id: 'verdad', icon: '✅', es: 'Verdadero o falso', hy: 'Ճիշտ է, թե սխալ', C: TrueFalse },
  { id: 'alias', icon: '🗣️', es: 'Alias', hy: 'Բացատրիր բառը', C: Alias },
  { id: 'dados', icon: '🎲', es: 'Camino de invierno', hy: 'Զառով սեղանի խաղ', C: Dice },
  { id: 'escape', icon: '🔐', es: 'Escape room', hy: 'Փախուստի սենյակ', C: Escape },
];

export default function Plaza({ route }: { route: string[] }) {
  const { p } = useGame();
  const g = GAMES.find((x) => x.id === route[1]);
  if (g) { const C = g.C; return <Screen title={g.es} hy={g.hy} icon={g.icon} back="plaza"><Suspense fallback={<div className="text-center">❄️ Cargando…</div>}><C /></Suspense></Screen>; }
  return (
    <Screen title="Plaza de los juegos" hy="Խաղերի հրապարակ · 18 սեղանի խաղ" icon="🎲">
      <div className="space-y-3">
        <div className="card flex items-center gap-3 !p-4"><span className="text-5xl">🎲🃏♟️</span><Es as="p" className="text-lg" text="Juega sola, contra la máquina o contra tu profesora en la misma pantalla." hy="Խաղա մենակ, համակարգչի դեմ կամ ուսուցչուհուդ դեմ նույն էկրանին։" /></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {GAMES.map((x) => <GameCard key={x.id} icon={x.icon} title={x.es} hy={x.hy} badge={p.games[x.id]?.played ? `×${p.games[x.id].played}` : undefined} onClick={() => go('plaza/' + x.id)} />)}
        </div>
      </div>
    </Screen>
  );
}

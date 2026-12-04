import { lazy, Suspense, useEffect } from 'react';
import { GameProvider } from './core/store';
import { TranslateProvider } from './components/Translate';
import { GlobalOverlays, Snow } from './components/ui';
import { useRoute } from './core/router';
import { WorldMap } from './locations/WorldMap';
import { registerCorpus } from './data';

const pages: Record<string, React.LazyExoticComponent<React.ComponentType<{ route: string[] }>>> = {
  casa: lazy(() => import('./locations/Home')),
  diccionario: lazy(() => import('./locations/Dictionary')),
  profesora: lazy(() => import('./locations/Teacher')),
  cocina: lazy(() => import('./games/Kitchen')),
  restaurante: lazy(() => import('./games/Restaurant')),
  supermercado: lazy(() => import('./games/Supermarket')),
  baile: lazy(() => import('./games/Dance')),
  ropa: lazy(() => import('./games/ClothesShop')),
  escuela: lazy(() => import('./games/Grammar')),
  cafeteria: lazy(() => import('./games/Conversation')),
  tv: lazy(() => import('./games/Millionaire')),
  cine: lazy(() => import('./games/Listening')),
  biblioteca: lazy(() => import('./games/Library')),
  aeropuerto: lazy(() => import('./games/Airport')),
  hotel: lazy(() => import('./games/Hotel')),
  agencia: lazy(() => import('./games/Travel')),
  misterio: lazy(() => import('./games/Mystery')),
  parque: lazy(() => import('./games/Winter')),
  casino: lazy(() => import('./games/Casino')),
  plaza: lazy(() => import('./games/board/Plaza')),
};

function Router() {
  const route = useRoute();
  useEffect(() => { registerCorpus(); }, []);
  const Page = pages[route[0] ?? ''];
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center text-2xl"><span className="floaty">❄️ Cargando…</span></div>}>
      {Page ? <Page route={route} /> : <WorldMap />}
    </Suspense>
  );
}

export default function App() {
  registerCorpus();
  return (
    <GameProvider>
      <TranslateProvider>
        <Snow />
        <Router />
        <GlobalOverlays />
      </TranslateProvider>
    </GameProvider>
  );
}

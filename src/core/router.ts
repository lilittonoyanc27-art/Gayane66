import { useEffect, useState } from 'react';

/** Tiny hash router: #/location/sub/extra */
export function go(path: string) {
  window.location.hash = '/' + path.replace(/^\/+/, '');
  window.scrollTo({ top: 0 });
}
export function useRoute(): string[] {
  const get = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [r, setR] = useState(get);
  useEffect(() => {
    const h = () => setR(get());
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  return r;
}

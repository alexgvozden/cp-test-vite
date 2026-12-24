import { useEffect, useState } from 'react';
import Home from './pages/Home';
import RatesPage from './pages/RatesPage';
import GuidePage from './pages/GuidePage';

type Route = 'home' | 'rates' | 'guide';

function parseRoute(hash: string): Route {
  if (hash.startsWith('#/rates')) return 'rates';
  if (hash.startsWith('#/guide')) return 'guide';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const handleHash = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <div className="app">
      <header className="site-header">
        <a className="brand" href="#/">
          Tip Splitter
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={route === 'home' ? 'page' : undefined}>
            Calculator
          </a>
          <a href="#/rates" aria-current={route === 'rates' ? 'page' : undefined}>
            Tip rates
          </a>
          <a href="#/guide" aria-current={route === 'guide' ? 'page' : undefined}>
            Quick guide
          </a>
        </nav>
      </header>
      <main>
        {route === 'home' && <Home />}
        {route === 'rates' && <RatesPage />}
        {route === 'guide' && <GuidePage />}
      </main>
      <footer className="site-footer">Estimates only. Check the bill before paying.</footer>
    </div>
  );
}

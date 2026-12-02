import { lazy, Suspense, useEffect, useState } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { GlobalDefs } from './components/floor/GlobalDefs';
import { SettingsPanel } from './components/SettingsPanel';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { PatternPage } from './pages/PatternPage';
import { NotFound } from './pages/NotFound';

const Learn = lazy(() => import('./pages/Learn').then((m) => ({ default: m.Learn })));
const LessonPage = lazy(() => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })));
const PrintPage = lazy(() => import('./pages/PrintPage').then((m) => ({ default: m.PrintPage })));
const ContactSheet = lazy(() => import('./pages/ContactSheet').then((m) => ({ default: m.ContactSheet })));
const BodyContactSheet = lazy(() => import('./pages/BodyContactSheet').then((m) => ({ default: m.BodyContactSheet })));
const HandExplorer = lazy(() => import('./pages/HandExplorer').then((m) => ({ default: m.HandExplorer })));
const BeyondIndex = lazy(() => import('./pages/Beyond').then((m) => ({ default: m.BeyondIndex })));
const BeyondModulePage = lazy(() => import('./pages/Beyond').then((m) => ({ default: m.BeyondModulePage })));
const Practice = lazy(() => import('./pages/Practice').then((m) => ({ default: m.Practice })));
const Builder = lazy(() => import('./pages/Builder').then((m) => ({ default: m.Builder })));
const Favorites = lazy(() => import('./pages/Favorites').then((m) => ({ default: m.Favorites })));
const Reference = lazy(() => import('./pages/Reference').then((m) => ({ default: m.Reference })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));

const NAV = [
  ['/learn', 'Learn'],
  ['/patterns', 'Patterns'],
  ['/beyond', 'Beyond'],
  ['/practice', 'Practice'],
  ['/builder', 'Builder'],
  ['/favorites', 'Favorites'],
  ['/reference', 'Reference'],
  ['/about', 'About'],
] as const;

export function App() {
  const loc = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const bare = loc.pathname.endsWith('/print') || loc.pathname.endsWith('/contact') || loc.pathname.endsWith('/body-sheet');

  useEffect(() => {
    setMenuOpen(false);
    if (!loc.hash) window.scrollTo(0, 0);
    const main = document.getElementById('main');
    main?.focus({ preventScroll: true });
  }, [loc.pathname, loc.hash]);

  return (
    <>
      <GlobalDefs />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {!bare && (
        <header className="site-header">
          <NavLink to="/" className="brand" aria-label="SLOT home">
            <span className="brand-mark" aria-hidden>
              <span className="bm-l" />
              <span className="bm-f" />
            </span>
            <span className="brand-word">SLOT</span>
            <span className="brand-sub">WCS footwork atlas</span>
          </NavLink>
          <button className="nav-toggle icon-btn" aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen((o) => !o)}>
            Menu
          </button>
          <nav id="site-nav" className={`site-nav ${menuOpen ? 'open' : ''}`} aria-label="Main">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {label}
              </NavLink>
            ))}
          </nav>
          <button className="icon-btn settings-btn" aria-expanded={settingsOpen} aria-controls="settings" onClick={() => setSettingsOpen((o) => !o)}>
            Display
          </button>
        </header>
      )}
      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      <main id="main" tabIndex={-1} className={bare ? 'main-bare' : 'main'}>
        <Suspense fallback={<p className="loading">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:slug" element={<LessonPage />} />
            <Route path="/patterns" element={<Library />} />
            <Route path="/patterns/:id" element={<PatternPage />} />
            <Route path="/patterns/:id/print" element={<PrintPage />} />
            <Route path="/patterns/:id/contact" element={<ContactSheet />} />
            <Route path="/patterns/:id/body-sheet" element={<BodyContactSheet />} />
            <Route path="/patterns/:id/hands" element={<HandExplorer />} />
            <Route path="/beyond" element={<BeyondIndex />} />
            <Route path="/beyond/:slug" element={<BeyondModulePage />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/builder" element={<Builder />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/reference" element={<Reference />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!bare && (
        <footer className="site-footer">
          <p>
            SLOT is a study aid. Footwork follows published sources and one documented convention per pattern; no pattern has been reviewed by a human instructor yet. Learn from a teacher too.
          </p>
          <p className="mono small">Leader = blue · Follower = amber · Seen from directly above</p>
          <p className="small">
            Part of <a href="https://www.learnwcs.dance">learnwcs.dance</a> — The Slot, a free path through West Coast Swing.
          </p>
        </footer>
      )}
    </>
  );
}

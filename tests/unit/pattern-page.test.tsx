import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PrefsProvider } from '../../src/lib/prefs';
import { PatternPage } from '../../src/pages/PatternPage';
import { Builder } from '../../src/pages/Builder';

function renderAt(path: string, el: React.ReactElement, route: string) {
  return render(
    <PrefsProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={el} />
        </Routes>
      </MemoryRouter>
    </PrefsProvider>,
  );
}

describe('pattern page integration', () => {
  it('renders every section for Sugar Push', () => {
    renderAt('/patterns/sugar-push', <PatternPage />, '/patterns/:id');
    expect(screen.getByRole('heading', { level: 1, name: /Sugar Push/ })).toBeInTheDocument();
    for (const id of ['overview', 'geometry', 'footwork', 'counts', 'connection', 'mistakes', 'drills', 'print', 'sources']) expect(document.getElementById(id)).not.toBeNull();
  });

  it('clicking a count in the table updates the floor description', () => {
    renderAt('/patterns/sugar-push', <PatternPage />, '/patterns/:id');
    const live = document.querySelector('[aria-live="polite"]') as HTMLElement;
    const before = live.textContent;
    const tables = screen.getAllByRole('table');
    const btn = within(tables[0]).getAllByRole('button')[2]; // count 3
    fireEvent.click(btn);
    expect(live.textContent).not.toBe(before);
    expect(live.textContent).toMatch(/3/);
  });

  it('switching role mode keeps the current count', () => {
    renderAt('/patterns/sugar-push', <PatternPage />, '/patterns/:id');
    const tables = screen.getAllByRole('table');
    fireEvent.click(within(tables[0]).getAllByRole('button')[4]);
    const hud = () => document.querySelector('.count-hud')?.textContent ?? '';
    const was = hud();
    expect(was).toMatch(/\d|&/);
    fireEvent.click(screen.getAllByRole('radio', { name: 'Follower' })[0]);
    expect(hud()).toBe(was);
  });

  it('builder flags an incompatible transition', () => {
    renderAt('/builder?seq=sugar-push,throwout-from-closed', <Builder />, '/builder');
    expect(screen.getAllByRole('alert').some((a) => /Incompatible transition/.test(a.textContent ?? ''))).toBe(true);
  });
});

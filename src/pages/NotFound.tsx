import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="page narrow">
      <p className="kicker">404</p>
      <h1>Off the slot</h1>
      <p>That page doesn’t exist. Try the <Link to="/patterns">Pattern Library</Link> or go <Link to="/">home</Link>.</p>
    </section>
  );
}

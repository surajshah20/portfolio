import { Link } from 'react-router-dom';
import Header from '../components/Header';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap missing">
        <h1>That page isn’t here</h1>
        <p>The link may be old. All of my work is on the home page.</p>
        <Link className="btn btn--blue" to="/#work">See the work</Link>
      </main>
    </>
  );
}

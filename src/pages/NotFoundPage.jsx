import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="section center-text">
      <h1 className="page-title">404</h1>
      <p className="empty">This page doesn't exist.</p>
      <Link to="/" className="btn">Back to Home</Link>
    </section>
  );
}

export default NotFoundPage;

import { Link } from 'react-router-dom';

function Hero({ title, subtitle, ctaText, ctaLink }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title">{title}</h1>
        <p className="hero-subtitle">{subtitle}</p>
        <Link to={ctaLink} className="btn btn-light">{ctaText}</Link>
      </div>
    </section>
  );
}

export default Hero;

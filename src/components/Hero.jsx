import { Link } from 'react-router-dom';

// Big banner at the top of the home page. "image" is optional.
function Hero({ title, subtitle, ctaText, ctaLink, image }) {
  const style = image
    ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${image})` }
    : undefined;

  return (
    <section className="hero" style={style} data-testid="hero">
      <div className="hero-content">
        <h1 className="hero-title">{title}</h1>
        <p className="hero-subtitle">{subtitle}</p>
        <Link to={ctaLink} className="btn btn-light">{ctaText}</Link>
      </div>
    </section>
  );
}

export default Hero;

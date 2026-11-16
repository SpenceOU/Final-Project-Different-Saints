import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Big banner at the top of the home page.
// Pass "video" for a looping background video, or "image" for a still photo.
function Hero({ title, subtitle, ctaText, ctaLink, image, video, poster }) {
  const style =
    image && !video
      ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url(${image})` }
      : undefined;

  return (
    <section className={`hero ${video ? 'hero-has-video' : ''}`} style={style} data-testid="hero">
      {video && (
        <>
          {/* muted + playsInline are required for autoplay on phones */}
          <video
            className="hero-video"
            src={video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            data-testid="hero-video"
          />
          <div className="hero-overlay" aria-hidden="true" />
        </>
      )}
      <div className="hero-content">
        {/* The video already shows the DS logo, so the title is hidden visually but kept for screen readers */}
        <h1 className={video ? 'visually-hidden' : 'hero-title'}>{title}</h1>
        {subtitle && <p className="hero-subtitle">{subtitle}</p>}
        <Link to={ctaLink} className="btn btn-light">{ctaText}</Link>
      </div>
    </section>
  );
}

Hero.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  ctaText: PropTypes.string.isRequired,
  ctaLink: PropTypes.string.isRequired,
  image: PropTypes.string,
  video: PropTypes.string,
  poster: PropTypes.string
};

export default Hero;

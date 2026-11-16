import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import ProductGrid from '../components/ProductGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getProducts } from '../services/productService';

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProducts()
      .then((products) => setFeatured(products.slice(0, 4)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Hero
        title="Different Saints"
        ctaText="Shop the Drop"
        ctaLink="/shop"
        video="/hero.mp4"
        poster="/hero-poster.jpg"
      />

      <section className="section">
        <h2 className="section-title">Featured Drop</h2>
        {loading ? (
          <LoadingSpinner message="Loading the drop..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : (
          <ProductGrid products={featured} />
        )}
        <div className="center">
          <Link to="/shop" className="btn">View All Products</Link>
        </div>
      </section>

      <section className="section section-alt">
        <h2 className="section-title">Our Message</h2>
        <div className="values">
          <div className="value">
            <h3>Built With Intention</h3>
            <p>Every piece is designed around a story. Structure paired with distress, strength paired with softness.</p>
          </div>
          <div className="value">
            <h3>Heavyweight Quality</h3>
            <p>Premium French terry, vintage acid washes, and YKK brass hardware made to last.</p>
          </div>
          <div className="value">
            <h3>Limited Drops</h3>
            <p>Every release is a chapter. When it's gone, it's gone.</p>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;

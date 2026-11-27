import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getProducts, isUsingSampleData } from '../services/productService';

function ShopPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search and category live in the URL (e.g. /shop?category=Hoodies&q=halo)
  // so filtered views can be bookmarked, shared, and work with the back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';

  const updateParam = (key, value, emptyValue = '') => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== emptyValue) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await getProducts());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = ['All', ...new Set(products.map((p) => p.category))];

  const visibleProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || product.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <section className="section">
      <h1 className="page-title">Shop</h1>

      <div className="filters">
        <input
          type="search"
          className="input"
          placeholder="Search products..."
          aria-label="Search products"
          value={search}
          onChange={(e) => updateParam('q', e.target.value)}
        />
        <select
          className="input"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => updateParam('category', e.target.value, 'All')}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading products..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadProducts} />
      ) : visibleProducts.length === 0 ? (
        <p className="empty">No products match your search.</p>
      ) : (
        <>
          {isUsingSampleData() && (
            <p className="form-notice" role="status">
              The live store couldn't be reached, so sample products are showing.
            </p>
          )}
          <p className="result-count" aria-live="polite">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
          </p>
          <ProductGrid products={visibleProducts} />
        </>
      )}
    </section>
  );
}

export default ShopPage;

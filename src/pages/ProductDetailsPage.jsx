import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductByHandle } from '../services/productService';
import { findVariant } from '../utils/products';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import QuantitySelector from '../components/QuantitySelector';

function ProductDetailsPage() {
  // Dynamic route: /shop/:handle
  const { handle } = useParams();
  const { addToCart } = useCart();
  const { formatPrice } = useCurrency();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Local state for the shopper's choices
  const [selected, setSelected] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    getProductByHandle(handle)
      .then((result) => {
        if (ignore) return;
        if (!result) {
          setError('We could not find that product.');
          return;
        }
        setProduct(result);
        // Start with the first value of every option selected
        const defaults = {};
        result.options.forEach((opt) => {
          defaults[opt.name] = opt.values[0];
        });
        setSelected(defaults);
        setActiveImage(0);
        setQuantity(1);
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [handle]);

  if (loading) return <LoadingSpinner message="Loading product..." />;
  if (error) {
    return (
      <section className="section">
        <ErrorMessage message={error} />
        <div className="center">
          <Link to="/shop" className="btn">Back to Shop</Link>
        </div>
      </section>
    );
  }

  const variant = findVariant(product, selected) || product.variants[0];
  const canAdd = variant && variant.available;

  const handleSelect = (name, value) => {
    setSelected((prev) => ({ ...prev, [name]: value }));
    setAdded(false);
    // If the shopper picks a color, show the matching image when there is one
    if (name.toLowerCase() === 'color') {
      const index = product.options.find((o) => o.name === name).values.indexOf(value);
      if (index >= 0 && index < product.images.length) setActiveImage(index);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, variant, quantity);
    setAdded(true);
  };

  return (
    <section className="section details">
      <Link to="/shop" className="back-link">← Back to Shop</Link>

      <div className="details-layout">
        <div className="gallery">
          <div className="gallery-main">
            {product.images[activeImage] && (
              <img src={product.images[activeImage]} alt={product.title} />
            )}
          </div>
          {product.images.length > 1 && (
            <div className="gallery-thumbs">
              {product.images.map((src, index) => (
                <button
                  key={src}
                  className={`thumb ${index === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details-info">
          <h1 className="details-title">{product.title}</h1>
          <p className="details-price">{formatPrice(variant ? variant.price : product.price)}</p>

          {product.options
            .filter((opt) => opt.values.length > 1 || opt.name !== 'Title')
            .map((opt) => (
              <div key={opt.name} className="option">
                <p className="option-label">
                  {opt.name}: <strong>{selected[opt.name]}</strong>
                </p>
                <div className="option-values">
                  {opt.values.map((value) => (
                    <button
                      key={value}
                      className={`option-button ${selected[opt.name] === value ? 'selected' : ''}`}
                      aria-pressed={selected[opt.name] === value}
                      onClick={() => handleSelect(opt.name, value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            ))}

          <div className="option">
            <p className="option-label">Quantity</p>
            <QuantitySelector quantity={quantity} onChange={(qty) => setQuantity(Math.max(1, qty))} />
          </div>

          <button className="btn btn-full" onClick={handleAddToCart} disabled={!canAdd}>
            {canAdd ? 'Add to Cart' : 'Sold Out'}
          </button>
          {added && (
            <p className="added-message" role="status">
              Added to cart. <Link to="/cart">View cart</Link>
            </p>
          )}

          {product.description && <p className="details-description">{product.description}</p>}
        </div>
      </div>
    </section>
  );
}

export default ProductDetailsPage;

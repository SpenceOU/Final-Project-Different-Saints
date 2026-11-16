import { productShape } from '../utils/propShapes';
import { Link } from 'react-router-dom';
import { useCurrency } from '../contexts/CurrencyContext';

function ProductCard({ product }) {
  const { formatPrice } = useCurrency();
  const image = product.images[0];

  return (
    <Link to={`/shop/${product.handle}`} className="product-card">
      <div className="product-card-image">
        {image ? <img src={image} alt={product.title} loading="lazy" /> : <span>No image</span>}
        {!product.available && <span className="sold-out-tag">Sold Out</span>}
      </div>
      <div className="product-card-info">
        <h3 className="product-card-title">{product.title}</h3>
        <p className="product-card-price">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

ProductCard.propTypes = {
  product: productShape.isRequired
};

export default ProductCard;

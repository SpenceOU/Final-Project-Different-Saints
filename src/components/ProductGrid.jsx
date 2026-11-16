import PropTypes from 'prop-types';
import { productShape } from '../utils/propShapes';
import ProductCard from './ProductCard';

function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

ProductGrid.propTypes = {
  products: PropTypes.arrayOf(productShape).isRequired
};

export default ProductGrid;

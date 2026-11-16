import { cartItemShape } from '../utils/propShapes';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import QuantitySelector from './QuantitySelector';

function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const { formatPrice } = useCurrency();

  return (
    <div className="cart-item">
      <Link to={`/shop/${item.handle}`} className="cart-item-image">
        {item.image && <img src={item.image} alt={item.title} />}
      </Link>
      <div className="cart-item-info">
        <p className="cart-item-title">{item.title}</p>
        <p className="cart-item-variant">{item.variantTitle}</p>
        <p className="cart-item-price">{formatPrice(item.price)}</p>
        <div className="cart-item-actions">
          <QuantitySelector
            quantity={item.quantity}
            onChange={(qty) => updateQuantity(item.variantId, qty)}
            label={`Quantity for ${item.title}`}
          />
          <button className="link-button" onClick={() => removeFromCart(item.variantId)}>
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

CartItem.propTypes = {
  item: cartItemShape.isRequired
};

export default CartItem;

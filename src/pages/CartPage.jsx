import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import CartItem from '../components/CartItem';

function CartPage() {
  const { items, subtotal, itemCount, clearCart } = useCart();
  const { formatPrice, ratesError } = useCurrency();

  if (items.length === 0) {
    return (
      <section className="section center-text">
        <h1 className="page-title">Your Cart</h1>
        <p className="empty">Your cart is empty.</p>
        <Link to="/shop" className="btn">Shop Now</Link>
      </section>
    );
  }

  return (
    <section className="section cart">
      <h1 className="page-title">Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <CartItem key={item.variantId} item={item} />
          ))}
        </div>

        <aside className="cart-summary">
          <p className="summary-row">
            <span>Items</span>
            <span>{itemCount}</span>
          </p>
          <p className="summary-row summary-total">
            <span>Subtotal</span>
            <span data-testid="cart-subtotal">{formatPrice(subtotal)}</span>
          </p>
          {ratesError && <p className="note">{ratesError}</p>}
          <p className="note">Shipping and taxes are calculated at checkout. You'll be asked to log in.</p>
          {/* /checkout is protected: guests are sent to log in first, then come back here */}
          <Link to="/checkout" className="btn btn-full">
            Checkout
          </Link>
          <button className="link-button" onClick={clearCart}>Clear cart</button>
        </aside>
      </div>
    </section>
  );
}

export default CartPage;

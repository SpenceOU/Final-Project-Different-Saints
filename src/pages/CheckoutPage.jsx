import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { placeOrder } from '../services/orderService';
import { getCsrfToken } from '../utils/csrf';
import { sanitizeText } from '../utils/sanitize';
import { validateName, validateRequired, validateZip, collectErrors } from '../utils/validation';
import FormField from '../components/FormField';
import CsrfField from '../components/CsrfField';

const EMPTY_FORM = { fullName: '', address: '', city: '', zip: '', notes: '' };

// Protected page: shipping form + order summary
function CheckoutPage() {
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  const [form, setForm] = useState({ ...EMPTY_FORM, fullName: user.name });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [csrfToken] = useState(getCsrfToken);

  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // XSS: clean every field before validating and saving
    const clean = {
      fullName: sanitizeText(form.fullName, 80),
      address: sanitizeText(form.address, 120),
      city: sanitizeText(form.city, 60),
      zip: sanitizeText(form.zip, 10),
      notes: sanitizeText(form.notes, 300)
    };
    const found = collectErrors({
      fullName: validateName(clean.fullName, 'Full name'),
      address: validateRequired(clean.address, 'Address'),
      city: validateRequired(clean.city, 'City'),
      zip: validateZip(clean.zip)
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      const order = await placeOrder({ token, csrfToken, items, shipping: clean, subtotal });
      clearCart();
      navigate('/account', { replace: true, state: { orderId: order.id } });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <section className="section checkout">
      <h1 className="page-title">Checkout</h1>
      <div className="checkout-layout">
        <form className="auth-form checkout-form" onSubmit={handleSubmit} noValidate>
          <h2 className="form-heading">Shipping</h2>
          {serverError && <p className="form-error" role="alert">{serverError}</p>}
          <CsrfField token={csrfToken} />
          <FormField id="checkout-name" name="fullName" label="Full Name" autoComplete="name"
            value={form.fullName} onChange={handleChange} error={errors.fullName} maxLength={80} />
          <FormField id="checkout-address" name="address" label="Street Address" autoComplete="street-address"
            value={form.address} onChange={handleChange} error={errors.address} maxLength={120} />
          <div className="form-row">
            <FormField id="checkout-city" name="city" label="City" autoComplete="address-level2"
              value={form.city} onChange={handleChange} error={errors.city} maxLength={60} />
            <FormField id="checkout-zip" name="zip" label="ZIP / Postal Code" autoComplete="postal-code"
              value={form.zip} onChange={handleChange} error={errors.zip} maxLength={10} />
          </div>
          <div className="form-field">
            <label htmlFor="checkout-notes">Order Notes (optional)</label>
            <textarea id="checkout-notes" name="notes" className="input" rows={3} maxLength={300}
              value={form.notes} onChange={handleChange} />
          </div>
          <p className="note">This is a demo store. No payment is taken.</p>
          <button type="submit" className="btn btn-full" disabled={submitting}>
            {submitting ? 'Placing order...' : `Place Order · ${formatPrice(subtotal)}`}
          </button>
        </form>

        <aside className="cart-summary">
          <h2 className="form-heading">Order Summary</h2>
          {items.map((item) => (
            <p key={item.variantId} className="summary-row">
              <span>
                {item.quantity} × {item.title}
              </span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </p>
          ))}
          <p className="summary-row summary-total">
            <span>Subtotal</span>
            <span data-testid="checkout-subtotal">{formatPrice(subtotal)}</span>
          </p>
          <Link to="/cart" className="link-button">Edit cart</Link>
        </aside>
      </div>
    </section>
  );
}

export default CheckoutPage;

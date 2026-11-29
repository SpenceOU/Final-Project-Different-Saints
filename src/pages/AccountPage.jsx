import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { getOrders } from '../services/orderService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

// Protected page: profile and order history for the logged-in user
function AccountPage() {
  const { user, token, logout } = useAuth();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const location = useLocation();
  const newOrderId = location.state?.orderId;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getOrders(token)
      .then((list) => active && setOrders(list))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [token]);

  const handleLogout = () => {
    logout('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <section className="section account">
      <h1 className="page-title">My Account</h1>

      {newOrderId && (
        <p className="form-success" role="status">
          Thanks for your order! Your order number is <strong>{newOrderId}</strong>.
        </p>
      )}

      <div className="account-layout">
        <aside className="account-card">
          {/* React escapes {user.name}, so a name can never inject HTML */}
          <p className="account-name">{user.name}</p>
          <p className="account-email">{user.email}</p>
          <p className="note">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
          <button className="btn btn-outline btn-full" onClick={handleLogout}>
            Log Out
          </button>
        </aside>

        <div className="orders">
          <h2 className="section-title section-title-left">Order History</h2>
          {loading ? (
            <LoadingSpinner message="Loading orders..." />
          ) : error ? (
            <ErrorMessage message={error} />
          ) : orders.length === 0 ? (
            <p className="empty">
              No orders yet. <Link to="/shop">Start shopping</Link>
            </p>
          ) : (
            <ul className="order-list">
              {orders.map((order) => (
                <li key={order.id} className="order">
                  <div className="order-header">
                    <strong>{order.id}</strong>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <ul className="order-items">
                    {order.items.map((item, index) => (
                      <li key={index}>
                        {item.quantity} × {item.title} ({item.variantTitle})
                      </li>
                    ))}
                  </ul>
                  <p className="order-total">Total: {formatPrice(order.subtotal)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default AccountPage;

import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import CurrencySelector from './CurrencySelector';

function Header() {
  // Local state: is the mobile menu open?
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount } = useCart();
  const { isAuthenticated, user } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <button
          className="menu-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <Link to="/" className="logo" onClick={closeMenu}>
          Different Saints
        </Link>

        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/shop" className="nav-link" onClick={closeMenu}>Shop</NavLink>
          <NavLink to="/cart" className="nav-link" onClick={closeMenu}>Cart</NavLink>
          {isAuthenticated ? (
            <NavLink to="/account" className="nav-link" onClick={closeMenu}>
              Account
            </NavLink>
          ) : (
            <NavLink to="/login" className="nav-link" onClick={closeMenu}>
              Log In
            </NavLink>
          )}
        </nav>

        <div className="header-actions">
          {isAuthenticated && (
            <span className="greeting" data-testid="greeting">
              Hi, {user.name.split(' ')[0]}
            </span>
          )}
          <CurrencySelector />
          <Link to="/cart" className="cart-link" aria-label={`Cart with ${itemCount} items`} onClick={closeMenu}>
            <span aria-hidden="true">🛒</span>
            <span className="cart-badge" data-testid="cart-badge">{itemCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;

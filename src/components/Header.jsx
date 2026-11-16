import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import CurrencySelector from './CurrencySelector';

function Header() {
  // Local state: is the mobile menu open?
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount } = useCart();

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
        </nav>

        <div className="header-actions">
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

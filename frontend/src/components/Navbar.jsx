import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { UserSwitcher } from './UserSwitcher';

export function Navbar() {
  const { currentUser, isProvider } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Discover', end: true },
    { to: '/favourites', label: 'Favourites' },
    { to: '/transactions', label: 'Transactions' },
    { to: '/pickup-planner', label: 'Pickup Planner' },
    { to: '/dashboard', label: 'Dashboard' },
    ...(isProvider ? [{ to: '/provider/listings', label: 'My Batches' }] : []),
    { to: '/profile', label: 'Profile' },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-top">
          <Link to="/" className="brand" onClick={closeMenu}>
            FoodRescue
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <nav
          id="main-navigation"
          aria-label="Primary navigation"
          className={`nav-links${menuOpen ? ' is-open' : ''}`}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenu}
              className={({ isActive }) =>
                `nav-link${isActive ? ' is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-account">
          {currentUser && (
            <div className="role-badges" aria-label="Account roles">
              {currentUser.roles.map((role) => (
                <span key={role} className={`role-badge role-badge--${role}`}>
                  {role === 'provider' ? 'Provider' : 'Customer'}
                </span>
              ))}
            </div>
          )}
          <UserSwitcher />
        </div>
      </div>
    </header>
  );
}

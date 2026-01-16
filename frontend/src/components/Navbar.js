import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import "../css/main.css";

export default function Navbar({ cart }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>
            <img 
              src="/technavi-logo.png"
              alt="TechNavi Grocery" 
              className="navbar-logo"
            />
          </Link>
        </div>
        
        <button 
          className="mobile-menu-toggle"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-links ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)}>Catalog</Link>
          {user ? (
            <>
              <Link to="/cart" className="cart-link" onClick={() => setMobileMenuOpen(false)}>
                Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)}>Orders</Link>
              {user.role === "admin" && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin</Link>
              )}
              {(user.role === "cashier" || user.role === "admin") && (
                <Link to="/cashier" onClick={() => setMobileMenuOpen(false)}>Cashier</Link>
              )}
              {user.role === "delivery_person" && (
                <Link to="/delivery" onClick={() => setMobileMenuOpen(false)}>Deliveries</Link>
              )}
              <div className="user-welcome-section">
                <span className="user-welcome-text">Welcome,</span>
                <span className="user-name">{user.name || user.email?.split("@")[0]}</span>
              </div>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

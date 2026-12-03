
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getDecodedUser } from "../Services/AuthUtils";

const Sidebar = ({
  activeTab = "dashboard",
  setActiveTab,
  cartCount = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const loggedInUser = getDecodedUser();

  // Handle sidebar menu navigation
  const handleMenuClick = (tab) => {
    if (location.pathname === "/" && setActiveTab) {
      setActiveTab(tab);
    } else {
      navigate("/", {
        state: { activeTab: tab },
      });
    }
  };

  // Fake Store logo/title click: Go to Dashboard
  const handleLogoClick = () => {
    handleMenuClick("dashboard");
  };

  return (
    <aside className="sidenav">
      {/* BRAND / HOME BUTTON */}
      <div
        className="sidenav-header"
        onClick={handleLogoClick}
        style={{ cursor: "pointer" }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleLogoClick();
          }
        }}
      >
        <span className="logo-icon">🛍️</span>
        <h2>FakeStore</h2>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav className="sidenav-menu">
        {/* DASHBOARD */}
        <button
          className={`nav-item ${
            activeTab === "dashboard" ? "active" : ""
          }`}
          onClick={() => handleMenuClick("dashboard")}
        >
          <span>📊</span>
          Dashboard
        </button>

        {/* PRODUCTS */}
        <button
          className={`nav-item ${
            activeTab === "products" ? "active" : ""
          }`}
          onClick={() => handleMenuClick("products")}
        >
          <span>📦</span>
          Products
        </button>

        {/* USER LIST */}
        <button
          className={`nav-item ${
            activeTab === "users" ? "active" : ""
          }`}
          onClick={() => handleMenuClick("users")}
        >
          <span>👥</span>
          User List
        </button>

        {/* CUSTOMER CARTS */}
        <button
          className={`nav-item ${
            activeTab === "carts" ? "active" : ""
          }`}
          onClick={() => handleMenuClick("carts")}
        >
          <span>🛒</span>
          Carts
        </button>

        {/* SHOPPING CART */}
        <button
          className={`nav-item ${
            location.pathname === "/cart" ? "active" : ""
          }`}
          onClick={() => navigate("/cart")}
        >
          <span>🛍️</span>
          Shopping Cart
          <span className="cart-count">{cartCount}</span>
        </button>
      </nav>

      {/* SIDEBAR FOOTER */}
      <div className="sidenav-footer">
        <div className="sidebar-user">
          <div className="user-avatar">👤</div>

          <div>
            <strong>
              {loggedInUser?.user || "Admin"}
            </strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

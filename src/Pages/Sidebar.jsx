

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getDecodedUser } from "../Services/AuthUtils";
import "./Sidebar.css";

const Sidebar = ({
  activeTab = "dashboard",
  setActiveTab,
  cartCount = 0,
  wishlistCount = 0
}) => {

  const navigate = useNavigate();
  const location = useLocation();

  const loggedInUser = getDecodedUser();

  const displayName =
    loggedInUser?.username ||
    loggedInUser?.user ||
    loggedInUser?.name ||
    "Admin";

  const handleMenuClick = (tab) => {
    if (location.pathname === "/" && setActiveTab) {
      setActiveTab(tab);
    } else {
      navigate("/", {
        state: { activeTab: tab }
      });
    }
  };

  const handleLogoClick = () => {
    handleMenuClick("dashboard");
  };

  const menuItems = [
    
    {
      id: "dashboard",
      icon: "📊",
      label: "Dashboard"
    },
    {
      id: "products",
      icon: "📦",
      label: "Products"
    },
{
  id: "wishlist",
  icon: "❤️",
  label: "Wishlist"
},

{
  id: "orders",
  icon: "📋",
  label: "Orders"
},


    {
      id: "users",
      icon: "👥",
      label: "User List"
    },
   
    
  ];

  return (
    <aside className="sf-sidebar">

      {/* LOGO */}

      <button
        className="sf-sidebar-logo"
        onClick={handleLogoClick}
        type="button"
      >
        <span className="sf-logo-icon">🛍️</span>
        <span className="sf-logo-text">StoreFlow</span>
      </button>

      {/* MENU */}

      <div className="sf-menu-heading">
        MAIN MENU
      </div>

      <nav className="sf-sidebar-menu">

        {menuItems.map((item) => (

          <button
            key={item.id}
            type="button"
            className={`sf-nav-item ${
              activeTab === item.id &&
              location.pathname !== "/cart"
                ? "active"
                : ""
            }`}
            onClick={() => handleMenuClick(item.id)}
          >

            <span className="sf-nav-icon">
              {item.icon}
            </span>

            <span className="sf-nav-label">
              {item.label}
            </span>
{item.id === "wishlist" && wishlistCount > 0 && (
  <span className="sf-cart-count sf-wishlist-count">
    {wishlistCount}
  </span>
)}
          </button>

        ))}

   

      </nav>

      {/* ADMIN PROFILE */}

      <div className="sf-sidebar-footer">

        <div className="sf-admin-avatar">
          👤
        </div>

        <div className="sf-admin-info">
          <strong>{displayName}</strong>
          <span>Administrator</span>
        </div>

      </div>

    </aside>
  );
};

export default Sidebar;

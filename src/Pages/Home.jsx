
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import { getDecodedUser } from "../Services/AuthUtils";

import {
  getAllUsers,
  getAllCarts,
  updateUser,
  deleteUser
} from "../Services/dashboardApi";

import Sidebar from "./Sidebar";
import "./Home.css";

// ========================================
// CHART COLORS
// ========================================

const CHART_COLORS = [
  "#7546E8",
  "#3996E8",
  "#F5A623",
  "#20B486",
  "#E05F91",
  "#8B5CF6"
];

// ========================================
// SVG ICONS
// ========================================

const Icon = ({ type, size = 19 }) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  };

  const paths = {
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),

    delete: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),

    close: (
      <>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </>
    ),

    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    )
  };

  return <svg {...common}>{paths[type]}</svg>;
};

// ========================================
// HOME COMPONENT
// ========================================

const Home = ({
  products = [],
  loading = false,
  onLogout,
  onAddToCart,
  cartCount = 0
}) => {

  const navigate = useNavigate();
const location = useLocation();
  // NAVIGATION

  const [activeTab, setActiveTab] = useState("dashboard");

// ========================================
// ORDERS PAGE STATE
// ========================================

const [orders, setOrders] = useState(() => {
  try {
    const savedOrders = localStorage.getItem("storeflow-orders");
    const parsedOrders = savedOrders
      ? JSON.parse(savedOrders)
      : [];

    return Array.isArray(parsedOrders) ? parsedOrders : [];
  } catch (error) {
    console.error("Orders loading error:", error);
    return [];
  }
});

const [trackingOrderId, setTrackingOrderId] = useState(null);

// OPEN SIDEBAR TAB FROM ROUTE STATE

useEffect(() => {
  const requestedTab = location.state?.activeTab;

  if (requestedTab) {
    setActiveTab(requestedTab);

    navigate("/", {
      replace: true,
      state: null
    });
  }
}, [location.state, navigate]);

// REFRESH ORDER HISTORY WHEN ORDERS TAB OPENS

useEffect(() => {
  if (activeTab !== "orders") return;

  try {
    const savedOrders = JSON.parse(
      localStorage.getItem("storeflow-orders") || "[]"
    );

    setOrders(
      Array.isArray(savedOrders) ? savedOrders : []
    );
  } catch (error) {
    console.error("Orders loading error:", error);
    setOrders([]);
  }
}, [activeTab]);

// ========================================
// WISHLIST STATE - LOCAL STORAGE
// ========================================

const [wishlist, setWishlist] = useState(() => {
  try {
    const savedWishlist = localStorage.getItem("storeflow-wishlist");
    return savedWishlist ? JSON.parse(savedWishlist) : [];
  } catch {
    return [];
  }
});

// SAVE WISHLIST AUTOMATICALLY

useEffect(() => {
  localStorage.setItem(
    "storeflow-wishlist",
    JSON.stringify(wishlist)
  );
}, [wishlist]);
  // PRODUCT FILTER

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // USER AND CART DATA

  const [users, setUsers] = useState([]);
  const [carts, setCarts] = useState([]);

  const [dataLoading, setDataLoading] = useState(false);
  const [userError, setUserError] = useState("");

  // EDIT USER MODAL

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // CUSTOM FORM VALIDATION

  const [formErrors, setFormErrors] = useState({});

  // CURRENT USER

  const decodedUser = getDecodedUser();

  const displayName =
    decodedUser?.username ||
    decodedUser?.name ||
    "User";

  // ========================================
  // LOAD USERS AND CARTS
  // ========================================

  useEffect(() => {

    let mounted = true;

    const fetchDashboardData = async () => {

      try {

        setDataLoading(true);
        setUserError("");

        const [userData, cartData] = await Promise.all([
          getAllUsers(),
          getAllCarts()
        ]);

        if (!mounted) return;

        setUsers(Array.isArray(userData) ? userData : []);
        setCarts(Array.isArray(cartData) ? cartData : []);

      } catch (error) {

        console.error("Dashboard loading error:", error);

        if (mounted) {
          setUserError("Unable to load customer information.");
        }

      } finally {

        if (mounted) {
          setDataLoading(false);
        }

      }
    };

    fetchDashboardData();

    return () => {
      mounted = false;
    };

  }, []);

  // ========================================
  // PRODUCT CATEGORIES
  // ========================================

  const categories = useMemo(() => {

    return [
      "all",
      ...new Set(
        products
          .map(product => product.category)
          .filter(Boolean)
      )
    ];

  }, [products]);

  // ========================================
  // CATEGORY STATISTICS
  // ========================================

  const categoryStats = useMemo(() => {

    return categories
      .filter(category => category !== "all")
      .map(category => ({
        name: category,
        count: products.filter(
          product => product.category === category
        ).length
      }))
      .sort((a, b) => b.count - a.count);

  }, [categories, products]);

  // ========================================
  // PRODUCT FILTER
  // ========================================

  const filteredProducts = useMemo(() => {

    return products.filter(product => {

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        product.title?.toLowerCase().includes(search) ||
        product.category?.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;

    });

  }, [products, searchTerm, selectedCategory]);

  // ========================================
  // DASHBOARD CALCULATIONS
  // ========================================

  const catalogueValue = products.reduce(
    (total, product) =>
      total + (Number(product.price) || 0),
    0
  );

  const totalCartItems = carts.reduce(
    (total, cart) =>
      total +
      (cart.products || []).reduce(
        (sum, item) =>
          sum + (Number(item.quantity) || 0),
        0
      ),
    0
  );

  const getPercentage = count => {
    return products.length
      ? Math.round((count / products.length) * 100)
      : 0;
  };

  const recentProducts = [...products]
    .slice(-5)
    .reverse();

  // ========================================
  // PRODUCT ACTIONS
  // ========================================

  const handleViewDetails = id => {
    navigate(`/product-details/${id}`);
  };


  // ========================================
  // PRODUCT DISCOUNT
  // ========================================

  const getDiscountPercent = (productId) => {
    const remainder = Number(productId) % 5;

    if (!remainder) return 0;

    return remainder * 5 + 5;
  };

  // ========================================
  // ADD / REMOVE WISHLIST
  // ========================================

  const toggleWishlist = (product) => {
    if (!product) return;

    setWishlist(previous => {
      const alreadyExists = previous.some(
        item => Number(item.id) === Number(product.id)
      );

      if (alreadyExists) {
        toast.success("Removed from Wishlist!");

        return previous.filter(
          item => Number(item.id) !== Number(product.id)
        );
      }

      toast.success("Added to Wishlist!");

      return [...previous, product];
    });
  };

  // CHECK WISHLIST STATUS

  const isWishlisted = (productId) => {
    return wishlist.some(
      item => Number(item.id) === Number(productId)
    );
  };

  // REMOVE FROM WISHLIST PAGE

  const removeFromWishlist = (productId) => {
    setWishlist(previous =>
      previous.filter(
        item => Number(item.id) !== Number(productId)
      )
    );

    toast.success("Removed from Wishlist!");
  };


  const handleAddToCart = product => {

    if (!product) {
      toast.error("Invalid product!");
      return;
    }

    if (typeof onAddToCart !== "function") {
      console.error("onAddToCart callback is missing.");
      toast.error("Cart service is not available!");
      return;
    }

    try {

      onAddToCart(product);

      toast.success(
        `${product.title || "Product"} added to cart!`
      );

    } catch (error) {

      console.error("Add to Cart Error:", error);
      toast.error("Unable to add product to cart!");

    }
  };

  // ========================================
  // USER EDIT
  // ========================================

  const handleEditUser = user => {

    setSelectedUser({
      ...user,
      name: {
        firstname: user.name?.firstname || "",
        lastname: user.name?.lastname || ""
      }
    });

    setFormErrors({});
    setShowEditModal(true);
  };

  // ========================================
  // CLOSE EDIT MODAL
  // ========================================

  const closeEditModal = () => {

    if (saving) return;

    setShowEditModal(false);
    setSelectedUser(null);
    setFormErrors({});
  };

  // ========================================
  // HANDLE EDIT INPUT CHANGE
  // ========================================

  const handleEditChange = e => {

    const { name, value } = e.target;

    if (name === "firstname" || name === "lastname") {

      setSelectedUser(previous => ({
        ...previous,
        name: {
          ...previous.name,
          [name]: value
        }
      }));

    } else {

      setSelectedUser(previous => ({
        ...previous,
        [name]: value
      }));

    }

    // CLEAR ERROR WHEN USER TYPES

    setFormErrors(previous => ({
      ...previous,
      [name]: ""
    }));
  };

  // ========================================
  // UPDATE USER WITH CUSTOM VALIDATION
  // ========================================

  const handleUpdateUser = async e => {

    e.preventDefault();

    if (!selectedUser) return;

    // VALIDATION ERRORS

    const errors = {};

    if (!selectedUser.name?.firstname?.trim()) {
      errors.firstname = "Please fill out this field.";
    }

    if (!selectedUser.name?.lastname?.trim()) {
      errors.lastname = "Please fill out this field.";
    }

    if (!selectedUser.email?.trim()) {
      errors.email = "Please fill out this field.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        selectedUser.email.trim()
      )
    ) {
      errors.email = "Please enter a valid email address.";
    }

    if (!selectedUser.username?.trim()) {
      errors.username = "Please fill out this field.";
    }

    // SHOW ERRORS AND STOP SUBMISSION

    if (Object.keys(errors).length > 0) {

      setFormErrors(errors);

      return;
    }

    setFormErrors({});

    // UPDATE USER

    try {

      setSaving(true);

      const updatedData = {
        ...selectedUser,
        name: {
          firstname: selectedUser.name.firstname.trim(),
          lastname: selectedUser.name.lastname.trim()
        },
        email: selectedUser.email.trim(),
        username: selectedUser.username.trim()
      };

      await updateUser(selectedUser.id, updatedData);

      setUsers(previous =>
        previous.map(user =>
          user.id === selectedUser.id
            ? updatedData
            : user
        )
      );

      setShowEditModal(false);
      setSelectedUser(null);
      setFormErrors({});

      toast.success("User updated successfully!");

    } catch (error) {

      console.error("Update error:", error);

      toast.error(
        "Unable to update user. Please try again."
      );

    } finally {

      setSaving(false);

    }
  };

  // ========================================
  // USER DELETE
  // ========================================

  const handleDeleteUser = async id => {

    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {

      setDeletingId(id);

      await deleteUser(id);

      setUsers(previous =>
        previous.filter(user => user.id !== id)
      );

      toast.success("User deleted successfully!");

    } catch (error) {

      console.error("Delete error:", error);

      toast.error(
        "Unable to delete user. Please try again."
      );

    } finally {

      setDeletingId(null);

    }
  };

  // ========================================
  // MAIN UI
  // ========================================

  return (

    <div className="home-layout">

      {/* SIDEBAR */}

      <Sidebar
  activeTab={activeTab}
  setActiveTab={setActiveTab}
  onLogout={onLogout}
  cartCount={cartCount}
  wishlistCount={wishlist.length}
/>

      <main className="home-main">

        {/* HEADER */}

        <header className="home-header">

          <div className="home-header-title">

          
<h1>
  {activeTab === "dashboard"
    ? "Admin Dashboard"
    : activeTab === "products"
    ? "Products"
    : activeTab === "wishlist"
    ? "My Wishlist"
    : activeTab === "orders"
    ? "My Orders"
    : activeTab === "users"
    ? "User List"
    : activeTab === "productivity"
    ? "Productivity"
    : "Customer Carts"}
</h1>


            <p>Welcome back, {displayName}</p>

          </div>

          <div className="header-right">

            <button
              className="shopping-cart-btn"
              onClick={() => navigate("/cart")}
            >
              🛒 Shopping Cart

              <span className="header-cart-count">
                {cartCount}
              </span>

            </button>

            <button
              className="logout-btn"
              onClick={onLogout}
            >
              Logout
            </button>

          </div>

        </header>

        {/* ========================================
            DASHBOARD OVERVIEW
        ======================================== */}

        {activeTab === "dashboard" && (

          <section className="dashboard-overview">

            {/* WELCOME BANNER */}

            <div className="overview-welcome">

              <div className="overview-welcome-content">

                <span className="overview-eyebrow">
                  ADMIN CONTROL CENTER
                </span>

                <h2>Welcome to Your Dashboard!</h2>

                <p>
                  Manage your products, monitor customers and
                  understand your store performance from one place.
                </p>

                <button
                  className="overview-primary-btn"
                  onClick={() => setActiveTab("products")}
                >
                  Explore Products <span>→</span>
                </button>

              </div>

              <div className="overview-visual">

                <div className="overview-visual-circle">
                  🛍️
                </div>

                <span className="overview-float float-a">
                  📦
                </span>

                <span className="overview-float float-b">
                  📊
                </span>

                <span className="overview-float float-c">
                  🛒
                </span>

              </div>

            </div>

            {/* STATISTICS */}

            <div className="overview-stats">

              <div className="overview-stat stat-violet">
                <span className="overview-stat-icon">📦</span>
                <span>Total Products</span>
                <strong>{products.length}</strong>
                <small>Products in catalogue</small>
              </div>

              <div className="overview-stat stat-blue">
                <span className="overview-stat-icon">👥</span>
                <span>Total Customers</span>
                <strong>{users.length}</strong>
                <small>Registered customers</small>
              </div>

              <div className="overview-stat stat-orange">
                <span className="overview-stat-icon">🗂️</span>
                <span>Categories</span>
                <strong>{categories.length - 1}</strong>
                <small>Available categories</small>
              </div>

              <div className="overview-stat stat-green">
                <span className="overview-stat-icon">🛒</span>
                <span>Shopping Carts</span>
                <strong>{carts.length}</strong>
                <small>Customer cart records</small>
              </div>

            </div>

            {/* STORE OVERVIEW */}

            <div className="overview-heading">

              <div>
                <h2>Store Overview</h2>
                <p>A quick summary of your store catalogue</p>
              </div>

              <span className="overview-live">
                <i /> Live Overview
              </span>

            </div>

            {/* VALUE CARDS */}

            <div className="overview-value-grid">

              <div className="overview-value-card">

                <div className="value-icon">💰</div>

                <div>
                  <span>Catalogue Value</span>

                  <strong>
                    ${catalogueValue.toFixed(2)}
                  </strong>

                  <small>Total listed product prices</small>
                </div>

              </div>

              <div className="overview-value-card">

                <div className="value-icon">🛍️</div>

                <div>
                  <span>Cart Items</span>

                  <strong>{totalCartItems}</strong>

                  <small>Items across customer carts</small>
                </div>

              </div>

            </div>

            {/* PIE CHART, BAR CHART AND SNAPSHOT */}

            <div className="overview-panels">

              {/* PIE CHART */}

              <div className="overview-panel chart-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Category Distribution</h3>
                    <p>Product distribution by category</p>
                  </div>

                  <span className="panel-heading-icon">
                    📊
                  </span>

                </div>

                {categoryStats.length === 0 ? (

                  <div className="dashboard-empty">
                    No category data available.
                  </div>

                ) : (

                  <div className="dashboard-chart">

                    <ResponsiveContainer width="100%" height="100%">

                      <PieChart>

                        <Pie
                          data={categoryStats}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="45%"
                          innerRadius={48}
                          outerRadius={85}
                          paddingAngle={3}
                        >

                          {categoryStats.map((category, index) => (

                            <Cell
                              key={category.name}
                              fill={
                                CHART_COLORS[
                                  index % CHART_COLORS.length
                                ]
                              }
                            />

                          ))}

                        </Pie>

                        <Tooltip
                          formatter={value => [
                            `${value} Products`,
                            "Total"
                          ]}
                        />

                        <Legend
                          verticalAlign="bottom"
                          height={45}
                          iconType="circle"
                          wrapperStyle={{
                            fontSize: "10px",
                            paddingTop: "8px"
                          }}
                        />

                      </PieChart>

                    </ResponsiveContainer>

                  </div>

                )}

              </div>

              {/* BAR CHART */}

              <div className="overview-panel chart-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Products by Category</h3>
                    <p>Category-wise comparison</p>
                  </div>

                  <span className="panel-heading-icon">
                    ▥
                  </span>

                </div>

                {categoryStats.length === 0 ? (

                  <div className="dashboard-empty">
                    No product data available.
                  </div>

                ) : (

                  <div className="dashboard-chart">

                    <ResponsiveContainer width="100%" height="100%">

                      <BarChart
                        data={categoryStats}
                        margin={{
                          top: 15,
                          right: 8,
                          left: -18,
                          bottom: 35
                        }}
                      >

                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#eeeeee"
                        />

                        <XAxis
                          dataKey="name"
                          tick={{
                            fontSize: 9,
                            fill: "#64748b"
                          }}
                          angle={-20}
                          textAnchor="end"
                          interval={0}
                          height={55}
                        />

                        <YAxis
                          allowDecimals={false}
                          tick={{
                            fontSize: 10,
                            fill: "#64748b"
                          }}
                        />

                        <Tooltip
                          formatter={value => [
                            `${value} Products`,
                            "Total"
                          ]}
                        />

                        <Bar
                          dataKey="count"
                          name="Products"
                          fill="#7546E8"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={42}
                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </div>

                )}

              </div>

              {/* STORE SNAPSHOT */}

              <div className="overview-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Store Snapshot</h3>
                    <p>Current store statistics</p>
                  </div>

                  <span className="panel-heading-icon">
                    ⚡
                  </span>

                </div>

                <div className="snapshot-list">

                  <div className="snapshot-row">
                    <span>📦 Products</span>
                    <strong>{products.length}</strong>
                  </div>

                  <div className="snapshot-row">
                    <span>👥 Customers</span>
                    <strong>{users.length}</strong>
                  </div>

                  <div className="snapshot-row">
                    <span>🗂️ Categories</span>
                    <strong>{categories.length - 1}</strong>
                  </div>

                  <div className="snapshot-row">
                    <span>🛒 Cart Records</span>
                    <strong>{carts.length}</strong>
                  </div>

                  <div className="snapshot-row">
                    <span>🛍️ Cart Items</span>
                    <strong>{totalCartItems}</strong>
                  </div>

                </div>

                <button
                  className="snapshot-link"
                  onClick={() => navigate("/cart")}
                >
                  Open Shopping Cart →
                </button>

              </div>

            </div>

            {/* RECENT PRODUCTS */}

            <div className="overview-panel recent-products-panel">

              <div className="panel-heading">

                <div>
                  <h3>Recent Products</h3>
                  <p>Latest products in your catalogue</p>
                </div>

                <button
                  className="text-action"
                  onClick={() => setActiveTab("products")}
                >
                  View All →
                </button>

              </div>

              {recentProducts.length === 0 ? (

                <div className="dashboard-empty">
                  No products available.
                </div>

              ) : (

                <div className="dashboard-product-list">

                  {recentProducts.map(product => (

                    <div
                      className="dashboard-product-row"
                      key={product.id}
                    >

                      <div className="dashboard-product-image">
                        <img
                          src={product.image}
                          alt={product.title}
                        />
                      </div>

                      <div className="dashboard-product-info">

                        <strong title={product.title}>
                          {product.title}
                        </strong>

                        <span>{product.category}</span>

                      </div>

                      <strong className="dashboard-product-price">
                        ${Number(product.price || 0).toFixed(2)}
                      </strong>

                      <button
                        className="dashboard-product-view"
                        onClick={() => handleViewDetails(product.id)}
                        title="View Product"
                      >
                        →
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </section>

        )}

        {/* ========================================
            PRODUCTS
        ======================================== */}

        {activeTab === "products" && (

          <section className="products-section">

            <div className="products-hero">

              <div className="products-hero-left">

                <span className="products-hero-badge">
                  PRODUCT MANAGEMENT
                </span>

                <h2>Our Products</h2>

                <p>
                  Explore, manage and organize your complete
                  product catalogue from one place.
                </p>

                <div className="products-hero-stats">

                  <div className="products-hero-stat-card">
                    <strong>{products.length}</strong>
                    <span>Total Products</span>
                  </div>

                  <div className="products-hero-stat-card">
                    <strong>{filteredProducts.length}</strong>
                    <span>Filtered Results</span>
                  </div>

                  <div className="products-hero-stat-card">
                    <strong>{categories.length - 1}</strong>
                    <span>Categories</span>
                  </div>

                </div>

              </div>

              <div className="products-hero-right">

                <button
                  className="hero-add-product-btn"
                  onClick={() => navigate("/add-product")}
                >
                  <span>＋</span> Add Product
                </button>

                <div className="products-hero-note">
                  <span className="note-dot" />
                  Product control panel
                </div>

              </div>

            </div>

            {/* SEARCH */}

            <div className="product-filters">

              <div className="product-search-wrap">

                <Icon type="search" size={19} />

                <input
                  type="text"
                  placeholder="Search products by name or category..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />

              </div>

              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
              >

                {categories.map(category => (

                  <option key={category} value={category}>
                    {category === "all"
                      ? "All Categories"
                      : category}
                  </option>

                ))}

              </select>

            </div>

            {/* PRODUCT GRID */}

            {loading ? (

              <p className="loading-message">
                Loading products...
              </p>

            ) : filteredProducts.length === 0 ? (

              <p className="empty-message">
                No products found.
              </p>

            ) : (

              <div className="products-grid">

                {filteredProducts.map(product => (

                  <div className="product-card" key={product.id}>


               

<div className="product-image-box">

  {/* DISCOUNT BADGE */}
  {getDiscountPercent(product.id) > 0 && (
    <span className="product-discount-badge">
      -{getDiscountPercent(product.id)}%
    </span>
  )}

  {/* WISHLIST HEART BUTTON */}
  <button
    type="button"
    className={`product-wishlist-btn ${
      isWishlisted(product.id) ? "wishlisted" : ""
    }`}
    onClick={() => toggleWishlist(product)}
    aria-label={
      isWishlisted(product.id)
        ? "Remove from wishlist"
        : "Add to wishlist"
    }
    title={
      isWishlisted(product.id)
        ? "Remove from Wishlist"
        : "Add to Wishlist"
    }
  >
    {isWishlisted(product.id) ? "♥" : "♡"}
  </button>

  {/* PRODUCT IMAGE */}
  <img
    src={product.image}
    alt={product.title}
  />

</div>

                    <div className="product-card-content">

                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3 title={product.title}>
                        {product.title}
                      </h3>

                      <p className="product-description">
                        {product.description}
                      </p>

                      

<div className="product-price-rating">

  <div className="product-price-values">

    <strong>
      ${(
        Number(product.price || 0) *
        (1 - getDiscountPercent(product.id) / 100)
      ).toFixed(2)}
    </strong>

    {getDiscountPercent(product.id) > 0 && (
      <del>
        ${Number(product.price || 0).toFixed(2)}
      </del>
    )}

  </div>

  <span>
    ⭐ {product.rating?.rate || 0}
  </span>

</div>



                      <div className="product-card-actions">

                        <button
                          className="view-details-btn"
                          onClick={() => handleViewDetails(product.id)}
                        >
                          View Details
                        </button>

                        <button
                          type="button"
                          className="add-to-cart-btn"
                          onClick={() => handleAddToCart(product)}
                        >
                          Add to Cart
                        </button>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </section>

        )}

{/* ========================================
    WISHLIST PAGE
======================================== */}

{activeTab === "wishlist" && (

  <section className="wishlist-page">

    {/* WISHLIST HEADER */}

    <div className="wishlist-page-header">

      <div>
        
      </div>

      <button
        type="button"
        className="wishlist-browse-btn"
        onClick={() => setActiveTab("products")}
      >
        Browse Products →
      </button>

    </div>

    {/* EMPTY WISHLIST */}

    {wishlist.length === 0 ? (

      <div className="wishlist-empty">

        <div className="wishlist-empty-icon">
          ♡
        </div>

        <h3>Your Wishlist is Empty</h3>

        <p>
          You haven't added any products to your wishlist yet.
        </p>

        <button
          type="button"
          onClick={() => setActiveTab("products")}
        >
          Explore Products
        </button>

      </div>

    ) : (

      /* WISHLIST PRODUCT GRID */

      <div className="wishlist-products-grid">

        {wishlist.map(product => {

          const discount = getDiscountPercent(product.id);

          const finalPrice =
            Number(product.price || 0) * (1 - discount / 100);

          return (

            <div
              className="wishlist-product-card"
              key={product.id}
            >

              {/* PRODUCT IMAGE */}

              <div className="wishlist-product-image">

                {discount > 0 && (
                  <span className="wishlist-discount-badge">
                    -{discount}%
                  </span>
                )}

                <img
                  src={product.image}
                  alt={product.title}
                />

                <button
                  type="button"
                  className="wishlist-remove-btn"
                  onClick={() => removeFromWishlist(product.id)}
                  title="Remove from Wishlist"
                  aria-label="Remove from Wishlist"
                >
                  ♥
                </button>

              </div>

              {/* PRODUCT INFORMATION */}

              <div className="wishlist-product-content">

                <span className="wishlist-product-category">
                  {product.category}
                </span>

                <h3 title={product.title}>
                  {product.title}
                </h3>

                <div className="wishlist-product-rating">
                  ⭐ {product.rating?.rate || 0}
                  <span>
                    ({product.rating?.count || 0})
                  </span>
                </div>

                <div className="wishlist-product-price">

                  <strong>
                    ${finalPrice.toFixed(2)}
                  </strong>

                  {discount > 0 && (
                    <del>
                      ${Number(product.price || 0).toFixed(2)}
                    </del>
                  )}

                </div>

                {/* PRODUCT ACTIONS */}

                <div className="wishlist-product-actions">

                  <button
                    type="button"
                    className="wishlist-view-btn"
                    onClick={() => handleViewDetails(product.id)}
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    className="wishlist-cart-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>

                </div>

              </div>

            </div>

          );

        })}

      </div>

    )}

  </section>

)}

        {/* ========================================
            USER LIST
        ======================================== */}

        {activeTab === "users" && (

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <p>All registered customers</p>
              </div>

              <span className="total-count">
                Total Users: {users.length}
              </span>

            </div>

            {dataLoading ? (

              <p className="loading-message">
                Loading users...
              </p>

            ) : userError ? (

              <p className="empty-message">
                {userError}
              </p>

            ) : users.length === 0 ? (

              <p className="empty-message">
                No users found.
              </p>

            ) : (

              <div className="table-container">

                <table className="dashboard-table">

                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Username</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {users.map(user => (

                      <tr key={user.id}>

                        <td>{user.id}</td>

                        <td>
                          {user.name?.firstname}{" "}
                          {user.name?.lastname}
                        </td>

                        <td>{user.email}</td>

                        <td>{user.username}</td>

                        <td className="user-action-cell">

                          <div className="user-action-buttons">

                            <button
                              type="button"
                              className="edit-user-btn"
                              onClick={() => handleEditUser(user)}
                              title="Edit User"
                              aria-label="Edit User"
                            >
                              <Icon type="edit" />
                            </button>

                            <button
                              type="button"
                              className="delete-user-btn"
                              onClick={() => handleDeleteUser(user.id)}
                              title="Delete User"
                              aria-label="Delete User"
                              disabled={deletingId === user.id}
                            >
                              {deletingId === user.id
                                ? "..."
                                : <Icon type="delete" />}
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}

        {/* ========================================
            PRODUCTIVITY
        ======================================== */}

        {activeTab === "productivity" && (

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <h2>Productivity</h2>
                <p>Product and store overview</p>
              </div>

            </div>

            <div className="carts-grid">

              <div className="customer-cart-card">
                <h3>Total Products</h3>
                <p>{products.length}</p>
              </div>

              <div className="customer-cart-card">
                <h3>Total Users</h3>
                <p>{users.length}</p>
              </div>

              <div className="customer-cart-card">
                <h3>Total Carts</h3>
                <p>{carts.length}</p>
              </div>

            </div>

          </section>

        )}

        {/* ========================================
            CUSTOMER CARTS
        ======================================== */}

        {activeTab === "carts" && (

          <section className="dashboard-section">

            <div className="section-heading">

              <div>
                <p>Customer shopping cart information</p>
              </div>

              <span className="total-count">
                Total Carts: {carts.length}
              </span>

            </div>

            {dataLoading ? (

              <p className="loading-message">
                Loading carts...
              </p>

            ) : (

              <div className="carts-grid">

                {carts.map(cart => (

                  <div
                    className="customer-cart-card"
                    key={cart.id}
                  >

                    <h3>Cart #{cart.id}</h3>

                    <p>Customer ID: {cart.userId}</p>

                    <p>
                      Products: {cart.products?.length || 0}
                    </p>

                    <p>Date: {cart.date}</p>

                  </div>

                ))}

              </div>

            )}

          </section>

        )}

{/* ========================================
    STOREFLOW ORDERS PAGE
======================================== */}

{activeTab === "orders" && (

  <section className="orders-page">

    {/* ORDERS HEADER */}

    <div className="orders-page-header">

      <div>
        
      </div>

      <div className="orders-total-box">
        <span>Total Orders</span>
        <strong>{orders.length}</strong>
      </div>

    </div>


    {/* EMPTY ORDERS */}

    {orders.length === 0 ? (

      <div className="orders-empty">

        <div className="orders-empty-icon">
          📦
        </div>

        <h3>No Orders Yet</h3>

        <p>
          Your placed orders will appear here.
        </p>

        <button
          type="button"
          onClick={() => setActiveTab("products")}
        >
          Explore Products →
        </button>

      </div>

    ) : (

      <div className="orders-list">

        {orders.map((order, index) => {

          const orderKey =
            order.orderId || `order-${index}`;

          const orderProducts =
            Array.isArray(order.products)
              ? order.products
              : [];

          const orderTotal =
            Number(order.grandTotal) ||
            orderProducts.reduce(
              (total, item) =>
                total +
                Number(item.price || 0) *
                (Number(item.quantity) || 0),
              0
            );

          const orderDate = order.createdAt
            ? new Date(order.createdAt).toLocaleString()
            : "Date unavailable";

          const customer = order.customer || {};

          const isTracking =
            trackingOrderId === orderKey;

          return (

            <article
              className="order-card"
              key={orderKey}
            >

              {/* ORDER HEADER */}

              <div className="order-card-header">

                <div className="order-header-info">

                  <h3>
                    Order #{String(orderKey).replace(/^SF-/, "")}
                  </h3>

                  <span>{orderDate}</span>

                </div>

                <div className="order-header-actions">

                  <span className="order-status-badge">
                    {order.orderStatus || "Order Placed"}
                  </span>

                 
<button
  type="button"
  className="track-order-btn"
  onClick={() =>
    navigate(
      `/track-order/${encodeURIComponent(order.orderId)}`
    )
  }
>
  🚚 Track Order
</button>
 

                </div>

              </div>


              {/* PRODUCT LIST */}

              <div className="order-products-list">

                {orderProducts.map((item, itemIndex) => {

                  const quantity =
                    Number(item.quantity) || 0;

                  const price =
                    Number(item.price) || 0;

                  return (

                    <div
                      className="order-product-row"
                      key={`${item.id}-${itemIndex}`}
                    >

                      <div className="order-product-image">

                        <img
                          src={item.image}
                          alt={item.title}
                        />

                      </div>

                      <div className="order-product-info">

                        <strong title={item.title}>
                          {item.title || "Product"}
                        </strong>

                        <span>
                          {quantity} × ${price.toFixed(2)}
                        </span>

                      </div>

                      <strong className="order-product-price">
                        ${(price * quantity).toFixed(2)}
                      </strong>

                    </div>

                  );

                })}

              </div>


              {/* TRACKING DETAILS */}

              {isTracking && (

                <div className="order-tracking-panel">

                  <strong>Order Tracking</strong>

                  <div className="tracking-status">
                    <span className="tracking-dot"></span>

                    <div>
                      <strong>
                        {order.orderStatus || "Order Placed"}
                      </strong>

                      <p>
                        Your order has been saved successfully.
                      </p>
                    </div>
                  </div>

                  <p className="tracking-note">
                    Live courier tracking is not connected.
                  </p>

                </div>

              )}


              {/* ORDER FOOTER */}

              <div className="order-card-footer">

                <div className="order-shipping-info">

                  <span>Ship to</span>

                  <strong>
                    {customer.fullName || "Customer"}
                  </strong>

                  <p>
                    {[customer.address, customer.city]
                      .filter(Boolean)
                      .join(", ") || "Address unavailable"}
                  </p>

                  <p>
                    {customer.phone || "Phone unavailable"}
                  </p>

                </div>

                <div className="order-payment-info">

                  <span>Payment</span>

                  <strong>
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.paymentMethod === "online"
                      ? "Online Payment (Demo)"
                      : order.paymentMethod || "Not specified"}
                  </strong>

                  <h3>
                    Total: ${orderTotal.toFixed(2)}
                  </h3>

                </div>

              </div>

            </article>

          );

        })}

      </div>

    )}

  </section>

)}


      </main>

      {/* ========================================
          EDIT USER MODAL
      ======================================== */}

      {showEditModal && selectedUser && (

        <div className="edit-user-overlay">

          <div className="edit-user-modal">

            {/* MODAL HEADER */}

            <div className="edit-user-header">

              <div>
                <h2>Edit User</h2>
                <p>Update customer information</p>
              </div>

              <button
                type="button"
                className="close-edit-modal"
                onClick={closeEditModal}
                aria-label="Close"
              >
                <Icon type="close" size={22} />
              </button>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleUpdateUser}
              noValidate
            >

              {/* FIRST NAME */}

              <div className="edit-form-group">

                <label>First Name</label>

                <input
                  type="text"
                  name="firstname"
                  value={selectedUser.name?.firstname || ""}
                  onChange={handleEditChange}
                  className={
                    formErrors.firstname ? "input-error" : ""
                  }
                  aria-invalid={Boolean(formErrors.firstname)}
                />

                {formErrors.firstname && (

                  <div className="edit-form-error">
                    <span className="edit-form-error-icon">!</span>
                    <span>{formErrors.firstname}</span>
                  </div>

                )}

              </div>

              {/* LAST NAME */}

              <div className="edit-form-group">

                <label>Last Name</label>

                <input
                  type="text"
                  name="lastname"
                  value={selectedUser.name?.lastname || ""}
                  onChange={handleEditChange}
                  className={
                    formErrors.lastname ? "input-error" : ""
                  }
                  aria-invalid={Boolean(formErrors.lastname)}
                />

                {formErrors.lastname && (

                  <div className="edit-form-error">
                    <span className="edit-form-error-icon">!</span>
                    <span>{formErrors.lastname}</span>
                  </div>

                )}

              </div>

              {/* EMAIL */}

              <div className="edit-form-group">

                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={selectedUser.email || ""}
                  onChange={handleEditChange}
                  className={
                    formErrors.email ? "input-error" : ""
                  }
                  aria-invalid={Boolean(formErrors.email)}
                />

                {formErrors.email && (

                  <div className="edit-form-error">
                    <span className="edit-form-error-icon">!</span>
                    <span>{formErrors.email}</span>
                  </div>

                )}

              </div>

              {/* USERNAME */}

              <div className="edit-form-group">

                <label>Username</label>

                <input
                  type="text"
                  name="username"
                  value={selectedUser.username || ""}
                  onChange={handleEditChange}
                  className={
                    formErrors.username ? "input-error" : ""
                  }
                  aria-invalid={Boolean(formErrors.username)}
                />

                {formErrors.username && (

                  <div className="edit-form-error">
                    <span className="edit-form-error-icon">!</span>
                    <span>{formErrors.username}</span>
                  </div>

                )}

              </div>

              {/* PHONE */}

              <div className="edit-form-group">

                <label>Phone</label>

                <input
                  type="text"
                  name="phone"
                  value={selectedUser.phone || ""}
                  onChange={handleEditChange}
                />

              </div>

              {/* FORM BUTTONS */}

              <div className="edit-form-actions">

                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-edit-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );
};

export default Home;

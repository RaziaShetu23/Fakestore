
import React, { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

// PAGES
import Login from "./Pages/Login";
import Home from "./Pages/Home";
import AddProduct from "./Pages/AddProduct";
import EditProduct from "./Pages/EditProduct";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import OrderTracking from "./Pages/OrderTracking";
import Sidebar from "./Pages/Sidebar";
import UserDetails from "./Pages/UserDetails";
import ProductDetails from "./Pages/ProductDetails";

// AUTHENTICATION
import {
  getToken,
  clearAuthData,
} from "./Services/AuthUtils";

// PRODUCT API
import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "./Services/productApi";

import "./App.css";

function App() {
  // AUTHENTICATION
  const [token, setToken] = useState(() => getToken());

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // CART
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cartItems");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Cart loading error:", error);
      return [];
    }
  });

  // FETCH PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      if (!token) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const savedProducts = localStorage.getItem("products");

        if (savedProducts !== null) {
          const parsedProducts = JSON.parse(savedProducts);
          setProducts(
            Array.isArray(parsedProducts) ? parsedProducts : []
          );
        } else {
          const data = await getAllProducts();
          const productList = Array.isArray(data) ? data : [];

          setProducts(productList);

          localStorage.setItem(
            "products",
            JSON.stringify(productList)
          );
        }
      } catch (error) {
        console.error("Product loading error:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [token]);

  // ADD PRODUCT
  const handleAddProduct = async (productData) => {
    await addProduct(productData);

    const newProduct = {
      ...productData,
      id: products.length
        ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1
        : 1,
      rating: {
        rate: 0,
        count: 0,
      },
    };

    const updatedProducts = [newProduct, ...products];

    setProducts(updatedProducts);

    localStorage.setItem(
      "products",
      JSON.stringify(updatedProducts)
    );

    return newProduct;
  };

  // UPDATE PRODUCT
  const handleUpdateProduct = async (id, productData) => {
    await updateProduct(id, productData);

    const updatedProducts = products.map((product) =>
      Number(product.id) === Number(id)
        ? { ...product, ...productData }
        : product
    );

    setProducts(updatedProducts);

    localStorage.setItem(
      "products",
      JSON.stringify(updatedProducts)
    );
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (id) => {
    try {
      await deleteProduct(id);

      const updatedProducts = products.filter(
        (product) => Number(product.id) !== Number(id)
      );

      setProducts(updatedProducts);

      localStorage.setItem(
        "products",
        JSON.stringify(updatedProducts)
      );
    } catch (error) {
      console.error("Product delete error:", error);
      throw error;
    }
  };

  
// ADD TO CART

const handleAddToCart = (product, quantity = 1) => {

  const addQuantity = Math.max(
    1,
    Number(quantity) || 1
  );

  const existingProduct = cartItems.find(
  item =>
    Number(item.id) === Number(product.id) &&
    (item.selectedSize || "") === (product.selectedSize || "")
);

let updatedCart;

if (existingProduct) {

  updatedCart = cartItems.map(item =>
    Number(item.id) === Number(product.id) &&
    (item.selectedSize || "") === (product.selectedSize || "")
      ? {
          ...item,
          quantity:
            (Number(item.quantity) || 0) + addQuantity,
        }
      : item
  );

} else {

  updatedCart = [
    ...cartItems,
    {
      ...product,
      quantity: addQuantity,
    },
  ];

}


  setCartItems(updatedCart);

  localStorage.setItem(
    "cartItems",
    JSON.stringify(updatedCart)
  );
};


  // REMOVE FROM CART
  const handleRemoveFromCart = (id) => {
    const updatedCart = cartItems.filter(
      (item) => Number(item.id) !== Number(id)
    );

    setCartItems(updatedCart);

    localStorage.setItem(
      "cartItems",
      JSON.stringify(updatedCart)
    );
  };


// ======================================
// CLEAR CART
// ======================================

const handleClearCart = () => {

  setCartItems([]);

  localStorage.setItem(
    "cartItems",
    JSON.stringify([])
  );

};


  // UPDATE CART QUANTITY
  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(id);
      return;
    }

    const updatedCart = cartItems.map((item) =>
      Number(item.id) === Number(id)
        ? { ...item, quantity: newQuantity }
        : item
    );

    setCartItems(updatedCart);

    localStorage.setItem(
      "cartItems",
      JSON.stringify(updatedCart)
    );
  };

  // LOGIN SUCCESS
  const handleLoginSuccess = (newToken) => {
    setToken(newToken);
  };

  // LOGOUT
  const handleLogout = () => {
    clearAuthData();
    setToken(null);
    setProducts([]);
    window.location.href = "/login";
  };

  // CART COUNT
  const cartCount = cartItems.reduce(
    (total, item) =>
      total + (Number(item.quantity) || 0),
    0
  );

  return (
    <BrowserRouter>

      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: "#ffffff",
            color: "#1f2937",
            padding: "16px",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "600",
            boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
          },
          success: {
            iconTheme: {
              primary: "#16a34a",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#dc2626",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <Routes>

        {/* LOGIN */}
        <Route
          path="/login"
          element={
            token ? (
              <Navigate to="/" replace />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        {/* DASHBOARD */}
        <Route
          path="/"
          element={
            token ? (
              <Home
                products={products}
                loading={loading}
                onLogout={handleLogout}
                onDeleteProduct={handleDeleteProduct}
                onAddToCart={handleAddToCart}
                cartCount={cartCount}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

{/* PRODUCT DETAILS - SIDEBAR FIXED */}

<Route
  path="/product-details/:id"
  element={
    token ? (
      <div className="home-layout">

        {/* LEFT SIDEBAR */}

        <Sidebar
          activeTab="products"
          cartCount={cartCount}
        />

        {/* PRODUCT DETAILS CONTENT */}

        <main className="home-main">

          <ProductDetails
            products={products}
            loading={loading}
            onDeleteProduct={handleDeleteProduct}
            onAddToCart={handleAddToCart}
          />

        </main>

      </div>
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>

      
        {/* ADD PRODUCT */}
        <Route
          path="/add-product"
          element={
            token ? (
              <AddProduct
                onAddProduct={handleAddProduct}
                onLogout={handleLogout}
                cartCount={cartCount}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* EDIT PRODUCT */}
        <Route
          path="/edit-product/:id"
          element={
            token ? (
              <EditProduct
                products={products}
                loading={loading}
                onUpdateProduct={handleUpdateProduct}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* SHOPPING CART - SIDEBAR FIXED */}
        <Route
          path="/cart"
          element={
            token ? (
              <div className="home-layout">

                {/* LEFT SIDEBAR */}
                <Sidebar
                  activeTab="cart"
                  cartCount={cartCount}
                />

                {/* CART MAIN CONTENT */}
                <main className="home-main">
                  <Cart
                    cartItems={cartItems}
                    onRemoveFromCart={handleRemoveFromCart}
                    onUpdateQuantity={handleUpdateQuantity}
                      onClearCart={handleClearCart}
                  />
                </main>

              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

{/* ======================================
    CHECKOUT PAGE
====================================== */}

<Route
  path="/checkout"
  element={
    token ? (
      <div className="home-layout">

        <Sidebar
          activeTab="cart"
          cartCount={cartCount}
        />

        <main className="home-main">
          <Checkout
            cartItems={cartItems}
            onClearCart={handleClearCart}
          />
        </main>

      </div>
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>

{/* ======================================
    ORDER TRACKING PAGE
====================================== */}

<Route
  path="/track-order/:orderId"
  element={
    token ? (
      <div className="home-layout">

        <Sidebar
          activeTab="orders"
          cartCount={cartCount}
        />

        <main className="home-main">
          <OrderTracking />
        </main>

      </div>
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


        {/* USER DETAILS */}
        <Route
          path="/user-details/:id"
          element={
            token ? (
              <UserDetails />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* INVALID ROUTE */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;


import React from "react";
import { Link } from "react-router-dom";

const Cart = ({
  cartItems,
  onRemoveFromCart,
  onUpdateQuantity,
}) => {

  // Calculate total products
  const totalProducts = cartItems.length;

  // Calculate total quantity
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  return (
    <div className="cart-page">

      {/* Header */}
      <div className="cart-page-header">
        <div>
          <h1>🛒 My Shopping Cart</h1>
          <p>Review your selected products</p>
        </div>

        <Link to="/" className="continue-shopping">
          ← Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (

        /* Empty Cart */
        <div className="empty-cart">
          <div>🛒</div>

          <h2>Your Cart is Empty!</h2>

          <p>You have not added any products yet.</p>

          <Link to="/" className="shop-now-btn">
            Start Shopping
          </Link>
        </div>

      ) : (

        <div className="cart-content">

          {/* Product List */}
          <div className="cart-product-list">

            {cartItems.map((item) => (

              <div className="cart-product" key={item.id}>

                {/* Product Image */}
                <div className="cart-product-image">
                  <img
                    src={item.image}
                    alt={item.title}
                  />
                </div>

                {/* Product Information */}
                <div className="cart-product-info">

                  <h3>{item.title}</h3>

                  <p className="cart-category">
                    {item.category}
                  </p>

                  <p className="cart-price">
                    ${Number(item.price).toFixed(2)}
                  </p>

                  {/* Quantity Controls */}
                  <div className="quantity-control">

                    <span>Quantity:</span>

                    <button
                      type="button"
                      className="quantity-btn minus-btn"
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                    >
                      −
                    </button>

                    <span className="quantity-number">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      className="quantity-btn plus-btn"
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                  {/* Subtotal */}
                  <p className="cart-subtotal">
                    Subtotal: $
                    {(
                      Number(item.price) * item.quantity
                    ).toFixed(2)}
                  </p>

                </div>

                {/* Remove Product */}
                <button
                  type="button"
                  className="remove-cart-btn"
                  onClick={() => onRemoveFromCart(item.id)}
                >
                  🗑️ Remove
                </button>

              </div>

            ))}

          </div>

          {/* Order Summary */}
          <div className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Products</span>
              <strong>{totalProducts}</strong>
            </div>

            <div className="summary-row">
              <span>Total Quantity</span>
              <strong>{totalItems}</strong>
            </div>

            <div className="summary-row">
              <span>Total Price</span>
              <strong>${totalPrice.toFixed(2)}</strong>
            </div>

            <div className="summary-total">
              <span>Grand Total</span>
              <h2>${totalPrice.toFixed(2)}</h2>
            </div>

            <Link
              to="/"
              className="continue-shopping-btn"
            >
              Continue Shopping
            </Link>

          </div>

        </div>

      )}

    </div>
  );
};

export default Cart;

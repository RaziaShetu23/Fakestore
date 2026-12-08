
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./Cart.css";

const Cart = ({
  cartItems = [],
  onRemoveFromCart,
  onUpdateQuantity,
  onClearCart,
}) => {

  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
// ======================================
// CART PRODUCT SELECTION
// ======================================

const getCartItemKey = (item) =>
  `${item.id}-${item.selectedSize || "no-size"}`;

const [selectedKeys, setSelectedKeys] = useState(
  () => new Set(cartItems.map(getCartItemKey))
);

const toggleCartSelection = (item) => {
  const key = getCartItemKey(item);

  setSelectedKeys(previous => {
    const updated = new Set(previous);

    if (updated.has(key)) {
      updated.delete(key);
    } else {
      updated.add(key);
    }

    return updated;
  });
};

const selectedCartItems = useMemo(
  () => cartItems.filter(item =>
    selectedKeys.has(getCartItemKey(item))
  ),
  [cartItems, selectedKeys]
);
  // ======================================
  // PRODUCT DISCOUNT
  // SAME RULE AS PRODUCT DETAILS PAGE
  // ======================================

  const getDiscountPercent = (id) => {
    const productId = Number(id);

    return productId % 5 === 0
      ? 0
      : (productId % 5) * 5 + 5;
  };

  // ======================================
  // CART CALCULATIONS
  // ======================================

  const summary = useMemo(() => {

   const totalProducts = selectedCartItems.length;
    const totalQuantity = selectedCartItems.reduce(
  (total, item) =>
    total + (Number(item.quantity) || 0),
  0
);

   const subtotal = selectedCartItems.reduce(
  (total, item) =>
    total +
    Number(item.price || 0) *
    (Number(item.quantity) || 0),
  0
);

   const productDiscount = selectedCartItems.reduce(
  (total, item) => {
    const discount = getDiscountPercent(item.id);

    return total +
      (
        Number(item.price || 0) *
        (Number(item.quantity) || 0) *
        discount / 100
      );
  },
  0
);

    const afterProductDiscount = Math.max(
      0,
      subtotal - productDiscount
    );

    return {
      totalProducts,
      totalQuantity,
      subtotal,
      productDiscount,
      afterProductDiscount,
    };

}, [selectedCartItems]);

  // ======================================
  // COUPON LIST
  // ======================================

  const coupons = [
    {
      code: "SAVE10",
      description: "10% off on any order",
      type: "percent",
      value: 10,
      minimum: 0,
    },
    {
      code: "SHOP20",
      description: "20% off on orders over $100",
      type: "percent",
      value: 20,
      minimum: 100,
    },
    {
      code: "FLAT15",
      description: "$15 off on orders over $75",
      type: "fixed",
      value: 15,
      minimum: 75,
    },
  ];

  // ======================================
  // COUPON DISCOUNT
  // ======================================

  const selectedCoupon = coupons.find(
    coupon => coupon.code === appliedCoupon
  );

  const couponDiscount = selectedCoupon
    ? selectedCoupon.type === "percent"
      ? summary.afterProductDiscount *
        selectedCoupon.value / 100
      : selectedCoupon.value
    : 0;

  const finalTotal = Math.max(
    0,
    summary.afterProductDiscount - couponDiscount
  );

  // ======================================
  // APPLY COUPON
  // ======================================

  const handleApplyCoupon = () => {

    const code = couponCode.trim().toUpperCase();

    if (!code) {
      toast.error("Please enter a coupon code!");
      return;
    }

    const coupon = coupons.find(
      item => item.code === code
    );

    if (!coupon) {
      setAppliedCoupon("");
      toast.error("Invalid coupon code!");
      return;
    }

    if (summary.afterProductDiscount < coupon.minimum) {
      setAppliedCoupon("");

      toast.error(
        `Minimum order amount is $${coupon.minimum}!`
      );

      return;
    }

    setAppliedCoupon(code);
    setCouponCode(code);

    toast.success(`${code} applied successfully!`);
  };

  // ======================================
  // SELECT COUPON
  // ======================================

  const handleSelectCoupon = (code) => {
    setCouponCode(code);
    setAppliedCoupon("");
  };

  // ======================================
  // REMOVE COUPON
  // ======================================

  const handleRemoveCoupon = () => {
    setAppliedCoupon("");
    setCouponCode("");
    toast.success("Coupon removed!");
  };

  // ======================================
  // CLEAR CART
  // ======================================

  const handleClearCart = () => {

    if (!window.confirm(
      "Are you sure you want to clear your cart?"
    )) {
      return;
    }

    onClearCart?.();
    setAppliedCoupon("");
    setCouponCode("");

    toast.success("Cart cleared successfully!");
  };

  // ======================================
  // EMPTY CART
  // ======================================

  if (cartItems.length === 0) {

    return (
      <div className="cart-page">

        <div className="cart-page-header">

          <div>
            <h1>Shopping Cart</h1>
            <p>Your shopping cart is currently empty.</p>
          </div>

        </div>

        <div className="empty-cart">

          <div className="empty-cart-icon">🛒</div>

          <h2>Your Cart is Empty!</h2>

          <p>
            You have not added any products yet.
          </p>

          <button
            type="button"
            className="shop-now-btn"
            onClick={() => navigate("/")}
          >
            Start Shopping →
          </button>

        </div>

      </div>
    );
  }

  // ======================================
  // MAIN CART PAGE
  // ======================================

  return (

    <div className="cart-page">

      {/* PAGE HEADER */}

      <div className="cart-page-header">

        <div>
          <h1>Cart</h1>

          <p>
            {summary.totalQuantity} items
          </p>
        </div>

        <button
          type="button"
          className="clear-cart-btn"
          onClick={handleClearCart}
        >
          🗑 Clear Cart
        </button>

      </div>


      {/* MAIN TWO COLUMN LAYOUT */}

      <div className="cart-content">

        {/* LEFT PRODUCT LIST */}

        <div className="cart-product-list">

          {cartItems.map(item => {

            const quantity =
              Number(item.quantity) || 0;

            const price =
              Number(item.price) || 0;

            const discount =
              getDiscountPercent(item.id);

            const discountedPrice =
              price * (1 - discount / 100);

            const itemTotal =
              discountedPrice * quantity;

            return (

              <div
                className="cart-product"
                key={getCartItemKey(item)}
              >

                {/* PRODUCT IMAGE */}

                <div className="cart-product-image">

                  <img
                    src={item.image}
                    alt={item.title}
                  />

                </div>


                {/* PRODUCT INFORMATION */}

                
{/* PRODUCT INFORMATION */}

<div className="cart-product-info">

  <label
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
      marginBottom: "5px",
      fontSize: "10px",
      cursor: "pointer"
    }}
  >
    <input
      type="checkbox"
      checked={selectedKeys.has(getCartItemKey(item))}
      onChange={() => toggleCartSelection(item)}
    />
    Select Item
  </label>

  <h3>{item.title}</h3>


                  <p className="cart-category">
                    {item.category || "Uncategorized"}
                  </p>

                  <div className="cart-price">

                    <strong>
                      ${discountedPrice.toFixed(2)}
                    </strong>

                    {discount > 0 && (
                      <del>
                        ${price.toFixed(2)}
                      </del>
                    )}

                    {discount > 0 && (
                      <span className="cart-item-discount">
                        -{discount}%
                      </span>
                    )}

                  </div>

                </div>


                {/* QUANTITY */}

                <div className="cart-quantity-control">

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(
                        item.id,
                        quantity - 1
                      )
                    }
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <strong>{quantity}</strong>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQuantity(
                        item.id,
                        quantity + 1
                      )
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                </div>


                {/* ITEM SUBTOTAL */}

                <strong className="cart-item-subtotal">
                  ${itemTotal.toFixed(2)}
                </strong>


                {/* REMOVE */}

                <button
                  type="button"
                  className="remove-cart-btn"
                  onClick={() =>
                    onRemoveFromCart(item.id)
                  }
                  title="Remove Product"
                  aria-label="Remove Product"
                >
                  🗑
                </button>

              </div>

            );

          })}

        </div>


        {/* RIGHT SUMMARY */}

        <aside className="cart-summary-column">

          {/* ORDER SUMMARY */}

          <div className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">

              <span>
                Price ({summary.totalQuantity} items)
              </span>

              <strong>
                ${summary.subtotal.toFixed(2)}
              </strong>

            </div>

            <div className="summary-row">

              <span>Product discount</span>

              <strong className="summary-discount">
                -${summary.productDiscount.toFixed(2)}
              </strong>

            </div>

            {couponDiscount > 0 && (

              <div className="summary-row">

                <span>Coupon discount</span>

                <strong className="summary-discount">
                  -${couponDiscount.toFixed(2)}
                </strong>

              </div>

            )}

            <div className="summary-total">

              <span>Total</span>

              <h2>
                ${finalTotal.toFixed(2)}
              </h2>

            </div>

          </div>


          {/* COUPON SECTION */}

          <div className="cart-coupon-section">

            <div className="coupon-heading">
              <span>♧</span>
              Have a coupon?
            </div>

            <div className="coupon-input-row">

              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value)}
                disabled={Boolean(appliedCoupon)}
              />

              {appliedCoupon ? (

                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="coupon-remove-btn"
                >
                  Remove
                </button>

              ) : (

                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="coupon-apply-btn"
                >
                  Apply
                </button>

              )}

            </div>


            {/* AVAILABLE COUPONS */}

            {coupons.map(coupon => (

              <button
                type="button"
                key={coupon.code}
                className={`cart-coupon-offer ${
                  appliedCoupon === coupon.code
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  handleSelectCoupon(coupon.code)
                }
                disabled={Boolean(appliedCoupon)}
              >

                <span className="coupon-code">
                  ♧ {coupon.code}
                </span>

                <span className="coupon-description">
                  {coupon.description}
                </span>

              </button>

            ))}

            <p className="coupon-note">
              The coupon is applied to your whole cart.
            </p>

          </div>


          {/* CHECKOUT BUTTON */}

          <button
            type="button"
            className="checkout-btn"
            
onClick={() => {
  if (selectedCartItems.length === 0) {
    toast.error("Please select at least one product!");
    return;
  }

  navigate("/checkout", {
    state: {
      appliedCoupon,
      selectedCartItems,
    },
  });
}}



          >
            Proceed to Checkout →
          </button>


          {/* CONTINUE SHOPPING */}

          <button
            type="button"
            className="continue-shopping-btn"
            onClick={() => navigate("/")}
          >
            ← Continue Shopping
          </button>

        </aside>

      </div>

    </div>

  );
};

export default Cart;

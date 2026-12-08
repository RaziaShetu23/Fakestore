
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./Cart.css";

// ======================================
// CURRENCY CONVERSION
// ======================================

const USD_TO_BDT_RATE = 124.75;

// ======================================
// BANGLADESH 64 DISTRICTS
// ======================================

const BANGLADESH_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal",
  "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapai Nawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur",
  "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat",
  "Khagrachhari", "Khulna", "Kishoreganj",
  "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura",
  "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi",
  "Natore", "Netrokona", "Nilphamari",
  "Noakhali", "Pabna", "Panchagarh",
  "Patuakhali", "Pirojpur", "Rajbari",
  "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur",
  "Sirajganj", "Sunamganj", "Sylhet",
  "Tangail", "Thakurgaon"
];

// ======================================
// CHECKOUT COMPONENT
// ======================================

const Checkout = ({
  cartItems: incomingCartItems = [],
  onClearCart
}) => {

  const navigate = useNavigate();
  const location = useLocation();

  // ======================================
  // SAFE CART DATA
  // ======================================

  const cartItems = Array.isArray(incomingCartItems)
    ? incomingCartItems.filter(
        item => item && typeof item === "object"
      )
    : [];

  const checkoutItems = Array.isArray(
    location.state?.selectedCartItems
  )
    ? location.state.selectedCartItems.filter(
        item => item && typeof item === "object"
      )
    : cartItems;

  const appliedCoupon =
    location.state?.appliedCoupon || "";

  // ======================================
  // STATES
  // ======================================

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    city: "",
    address: "",
  });

  const [paymentMethod, setPaymentMethod] =
    useState("cod");

  const [placingOrder, setPlacingOrder] =
    useState(false);

  const [orderSuccess, setOrderSuccess] =
    useState(null);

  // ======================================
  // PRODUCT DISCOUNT
  // ======================================

  const getDiscountPercent = (id) => {

    const productId = Number(id);

    if (!Number.isFinite(productId)) {
      return 0;
    }

    return productId % 5 === 0
      ? 0
      : (productId % 5) * 5 + 5;
  };

  // ======================================
  // TOTAL CALCULATION
  // ======================================

  const subtotal = checkoutItems.reduce(
    (total, item) =>
      total +
      (Number(item.price) || 0) *
      (Number(item.quantity) || 0),
    0
  );

  const productDiscount = checkoutItems.reduce(
    (total, item) =>
      total +
      (Number(item.price) || 0) *
      (Number(item.quantity) || 0) *
      getDiscountPercent(item.id) / 100,
    0
  );

  const discountedTotal = Math.max(
    0,
    subtotal - productDiscount
  );

  // ======================================
  // COUPONS
  // ======================================

  const coupons = [
    {
      code: "SAVE10",
      type: "percent",
      value: 10,
      minimum: 0
    },
    {
      code: "SHOP20",
      type: "percent",
      value: 20,
      minimum: 100
    },
    {
      code: "FLAT15",
      type: "fixed",
      value: 15,
      minimum: 75
    },
  ];

  const selectedCoupon = coupons.find(
    item => item.code === appliedCoupon
  );

  const couponDiscount =
    selectedCoupon &&
    discountedTotal >= selectedCoupon.minimum
      ? selectedCoupon.type === "percent"
        ? discountedTotal * selectedCoupon.value / 100
        : selectedCoupon.value
      : 0;

  // ======================================
  // TOTAL AFTER DISCOUNT
  // ======================================

  const grandTotal = Math.max(
    0,
    discountedTotal - couponDiscount
  );

  // ======================================
  // DELIVERY CHARGE
  // ======================================

  const deliveryChargeBDT = !shipping.city
    ? 0
    : shipping.city === "Dhaka"
      ?  0.48
  : 0.96;

  const deliveryCharge =
    deliveryChargeBDT / USD_TO_BDT_RATE;

  // ======================================
  // FINAL TOTAL IN USD
  // ======================================

  const grandTotalUSD =
    grandTotal + deliveryCharge;

  // ======================================
  // CONVERT USD TO BDT
  // ======================================

  const subtotalBDT =
    subtotal * USD_TO_BDT_RATE;

  const productDiscountBDT =
    productDiscount * USD_TO_BDT_RATE;

  const couponDiscountBDT =
    couponDiscount * USD_TO_BDT_RATE;

  // ======================================
  // FINAL GRAND TOTAL IN BDT
  // ======================================

  const grandTotalBDT =
    (grandTotal * USD_TO_BDT_RATE) +
    deliveryChargeBDT;

  // ======================================
  // TOTAL QUANTITY
  // ======================================

  const totalQuantity = checkoutItems.reduce(
    (total, item) =>
      total + (Number(item.quantity) || 0),
    0
  );

  // ======================================
  // INPUT CHANGE
  // ======================================

  const handleChange = (e) => {

    const { name, value } = e.target;

    setShipping(previous => ({
      ...previous,
      [name]: value,
    }));
  };

  // ======================================
  // PLACE ORDER
  // ======================================

  const handlePlaceOrder = () => {

    if (placingOrder) return;

    if (!checkoutItems.length) {
      toast.error("Your cart is empty!");
      navigate("/cart");
      return;
    }

    if (
      !shipping.fullName.trim() ||
      !shipping.phone.trim() ||
      !shipping.city.trim() ||
      !shipping.address.trim()
    ) {
      toast.error(
        "Please complete all shipping details!"
      );
      return;
    }

    const phoneDigits =
      shipping.phone.replace(/\D/g, "");

    if (phoneDigits.length < 7) {
      toast.error(
        "Please enter a valid phone number!"
      );
      return;
    }

    setPlacingOrder(true);

    try {

      const order = {

        orderId: `SF-${Date.now()}`,

        customer: { ...shipping },

        products: checkoutItems.map(
          item => ({ ...item })
        ),

        paymentMethod,

        coupon: appliedCoupon,

        // USD TOTALS

        subtotal: Number(
          subtotal.toFixed(2)
        ),

        productDiscount: Number(
          productDiscount.toFixed(2)
        ),

        couponDiscount: Number(
          couponDiscount.toFixed(2)
        ),

        deliveryCharge: Number(
          deliveryCharge.toFixed(2)
        ),

        grandTotal: Number(
          grandTotalUSD.toFixed(2)
        ),

        // BDT TOTALS

        exchangeRate: USD_TO_BDT_RATE,

        subtotalBDT: Number(
          subtotalBDT.toFixed(2)
        ),

        productDiscountBDT: Number(
          productDiscountBDT.toFixed(2)
        ),

        couponDiscountBDT: Number(
          couponDiscountBDT.toFixed(2)
        ),

        deliveryChargeBDT: Number(
          deliveryChargeBDT.toFixed(2)
        ),

        grandTotalBDT: Number(
          grandTotalBDT.toFixed(2)
        ),

        totalQuantity,

        orderStatus: "Confirmed",

        createdAt: new Date().toISOString(),
      };

      const savedOrders = JSON.parse(
        localStorage.getItem("storeflow-orders") || "[]"
      );

      if (!Array.isArray(savedOrders)) {
        throw new Error("Invalid order history");
      }

      localStorage.setItem(
        "storeflow-orders",
        JSON.stringify([order, ...savedOrders])
      );

      // Clear cart after successful order

      onClearCart?.();

      setOrderSuccess(order);

      toast.success(
        "Order placed successfully!"
      );

    } catch (error) {

      console.error("Order error:", error);

      toast.error(
        "Unable to place order!"
      );

    } finally {

      setPlacingOrder(false);
    }
  };

  // ======================================
  // EMPTY CART
  // ======================================

  if (!checkoutItems.length && !orderSuccess) {

    return (

      <div className="checkout-page">

        <div className="checkout-empty">

          <h2>Your cart is empty!</h2>

          <button
            type="button"
            onClick={() => navigate("/")}
          >
            Continue Shopping
          </button>

        </div>

      </div>

    );
  }

  // ======================================
  // SUCCESS PAGE
  // ======================================

  if (orderSuccess) {

    return (

      <div className="checkout-page">

        <div className="order-success-card">

          <div className="order-success-icon">
            ✓
          </div>

          <h1>
            Order Placed Successfully!
          </h1>

          <p>
            Thank you for shopping with StoreFlow.
          </p>

          <div className="success-order-id">

            <span>Order ID</span>

            <strong>
              {orderSuccess.orderId}
            </strong>

          </div>

          <div className="success-order-total">

            <div className="checkout-price-row">

              <span>Delivery charge</span>

              <strong>
                ${orderSuccess.deliveryCharge.toFixed(2)}
              </strong>

            </div>

            <div className="checkout-grand-total">

              <span>Order Total</span>

              <strong>
    ${orderSuccess.grandTotal.toFixed(2)}
              </strong>

            </div>

          </div>

          <p className="success-payment">

            Payment Method:{" "}

            {orderSuccess.paymentMethod === "cod"
              ? "Cash on Delivery"
              : "Online Payment (Demo)"}

          </p>

          <button
            type="button"
            className="checkout-continue-btn"
            onClick={() => navigate("/")}
          >
            Continue Shopping →
          </button>

        </div>

      </div>

    );
  }

  // ======================================
  // MAIN CHECKOUT PAGE
  // ======================================

  return (

    <div className="checkout-page">

      {/* HEADER */}

      <div className="checkout-header">

        <button
          type="button"
          className="checkout-back-btn"
          onClick={() => navigate("/cart")}
        >
          ← Back to cart
        </button>

        <h1>Checkout</h1>

      </div>

      {/* MAIN LAYOUT */}

      <div className="checkout-layout">

        {/* SHIPPING DETAILS */}

        <section className="checkout-shipping-card">

          <h2>Shipping details</h2>

          <div className="checkout-form-grid">

            {/* FULL NAME */}

            <div className="checkout-field">

              <label htmlFor="checkout-name">
                Full name
              </label>

              <input
                id="checkout-name"
                name="fullName"
                type="text"
                placeholder="Enter full name"
                value={shipping.fullName}
                onChange={handleChange}
              />

            </div>

            {/* PHONE NUMBER */}

            <div className="checkout-field">

              <label htmlFor="checkout-phone">
                Phone
              </label>

              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                placeholder="Enter phone number"
                value={shipping.phone}
                onChange={handleChange}
              />

            </div>

            {/* DISTRICT SELECTION */}

            <div className="checkout-field">

              <label htmlFor="checkout-city">
                City
              </label>

              <select
                id="checkout-city"
                name="city"
                value={shipping.city}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "0 12px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "#ffffff",
                  color: "#475569",
                  fontSize: "12px",
                  outline: "none",
                  cursor: "pointer",
                  boxSizing: "border-box"
                }}
              >

                <option value="">
                  Select District
                </option>

                {BANGLADESH_DISTRICTS.map(
                  district => (

                    <option
                      key={district}
                      value={district}
                    >
                      {district}
                    </option>

                  )
                )}

              </select>

            </div>

            {/* ADDRESS */}

            <div className="checkout-field">

              <label htmlFor="checkout-address">
                Address
              </label>

              <input
                id="checkout-address"
                name="address"
                type="text"
                placeholder="Enter address"
                value={shipping.address}
                onChange={handleChange}
              />

            </div>

          </div>

          {/* PAYMENT METHOD */}

          <div className="checkout-payment-section">

            <h2>Payment method</h2>

            <div className="payment-method-grid">

              {/* CASH ON DELIVERY */}

              <label
                className={`payment-option ${
                  paymentMethod === "cod"
                    ? "active"
                    : ""
                }`}
              >

                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "cod"}
                  onChange={() =>
                    setPaymentMethod("cod")
                  }
                />

                <span className="payment-radio">
                </span>

                <strong>
                  Cash on Delivery
                </strong>

              </label>

              {/* ONLINE PAYMENT */}

              <label
                className={`payment-option ${
                  paymentMethod === "online"
                    ? "active"
                    : ""
                }`}
              >

                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "online"}
                  onChange={() =>
                    setPaymentMethod("online")
                  }
                />

                <span className="payment-radio">
                </span>

                <strong>
                  Online payment (demo)
                </strong>

              </label>

            </div>

            <p className="checkout-payment-note">

              This is a demo shop.
              No card details are collected.

            </p>

          </div>

        </section>

        {/* ORDER SUMMARY */}

        <aside className="checkout-order-card">

          <h2>Your order</h2>

          <div className="checkout-order-products">

            {checkoutItems.map((item, index) => {

              const quantity =
                Number(item.quantity) || 0;

              const price =
                Number(item.price) || 0;

              return (

                <div
                  className="checkout-order-product"
                  key={`${item.id}-${item.selectedSize || ""}-${index}`}
                >

                  {/* PRODUCT IMAGE */}

                  <div className="checkout-order-image">

                    <img
                      src={item.image}
                      alt={item.title}
                    />

                  </div>

                  {/* PRODUCT INFORMATION */}

                  <div className="checkout-order-info">

                    <strong title={item.title}>
                      {item.title}
                    </strong>

                    {/* SELECTED DRESS SIZE */}

                    {item.selectedSize && (

                      <span
                        style={{
                          display: "block",
                          marginTop: "3px",
                          color: "#2563eb",
                          fontSize: "10px",
                          fontWeight: "700"
                        }}
                      >
                        Dress Size: {item.selectedSize}
                      </span>

                    )}

                    <span>
                      ${(price * quantity).toFixed(2)}
                    </span>

                  </div>

                  {/* PRODUCT PRICE IN BDT */}

              <strong className="checkout-order-price">
  ${(price * quantity).toFixed(2)}
</strong>

                </div>

              );

            })}

          </div>

          {/* PRICE SUMMARY */}

          <div className="checkout-price-summary">

            {/* PRODUCT PRICE */}

            <div className="checkout-price-row">

              <span>
                Price ({totalQuantity} items)
              </span>

              <strong>
                ${subtotal.toFixed(2)}
              </strong>

            </div>

            {/* PRODUCT DISCOUNT */}

            <div className="checkout-price-row">

              <span>Product discount</span>

              <strong className="checkout-discount">

               -${productDiscount.toFixed(2)}

              </strong>

            </div>

            {/* COUPON DISCOUNT */}

            {couponDiscount > 0 && (

              <div className="checkout-price-row">

                <span>Coupon discount</span>

                <strong className="checkout-discount">

                 -${couponDiscount.toFixed(2)}

                </strong>

              </div>

            )}

            {/* DELIVERY CHARGE */}

            <div className="checkout-price-row">

              <span>Delivery charge</span>

              <strong>
                ${deliveryCharge.toFixed(2)}
              </strong>

            </div>

            {/* GRAND TOTAL */}

            <div className="checkout-grand-total">

              <span>Total</span>

              <strong>
                ${grandTotalUSD.toFixed(2)}
              </strong>

            </div>

          </div>

          {/* PLACE ORDER BUTTON */}

          <button
            type="button"
            className="place-order-btn"
            disabled={placingOrder}
            onClick={handlePlaceOrder}
          >

            {placingOrder
              ? "Placing Order..."
              : "Place Order"}

          </button>

        </aside>

      </div>

    </div>

  );

};

export default Checkout;

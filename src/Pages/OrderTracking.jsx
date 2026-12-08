
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import "./OrderTracking.css";

const OrderTracking = () => {

  const navigate = useNavigate();
  const { orderId } = useParams();

  // ======================================
  // LOAD ORDER
  // ======================================

  const [orders, setOrders] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("storeflow-orders") || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error("Order loading error:", error);
      return [];
    }
  });

  const order = orders.find(
    item => String(item.orderId) === decodeURIComponent(orderId || "")
  );

  const [copying, setCopying] = useState(false);

  // ======================================
  // ORDER STATUS
  // ======================================

  const stages = [
    "Order Placed",
    "Confirmed",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];

  const currentStatus = order?.orderStatus || "Order Placed";

  const statusIndex = stages.indexOf(currentStatus);

  const progress =
    currentStatus === "Cancelled"
      ? 0
      : statusIndex >= 0
        ? Math.round(
            (statusIndex / (stages.length - 1)) * 100
          )
        : 0;

  // ======================================
  // ORDER DATE
  // ======================================

  const orderDate = (() => {
    const date = new Date(order?.createdAt);

    return Number.isNaN(date.getTime())
      ? new Date()
      : date;
  })();

  const estimatedDate = new Date(orderDate);
  estimatedDate.setDate(estimatedDate.getDate() + 3);

  const formatDate = date =>
    date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const formatTime = date =>
    date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

  const formatMoney = value =>
    `$${Number(value || 0).toFixed(2)}`;

  // ======================================
  // ORDER PRODUCTS
  // ======================================

  const orderProducts = Array.isArray(order?.products)
    ? order.products
    : [];

  const totalItems = orderProducts.reduce(
    (total, item) =>
      total + (Number(item.quantity) || 0),
    0
  );

  const calculatedTotal = orderProducts.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
      (Number(item.quantity) || 0),
    0
  );

  const grandTotal =
    Number(order?.grandTotal ?? calculatedTotal);

  const customer = order?.customer || {};

  const cancelAllowed =
    currentStatus === "Order Placed" ||
    currentStatus === "Confirmed";

  // ======================================
  // TRACKING NUMBER
  // ======================================

  const trackingNumber = order
    ? `SF${String(order.orderId)
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()}`
    : "";

  // ======================================
  // TIMELINE
  // ======================================

  const timeline = [
    {
      title: "Order Placed",
      description: "We have successfully received your order.",
      icon: "shopping-bag",
      date: orderDate,
    },
    {
      title: "Confirmed",
      description: "Your order has been confirmed successfully.",
      icon: "check-circle",
      date: new Date(orderDate.getTime() + 10 * 60000),
    },
    {
      title: "Packed",
      description: "Your products are packed and ready for shipment.",
      icon: "package",
      date: new Date(orderDate.getTime() + 24 * 60 * 60000),
    },
    {
      title: "Shipped",
      description: "Your package has been handed over to delivery.",
      icon: "truck",
      date: new Date(orderDate.getTime() + 48 * 60 * 60000),
    },
    {
      title: "Out for Delivery",
      description: "Your order is on its way to your address.",
      icon: "map-pin",
      date: new Date(orderDate.getTime() + 60 * 60 * 60000),
    },
    {
      title: "Delivered",
      description: "Your package has been delivered. Enjoy!",
      icon: "home",
      date: estimatedDate,
    },
  ];

  // ======================================
  // COPY TRACKING NUMBER
  // ======================================

  const handleCopyTracking = async () => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setCopying(true);
      toast.success("Tracking number copied!");

      setTimeout(() => setCopying(false), 1500);

    } catch (error) {
      toast.error("Unable to copy tracking number!");
    }
  };

  // ======================================
  // CANCEL ORDER
  // ======================================

  const handleCancelOrder = () => {

    if (!cancelAllowed) {
      toast.error("This order can no longer be cancelled.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {

      const updatedOrders = orders.map(item =>
        String(item.orderId) === String(order.orderId)
          ? {
              ...item,
              orderStatus: "Cancelled",
              cancelledAt: new Date().toISOString(),
            }
          : item
      );

      localStorage.setItem(
        "storeflow-orders",
        JSON.stringify(updatedOrders)
      );

      setOrders(updatedOrders);

      toast.success("Order cancelled successfully!");

    } catch (error) {

      console.error("Order cancellation error:", error);
      toast.error("Unable to cancel order!");

    }
  };

  // ======================================
  // NAVIGATION
  // ======================================

  const goToOrders = () => {
    navigate("/", {
      state: { activeTab: "orders" },
    });
  };

  // ======================================
  // ORDER NOT FOUND
  // ======================================

  if (!order) {
    return (
      <div className="tracking-page">

        <div className="tracking-not-found">

          <div className="tracking-not-found-icon">
            📦
          </div>

          <h2>Order Not Found</h2>

          <p>
            We couldn't find this order in your StoreFlow order history.
          </p>

          <button
            type="button"
            onClick={goToOrders}
          >
            Back to Orders
          </button>

        </div>

      </div>
    );
  }

  // ======================================
  // MAIN TRACKING PAGE
  // ======================================

  return (

    <div className="tracking-page">

      {/* TOP NAVIGATION */}

      <div className="tracking-topbar">

        <button
          type="button"
          className="tracking-back-btn"
          onClick={goToOrders}
        >
          <span>←</span>
          Back to Orders
        </button>

        <span className="tracking-breadcrumb">
          Order Management / Tracking
        </span>

      </div>


      {/* PAGE HEADING */}

      <div className="tracking-main-header">

        <div>
          <span className="tracking-eyebrow">
            ORDER MANAGEMENT
          </span>

          <h1>Order Tracking</h1>

          <p>
            Track your order and view delivery information.
          </p>
        </div>

        <div className={`tracking-header-status ${
          currentStatus === "Cancelled"
            ? "status-cancelled"
            : currentStatus === "Delivered"
              ? "status-delivered"
              : ""
        }`}>
          <span className="tracking-status-dot"></span>
          {currentStatus}
        </div>

      </div>


      {/* ORDER SUMMARY STRIP */}

      <div className="tracking-order-strip">

        <div>
          <span>ORDER ID</span>
          <strong>
            #{String(order.orderId).replace(/^SF-/, "")}
          </strong>
        </div>

        <div>
          <span>ORDER DATE</span>
          <strong>{formatDate(orderDate)}</strong>
        </div>

        <div>
          <span>TOTAL ITEMS</span>
          <strong>{totalItems} Items</strong>
        </div>

        <div>
          <span>ORDER TOTAL</span>
          <strong className="tracking-strip-price">
            {formatMoney(grandTotal)}
          </strong>
        </div>

      </div>


      {/* STATUS OVERVIEW */}

      <div className="tracking-overview-grid">

        <div className="tracking-overview-card">

          <div className="tracking-overview-icon blue-icon">
            <span>▣</span>
          </div>

          <div>
            <span>Current Status</span>
            <strong>{currentStatus}</strong>
            <small>Latest order update</small>
          </div>

        </div>


        <div className="tracking-overview-card">

          <div className="tracking-overview-icon green-icon">
            <span>✓</span>
          </div>

          <div>
            <span>Delivery Progress</span>
            <strong>{progress}% Complete</strong>
            <small>Order journey progress</small>
          </div>

        </div>


        <div className="tracking-overview-card">

          <div className="tracking-overview-icon orange-icon">
            <span>▦</span>
          </div>

          <div>
            <span>Estimated Delivery</span>
            <strong>
              {currentStatus === "Delivered"
                ? "Delivered"
                : currentStatus === "Cancelled"
                  ? "Cancelled"
                  : formatDate(estimatedDate)}
            </strong>
            <small>Estimated delivery date</small>
          </div>

        </div>

      </div>


      {/* MAIN TRACKING CONTENT */}

      <div className="tracking-content-grid">

        {/* LEFT TRACKING JOURNEY */}

        <section className="tracking-journey-card">

          <div className="tracking-section-heading">

            <div>
              <h2>Shipment Journey</h2>
              <p>Follow the progress of your order.</p>
            </div>

            <span className="tracking-journey-count">
              {currentStatus === "Cancelled"
                ? "Cancelled"
                : `${progress}%`}
            </span>

          </div>


          {/* PROGRESS BAR */}

          <div className="tracking-progress-track">

            <div
              className={`tracking-progress-fill ${
                currentStatus === "Cancelled" ? "cancelled" : ""
              }`}
              style={{ width: `${progress}%` }}
            />

          </div>


          {/* TIMELINE */}

          {currentStatus === "Cancelled" ? (

            <div className="tracking-cancelled-panel">
              <span>✕</span>
              <div>
                <strong>Order Cancelled</strong>
                <p>
                  This order has been cancelled.
                </p>
              </div>
            </div>

          ) : (

            <div className="tracking-timeline">

              {timeline.map((step, index) => {

                const completed = index <= Math.max(statusIndex, 0);
                const current = index === Math.max(statusIndex, 0);

                return (

                  <div
                    key={step.title}
                    className={`tracking-step ${
                      completed ? "completed" : ""
                    } ${current ? "current" : ""}`}
                  >

                    <div className="tracking-step-marker">

                      {completed ? "✓" : index + 1}

                    </div>

                    <div className="tracking-step-content">

                      <div className="tracking-step-top">

                        <div className="tracking-step-title">

                          <strong>{step.title}</strong>

                          {current && (
                            <span className="tracking-current-badge">
                              CURRENT
                            </span>
                          )}

                          {completed && !current && (
                            <span className="tracking-complete-badge">
                              COMPLETED
                            </span>
                          )}

                        </div>

                        <span className="tracking-step-date">
                          {index === 0
                            ? formatDate(step.date)
                            : "Expected " + formatDate(step.date)}
                        </span>

                      </div>

                      <p>{step.description}</p>

                      {index === 0 && (
                        <small>
                          {formatTime(step.date)}
                        </small>
                      )}

                    </div>

                  </div>

                );

              })}

            </div>

          )}

        </section>


        {/* RIGHT ORDER INFORMATION */}

        <aside className="tracking-sidebar">


          {/* TRACKING NUMBER */}

          <div className="tracking-info-card">

            <div className="tracking-info-heading">
              <span>🚚</span>
              <h3>Shipment Information</h3>
            </div>

            <span className="tracking-muted-label">
              StoreFlow Express · Demo Tracking
            </span>

            <div className="tracking-number-box">

              <strong>{trackingNumber}</strong>

              <button
                type="button"
                onClick={handleCopyTracking}
                title="Copy Tracking Number"
              >
                {copying ? "✓" : "▢"}
              </button>

            </div>

            <span className="tracking-demo-label">
              Demo tracking number
            </span>

          </div>


          {/* CUSTOMER INFORMATION */}

          <div className="tracking-info-card">

            <div className="tracking-info-heading">
              <span>📍</span>
              <h3>Delivery Address</h3>
            </div>

            <div className="tracking-customer-info">

              <strong>
                {customer.fullName || "Customer"}
              </strong>

              <p>
                {customer.address || "Address unavailable"}
              </p>

              <p>
                {customer.city || ""}
              </p>

              <p>
                {customer.phone || "Phone unavailable"}
              </p>

            </div>

          </div>


          {/* ORDER ITEMS */}

          <div className="tracking-info-card">

            <div className="tracking-info-heading">
              <span>🛍️</span>
              <h3>Items in This Order</h3>
            </div>

            <div className="tracking-product-list">

              {orderProducts.map((item, index) => (

                <div
                  className="tracking-product-item"
                  key={`${item.id}-${index}`}
                >

                  <div className="tracking-product-image">
                    <img
                      src={item.image}
                      alt={item.title}
                    />
                  </div>

                  <div className="tracking-product-details">

                    <strong title={item.title}>
                      {item.title}
                    </strong>

                    <span>
                      Qty: {item.quantity}
                    </span>

                  </div>

                  <strong className="tracking-product-price">
                    {formatMoney(
                      Number(item.price) * Number(item.quantity)
                    )}
                  </strong>

                </div>

              ))}

            </div>

          </div>


          {/* PAYMENT INFORMATION */}

          <div className="tracking-info-card">

            <div className="tracking-info-heading">
              <span>💳</span>
              <h3>Payment Information</h3>
            </div>

            <div className="tracking-payment-row">
              <span>Payment Method</span>

              <strong>
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : order.paymentMethod === "online"
                    ? "Online Payment (Demo)"
                    : order.paymentMethod || "Not specified"}
              </strong>
            </div>

            <div className="tracking-payment-row">
              <span>Payment Status</span>

              <span className="tracking-payment-badge">
                {order.paymentMethod === "cod"
                  ? "Pay on Delivery"
                  : "Demo Payment"}
              </span>
            </div>

            <div className="tracking-payment-total">
              <span>Order Total</span>
              <strong>{formatMoney(grandTotal)}</strong>
            </div>

          </div>

        </aside>

      </div>


      {/* BOTTOM ACTIONS */}

      <div className="tracking-footer">

        <div className="tracking-footer-note">
          <span>ℹ</span>
          <p>
            Tracking information is simulated for this StoreFlow demo.
          </p>
        </div>

        <div className="tracking-footer-actions">

          {cancelAllowed && (

            <button
              type="button"
              className="tracking-cancel-btn"
              onClick={handleCancelOrder}
            >
              Cancel Order
            </button>

          )}

          <button
            type="button"
            className="tracking-done-btn"
            onClick={goToOrders}
          >
            Back to Orders →
          </button>

        </div>

      </div>

    </div>

  );

};

export default OrderTracking;

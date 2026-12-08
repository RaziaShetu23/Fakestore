
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import "./ProductDetails.css";

const ProductDetails = ({
  products = [],
  loading = false,
  onAddToCart,
  onDeleteProduct
}) => {

  const { id } = useParams();
  const navigate = useNavigate();

  // ======================================
  // CAROUSEL STATE
  // ======================================

  const [carouselIndex, setCarouselIndex] = useState(0);

  // ======================================
  // FIND CURRENT PRODUCT
  // ======================================

  const product = products.find(
    item => Number(item.id) === Number(id)
  );

// ======================================
// PRODUCT QUANTITY
// ======================================

const [quantity, setQuantity] = useState(1);

// ======================================
// PRODUCT SIZE SELECTION
// ======================================

const isClothingProduct =
  product?.category?.toLowerCase().includes("clothing");

const [selectedSize, setSelectedSize] = useState("");

const clothingSizes = ["S", "M", "L", "XL", "XXL", "XXXL"];
// ======================================
// WISHLIST STATE
// ======================================

const [wishlist, setWishlist] = useState(() => {
  try {
    const saved = localStorage.getItem("storeflow-wishlist");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});

// SAVE WISHLIST

useEffect(() => {
  localStorage.setItem(
    "storeflow-wishlist",
    JSON.stringify(wishlist)
  );
}, [wishlist]);

// WISHLIST STATUS

const isWishlisted = wishlist.some(
  item => Number(item.id) === Number(id)
);

// ADD / REMOVE WISHLIST

const toggleWishlist = () => {
  setWishlist(previous => {
    const exists = previous.some(
      item => Number(item.id) === Number(product.id)
    );

    return exists
      ? previous.filter(
          item => Number(item.id) !== Number(product.id)
        )
      : [...previous, product];
  });
};

// ======================================
// PRODUCT DISCOUNT
// SAME AS HOME PAGE
// ======================================

const discountPercent = Number(id) % 5 === 0
  ? 0
  : (Number(id) % 5) * 5 + 5;

const originalPrice = Number(product?.price || 0);

const finalPrice =
  originalPrice * (1 - discountPercent / 100);

const savings = originalPrice - finalPrice;

// ======================================
// COUPON STATE
// ======================================

const [couponCode, setCouponCode] = useState("");
const [appliedCoupon, setAppliedCoupon] = useState("");

const availableCoupons = [
  {
    code: "SAVE10",
    description: "10% off on any order"
  },
  {
    code: "SHOP20",
    description: "20% off on orders over $100"
  },
  {
    code: "FLAT15",
    description: "$15 off on orders over $75"
  }
];

const handleApplyCoupon = () => {
  const code = couponCode.trim().toUpperCase();

  const coupon = availableCoupons.find(
    item => item.code === code
  );

  if (!coupon) {
    setAppliedCoupon("");
    alert("Invalid coupon code!");
    return;
  }

  if (
    code === "SHOP20" &&
    finalPrice < 100
  ) {
    alert("Minimum order amount is $100.");
    return;
  }

  if (
    code === "FLAT15" &&
    finalPrice < 75
  ) {
    alert("Minimum order amount is $75.");
    return;
  }

  setAppliedCoupon(code);
  alert("Coupon selected successfully!");
};

// ======================================
// DELETE PRODUCT
// ======================================

const handleDeleteProduct = async () => {
  if (!window.confirm(
    "Are you sure you want to delete this product?"
  )) {
    return;
  }

  try {
    if (typeof onDeleteProduct !== "function") {
      alert("Delete service is not available!");
      return;
    }

    await onDeleteProduct(product.id);
    navigate("/");
  } catch (error) {
    alert("Unable to delete product!");
  }
};

  // ======================================
  // RELATED PRODUCTS
  // SAME CATEGORY FIRST
  // ======================================

  const relatedProducts = product
    ? [
        ...products.filter(
          item =>
            item.category === product.category &&
            Number(item.id) !== Number(product.id)
        ),

        ...products.filter(
          item =>
            item.category !== product.category &&
            Number(item.id) !== Number(product.id)
        )
      ]
    : [];

  // ======================================
  // RESET CAROUSEL WHEN PRODUCT CHANGES
  // ======================================

useEffect(() => {
  setCarouselIndex(0);
  setQuantity(1);
  setSelectedSize("");
}, [id]);

  // ======================================
  // AUTOMATIC CAROUSEL
  // EVERY 3 SECONDS
  // ======================================

  useEffect(() => {

    if (relatedProducts.length <= 4) {
      return;
    }

    const timer = setInterval(() => {

      setCarouselIndex(previous =>
        (previous + 1) % relatedProducts.length
      );

    }, 3000);

    return () => clearInterval(timer);

  }, [relatedProducts.length]);

  // ======================================
  // FOUR VISIBLE PRODUCTS
  // ======================================

  const visibleProducts = relatedProducts.length > 0
    ? Array.from(
        {
          length: Math.min(4, relatedProducts.length)
        },
        (_, index) =>
          relatedProducts[
            (carouselIndex + index) % relatedProducts.length
          ]
      )
    : [];

  // ======================================
  // ADD TO CART
  // ======================================

  // ======================================
// ADD TO CART
// ======================================

const handleAddToCart = (item, selectedQuantity = 1) => {

  if (typeof onAddToCart !== "function") {
    toast.error("Cart service is not available!");
    return;
  }

  try {
    onAddToCart(item, selectedQuantity);

    toast.success(
      `${item.title} added to cart!`,
      {
        duration: 3000
      }
    );

  } catch (error) {
    toast.error("Unable to add product to cart!");
  }
};

// ======================================
// PROCEED TO CHECKOUT
// ======================================
// ======================================
// PROCEED TO CHECKOUT
// ======================================

const handleProceedToCheckout = () => {
  if (!product) {
    toast.error("Product not found!");
    return;
  }

  if (isClothingProduct && !selectedSize) {
    toast.error("Please select a size!");
    return;
  }

  if (typeof onAddToCart !== "function") {
    toast.error("Cart service is not available!");
    return;
  }

  const productToAdd = {
    ...product,
    ...(isClothingProduct ? { selectedSize } : {})
  };

  try {
    onAddToCart(
      productToAdd,
      Math.max(1, Number(quantity) || 1)
    );

    navigate("/checkout");

  } catch (error) {
    console.error("Checkout error:", error);
    toast.error("Unable to proceed to checkout!");
  }
};

  // ======================================
  // LOADING
  // ======================================

  if (loading) {

    return (
      <div className="product-details-page">

        <div className="details-status">

          <div className="details-loader"></div>

          <p>Loading product details...</p>

        </div>

      </div>
    );
  }

  // ======================================
  // PRODUCT NOT FOUND
  // ======================================

  if (!product) {

    return (
      <div className="product-details-page">

        <div className="details-status">

          <div className="details-status-icon">
            📦
          </div>

          <h2>Product Not Found</h2>

          <p>
            The requested product could not be found.
          </p>

          <button
            className="back-btn"
            onClick={() => navigate("/")}
          >
            ← Back to Products
          </button>

        </div>

      </div>
    );
  }

  // ======================================
  // MAIN PRODUCT DETAILS PAGE
  // ======================================

  return (

    <div className="product-details-page">

      {/* ==================================
          PAGE HEADER
      ================================== */}

      <div className="details-page-header">

        <div>

          <div className="details-breadcrumb">

            <span
              onClick={() => navigate("/")}
              role="button"
              tabIndex={0}
            >
              Dashboard
            </span>

            <span>/</span>

            <span
              onClick={() => navigate("/")}
              role="button"
              tabIndex={0}
            >
              Products
            </span>

            <span>/</span>

            <strong>Product Details</strong>

          </div>

          <h1>Product Details</h1>

          <p>
            View your complete product information.
          </p>

        </div>

        {/* BACK BUTTON */}

        <button
          className="back-btn"
          onClick={() => navigate("/")}
        >
          ← Back to Products
        </button>

      </div>

      {/* ==================================
          MAIN PRODUCT DETAILS CARD
      ================================== */}

{/* ======================================
    UPDATED E-COMMERCE PRODUCT DETAILS
====================================== */}

<div className="product-details-card">

  {/* LEFT PRODUCT IMAGE */}

  <div className="details-image-section">

    <div className="details-image-label">
      PRODUCT PREVIEW
    </div>

    <div className="details-image">
      <img
        src={product.image}
        alt={product.title}
      />
    </div>

    <div className="details-image-caption">
      <span className="details-image-dot"></span>
      Product Image
    </div>

  </div>

  {/* RIGHT PRODUCT INFORMATION */}

  <div className="details-info">

    {/* CATEGORY AND ADMIN BUTTONS */}

    <div className="details-commerce-top">

      <span className="category-tag">
        {product.category || "Uncategorized"}
      </span>


    </div>

    {/* PRODUCT TITLE */}

    <h2 className="details-product-title">
      {product.title}
    </h2>

    {/* RATING */}

    <div className="details-commerce-rating">

      <div className="details-stars">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={
              index < Math.round(product.rating?.rate || 0)
                ? "star-filled"
                : "star-empty"
            }
          >
            ★
          </span>
        ))}
      </div>

      <span className="details-rating-value">
        {Number(product.rating?.rate || 0).toFixed(1)}
      </span>

      <span className="details-review-count">
        ({product.rating?.count || 0} ratings)
      </span>

    </div>

    <div className="details-divider"></div>

    {/* PRICE AND DISCOUNT */}

    <div className="details-commerce-price">

      <div className="details-price-main">

        <strong>
          ${finalPrice.toFixed(2)}
        </strong>

        {discountPercent > 0 && (
          <>
            <del>
              ${originalPrice.toFixed(2)}
            </del>

            <span className="details-discount-badge">
              -{discountPercent}%
            </span>
          </>
        )}
{/* PROCEED TO CHECKOUT BUTTON */}

<button
  type="button"
  className="details-proceed-checkout-btn"
  onClick={handleProceedToCheckout}
>
  Proceed to Checkout →
</button>
      </div>

      {discountPercent > 0 && (
        <p className="details-savings">
          You save ${savings.toFixed(2)}
        </p>
      )}

    </div>

{/* ======================================
    CLOTHING SIZE SELECTION
====================================== */}

{isClothingProduct && (
  <div className="details-size-selector">

    <div className="details-size-heading">
      <strong>Select Size</strong>
      <span>Choose your preferred size</span>
    </div>

 {selectedSize && (
  <div className="details-selected-size">
    <span>✓ Selected Size:</span>
    <strong>{selectedSize}</strong>
  </div>
)}

    <div className="details-size-options">

      {clothingSizes.map(size => (
        <button
          key={size}
          type="button"
          className={`details-size-btn ${
            selectedSize === size ? "selected" : ""
          }`}
          onClick={() => setSelectedSize(size)}
        >
          {size}
        </button>
      ))}

    </div>

  </div>
)}
    {/* QUANTITY */}

    <div className="details-quantity-row">

      <span>Quantity</span>

      <div className="details-quantity-control">

        <button
          type="button"
          onClick={() =>
            setQuantity(previous => Math.max(1, previous - 1))
          }
        >
          −
        </button>

        <strong>{quantity}</strong>

        <button
          type="button"
          onClick={() =>
            setQuantity(previous => previous + 1)
          }
        >
          +
        </button>

      </div>

    </div>

    {/* ADD TO CART AND WISHLIST */}

    <div className="details-commerce-actions">

     <button
  type="button"
  className="details-add-cart-btn"
  onClick={() => {

    if (isClothingProduct && !selectedSize) {
      toast.error("Please select a size!");
      return;
    }

    const productToAdd = isClothingProduct
      ? {
          ...product,
          selectedSize: selectedSize
        }
      : product;

    handleAddToCart(productToAdd, quantity);

  }}
>
  🛒 Add to Cart
</button>

      <button
        type="button"
        className={`details-wishlist-btn ${
          isWishlisted ? "active" : ""
        }`}
        onClick={toggleWishlist}
        title={
          isWishlisted
            ? "Remove from Wishlist"
            : "Add to Wishlist"
        }
        aria-label="Toggle Wishlist"
      >
        {isWishlisted ? "♥" : "♡"}
      </button>

    </div>


{/* DELIVERY INFORMATION */}

<div
  style={{
    marginTop: "15px",
    marginBottom: "15px",
    fontSize: "13px",
    fontWeight: "500",
    color: "#475569",
    lineHeight: "1.9"
  }}
>
  <div>
    <span style={{ color: "#16a34a" }}>✓ </span>
    Inside Dhaka Delivery Charge: <strong> $0.48</strong>
  </div>

  <div>
    <span style={{ color: "#16a34a" }}>✓ </span>
    Outside Dhaka Delivery Charge: <strong> $0.96</strong>
  </div>
</div>


    {/* COUPON SECTION */}

    <div className="details-coupon-section">

      <div className="details-coupon-heading">
        <span>♧</span>
        Have a coupon?
      </div>

      <div className="details-coupon-input">

        <input
          type="text"
          placeholder="Enter coupon code"
          value={couponCode}
          onChange={e => setCouponCode(e.target.value)}
        />

        <button
          type="button"
          onClick={handleApplyCoupon}
        >
          Apply
        </button>

      </div>

      {availableCoupons.map(coupon => (

        <button
          type="button"
          key={coupon.code}
          className={`details-coupon-offer ${
            appliedCoupon === coupon.code ? "selected" : ""
          }`}
          onClick={() => {
            setCouponCode(coupon.code);
            setAppliedCoupon("");
          }}
        >

          <span className="details-coupon-code">
            ♧ {coupon.code}
          </span>

          <span>
            {coupon.description}
          </span>

        </button>

      ))}

      <p className="details-coupon-note">
        The coupon is applied to your whole cart.
      </p>

    </div>

  </div>

</div>



      
      {/* ==================================
          PRODUCT DESCRIPTION & SIZE CHART
      ================================== */}

     
{/* ==========================================
    DESCRIPTION & SPECIFICATIONS
========================================== */}

<section className="product-size-details">

  {/* MAIN SECTION TITLE */}
  <h2 className="size-details-main-title">
    Description & Specifications
  </h2>

  {/* LEFT: DESCRIPTION */}
  <div className="size-description">

    <h2 className="size-panel-title">
      <span className="size-panel-icon">☷</span>
      Description
    </h2>

    {/* SIZE CHART */}
    <div className="size-table-wrapper">

      <table className="product-size-table">

        <thead>
          <tr>
            <th>Size</th>
            <th>Chest (In)</th>
            <th>Sleeve (In)</th>
            <th>Body Length (In)</th>
          </tr>
        </thead>

        <tbody>

          <tr>
            <td>S</td>
            <td>36</td>
            <td>18.5</td>
            <td>21</td>
          </tr>

          <tr>
            <td>M</td>
            <td>38</td>
            <td>20.5</td>
            <td>23</td>
          </tr>

          <tr>
            <td>L</td>
            <td>42</td>
            <td>22.5</td>
            <td>25</td>
          </tr>

          <tr>
            <td>XL</td>
            <td>44</td>
            <td>23</td>
            <td>27.5</td>
          </tr>

          <tr>
            <td>XXL</td>
            <td>45</td>
            <td>25.5</td>
            <td>28</td>
          </tr>

          <tr>
            <td>XXXL</td>
            <td>47</td>
            <td>25.5</td>
            <td>28.5</td>
          </tr>
        </tbody>

      </table>

    </div>

   
  </div>

  

</section>


      {/* ==================================
          YOU MAY ALSO LIKE
          AUTOMATIC PRODUCT CAROUSEL
      ================================== */}

      {relatedProducts.length > 0 && (

        <section className="related-products-section">




          {/* SECTION HEADER */}

          <div className="related-products-heading">

            <div>

              <span className="related-section-label">
                EXPLORE MORE
              </span>

              <h2>You May Also Like</h2>

              <p>
                Discover more products from our collection.
              </p>

            </div>

            <button
              className="related-view-all"
              onClick={() => navigate("/")}
            >
              View All Products →
            </button>

          </div>

          {/* AUTOMATIC PRODUCT CARDS */}

          <div className="related-products-grid">

            {visibleProducts.map((item, index) => (

              <div
                className="related-product-card"
                key={`${item.id}-${carouselIndex}`}
              >

                {/* PRODUCT IMAGE */}

                <div className="related-product-image">

                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />

                </div>

                {/* PRODUCT CONTENT */}

                <div className="related-product-content">

                  <span className="related-product-category">
                    {item.category}
                  </span>

                  <h3 title={item.title}>
                    {item.title}
                  </h3>

                  <p className="related-product-description">
                    {item.description || "No description available."}
                  </p>

                  {/* PRICE AND RATING */}

                  <div className="related-product-price-rating">

                    <strong>
                      ${Number(item.price || 0).toFixed(2)}
                    </strong>

                    <span>
                      ⭐ {item.rating?.rate || 0}
                    </span>

                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="related-product-actions">

                    <button
                      type="button"
                      className="related-view-details"
                      onClick={() =>
                        navigate(`/product-details/${item.id}`)
                      }
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="related-add-cart"
                      onClick={() => handleAddToCart(item)}
                    >
                      Add to Cart
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

          {/* CAROUSEL INDICATORS */}

          {relatedProducts.length > 4 && (

            <div className="related-carousel-indicators">

              {relatedProducts.map((item, index) => (

                <button
                  key={item.id}
                  type="button"
                  className={
                    index === carouselIndex
                      ? "carousel-dot active"
                      : "carousel-dot"
                  }
                  onClick={() => setCarouselIndex(index)}
                  aria-label={`Show products starting from ${item.title}`}
                />

              ))}

            </div>

          )}

        </section>

      )}

    </div>
  );
};

export default ProductDetails;

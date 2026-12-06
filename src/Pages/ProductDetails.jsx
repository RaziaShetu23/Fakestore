
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./ProductDetails.css";

const ProductDetails = ({
  products = [],
  loading = false,
  onAddToCart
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

  const handleAddToCart = (item) => {

    if (typeof onAddToCart !== "function") {
      alert("Cart service is not available!");
      return;
    }

    onAddToCart(item);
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

      <div className="product-details-card">

        {/* LEFT IMAGE SECTION */}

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

        {/* RIGHT INFORMATION SECTION */}

        <div className="details-info">

          {/* INFORMATION HEADER */}

          <div className="details-top-label">

            <span>PRODUCT INFORMATION</span>

            <span className="details-product-id">
              ID: #{product.id}
            </span>

          </div>

          {/* CATEGORY */}

          <span className="category-tag">
            {product.category || "Uncategorized"}
          </span>

          {/* PRODUCT NAME */}

          <h2 className="details-product-title">
            {product.title}
          </h2>

          {/* PRICE */}

          <div className="details-price-section">

            <span>Product Price</span>

            <h3>
              ${Number(product.price || 0).toFixed(2)}
            </h3>

          </div>

          <div className="details-divider"></div>

          {/* DESCRIPTION */}

          <div className="details-description-section">

            <h3>Product Description</h3>

            <p className="details-description">
              {product.description || "No description available."}
            </p>

          </div>

          {/* RATING */}

          <div className="details-rating-card">

            <div className="details-rating-icon">
              ⭐
            </div>

            <div>

              <strong>
                {product.rating?.rate ?? 0} / 5
              </strong>

              <span>
                {product.rating?.count ?? 0} Customer Reviews
              </span>

            </div>

          </div>

          {/* BOTTOM NOTE */}

          <div className="details-bottom-note">

            <span>✓</span>

            Product information and details

          </div>

        </div>

      </div>

      
      {/* ==================================
          PRODUCT DESCRIPTION & SIZE CHART
      ================================== */}

      <section className="product-size-details">

        {/* LEFT: DESCRIPTION */}

        <div className="size-description">

          <h2>Description</h2>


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
                  <td>L</td>
                  <td>42</td>
                  <td>22.5</td>
                  <td>27</td>
                </tr>

                <tr>
                  <td>XL</td>
                  <td>44</td>
                  <td>23</td>
                  <td>27.5</td>
                </tr>

                <tr>
                  <td>2XL</td>
                  <td>45</td>
                  <td>25.5</td>
                  <td>28</td>
                </tr>

                <tr>
                  <td>3XL</td>
                  <td>47</td>
                  <td>25.5</td>
                  <td>28.5</td>
                </tr>
              </tbody>

            </table>

          </div>

          {/* DELIVERY INFORMATION */}

          <div className="size-delivery-info">

            <p>
              – Free Delivery Inside Dhaka City.
            </p>

            <p>
              – Outside Dhaka City, 100 BDT will be charged as a delivery Charge.
            </p>

          </div>

        </div>

        {/* RIGHT: SPECIFICATIONS */}

        <div className="size-specifications">

          <h2>Specifications</h2>

          <div className="size-specification-row">

            <span>SIZE</span>

            <span>3XL, L, M, XL, XXL</span>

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

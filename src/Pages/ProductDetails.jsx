
import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./ProductDetails.css";

const ProductDetails = ({
  products = [],
  loading = false,
}) => {
  const { id } = useParams();
  const navigate = useNavigate();

  // FIND PRODUCT
  const product = products.find(
    (item) => Number(item.id) === Number(id)
  );

  // LOADING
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

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="product-details-page">
        <div className="details-status">
          <div className="details-status-icon">📦</div>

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

  // MAIN PRODUCT DETAILS
  return (
    <div className="product-details-page">

      {/* PAGE HEADER */}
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

      {/* PRODUCT DETAILS CARD */}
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

          {/* INFORMATION NOTE */}
          <div className="details-bottom-note">

            <span>✓</span>

            Product information and details

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProductDetails;

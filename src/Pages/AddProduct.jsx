
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import toast from "react-hot-toast";

import "./Home.css";
import "./AddProduct.css";

const AddProduct = ({
  onAddProduct,
  cartCount = 0,
}) => {
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    title: "",
    price: "",
    category: "",
    audience: "",
    image: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // REQUIRED FIELD VALIDATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    // FIRST THREE FIELDS ARE REQUIRED
    if (!product.title.trim()) {
      toast.error("Please enter the Product Name!");
      return;
    }

    if (
      !product.price ||
      !Number.isFinite(Number(product.price)) ||
      Number(product.price) <= 0
    ) {
      toast.error("Please enter a valid Product Price!");
      return;
    }

    if (!product.category) {
      toast.error("Please select a Product Category!");
      return;
    }

    // OPTIONAL IMAGE URL VALIDATION
    if (product.image.trim()) {
      try {
        new URL(product.image.trim());
      } catch {
        toast.error("Please enter a valid Image URL!");
        return;
      }
    }

    if (product.description.length > 150) {
      toast.error("Description cannot exceed 150 characters!");
      return;
    }

    const productData = {
      ...product,
      title: product.title.trim(),
      price: Number(product.price),
      image: product.image.trim(),
      description: product.description.trim(),
    };

    try {
      setSaving(true);

      await onAddProduct(productData);

      toast.success("Product added successfully!");

      navigate("/");
    } catch (error) {
      console.error("Add Product Error:", error);
      toast.error("Unable to add product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // CLOSE FORM
  const handleCancel = () => {
    if (saving) return;
    navigate("/");
  };

  return (
    <div className="home-layout add-product-page">

      {/* SIDEBAR - BACKGROUND */}
      <Sidebar
        activeTab="products"
        cartCount={cartCount}
      />

      {/* MAIN AREA */}
      <main className="add-product-main">

        {/* MODAL OVERLAY */}
        <div className="add-modal-overlay">

          {/* MODAL CARD */}
          <section className="add-product-modal">

            {/* MODAL HEADER */}
            <div className="add-modal-header">

              <div>
                <h2>Add New Product</h2>
                <p>
                  Enter product information to add a new
                  item to your store.
                </p>
              </div>

              <button
                type="button"
                className="add-modal-close"
                onClick={handleCancel}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>

            </div>

            {/* PRODUCT FORM */}
            <form onSubmit={handleSubmit}>

              {/* PRODUCT NAME */}
              <div className="add-modal-field">
                <label htmlFor="add-title">
                  Product Name <span>*</span>
                </label>

                <input
                  id="add-title"
                  type="text"
                  name="title"
                  value={product.title}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* PRODUCT PRICE */}
              <div className="add-modal-field">
                <label htmlFor="add-price">
                  Product Price ($) <span>*</span>
                </label>

                <input
                  id="add-price"
                  type="number"
                  name="price"
                  value={product.price}
                  onChange={handleChange}
                  placeholder="Enter product price"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              {/* PRODUCT CATEGORY */}
              <div className="add-modal-field">
                <label htmlFor="add-category">
                  Product Category <span>*</span>
                </label>

                <select
                  id="add-category"
                  name="category"
                  value={product.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>

                  <option value="men's clothing">
                    Men's Clothing
                  </option>

                  <option value="women's clothing">
                    Women's Clothing
                  </option>

                  <option value="jewelery">
                    Jewelry
                  </option>

                  <option value="electronics">
                    Electronics
                  </option>
                </select>
              </div>

              {/* AUDIENCE */}
              <div className="add-modal-field">
                <label htmlFor="add-audience">
                  Target Audience
                </label>

                <select
                  id="add-audience"
                  name="audience"
                  value={product.audience}
                  onChange={handleChange}
                >
                  <option value="">Select Audience</option>
                  <option value="Man">Man</option>
                  <option value="Woman">Woman</option>
                  <option value="Child">Child</option>
                </select>
              </div>

              {/* IMAGE URL */}
              <div className="add-modal-field">
                <label htmlFor="add-image">
                  Product Image URL
                </label>

                <input
                  id="add-image"
                  type="url"
                  name="image"
                  value={product.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* DESCRIPTION */}
              <div className="add-modal-field">
                <label htmlFor="add-description">
                  Product Description
                </label>

                <textarea
                  id="add-description"
                  name="description"
                  value={product.description}
                  onChange={handleChange}
                  placeholder="Write product description..."
                  rows="3"
                  maxLength={150}
                />

                <div className="add-modal-counter">
                  {product.description.length}/150 characters
                </div>
              </div>

              {/* REQUIRED FIELD NOTE */}
              <p className="add-required-note">
                <span>*</span> Required fields must be completed.
              </p>

              {/* ACTION BUTTONS */}
              <div className="add-modal-actions">

                <button
                  type="button"
                  className="add-modal-cancel"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-modal-submit"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Product"}
                </button>

              </div>

            </form>

          </section>
        </div>
      </main>
    </div>
  );
};

export default AddProduct;

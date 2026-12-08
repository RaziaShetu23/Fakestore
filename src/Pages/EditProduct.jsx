
import React, { useEffect, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import toast from "react-hot-toast";
import "./EditProduct.css";
const EditProduct = ({
  products,
  loading,
  onUpdateProduct,
}) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Find selected product
  useEffect(() => {
    const selectedProduct = products.find(
      (item) => Number(item.id) === Number(id)
    );

    if (selectedProduct) {
      setProduct({
        title: selectedProduct.title,
        price: selectedProduct.price,
        category: selectedProduct.category,
        image: selectedProduct.image,
        description: selectedProduct.description || "",
      });
    }
  }, [id, products]);

  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update product using API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      // API call through App.jsx
      await onUpdateProduct(id, {
        ...product,
        price: Number(product.price),
      });

      // Success notification
      toast.success("Product Updated Successfully!");

      // Return to Home page
      navigate("/", {
        state: { activeTab: "products" },
      });

    } catch (error) {
      console.log("Product update error:", error);

      // Error notification
      toast.error(
        error.response?.data?.message ||
        "Product could not be updated!"
      );

    } finally {
      setSaving(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <p className="status-text">
        Loading product...
      </p>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="product-form-page">
        <div className="product-form-card">

          <h2>Product Not Found</h2>

          <Link to="/" className="back-link">
            Back to Dashboard
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="product-form-page">

      <div className="product-form-card">

        <Link to="/" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="form-icon">✏️</div>

        <h2>Edit Product</h2>

        <p>
          Update your product information.
        </p>

       
<form onSubmit={handleSubmit}>

  <div className="edit-form-grid">

    {/* PRODUCT NAME */}

    <div className="edit-form-group">
      <label>Product Name</label>

      <input
        type="text"
        name="title"
        placeholder="Enter product name"
        value={product.title}
        onChange={handleChange}
        required
      />
    </div>

    {/* PRICE */}

    <div className="edit-form-group">
      <label>Price ($)</label>

      <input
        type="number"
        name="price"
        min="0.01"
        step="0.01"
        placeholder="Enter product price"
        value={product.price}
        onChange={handleChange}
        required
      />
    </div>

    {/* CATEGORY */}

    <div className="edit-form-group">
      <label>Category</label>

      <input
        type="text"
        name="category"
        placeholder="Enter product category"
        value={product.category}
        onChange={handleChange}
        required
      />
    </div>

    {/* IMAGE URL */}

    <div className="edit-form-group">
      <label>Image URL</label>

      <input
        type="url"
        name="image"
        placeholder="Enter product image URL"
        value={product.image}
        onChange={handleChange}
        required
      />
    </div>

    {/* DESCRIPTION */}

    <div className="edit-form-group edit-description-group">
      <label>Description</label>

      <textarea
        name="description"
        placeholder="Write product description..."
        value={product.description}
        onChange={handleChange}
        required
      />
    </div>

  </div>

  {/* ACTION BUTTONS */}

  <div className="edit-form-actions">

    <button
      type="submit"
      className="update-product-btn"
      disabled={saving}
    >
      {saving ? "Updating..." : "✓ Update Product"}
    </button>

    <button
      type="button"
      className="edit-cancel-btn"
      onClick={() => navigate("/", {
        state: { activeTab: "products" }
      })}
    >
      Cancel
    </button>

  </div>

</form>


      </div>

    </div>
  );
};

export default EditProduct;

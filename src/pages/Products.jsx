import { useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import Loader from "../components/Loader";
import "../styles/dashboard.css";

function Products() {
  const { products, loading, error, searchQuery, addProduct, deleteProduct } = useDashboard();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  
  // Modals state
  const [activeProduct, setActiveProduct] = useState(null); // Detail Modal
  const [showAddModal, setShowAddModal] = useState(false); // Create Modal
  
  // Create Product Form State
  const [newProduct, setNewProduct] = useState({
    title: "",
    price: "",
    category: "men's clothing",
    description: "",
    image: "",
  });
  const [formError, setFormError] = useState("");

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <span className="error-icon">⚠️</span>
          <h2>Error Loading Products</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // 1. Categories List
  const categories = [
    { id: "all", label: "All Items" },
    { id: "electronics", label: "Electronics" },
    { id: "jewelery", label: "Jewelry" },
    { id: "men's clothing", label: "Men's Apparel" },
    { id: "women's clothing", label: "Women's Apparel" },
  ];

  // 2. Filter Products by Category AND Search Query
  let filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  // 3. Sort Products
  if (sortBy === "price-asc") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating-desc") {
    filteredProducts.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
  }

  // 4. Handle Add Product Submit
  const handleAddProductSubmit = (e) => {
    e.preventDefault();
    if (!newProduct.title || !newProduct.price || !newProduct.description) {
      setFormError("Please fill out all required fields.");
      return;
    }

    const priceNum = parseFloat(newProduct.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError("Price must be a valid positive number.");
      return;
    }

    const defaultImage = newProduct.image.trim() !== "" 
      ? newProduct.image 
      : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60"; // High-quality mockup watch

    addProduct({
      title: newProduct.title,
      price: priceNum,
      category: newProduct.category,
      description: newProduct.description,
      image: defaultImage,
    });

    // Reset Form
    setNewProduct({
      title: "",
      price: "",
      category: "men's clothing",
      description: "",
      image: "",
    });
    setFormError("");
    setShowAddModal(false);
  };

  return (
    <div className="products-page">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <span className="page-subtitle">Inventory Control</span>
          <h1 className="page-title">Catalog Management</h1>
          <p className="page-description">
            View, filter, create, and manage e-commerce store inventory items.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>
          <span>➕</span> Add Product
        </button>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="toolbar-card">
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`category-tab-btn ${selectedCategory === cat.id ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="toolbar-actions">
          <span className="results-count">{filteredProducts.length} Items Found</span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Default Sort</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: High to Low</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="empty-state-card">
          <span className="empty-state-icon">🔍</span>
          <h3>No Products Found</h3>
          <p>We couldn't find any products matching your criteria. Try expanding your search or filter settings.</p>
          {searchQuery && (
            <button className="btn-secondary" onClick={() => setSelectedCategory("all")}>
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((item) => (
            <div
              key={item.id}
              className="product-card"
              onClick={() => setActiveProduct(item)}
            >
              <div className="product-image-container">
                <img src={item.image} alt={item.title} className="product-card-img" />
                <span className="product-category-badge">{item.category}</span>
                {item.id > 20 && <span className="new-product-badge">New</span>}
              </div>

              <div className="product-card-body">
                <h3 className="product-card-title" title={item.title}>
                  {item.title}
                </h3>
                
                <div className="product-card-rating">
                  <span className="stars-icon">⭐</span>
                  <span className="rating-score">{item.rating?.rate || "5.0"}</span>
                  <span className="rating-count">({item.rating?.count || 1})</span>
                </div>

                <div className="product-card-footer">
                  <span className="product-card-price">${item.price.toFixed(2)}</span>
                  <button 
                    className="product-quick-view-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProduct(item);
                    }}
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      {activeProduct && (
        <div className="modal-backdrop" onClick={() => setActiveProduct(null)}>
          <div className="modal-content product-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveProduct(null)}>
              ×
            </button>
            <div className="modal-grid">
              <div className="modal-image-panel">
                <img src={activeProduct.image} alt={activeProduct.title} />
              </div>
              <div className="modal-info-panel">
                <span className="modal-category-tag">{activeProduct.category}</span>
                <h2>{activeProduct.title}</h2>
                
                <div className="modal-rating-row">
                  <span className="star-fill">⭐</span>
                  <span className="rating-val">{activeProduct.rating?.rate || "5.0"}</span>
                  <span className="rating-cnt">({activeProduct.rating?.count || 1} Customer Reviews)</span>
                </div>

                <div className="modal-price-row">
                  <span className="price-label">Unit Price</span>
                  <span className="price-value">${activeProduct.price.toFixed(2)}</span>
                </div>

                <div className="modal-desc-box">
                  <h4>Product Description</h4>
                  <p>{activeProduct.description}</p>
                </div>

                <div className="modal-actions-row">
                  <button 
                    className="btn-danger"
                    onClick={() => {
                      deleteProduct(activeProduct.id);
                      setActiveProduct(null);
                    }}
                  >
                    🗑️ Delete Product
                  </button>
                  <button className="btn-secondary" onClick={() => setActiveProduct(null)}>
                    Close Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content add-product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Product</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>
                ×
              </button>
            </div>
            
            <form onSubmit={handleAddProductSubmit} className="modal-form">
              {formError && <div className="form-error-banner">{formError}</div>}
              
              <div className="form-group">
                <label>Product Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Leather Chronograph Watch"
                  value={newProduct.title}
                  onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="99.99"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    <option value="electronics">Electronics</option>
                    <option value="jewelery">Jewelry</option>
                    <option value="men's clothing">Men's Apparel</option>
                    <option value="women's clothing">Women's Apparel</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows="4"
                  placeholder="Provide a compelling description of this item..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
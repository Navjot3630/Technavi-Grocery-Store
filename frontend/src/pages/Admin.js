import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import "../css/admin.css";

export default function Admin() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("products"); // "products" or "staff"
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [staffFormData, setStaffFormData] = useState({
    email: "",
    password: "",
    role: "cashier", // "cashier" or "delivery_person"
  });
  const [staffFormError, setStaffFormError] = useState("");
  const [staffFormSuccess, setStaffFormSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    description: "",
    price: "",
    stock: "",
    image_url: "",
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "admin") {
      navigate("/");
      return;
    }

    fetchProducts();
    fetchCategories();
  }, [user, navigate]);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/catalog/products");
      setProducts(res.data || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/catalog/categories");
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...formData,
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0,
      };

      if (editingProduct) {
        await api.put(`/catalog/products/${editingProduct.id}`, productData);
      } else {
        await api.post("/catalog/products", productData);
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setFormData({
        name: "",
        category_id: "",
        description: "",
        price: "",
        stock: "",
        image_url: "",
      });
      fetchProducts();
    } catch (err) {
      console.error("Failed to save product:", err);
      alert(err.response?.data?.error || "Failed to save product");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      category_id: product.category_id || "",
      description: product.description || "",
      price: product.price || "",
      stock: product.stock || "",
      image_url: product.image_url || "",
    });
    setShowProductForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await api.delete(`/catalog/products/${id}`);
      fetchProducts();
    } catch (err) {
      console.error("Failed to delete product:", err);
      alert(err.response?.data?.error || "Failed to delete product");
    }
  };

  const handleCancel = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    setFormData({
      name: "",
      category_id: "",
      description: "",
      price: "",
      stock: "",
      image_url: "",
    });
  };

  const handleStaffInputChange = (e) => {
    setStaffFormData({
      ...staffFormData,
      [e.target.name]: e.target.value,
    });
    setStaffFormError("");
    setStaffFormSuccess("");
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setStaffFormError("");
    setStaffFormSuccess("");

    if (!staffFormData.email || !staffFormData.password) {
      setStaffFormError("Email and password are required");
      return;
    }

    if (staffFormData.password.length < 6) {
      setStaffFormError("Password must be at least 6 characters");
      return;
    }

    try {
      const res = await api.post("/auth/create-staff", {
        email: staffFormData.email,
        password: staffFormData.password,
        role: staffFormData.role,
      });

      setStaffFormSuccess(
        `${staffFormData.role} account created successfully! Email: ${res.data.user.email}`
      );
      setStaffFormData({
        email: "",
        password: "",
        role: "cashier",
      });
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setStaffFormSuccess("");
        setShowStaffForm(false);
      }, 5000);
    } catch (err) {
      console.error("Failed to create staff account:", err);
      setStaffFormError(err.response?.data?.error || "Failed to create staff account");
    }
  };

  const handleStaffCancel = () => {
    setShowStaffForm(false);
    setStaffFormData({
      email: "",
      password: "",
      role: "cashier",
    });
    setStaffFormError("");
    setStaffFormSuccess("");
  };

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h2>Admin Dashboard</h2>
        <div className="admin-tabs">
          <button
            className={activeTab === "products" ? "tab-active" : ""}
            onClick={() => setActiveTab("products")}
          >
            Products
          </button>
          <button
            className={activeTab === "staff" ? "tab-active" : ""}
            onClick={() => setActiveTab("staff")}
          >
            Staff Management
          </button>
        </div>
      </div>

      {activeTab === "products" && (
        <>
          <div className="section-header">
            <h3>Product Management</h3>
            <button onClick={() => setShowProductForm(true)} className="btn-primary">
              Add New Product
            </button>
          </div>

      {showProductForm && (
        <div className="product-form-modal">
          <div className="product-form-card">
            <h3>{editingProduct ? "Edit Product" : "Add New Product"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Fresh Tomatoes"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Product description..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingProduct ? "Update Product" : "Add Product"}
                </button>
                <button type="button" onClick={handleCancel} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="products-table-container">
        <h3>Products</h3>
        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found. Add your first product!</p>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="product-thumbnail"
                        onError={(e) => {
                          e.target.src = "/technavi-logo.png";
                        }}
                      />
                    ) : (
                      <div className="no-image">No Image</div>
                    )}
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category || product.category_name || "Uncategorized"}</td>
                  <td>${parseFloat(product.price || 0).toFixed(2)}</td>
                  <td>{product.stock || 0}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(product)}
                      className="btn-edit"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="btn-delete"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
        </>
      )}

      {activeTab === "staff" && (
        <div className="staff-management-section">
          <div className="section-header">
            <h3>Staff Account Management</h3>
            <button onClick={() => setShowStaffForm(true)} className="btn-primary">
              Create Staff Account
            </button>
          </div>

          {showStaffForm && (
            <div className="product-form-modal">
              <div className="product-form-card">
                <h3>Create Staff Account</h3>
                {staffFormError && (
                  <div className="error-message" style={{ marginBottom: "1rem" }}>
                    {staffFormError}
                  </div>
                )}
                {staffFormSuccess && (
                  <div className="success-message" style={{ marginBottom: "1rem" }}>
                    {staffFormSuccess}
                  </div>
                )}
                <form onSubmit={handleStaffSubmit}>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={staffFormData.email}
                      onChange={handleStaffInputChange}
                      required
                      placeholder="staff@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      name="password"
                      value={staffFormData.password}
                      onChange={handleStaffInputChange}
                      required
                      minLength="6"
                      placeholder="Minimum 6 characters"
                    />
                  </div>

                  <div className="form-group">
                    <label>Role *</label>
                    <select
                      name="role"
                      value={staffFormData.role}
                      onChange={handleStaffInputChange}
                      required
                    >
                      <option value="cashier">Cashier</option>
                      <option value="delivery_person">Delivery Person</option>
                    </select>
                    <small style={{ display: "block", marginTop: "0.5rem", color: "#666" }}>
                      {staffFormData.role === "cashier"
                        ? "Cashiers can view and manage all orders"
                        : "Delivery persons can view assigned deliveries and mark them as delivered"}
                    </small>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      Create Account
                    </button>
                    <button type="button" onClick={handleStaffCancel} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="staff-info-card">
            <h4>Staff Account Information</h4>
            <div className="info-grid">
              <div className="info-item">
                <strong>Cashier Accounts</strong>
                <p>Cashiers can access the Cashier dashboard to view all orders, manage order status, and mark orders as ready for delivery.</p>
              </div>
              <div className="info-item">
                <strong>Delivery Person Accounts</strong>
                <p>Delivery persons can access the Delivery dashboard to view assigned deliveries, update delivery status, and upload delivery photos.</p>
              </div>
            </div>
            <div className="info-note">
              <p>
                <strong>Note:</strong> After creating a staff account, share the email and password with the staff member. 
                They can log in using these credentials and will have access to their respective dashboard based on their role.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

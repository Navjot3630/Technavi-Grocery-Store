import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import ProductCard from "../components/ProductCard";
import "../css/home.css";

export default function Catalog({ cart, setCart }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const endpoint = selectedCategory
        ? `/catalog/products/category/${selectedCategory}`
        : "/catalog/products";
      const res = await api.get(endpoint);
      setProducts(res.data || []);
    } catch (err) {
      console.error("Failed to load products", err);
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/catalog/categories");
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  const addToCart = async (product) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      const res = await api.post("/cart/add", {
        user_id: user.id,
        product_id: product.id,
        quantity: 1,
      });

      // Update cart state
      setCart((prev) => {
        const exists = prev.find((item) => item.product_id === product.id);
        if (exists) {
          return prev.map((item) =>
            item.product_id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          return [...prev, { ...res.data, product_id: product.id }];
        }
      });
    } catch (err) {
      console.error("Failed to add to cart", err);
      alert("Failed to add item to cart. Please try again.");
    }
  };

  return (
    <div className="catalog-page">
      <h1>Our Products</h1>
      
      {categories.length > 0 && (
        <div className="category-filter">
          <button
            onClick={() => setSelectedCategory(null)}
            className={selectedCategory === null ? "active" : ""}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={selectedCategory === cat.id ? "active" : ""}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : products.length === 0 ? (
        <p>No products available.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={() => addToCart(product)}
              inCart={cart.some((item) => item.product_id === product.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

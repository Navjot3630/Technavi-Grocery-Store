import "../css/home.css";

export default function ProductCard({ product, onAddToCart, inCart }) {
  return (
    <div className="product-card">
      <div className="product-image-container">
        <img
          src={product.image_url || "/technavi-logo.png"}
          alt={product.name}
          className="product-img"
          onError={(e) => {
            e.target.src = "/technavi-logo.png";
          }}
        />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="product-price">${parseFloat(product.price || 0).toFixed(2)}</p>
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}
        <button
          onClick={onAddToCart}
          className={inCart ? "btn-add-cart added" : "btn-add-cart"}
          disabled={inCart}
        >
          {inCart ? "In Cart" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

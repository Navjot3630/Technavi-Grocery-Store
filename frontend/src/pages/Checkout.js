import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import PaymentForm from "../components/PaymentForm";
import api from "../api/api";
import "../css/checkout.css";

export default function Checkout({ cart, setCart }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(true);
  const [addressData, setAddressData] = useState({
    delivery_address: "",
    delivery_city: "",
    delivery_postal_code: "",
    delivery_phone: "",
    delivery_instructions: "",
  });

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!cart || cart.length === 0) {
      setError("Your cart is empty");
      return;
    }
  }, [user, navigate, cart]);

  const handleAddressChange = (e) => {
    setAddressData({
      ...addressData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    if (!addressData.delivery_address || !addressData.delivery_city || !addressData.delivery_phone) {
      setError("Please fill in required address fields (Address, City, Phone)");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const orderRes = await api.post("/order/create", {
        user_id: user.id,
        ...addressData,
      });
      setOrder(orderRes.data);
      setShowAddressForm(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (!user) {
    return null;
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="checkout-page">
        <p className="error-message">Your cart is empty</p>
        <button onClick={() => navigate("/cart")} className="btn-primary">
          Back to Cart
        </button>
      </div>
    );
  }

  if (showAddressForm) {
    return (
      <div className="checkout-page">
        <h2>Delivery Information</h2>
        {error && <div className="error-message">{error}</div>}
        
        <div className="checkout-summary">
          <h3>Order Summary</h3>
          <div className="order-items-summary">
            {cart.map((item) => (
              <div key={item.id} className="checkout-item">
                <span>{item.name || item.product_name}</span>
                <span>
                  {item.quantity} x ${parseFloat(item.price || 0).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="checkout-total">
            <div className="checkout-subtotal">
              <span>Subtotal:</span>
              <span>
                $
                {cart
                  .reduce(
                    (sum, item) =>
                      sum + parseFloat(item.price || 0) * item.quantity,
                    0
                  )
                  .toFixed(2)}
              </span>
            </div>
            <div className="checkout-delivery-fee">
              <span>Delivery Fee:</span>
              <span>$10.00</span>
            </div>
            <div className="checkout-grand-total">
              <strong>
                Total: $
                {(
                  cart.reduce(
                    (sum, item) =>
                      sum + parseFloat(item.price || 0) * item.quantity,
                    0
                  ) + 10.0
                ).toFixed(2)}
              </strong>
            </div>
          </div>
        </div>

        <div className="address-section">
          <h3>Delivery Address</h3>
          <form onSubmit={handleAddressSubmit}>
            <div className="form-group">
              <label>
                Street Address <span className="required">*</span>
              </label>
              <input
                type="text"
                name="delivery_address"
                value={addressData.delivery_address}
                onChange={handleAddressChange}
                required
                placeholder="123 Main Street"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  City <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="delivery_city"
                  value={addressData.delivery_city}
                  onChange={handleAddressChange}
                  required
                  placeholder="City"
                />
              </div>

              <div className="form-group">
                <label>Postal Code</label>
                <input
                  type="text"
                  name="delivery_postal_code"
                  value={addressData.delivery_postal_code}
                  onChange={handleAddressChange}
                  placeholder="12345"
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                Phone Number <span className="required">*</span>
              </label>
              <input
                type="tel"
                name="delivery_phone"
                value={addressData.delivery_phone}
                onChange={handleAddressChange}
                required
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="form-group">
              <label>Delivery Instructions (Optional)</label>
              <textarea
                name="delivery_instructions"
                value={addressData.delivery_instructions}
                onChange={handleAddressChange}
                rows="3"
                placeholder="e.g., Leave at front door, Ring doorbell, etc."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-continue"
            >
              {loading ? "Creating Order..." : "Continue to Payment"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="checkout-page">
        <p>Order could not be created.</p>
        <button onClick={() => navigate("/cart")} className="btn-primary">
          Back to Cart
        </button>
      </div>
    );
  }

  const handlePaymentSuccess = () => {
    // Clear local cart state and go to receipt page for this order
    setCart([]);
    navigate(`/receipt/${order.id}`);
  };

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>
      
      <div className="checkout-summary">
        <h3>Order Summary</h3>
        <div className="order-items-summary">
          {cart.map((item) => (
            <div key={item.id} className="checkout-item">
              <span>{item.name || item.product_name}</span>
              <span>
                {item.quantity} x ${parseFloat(item.price || 0).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        <div className="checkout-total">
          <strong>Total: ${parseFloat(order.total || 0).toFixed(2)}</strong>
        </div>
      </div>

      <div className="payment-section">
        <h3>Payment</h3>
        <PaymentForm
          order_id={order.id}
          total={order.total}
          onSuccess={handlePaymentSuccess}
        />
      </div>
    </div>
  );
}

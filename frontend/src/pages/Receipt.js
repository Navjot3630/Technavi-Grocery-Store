import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import "../css/receipt.css";

export default function Receipt() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/order/${id}`);
        setOrder(res.data);
      } catch (err) {
        console.error("Failed to load receipt:", err);
        setError(
          err.response?.data?.error || "Failed to load receipt. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, user, navigate]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="receipt-page">
        <p>Loading receipt...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="receipt-page">
        <p className="error-message">{error}</p>
        <button className="btn-primary" onClick={() => navigate("/orders")}>
          Back to Orders
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="receipt-page">
        <p>Receipt not found.</p>
        <button className="btn-primary" onClick={() => navigate("/orders")}>
          Back to Orders
        </button>
      </div>
    );
  }

  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "N/A";

  const subtotal = (order.items || []).reduce(
    (sum, item) => sum + parseFloat(item.price || 0) * item.quantity,
    0
  );

  const DELIVERY_FEE = 10.00;
  const total = parseFloat(order.total || subtotal + DELIVERY_FEE || 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="receipt-page">
      <div className="receipt-card">
        <div className="receipt-header">
          <div>
            <div className="receipt-logo-container">
              <img 
                src="/technavi-logo.png"
                alt="TechNavi Grocery" 
                className="receipt-logo"
              />
            </div>
            <p className="receipt-subtitle">Official Receipt</p>
          </div>
          <div className="receipt-meta">
            <p>
              <strong>Order #</strong> {order.id}
            </p>
            <p>
              <strong>Date</strong> {orderDate}
            </p>
            <p>
              <strong>Status</strong> {order.status || "Pending"}
            </p>
            <p>
              <strong>Payment</strong>{" "}
              {order.payment_status || "Unpaid"}
            </p>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Bill To</h3>
          <p><strong>Customer:</strong> {order.customer_email || user.email}</p>
          {order.delivery_address && (
            <div className="delivery-address-receipt">
              <p><strong>Delivery Address:</strong></p>
              <p>{order.delivery_address}</p>
              <p>
                {order.delivery_city}
                {order.delivery_postal_code && `, ${order.delivery_postal_code}`}
              </p>
              {order.delivery_phone && <p><strong>Phone:</strong> {order.delivery_phone}</p>}
              {order.delivery_instructions && (
                <p><strong>Instructions:</strong> {order.delivery_instructions}</p>
              )}
            </div>
          )}
        </div>

        <div className="receipt-section">
          <h3>Items</h3>
          <table className="receipt-table">
            <thead>
              <tr>
                <th>Item</th>
                <th className="right">Qty</th>
                <th className="right">Price</th>
                <th className="right">Total</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item) => (
                <tr key={item.id}>
                  <td>{item.name || item.product_name}</td>
                  <td className="right">{item.quantity}</td>
                  <td className="right">
                    ${parseFloat(item.price || 0).toFixed(2)}
                  </td>
                  <td className="right">
                    $
                    {(
                      parseFloat(item.price || 0) * item.quantity
                    ).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="receipt-totals">
          <div className="totals-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="totals-row">
            <span>Delivery Fee</span>
            <span>${DELIVERY_FEE.toFixed(2)}</span>
          </div>
          <div className="totals-row">
            <span>Tax</span>
            <span>Included</span>
          </div>
          <div className="totals-row total">
            <span>Grand Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        {order.delivery_status === "delivered" && order.delivery_photo_url && (
          <div className="receipt-section delivery-photo-section">
            <h3>📸 Delivery Confirmation</h3>
            <p className="delivery-status-text">
              Your order has been delivered successfully!
            </p>
            <div className="delivery-photo-container">
              <img
                src={order.delivery_photo_url}
                alt="Delivery confirmation photo"
                className="delivery-photo-receipt"
                onClick={() => {
                  // Open full size image in new window
                  window.open(order.delivery_photo_url, '_blank');
                }}
              />
              <p className="delivery-photo-note">
                Click image to view full size
              </p>
              {order.delivered_at && (
                <p className="delivery-date">
                  Delivered on: {new Date(order.delivered_at).toLocaleString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="receipt-actions">
          <button className="btn-primary" onClick={handlePrint}>
            Print Receipt
          </button>
          <button
            className="btn-secondary"
            onClick={() => navigate("/orders")}
          >
            Back to Orders
          </button>
        </div>

        <p className="receipt-footer">
          Thank you for shopping with us!
        </p>
      </div>
    </div>
  );
}


import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import "../css/main.css";

export default function Orders() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await api.get(`/order/history/${user.id}`);
        setOrders(res.data || []);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Failed to load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  if (loading) {
    return <div className="orders-page"><p>Loading orders...</p></div>;
  }

  if (error) {
    return <div className="orders-page"><p className="error-message">{error}</p></div>;
  }

  return (
    <div className="orders-page">
      <h2>Order History</h2>
      {orders.length === 0 ? (
        <div className="empty-orders">
          <p>You haven't placed any orders yet.</p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.id}</h3>
                  <p className="order-date">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Date not available"}
                  </p>
                </div>
                <div className="order-status">
                  <span className={`status-badge status-${order.status?.toLowerCase() || "pending"}`}>
                    {order.status || "Pending"}
                  </span>
                </div>
              </div>
              {order.items && order.items.length > 0 && (
                <div className="order-items">
                  <h4>Items:</h4>
                  <ul>
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.name || item.product_name} x {item.quantity} - $
                        {parseFloat(item.price || 0).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {order.delivery_status === "delivered" && order.delivery_photo_url && (
                <div className="delivery-photo-section">
                  <h4>📸 Delivery Confirmation Photo</h4>
                  <div className="delivery-photo-container">
                    <img
                      src={order.delivery_photo_url}
                      alt="Delivery confirmation"
                      className="delivery-photo-thumbnail"
                      onClick={() => {
                        // Open full size image in new window
                        window.open(order.delivery_photo_url, '_blank');
                      }}
                    />
                    <p className="delivery-photo-note">
                      Click to view full size • Delivered: {order.delivered_at 
                        ? new Date(order.delivered_at).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>
                </div>
              )}
              <div className="order-footer">
                <p className="order-total">
                  <strong>Total: ${parseFloat(order.total || 0).toFixed(2)}</strong>
                </p>
                {order.delivery_status && (
                  <p className="delivery-status">
                    <strong>Delivery Status:</strong>{" "}
                    <span className={`delivery-status-badge ${order.delivery_status}`}>
                      {order.delivery_status.charAt(0).toUpperCase() + order.delivery_status.slice(1)}
                    </span>
                  </p>
                )}
                <button
                  className="btn-primary"
                  style={{ marginTop: "0.75rem" }}
                  onClick={() => navigate(`/receipt/${order.id}`)}
                >
                  View Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

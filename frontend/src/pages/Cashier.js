import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import "../css/cashier.css";

export default function Cashier() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, pending, paid, delivered

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "cashier" && user.role !== "admin") {
      navigate("/");
      return;
    }

    fetchOrders();
  }, [user, navigate, filter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/delivery/orders");
      let filteredOrders = res.data || [];

      if (filter === "pending") {
        filteredOrders = filteredOrders.filter((o) => o.status === "pending");
      } else if (filter === "paid") {
        filteredOrders = filteredOrders.filter((o) => o.payment_status === "paid");
      } else if (filter === "delivered") {
        filteredOrders = filteredOrders.filter((o) => o.delivery_status === "delivered");
      }

      setOrders(filteredOrders);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const markAsReady = async (orderId) => {
    try {
      await api.post("/delivery/update-status", {
        order_id: orderId,
        status: "ready",
      });
      fetchOrders();
    } catch (err) {
      console.error("Failed to mark as ready:", err);
      alert(err.response?.data?.error || "Failed to mark as ready");
    }
  };

  const assignToDelivery = async (orderId, deliveryPersonId) => {
    if (!deliveryPersonId) {
      alert("Please select a delivery person");
      return;
    }
    try {
      await api.post("/delivery/assign", {
        order_id: orderId,
        delivery_person_id: deliveryPersonId,
      });
      fetchOrders();
    } catch (err) {
      console.error("Failed to assign order:", err);
      alert(err.response?.data?.error || "Failed to assign order");
    }
  };

  if (!user || (user.role !== "cashier" && user.role !== "admin")) {
    return null;
  }

  return (
    <div className="cashier-page">
      <div className="cashier-header">
        <h2>Order Management</h2>
        <div className="filter-buttons">
          <button
            onClick={() => setFilter("all")}
            className={filter === "all" ? "active" : ""}
          >
            All Orders
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={filter === "pending" ? "active" : ""}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter("paid")}
            className={filter === "paid" ? "active" : ""}
          >
            Paid
          </button>
          <button
            onClick={() => setFilter("delivered")}
            className={filter === "delivered" ? "active" : ""}
          >
            Delivered
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => (
            <div key={order.id} className="order-card-cashier">
              <div className="order-header-cashier">
                <div>
                  <h3>Order #{order.id}</h3>
                  <p className="order-customer">Customer: {order.customer_email}</p>
                  <p className="order-date">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
                <div className="order-status-badges">
                  <span className={`badge badge-${order.payment_status || "unpaid"}`}>
                    {order.payment_status || "Unpaid"}
                  </span>
                  <span className={`badge badge-${order.delivery_status || "pending"}`}>
                    {order.delivery_status || "Pending"}
                  </span>
                </div>
              </div>

              {order.delivery_address && (
                <div className="delivery-info">
                  <h4>Delivery Address:</h4>
                  <p>{order.delivery_address}</p>
                  <p>
                    {order.delivery_city}
                    {order.delivery_postal_code && `, ${order.delivery_postal_code}`}
                  </p>
                  {order.delivery_phone && <p>Phone: {order.delivery_phone}</p>}
                  {order.delivery_instructions && (
                    <p className="instructions">
                      <strong>Instructions:</strong> {order.delivery_instructions}
                    </p>
                  )}
                </div>
              )}

              {order.items && order.items.length > 0 && (
                <div className="order-items-list">
                  <h4>Items:</h4>
                  <ul>
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.name} x {item.quantity} - $
                        {parseFloat(item.price || 0).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="order-footer-cashier">
                <p className="order-total">
                  <strong>Total: ${parseFloat(order.total || 0).toFixed(2)}</strong>
                </p>
                {order.payment_status === "paid" &&
                  order.delivery_status === "pending" &&
                  !order.assigned_to && (
                    <button
                      onClick={() => markAsReady(order.id)}
                      className="btn-assign"
                    >
                      Mark as Ready for Delivery
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

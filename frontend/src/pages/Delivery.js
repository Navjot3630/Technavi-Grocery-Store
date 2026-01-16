import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/api";
import "../css/delivery.css";

export default function Delivery() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [showAvailable, setShowAvailable] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "delivery_person") {
      navigate("/");
      return;
    }

    fetchOrders();
    fetchAvailableOrders();
    
    // Poll for new available orders every 5 seconds
    const pollInterval = setInterval(() => {
      fetchAvailableOrders();
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [user, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/delivery/my-deliveries");
      setOrders(res.data || []);
    } catch (err) {
      console.error("Failed to fetch deliveries:", err);
      setError("Failed to load deliveries. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableOrders = async () => {
    try {
      const res = await api.get("/delivery/available");
      const newOrders = res.data || [];
      
      // Show notification if there are new orders
      if (newOrders.length > 0 && availableOrders.length === 0) {
        setNotification({
          message: `New delivery available! ${newOrders.length} order(s) ready for pickup.`,
          count: newOrders.length,
        });
        // Auto-hide notification after 10 seconds
        setTimeout(() => setNotification(null), 10000);
      }
      
      setAvailableOrders(newOrders);
    } catch (err) {
      console.error("Failed to fetch available orders:", err);
    }
  };

  const handleClaimDelivery = async (orderId) => {
    try {
      const res = await api.post("/delivery/claim", { order_id: orderId });
      setNotification({
        message: "Delivery claimed successfully!",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
      fetchOrders();
      fetchAvailableOrders();
    } catch (err) {
      console.error("Failed to claim delivery:", err);
      const errorMsg = err.response?.data?.error || "Failed to claim delivery";
      if (errorMsg.includes("already claimed")) {
        setNotification({
          message: "This order was already claimed by another delivery person.",
          type: "error",
        });
      } else {
        setNotification({
          message: errorMsg,
          type: "error",
        });
      }
      setTimeout(() => setNotification(null), 5000);
      fetchAvailableOrders(); // Refresh to update status
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Compress image before uploading
  const compressImage = (file, maxWidth = 1200, maxHeight = 1200, quality = 0.7) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to base64 with compression
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleMarkDelivered = async (orderId) => {
    if (!photoFile) {
      alert("Please upload a delivery photo first");
      return;
    }

    setUploading(true);
    try {
      // Compress image before sending
      const compressedImage = await compressImage(photoFile);
      
      try {
        const response = await api.post("/delivery/mark-delivered", {
          order_id: orderId,
          photo_url: compressedImage,
        });
        
        if (response.data) {
          setSelectedOrder(null);
          setPhotoFile(null);
          setPhotoPreview(null);
          fetchOrders();
        }
      } catch (err) {
        console.error("Failed to mark as delivered:", err);
        const errorMessage = err.response?.data?.error || err.message || "Failed to mark as delivered";
        alert(errorMessage);
      } finally {
        setUploading(false);
      }
    } catch (err) {
      console.error("Error processing photo:", err);
      alert("Error processing photo. Please try again.");
      setUploading(false);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await api.post("/delivery/update-status", {
        order_id: orderId,
        status: status,
      });
      fetchOrders();
    } catch (err) {
      console.error("Failed to update status:", err);
      alert(err.response?.data?.error || "Failed to update status");
    }
  };

  if (!user || user.role !== "delivery_person") {
    return null;
  }

  return (
    <div className="delivery-page">
      <div className="delivery-header-section">
        <h2>My Deliveries</h2>
        <div className="delivery-tabs">
          <button
            className={!showAvailable ? "tab-active" : ""}
            onClick={() => setShowAvailable(false)}
          >
            My Deliveries ({orders.length})
          </button>
          <button
            className={showAvailable ? "tab-active" : ""}
            onClick={() => setShowAvailable(true)}
          >
            Available ({availableOrders.length})
            {availableOrders.length > 0 && (
              <span className="notification-badge">{availableOrders.length}</span>
            )}
          </button>
        </div>
      </div>

      {notification && (
        <div className={`notification-popup ${notification.type || "info"}`}>
          <p>{notification.message}</p>
          <button onClick={() => setNotification(null)}>×</button>
        </div>
      )}

      {showAvailable ? (
        <div className="available-deliveries-section">
          <h3>Available Deliveries</h3>
          {availableOrders.length === 0 ? (
            <div className="empty-deliveries">
              <p>No deliveries available at the moment.</p>
              <p className="info-text">New orders will appear here when customers place and pay for orders.</p>
            </div>
          ) : (
            <div className="deliveries-grid">
              {availableOrders.map((order) => (
                <div key={order.id} className="delivery-card available-card">
                  <div className="delivery-header">
                    <h3>Order #{order.id}</h3>
                    <span className="status-badge status-ready">Ready</span>
                  </div>

                  <div className="delivery-address-section">
                    <h4>📍 Delivery Address</h4>
                    <p className="address-line">{order.delivery_address}</p>
                    <p className="address-line">
                      {order.delivery_city}
                      {order.delivery_postal_code && `, ${order.delivery_postal_code}`}
                    </p>
                    {order.delivery_phone && (
                      <p className="address-line">📞 {order.delivery_phone}</p>
                    )}
                  </div>

                  <div className="delivery-items-section">
                    <h4>🛒 Items to Deliver</h4>
                    <ul className="items-list">
                      {order.items?.map((item, idx) => (
                        <li key={idx}>
                          <span className="item-name">{item.name}</span>
                          <span className="item-qty">x {item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="delivery-footer">
                    <p className="order-total">
                      Total: <strong>${parseFloat(order.total || 0).toFixed(2)}</strong>
                    </p>
                    <p className="customer-info">
                      Customer: {order.customer_email}
                    </p>
                  </div>

                  <div className="delivery-actions">
                    <button
                      onClick={() => handleClaimDelivery(order.id)}
                      className="btn-claim"
                    >
                      🚚 Claim This Delivery
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {loading ? (
        <p>Loading deliveries...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : orders.length === 0 ? (
        <div className="empty-deliveries">
          <p>No deliveries assigned to you.</p>
        </div>
      ) : (
        <div className="deliveries-grid">
          {orders.map((order) => (
            <div key={order.id} className="delivery-card">
              <div className="delivery-header">
                <h3>Order #{order.id}</h3>
                <span className={`status-badge status-${order.delivery_status || "pending"}`}>
                  {order.delivery_status || "Pending"}
                </span>
              </div>

              <div className="delivery-address-section">
                <h4>📍 Delivery Address</h4>
                <p className="address-line">{order.delivery_address}</p>
                <p className="address-line">
                  {order.delivery_city}
                  {order.delivery_postal_code && `, ${order.delivery_postal_code}`}
                </p>
                {order.delivery_phone && (
                  <p className="address-line">📞 {order.delivery_phone}</p>
                )}
                {order.delivery_instructions && (
                  <p className="instructions">
                    <strong>Instructions:</strong> {order.delivery_instructions}
                  </p>
                )}
              </div>

              <div className="delivery-items-section">
                <h4>🛒 Items to Deliver</h4>
                <ul className="items-list">
                  {order.items?.map((item, idx) => (
                    <li key={idx}>
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">x {item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="delivery-footer">
                <p className="order-total">
                  Total: <strong>${parseFloat(order.total || 0).toFixed(2)}</strong>
                </p>
                <p className="customer-info">
                  Customer: {order.customer_email}
                </p>
              </div>

              <div className="delivery-actions">
                {order.delivery_status === "assigned" && (
                  <button
                    onClick={() => handleUpdateStatus(order.id, "out_for_delivery")}
                    className="btn-status"
                  >
                    Mark as Out for Delivery
                  </button>
                )}

                {order.delivery_status === "out_for_delivery" && (
                  <>
                    <div className="photo-upload-section">
                      <label className="photo-label">
                        📷 Upload Delivery Photo
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={handlePhotoChange}
                          style={{ display: "none" }}
                        />
                      </label>
                      {photoPreview && (
                        <div className="photo-preview">
                          <img src={photoPreview} alt="Preview" />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleMarkDelivered(order.id)}
                      disabled={!photoFile || uploading}
                      className="btn-delivered"
                    >
                      {uploading ? "Uploading..." : "Mark as Delivered"}
                    </button>
                  </>
                )}

                {order.delivery_status === "delivered" && order.delivery_photo_url && (
                  <div className="delivered-photo">
                    <p>✅ Delivered</p>
                    <img
                      src={order.delivery_photo_url}
                      alt="Delivery confirmation"
                      className="delivery-photo"
                    />
                    <p className="delivered-date">
                      Delivered:{" "}
                      {order.delivered_at
                        ? new Date(order.delivered_at).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        )}
        </>
      )}
    </div>
  );
}

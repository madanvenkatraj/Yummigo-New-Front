import React, { useContext, useEffect, useState } from "react";
import "./MyOrders.css";
import { StoreContext } from "../../context/StoreContext";
import { assets } from "../../assets/assets";
import { toast } from "react-toastify";

const MyOrders = () => {
  const { token } = useContext(StoreContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);

  const getUserId = () => (token || "").replace("token_", "");

  const updateOrder = (orderId, updater) => {
    const orders = JSON.parse(localStorage.getItem("yummigo_orders") || "[]");
    const updated = orders.map((o) => (o.id === orderId ? updater(o) : o));
    localStorage.setItem("yummigo_orders", JSON.stringify(updated));
    return updated;
  };

  const fetchOrders = async () => {
    if (!token) return;
    
    setLoading(true);
    try {
      const orders = JSON.parse(localStorage.getItem("yummigo_orders") || "[]");
      // In a frontend-only build, all orders are local. Optionally filter by userId.
      const userId = getUserId();
      const filtered = orders.filter((o) => !o.userId || o.userId === userId);
      setData(filtered);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const trackOrder = async (orderId) => {
    if (!token) return;
    try {
      const orders = JSON.parse(localStorage.getItem("yummigo_orders") || "[]");
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;

      const current = (order.status || "pending").toLowerCase();
      if (current === "cancelled") {
        toast.info("Order is cancelled");
        return;
      }
      if (current === "delivered") {
        toast.info("Order already delivered");
        return;
      }

      const nextStatus =
        current === "pending"
          ? "processing"
          : current === "processing"
            ? "out for delivery"
            : "delivered";

      updateOrder(orderId, (o) => ({
        ...o,
        status: nextStatus,
        lastStatusAt: new Date().toISOString(),
      }));
      await fetchOrders();
      toast.success(`Status updated: ${nextStatus}`);
    } catch (e) {
      toast.error("Unable to track order");
    }
  };

  const cancelOrder = async (orderId) => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    setCancellingOrder(orderId);
    try {
      updateOrder(orderId, (o) => ({ ...o, status: "cancelled", lastStatusAt: new Date().toISOString() }));
      toast.success("Order cancelled successfully!");
      await fetchOrders();
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    } finally {
      setCancellingOrder(null);
    }
  };

  const deleteOrder = async (orderId) => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    // Show confirmation dialog
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this order? This action cannot be undone."
    );
    
    if (!confirmed) {
      return;
    }

    setDeletingOrder(orderId);
    try {
      const orders = JSON.parse(localStorage.getItem("yummigo_orders") || "[]");
      const updated = orders.filter((o) => o.id !== orderId);
      localStorage.setItem("yummigo_orders", JSON.stringify(updated));
      toast.success("Order permanently deleted!");
      await fetchOrders();
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error("Failed to delete order");
    } finally {
      setDeletingOrder(null);
    }
  };

  // Auto-refresh orders every 30 seconds
  useEffect(() => {
    if (token) {
      fetchOrders();
      
      const interval = setInterval(() => {
        fetchOrders();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [token]);

  // Function to get status color
  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return '#ffa500'; // Orange
      case 'processing':
        return '#007bff'; // Blue
      case 'out for delivery':
        return '#28a745'; // Green
      case 'delivered':
        return '#28a745'; // Green
      case 'cancelled':
        return '#dc3545'; // Red
      default:
        return '#6c757d'; // Gray
    }
  };

  // Function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="my-orders">
      <div className="my-orders-header">
        <h2>My Orders</h2>
        <div className="my-orders-controls">
          <button 
            onClick={fetchOrders} 
            disabled={loading}
            className="refresh-btn"
          >
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
          {lastUpdated && (
            <small className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </small>
          )}
        </div>
      </div>
      
      <div className="container">
        {data.length === 0 ? (
          <div className="no-orders">
            <p>No orders found</p>
            <small>Your order history will appear here</small>
          </div>
        ) : (
          data.map((order, index) => {
            const canCancel = order.status.toLowerCase() === 'pending';
            const canDelete = order.status.toLowerCase() === 'pending' || order.status.toLowerCase() === 'cancelled';
            const isCancelling = cancellingOrder === order.id;
            const isDeleting = deletingOrder === order.id;
            
            return (
              <div key={index} className="my-orders-order">
                <div className="order-header">
                  <img src={assets.parcel_icon} alt="" />
                  <div className="order-info">
                    <h4>Order Summary</h4>
                    <p className="order-date">
                      {formatDate(order.orderDate)}
                    </p>
                  </div>
                </div>
                
                <div className="order-items">
                  <div className="order-items-chips">
                    {order.items.map((item, index) => (
                      <span key={index} className="order-item-chip">
                        <strong>{item.name}</strong>
                        <span className="qty"> × {item.quantity}</span>
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="order-details">
                  <div className="order-amount">
                    <span>Total Amount:</span>
                    <strong>₹{order.amount}.00</strong>
                  </div>
                  <div className="order-items-count">
                    <span>Items:</span>
                    <strong>{order.items.length}</strong>
                  </div>
                  <div className="order-address">
                    <span>Delivery Address:</span>
                    <p>{order.address}</p>
                  </div>
                </div>
                
                <div className="order-status">
                  <span>&#x25cf;</span>
                  <b style={{ color: getStatusColor(order.status) }}>
                    {order.status}
                  </b>
                </div>
                
                <div className="order-actions">
                  <button 
                    onClick={() => trackOrder(order.id)}
                    disabled={loading}
                    className="track-btn"
                  >
                    {loading ? "Updating..." : "Track Order"}
                  </button>
                  
                  {canCancel && (
                    <button 
                      onClick={() => cancelOrder(order.id)}
                      disabled={isCancelling}
                      className="cancel-btn"
                    >
                      {isCancelling ? "Cancelling..." : "❌ Cancel Order"}
                    </button>
                  )}
                  
                  {canDelete && (
                    <button 
                      onClick={() => deleteOrder(order.id)}
                      disabled={isDeleting}
                      className="delete-btn"
                    >
                      {isDeleting ? "Deleting..." : "🗑️ Delete Permanently"}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MyOrders;

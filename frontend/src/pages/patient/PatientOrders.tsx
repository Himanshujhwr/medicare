import { useEffect, useState } from "react";
import {
  Package,
  CalendarDays,
  ShoppingBag,
  Pill,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import api from "../../services/api";
import "./PatientOrders.css";

interface OrderItem {
  id: string;
  medicineId: string;
  quantity: number;
  unitPrice: number | string;
  medicine: {
    name: string;
    category?: string | null;
    manufacturer?: string | null;
  };
}

interface Order {
  id: string;
  total: number | string;
  status: "PLACED" | "PROCESSING" | "FULFILLED" | "CANCELLED";
  createdAt: string;
  items: OrderItem[];
}

export default function PatientOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders/my");
      setOrders(response.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const totalSpent = orders.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );

  const totalItems = orders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  );

  function formatPrice(value: number | string) {
    return Number(value).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function statusClass(status: string) {
    return status.toLowerCase();
  }

  return (
    <div className="patient-orders">
      <div className="orders-header">
        <div>
          <span className="orders-eyebrow">PHARMACY ACTIVITY</span>
          <h1>My Orders</h1>
          <p>Track your medicine purchases and order status.</p>
        </div>

        <button
          className="orders-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="orders-stats">
        <div className="order-stat">
          <div className="order-stat-icon">
            <ShoppingBag size={21} />
          </div>
          <div>
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>
        </div>

        <div className="order-stat">
          <div className="order-stat-icon">
            <Pill size={21} />
          </div>
          <div>
            <span>Medicines Ordered</span>
            <strong>{totalItems}</strong>
          </div>
        </div>

        <div className="order-stat">
          <div className="order-stat-icon">
            <Package size={21} />
          </div>
          <div>
            <span>Total Order Value</span>
            <strong>{formatPrice(totalSpent)}</strong>
          </div>
        </div>
      </div>

      {error && <div className="orders-error">{error}</div>}

      {loading ? (
        <div className="orders-empty">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="orders-empty">
          <Package size={42} />
          <h3>No orders yet</h3>
          <p>Medicines you purchase from MediCare Pharmacy will appear here.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const isExpanded = expandedOrder === order.id;

            return (
              <article className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div className="order-icon">
                    <Package size={22} />
                  </div>

                  <div className="order-main-info">
                    <span>ORDER ID</span>
                    <strong>{order.id.slice(0, 8).toUpperCase()}</strong>
                    <small>
                      <CalendarDays size={13} />
                      {formatDate(order.createdAt)}
                    </small>
                  </div>

                  <div className="order-status-area">
                    <span
                      className={`order-status ${statusClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </div>

                <div className="order-card-summary">
                  <span>
                    {order.items.length} medicine type(s) ·{" "}
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    unit(s)
                  </span>

                  <button
                    className="order-expand-button"
                    onClick={() =>
                      setExpandedOrder(isExpanded ? null : order.id)
                    }
                  >
                    {isExpanded ? "Hide details" : "View details"}
                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="order-items-list">
                    {order.items.map((item) => (
                      <div className="order-item" key={item.id}>
                        <div className="order-item-icon">
                          <Pill size={17} />
                        </div>

                        <div className="order-item-info">
                          <strong>{item.medicine.name}</strong>
                          <span>
                            {item.medicine.category || "General"} · Quantity:{" "}
                            {item.quantity}
                          </span>
                        </div>

                        <div className="order-item-price">
                          <strong>
                            {formatPrice(
                              Number(item.unitPrice) * item.quantity,
                            )}
                          </strong>
                          <span>{formatPrice(item.unitPrice)} each</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="order-card-footer">
                  <span>Order total</span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

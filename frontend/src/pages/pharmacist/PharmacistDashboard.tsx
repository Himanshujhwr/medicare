import { useEffect, useMemo, useState } from "react";
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  IndianRupee,
  Search,
  Plus,
  Pencil,
  RefreshCw,
  X,
  CheckCircle2,
  Clock,
  Boxes,
  Pill,
  ClipboardList,
  Filter,
} from "lucide-react";
import api from "../../services/api";
import "./PharmacistDashboard.css";

type OrderStatus = "PLACED" | "PROCESSING" | "FULFILLED" | "CANCELLED";

interface Medicine {
  id: string;
  name: string;
  description?: string | null;
  category?: string | null;
  manufacturer?: string | null;
  price: number | string;
  stock: number;
  expiryDate?: string | null;
  isDeleted?: boolean;
}

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number | string;
  medicine?: Medicine;
}

interface PharmacyOrder {
  id: string;
  patientId: string;
  status: OrderStatus;
  total: number | string;
  createdAt: string;
  items: OrderItem[];
  patient?: {
    name: string;
    email?: string;
  };
}

interface MedicineForm {
  name: string;
  description: string;
  category: string;
  manufacturer: string;
  price: string;
  stock: string;
  expiryDate: string;
}

const emptyForm: MedicineForm = {
  name: "",
  description: "",
  category: "",
  manufacturer: "",
  price: "",
  stock: "",
  expiryDate: "",
};

function extractArray<T>(response: any): T[] {
  // Support both API response shapes:
  // { success: true, medicines: [...] }
  // { success: true, data: { medicines: [...] } }
  // and direct arrays wrapped by Axios.
  const payload = response?.data;

  const candidates = [
    payload,
    payload?.data,
    payload?.medicines,
    payload?.orders,
    payload?.data?.medicines,
    payload?.data?.orders,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate as T[];
    }
  }

  return [];
}

function money(value: number | string) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function dateLabel(value?: string | null) {
  if (!value) return "Not specified";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not specified";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isExpired(value?: string | null) {
  if (!value) return false;
  const expiry = new Date(value);
  if (Number.isNaN(expiry.getTime())) return false;
  expiry.setHours(23, 59, 59, 999);
  return expiry.getTime() < Date.now();
}

function statusLabel(status: OrderStatus) {
  return status.replace("_", " ");
}

export default function PharmacistDashboard() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<PharmacyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState<"INVENTORY" | "ORDERS">(
    "INVENTORY",
  );
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [form, setForm] = useState<MedicineForm>(emptyForm);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [medicineResponse, orderResponse] = await Promise.all([
        api.get("/medicines", {
          params: { page: 1, limit: 200 },
        }),
        api.get("/orders"),
      ]);

      setMedicines(extractArray<Medicine>(medicineResponse));
      setOrders(extractArray<PharmacyOrder>(orderResponse));
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load pharmacy information. Please refresh.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const activeMedicines = useMemo(
    () => medicines.filter((medicine) => !medicine.isDeleted),
    [medicines],
  );

  const lowStockMedicines = activeMedicines.filter(
    (medicine) => medicine.stock < 10,
  );

  const outOfStockMedicines = activeMedicines.filter(
    (medicine) => medicine.stock <= 0,
  );

  const pendingOrders = orders.filter((order) => order.status === "PLACED");

  const processingOrders = orders.filter(
    (order) => order.status === "PROCESSING",
  );

  const fulfilledOrders = orders.filter(
    (order) => order.status === "FULFILLED",
  );

  const inventoryValue = activeMedicines.reduce(
    (total, medicine) =>
      total + Number(medicine.price || 0) * Number(medicine.stock || 0),
    0,
  );

  const filteredMedicines = useMemo(() => {
    const term = search.trim().toLowerCase();

    return activeMedicines.filter((medicine) => {
      const matchesSearch =
        !term ||
        medicine.name.toLowerCase().includes(term) ||
        (medicine.category || "").toLowerCase().includes(term) ||
        (medicine.manufacturer || "").toLowerCase().includes(term);

      const matchesStock =
        stockFilter === "ALL" ||
        (stockFilter === "LOW" && medicine.stock > 0 && medicine.stock < 10) ||
        (stockFilter === "OUT" && medicine.stock <= 0) ||
        (stockFilter === "EXPIRED" && isExpired(medicine.expiryDate));

      return matchesSearch && matchesStock;
    });
  }, [activeMedicines, search, stockFilter]);

  function openAddForm() {
    setEditingMedicine(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(medicine: Medicine) {
    setEditingMedicine(medicine);
    setForm({
      name: medicine.name || "",
      description: medicine.description || "",
      category: medicine.category || "",
      manufacturer: medicine.manufacturer || "",
      price: String(medicine.price ?? ""),
      stock: String(medicine.stock ?? ""),
      expiryDate: medicine.expiryDate
        ? new Date(medicine.expiryDate).toISOString().slice(0, 10)
        : "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function updateForm(field: keyof MedicineForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveMedicine(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim()) {
      setError("Medicine name is required.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid medicine price greater than zero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number and cannot be negative.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        category: form.category.trim() || undefined,
        manufacturer: form.manufacturer.trim() || undefined,
        price,
        stock,
        expiryDate: form.expiryDate || undefined,
      };

      if (editingMedicine) {
        await api.patch(`/medicines/${editingMedicine.id}`, payload);
        setSuccess("Medicine updated successfully.");
      } else {
        await api.post("/medicines", payload);
        setSuccess("Medicine added successfully.");
      }

      setShowForm(false);
      setEditingMedicine(null);
      setForm(emptyForm);
      await loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to save medicine details.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateOrderStatus(
    order: PharmacyOrder,
    nextStatus: "PROCESSING" | "FULFILLED",
  ) {
    try {
      setUpdatingOrder(order.id);
      setError("");
      setSuccess("");

      await api.patch(`/orders/${order.id}/status`, {
        status: nextStatus,
      });

      setSuccess(
        nextStatus === "PROCESSING"
          ? "Order moved to processing."
          : "Order fulfilled successfully.",
      );

      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to update this order.");
    } finally {
      setUpdatingOrder(null);
    }
  }

  return (
    <div className="pharmacist-page">
      <header className="pharmacist-header">
        <div>
          <span className="pharmacist-eyebrow">MEDICARE PHARMACY</span>
          <h1>Pharmacy Dashboard</h1>
          <p>
            Manage medicine inventory, monitor stock and fulfil patient orders.
          </p>
        </div>

        <button
          className="pharmacy-refresh"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="pharmacy-alert pharmacy-alert-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="pharmacy-alert pharmacy-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      <section className="pharmacy-stat-grid">
        <article className="pharmacy-stat-card">
          <div className="pharmacy-stat-icon blue">
            <Package size={22} />
          </div>
          <div>
            <span>Total Medicines</span>
            <strong>{activeMedicines.length}</strong>
            <small>Active inventory items</small>
          </div>
        </article>

        <article className="pharmacy-stat-card">
          <div className="pharmacy-stat-icon amber">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Low Stock</span>
            <strong>{lowStockMedicines.length}</strong>
            <small>Below 10 units</small>
          </div>
        </article>

        <article className="pharmacy-stat-card">
          <div className="pharmacy-stat-icon red">
            <Boxes size={22} />
          </div>
          <div>
            <span>Out of Stock</span>
            <strong>{outOfStockMedicines.length}</strong>
            <small>Items unavailable</small>
          </div>
        </article>

        <article className="pharmacy-stat-card">
          <div className="pharmacy-stat-icon green">
            <IndianRupee size={22} />
          </div>
          <div>
            <span>Inventory Value</span>
            <strong>{money(inventoryValue)}</strong>
            <small>Based on current stock</small>
          </div>
        </article>
      </section>

      <section className="pharmacy-workspace">
        <div className="pharmacy-tabs">
          <button
            className={activeTab === "INVENTORY" ? "active" : ""}
            onClick={() => setActiveTab("INVENTORY")}
          >
            <Pill size={17} />
            Medicine Inventory
            <span>{activeMedicines.length}</span>
          </button>

          <button
            className={activeTab === "ORDERS" ? "active" : ""}
            onClick={() => setActiveTab("ORDERS")}
          >
            <ShoppingCart size={17} />
            Patient Orders
            <span>{orders.length}</span>
          </button>
        </div>

        {loading ? (
          <div className="pharmacy-loading">
            <RefreshCw size={22} className="pharmacy-spin" />
            Loading pharmacy data...
          </div>
        ) : activeTab === "INVENTORY" ? (
          <div className="pharmacy-panel">
            <div className="pharmacy-panel-heading">
              <div>
                <h2>Medicine Inventory</h2>
                <p>Review and maintain your medicine stock.</p>
              </div>

              <button className="pharmacy-primary-button" onClick={openAddForm}>
                <Plus size={17} />
                Add Medicine
              </button>
            </div>

            <div className="pharmacy-toolbar">
              <div className="pharmacy-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search medicine, category or manufacturer"
                />
              </div>

              <div className="pharmacy-filter">
                <Filter size={16} />
                <select
                  value={stockFilter}
                  onChange={(event) => setStockFilter(event.target.value)}
                >
                  <option value="ALL">All stock</option>
                  <option value="LOW">Low stock</option>
                  <option value="OUT">Out of stock</option>
                  <option value="EXPIRED">Expired</option>
                </select>
              </div>
            </div>

            <div className="pharmacy-table-wrap">
              <table className="pharmacy-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Category / Manufacturer</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMedicines.map((medicine) => {
                    const expired = isExpired(medicine.expiryDate);
                    const stockStatus =
                      medicine.stock <= 0
                        ? "Out of stock"
                        : medicine.stock < 10
                          ? "Low stock"
                          : "In stock";

                    return (
                      <tr key={medicine.id}>
                        <td>
                          <div className="pharmacy-medicine-name">
                            <span className="pharmacy-pill-icon">
                              <Pill size={17} />
                            </span>
                            <div>
                              <strong>{medicine.name}</strong>
                              <small>{medicine.description || "—"}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{medicine.category || "General"}</strong>
                          <small className="pharmacy-cell-sub">
                            {medicine.manufacturer || "Manufacturer not listed"}
                          </small>
                        </td>
                        <td className="pharmacy-price">
                          {money(medicine.price)}
                        </td>
                        <td>
                          <strong>{medicine.stock}</strong>
                          <small className="pharmacy-cell-sub">units</small>
                        </td>
                        <td>{dateLabel(medicine.expiryDate)}</td>
                        <td>
                          <span
                            className={`pharmacy-stock-badge ${
                              expired
                                ? "expired"
                                : medicine.stock <= 0
                                  ? "out"
                                  : medicine.stock < 10
                                    ? "low"
                                    : "available"
                            }`}
                          >
                            {expired ? "Expired" : stockStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            className="pharmacy-icon-button"
                            onClick={() => openEditForm(medicine)}
                            title="Edit medicine"
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredMedicines.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        <div className="pharmacy-empty">
                          <Package size={28} />
                          <strong>No medicines found</strong>
                          <span>Try changing your search or filter.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {lowStockMedicines.length > 0 && (
              <div className="pharmacy-low-stock">
                <div className="pharmacy-low-stock-heading">
                  <AlertTriangle size={18} />
                  <strong>Stock replenishment required</strong>
                </div>
                <div className="pharmacy-low-stock-list">
                  {lowStockMedicines.slice(0, 6).map((medicine) => (
                    <span key={medicine.id}>
                      {medicine.name} <b>{medicine.stock} left</b>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="pharmacy-panel">
            <div className="pharmacy-panel-heading">
              <div>
                <h2>Patient Orders</h2>
                <p>Review orders and update their fulfilment status.</p>
              </div>
              <div className="pharmacy-order-summary">
                <span>
                  <b>{pendingOrders.length}</b> Placed
                </span>
                <span>
                  <b>{processingOrders.length}</b> Processing
                </span>
                <span>
                  <b>{fulfilledOrders.length}</b> Fulfilled
                </span>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="pharmacy-empty pharmacy-empty-large">
                <ClipboardList size={34} />
                <strong>No patient orders yet</strong>
                <span>New medicine orders will appear here.</span>
              </div>
            ) : (
              <div className="pharmacy-orders-list">
                {orders.map((order) => (
                  <article className="pharmacy-order-card" key={order.id}>
                    <div className="pharmacy-order-top">
                      <div>
                        <span className="pharmacy-order-reference">
                          ORDER #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <h3>{order.patient?.name || "Patient"}</h3>
                        <p>
                          {order.patient?.email ||
                            `Patient ID: ${order.patientId}`}
                          {" · "}
                          {dateLabel(order.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`pharmacy-order-status ${order.status.toLowerCase()}`}
                      >
                        {statusLabel(order.status)}
                      </span>
                    </div>

                    <div className="pharmacy-order-items">
                      {(order.items || []).map((item) => (
                        <div className="pharmacy-order-item" key={item.id}>
                          <div>
                            <Pill size={15} />
                            <span>{item.medicine?.name || "Medicine"}</span>
                          </div>
                          <span>
                            Qty: {item.quantity} × {money(item.unitPrice)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pharmacy-order-bottom">
                      <div>
                        <small>Order total</small>
                        <strong>{money(order.total)}</strong>
                      </div>

                      <div className="pharmacy-order-actions">
                        {order.status === "PLACED" && (
                          <button
                            className="pharmacy-process-button"
                            disabled={updatingOrder === order.id}
                            onClick={() =>
                              updateOrderStatus(order, "PROCESSING")
                            }
                          >
                            <Clock size={15} />
                            {updatingOrder === order.id
                              ? "Updating..."
                              : "Start Processing"}
                          </button>
                        )}

                        {order.status === "PROCESSING" && (
                          <button
                            className="pharmacy-fulfil-button"
                            disabled={updatingOrder === order.id}
                            onClick={() =>
                              updateOrderStatus(order, "FULFILLED")
                            }
                          >
                            <CheckCircle2 size={15} />
                            {updatingOrder === order.id
                              ? "Updating..."
                              : "Mark Fulfilled"}
                          </button>
                        )}

                        {order.status === "FULFILLED" && (
                          <span className="pharmacy-completed-label">
                            <CheckCircle2 size={16} />
                            Completed
                          </span>
                        )}

                        {order.status === "CANCELLED" && (
                          <span className="pharmacy-cancelled-label">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {showForm && (
        <div
          className="pharmacy-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <form className="pharmacy-modal" onSubmit={saveMedicine}>
            <div className="pharmacy-modal-header">
              <div>
                <span>INVENTORY MANAGEMENT</span>
                <h2>{editingMedicine ? "Edit Medicine" : "Add Medicine"}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="pharmacy-form-grid">
              <label className="pharmacy-form-full">
                Medicine Name *
                <input
                  required
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  placeholder="e.g. Paracetamol 500mg"
                />
              </label>

              <label>
                Category
                <input
                  value={form.category}
                  onChange={(event) =>
                    updateForm("category", event.target.value)
                  }
                  placeholder="e.g. Pain relief"
                />
              </label>

              <label>
                Manufacturer
                <input
                  value={form.manufacturer}
                  onChange={(event) =>
                    updateForm("manufacturer", event.target.value)
                  }
                  placeholder="Manufacturer name"
                />
              </label>

              <label>
                Price (₹) *
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => updateForm("price", event.target.value)}
                  placeholder="0.00"
                />
              </label>

              <label>
                Stock Quantity *
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(event) => updateForm("stock", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label>
                Expiry Date
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(event) =>
                    updateForm("expiryDate", event.target.value)
                  }
                />
              </label>

              <label className="pharmacy-form-full">
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder="Medicine details or usage information"
                />
              </label>
            </div>

            <div className="pharmacy-modal-actions">
              <button
                type="button"
                className="pharmacy-cancel-button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pharmacy-primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingMedicine
                    ? "Save Changes"
                    : "Add Medicine"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

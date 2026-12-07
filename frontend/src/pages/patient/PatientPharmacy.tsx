import { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Pill,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import api from "../../services/api";
import "./PatientPharmacy.css";

interface Medicine {
  id: string;
  name: string;
  description?: string | null;
  category?: string | null;
  manufacturer?: string | null;
  price: number | string;
  stock: number;
  expiryDate: string;
}

interface CartItem {
  medicine: Medicine;
  quantity: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function PatientPharmacy() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  async function loadMedicines(page = 1, searchTerm = search) {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/medicines", {
        params: {
          page,
          limit: 10,
          search: searchTerm || undefined,
        },
      });

      setMedicines(response.data.medicines || []);
      setPagination(response.data.pagination);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load medicines.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedicines(1, search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadMedicines(1);
  }, []);

  function addToCart(medicine: Medicine) {
    setError("");
    setSuccess("");

    if (medicine.stock <= 0) return;

    setCart((current) => {
      const existing = current.find((item) => item.medicine.id === medicine.id);

      if (existing) {
        return current.map((item) =>
          item.medicine.id === medicine.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, medicine.stock),
              }
            : item,
        );
      }

      return [...current, { medicine, quantity: 1 }];
    });
  }

  function updateQuantity(id: string, change: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.medicine.id === id
            ? {
                ...item,
                quantity: Math.min(
                  Math.max(item.quantity + change, 0),
                  item.medicine.stock,
                ),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(id: string) {
    setCart((current) => current.filter((item) => item.medicine.id !== id));
  }

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.medicine.price) * item.quantity,
    0,
  );

  async function placeOrder() {
    if (cart.length === 0) return;

    try {
      setPlacingOrder(true);
      setError("");
      setSuccess("");

      const response = await api.post("/orders", {
        items: cart.map((item) => ({
          medicineId: item.medicine.id,
          quantity: item.quantity,
        })),
      });

      setSuccess(
        response.data.message || "Your order was placed successfully!",
      );

      setCart([]);
      setCartOpen(false);

      await loadMedicines(pagination.page);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to place order. Please try again.",
      );

      // Refresh stock after an order failure.
      await loadMedicines(pagination.page);
    } finally {
      setPlacingOrder(false);
    }
  }

  function formatPrice(price: number | string) {
    return Number(price).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  }

  return (
    <div className="patient-pharmacy">
      <div className="pharmacy-header">
        <div>
          <span className="pharmacy-eyebrow">MEDICARE PHARMACY</span>
          <h1>Medicine Store</h1>
          <p>Browse medicines and conveniently place your orders.</p>
        </div>

        <button
          className="pharmacy-cart-button"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingCart size={19} />
          My Cart
          <span>{cartCount}</span>
        </button>
      </div>

      <div className="pharmacy-search">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search medicines, categories or manufacturers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch("")}>
            <X size={17} />
          </button>
        )}
      </div>

      <div className="pharmacy-results-heading">
        <div>
          <h2>Available Medicines</h2>
          <p>{pagination.total} medicines found</p>
        </div>
        <div className="pharmacy-results-icon">
          <Pill size={22} />
        </div>
      </div>

      {error && <div className="pharmacy-message error">{error}</div>}

      {success && <div className="pharmacy-message success">{success}</div>}

      {loading ? (
        <div className="pharmacy-empty">Loading medicines...</div>
      ) : medicines.length === 0 ? (
        <div className="pharmacy-empty">
          <Package size={40} />
          <h3>No medicines found</h3>
          <p>Try another medicine name or search term.</p>
        </div>
      ) : (
        <div className="medicine-grid">
          {medicines.map((medicine) => {
            const inCart = cart.find(
              (item) => item.medicine.id === medicine.id,
            );

            const outOfStock = medicine.stock <= 0;

            return (
              <article className="medicine-card" key={medicine.id}>
                <div className="medicine-card-top">
                  <div className="medicine-image">
                    <Pill size={28} />
                  </div>

                  <span
                    className={`medicine-stock ${
                      outOfStock
                        ? "out"
                        : medicine.stock < 10
                          ? "low"
                          : "available"
                    }`}
                  >
                    {outOfStock
                      ? "Out of stock"
                      : medicine.stock < 10
                        ? "Limited stock"
                        : "In stock"}
                  </span>
                </div>

                <div className="medicine-info">
                  <span className="medicine-category">
                    {medicine.category || "General"}
                  </span>

                  <h3>{medicine.name}</h3>

                  <p className="medicine-description">
                    {medicine.description ||
                      "Quality medicine available through MediCare Pharmacy."}
                  </p>

                  <p className="medicine-manufacturer">
                    {medicine.manufacturer || "Manufacturer not specified"}
                  </p>
                </div>

                <div className="medicine-card-bottom">
                  <div>
                    <span className="medicine-price-label">Price</span>
                    <strong>{formatPrice(medicine.price)}</strong>
                  </div>

                  <button
                    className="add-medicine-button"
                    disabled={outOfStock}
                    onClick={() => addToCart(medicine)}
                  >
                    {inCart ? (
                      <>
                        <Plus size={16} /> Add more
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={16} /> Add to cart
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="pharmacy-pagination">
          <button
            disabled={pagination.page <= 1}
            onClick={() => loadMedicines(pagination.page - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => loadMedicines(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <div>
                <h2>Shopping Cart</h2>
                <p>{cartCount} items</p>
              </div>

              <button className="cart-close" onClick={() => setCartOpen(false)}>
                <X size={21} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                <ShoppingCart size={38} />
                <h3>Your cart is empty</h3>
                <p>Add medicines to start your order.</p>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.medicine.id}>
                      <div className="cart-item-info">
                        <strong>{item.medicine.name}</strong>
                        <span>{formatPrice(item.medicine.price)} each</span>
                      </div>

                      <div className="cart-item-actions">
                        <div className="quantity-control">
                          <button
                            onClick={() => updateQuantity(item.medicine.id, -1)}
                          >
                            <Minus size={13} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            disabled={item.quantity >= item.medicine.stock}
                            onClick={() => updateQuantity(item.medicine.id, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <button
                          className="remove-cart-item"
                          onClick={() => removeFromCart(item.medicine.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatPrice(cartTotal)}</strong>
                  </div>

                  <p>
                    Final order amount is calculated and validated by the
                    server.
                  </p>

                  <button
                    className="checkout-button"
                    disabled={placingOrder}
                    onClick={placeOrder}
                  >
                    {placingOrder
                      ? "Placing order..."
                      : `Place Order · ${formatPrice(cartTotal)}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

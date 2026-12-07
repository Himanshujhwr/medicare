import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  X,
  Save,
  Pill,
  FlaskConical,
  CalendarDays,
} from "lucide-react";
import api from "../../services/api";
import "./DoctorPrescriptionForm.css";

interface MedicineItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface LabTest {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  duration?: string | null;
}

interface Props {
  appointmentId: string;
  patientId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const emptyMedicine: MedicineItem = {
  medicineName: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
};

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function DoctorPrescriptionForm({
  appointmentId,
  patientId,
  onClose,
  onSuccess,
}: Props) {
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<MedicineItem[]>([{ ...emptyMedicine }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [selectedLabTest, setSelectedLabTest] = useState("");
  const [labDate, setLabDate] = useState("");
  const [loadingLabTests, setLoadingLabTests] = useState(true);
  const [orderingLabTest, setOrderingLabTest] = useState(false);
  const [labError, setLabError] = useState("");
  const [labSuccess, setLabSuccess] = useState("");

  useEffect(() => {
    async function loadLabTests() {
      try {
        setLoadingLabTests(true);
        const response = await api.get("/lab-tests");
        setLabTests(response.data.data || []);
      } catch (err: any) {
        setLabError(
          err.response?.data?.message || "Unable to load available lab tests.",
        );
      } finally {
        setLoadingLabTests(false);
      }
    }

    loadLabTests();
  }, []);

  const updateItem = (
    index: number,
    field: keyof MedicineItem,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const submitPrescription = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (diagnosis.trim().length < 2) {
      setError("Please enter a valid diagnosis.");
      return;
    }

    if (
      items.some(
        (item) =>
          !item.medicineName.trim() ||
          !item.dosage.trim() ||
          !item.frequency.trim() ||
          !item.duration.trim(),
      )
    ) {
      setError("Please complete all required medicine fields.");
      return;
    }

    try {
      setSaving(true);

      await api.post(`/prescriptions/${appointmentId}`, {
        diagnosis: diagnosis.trim(),
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          ...item,
          medicineName: item.medicineName.trim(),
          dosage: item.dosage.trim(),
          frequency: item.frequency.trim(),
          duration: item.duration.trim(),
          instructions: item.instructions.trim() || undefined,
        })),
      });

      alert("Prescription created successfully.");
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to create prescription. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const submitLabOrder = async () => {
    setLabError("");
    setLabSuccess("");

    if (!selectedLabTest) {
      setLabError("Please select a diagnostic test.");
      return;
    }

    if (!labDate) {
      setLabError("Please select a preferred date.");
      return;
    }

    if (labDate < getLocalDate()) {
      setLabError("Past dates cannot be selected.");
      return;
    }

    try {
      setOrderingLabTest(true);

      const response = await api.post("/lab-tests/doctor-order", {
        patientId,
        labTestId: selectedLabTest,
        date: labDate,
      });

      setLabSuccess(response.data.message || "Lab test ordered successfully.");
      setSelectedLabTest("");
      setLabDate("");
    } catch (err: any) {
      setLabError(
        err.response?.data?.message || "Unable to order this lab test.",
      );
    } finally {
      setOrderingLabTest(false);
    }
  };

  return (
    <div className="prescription-overlay">
      <form className="prescription-modal" onSubmit={submitPrescription}>
        <header className="prescription-modal-header">
          <div>
            <span>DOCTOR WORKSPACE</span>
            <h2>Create prescription</h2>
            <p>Appointment ID: {appointmentId}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="prescription-close"
            aria-label="Close prescription form"
          >
            <X />
          </button>
        </header>

        <div className="prescription-form-body">
          <label className="prescription-field">
            <span className="required-label">
              Diagnosis <span className="required-star">*</span>
            </span>

            <input
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Enter patient diagnosis"
              required
              minLength={2}
            />
          </label>

          <div className="prescription-medicines-heading">
            <div>
              <h3>
                <Pill size={18} />
                Medicines
              </h3>
              <p>Add the medicines prescribed to the patient.</p>
            </div>

            <button
              type="button"
              className="prescription-add"
              onClick={() =>
                setItems((current) => [...current, { ...emptyMedicine }])
              }
            >
              <Plus size={15} />
              Add medicine
            </button>
          </div>

          {items.map((item, index) => (
            <section className="prescription-medicine-card" key={index}>
              <div className="prescription-medicine-title">
                <strong>Medicine {index + 1}</strong>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setItems((current) =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                    aria-label="Remove medicine"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <label className="prescription-field">
                <span className="required-label">
                  Medicine name <span className="required-star">*</span>
                </span>

                <input
                  value={item.medicineName}
                  onChange={(e) =>
                    updateItem(index, "medicineName", e.target.value)
                  }
                  placeholder="e.g. Paracetamol 500mg"
                  required
                />
              </label>

              <div className="prescription-fields-grid">
                <label className="prescription-field">
                  <span className="required-label">
                    Dosage <span className="required-star">*</span>
                  </span>

                  <input
                    value={item.dosage}
                    onChange={(e) =>
                      updateItem(index, "dosage", e.target.value)
                    }
                    placeholder="e.g. 1 tablet"
                    required
                  />
                </label>

                <label className="prescription-field">
                  <span className="required-label">
                    Frequency <span className="required-star">*</span>
                  </span>

                  <input
                    value={item.frequency}
                    onChange={(e) =>
                      updateItem(index, "frequency", e.target.value)
                    }
                    placeholder="e.g. Twice daily"
                    required
                  />
                </label>

                <label className="prescription-field">
                  <span className="required-label">
                    Duration <span className="required-star">*</span>
                  </span>

                  <input
                    value={item.duration}
                    onChange={(e) =>
                      updateItem(index, "duration", e.target.value)
                    }
                    placeholder="e.g. 5 days"
                    required
                  />
                </label>

                <label className="prescription-field">
                  Instructions
                  <input
                    value={item.instructions}
                    onChange={(e) =>
                      updateItem(index, "instructions", e.target.value)
                    }
                    placeholder="e.g. After meals"
                  />
                </label>
              </div>
            </section>
          ))}

          <label className="prescription-field">
            Additional notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional advice or follow-up instructions..."
              rows={3}
            />
          </label>

          {/* Doctor lab test ordering */}
          <section className="prescription-medicine-card">
            <div className="prescription-medicines-heading">
              <div>
                <h3>
                  <FlaskConical size={18} />
                  Order Lab Test
                </h3>
                <p>Order a diagnostic test for this patient.</p>
              </div>
            </div>

            {loadingLabTests ? (
              <p>Loading available lab tests...</p>
            ) : (
              <>
                <label className="prescription-field">
                  Select diagnostic test
                  <select
                    value={selectedLabTest}
                    onChange={(e) => setSelectedLabTest(e.target.value)}
                  >
                    <option value="">Choose a lab test</option>
                    {labTests.map((test) => (
                      <option key={test.id} value={test.id}>
                        {test.name} — ₹{Number(test.price).toFixed(2)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="prescription-field">
                  <span>
                    <CalendarDays size={15} /> Preferred date
                  </span>
                  <input
                    type="date"
                    min={getLocalDate()}
                    value={labDate}
                    onChange={(e) => setLabDate(e.target.value)}
                  />
                </label>

                <button
                  type="button"
                  className="prescription-add"
                  onClick={submitLabOrder}
                  disabled={orderingLabTest || labTests.length === 0}
                >
                  <FlaskConical size={15} />
                  {orderingLabTest ? "Ordering..." : "Order Lab Test"}
                </button>
              </>
            )}

            {labError && <div className="prescription-error">{labError}</div>}

            {labSuccess && (
              <div className="prescription-success">{labSuccess}</div>
            )}
          </section>

          {error && <div className="prescription-error">{error}</div>}
        </div>

        <footer className="prescription-modal-footer">
          <button
            type="button"
            className="prescription-cancel"
            onClick={onClose}
            disabled={saving || orderingLabTest}
          >
            Cancel
          </button>

          <button type="submit" className="prescription-save" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save prescription"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default DoctorPrescriptionForm;

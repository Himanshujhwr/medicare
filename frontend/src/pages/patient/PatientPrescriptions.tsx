import { useEffect, useState } from "react";
import {
  FileText,
  Stethoscope,
  CalendarDays,
  Clock,
  Pill,
  ClipboardList,
} from "lucide-react";
import api from "../../services/api";
import "./PatientPrescriptions.css";

interface PrescriptionItem {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string | null;
}

interface Prescription {
  id: string;
  diagnosis: string;
  notes?: string | null;
  createdAt: string;
  doctor: {
    specialization: string;
    user: {
      name: string;
      email: string;
    };
  };
  appointment: {
    date: string;
    startTime: string;
    status: string;
  };
  items: PrescriptionItem[];
}

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPrescriptions() {
      try {
        setLoading(true);
        const response = await api.get("/prescriptions/my");
        setPrescriptions(response.data.data || []);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to load prescriptions.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadPrescriptions();
  }, []);

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="prescriptions-loading">Loading prescriptions...</div>
    );
  }

  return (
    <div className="patient-prescriptions">
      <div className="prescriptions-header">
        <div>
          <span className="prescriptions-eyebrow">YOUR MEDICAL RECORDS</span>
          <h1>My Prescriptions</h1>
          <p>View your diagnoses and medicines prescribed by your doctors.</p>
        </div>
        <div className="prescriptions-header-icon">
          <FileText size={27} />
        </div>
      </div>

      <div className="prescription-summary">
        <div className="prescription-summary-icon">
          <ClipboardList size={23} />
        </div>
        <div>
          <span>Total Prescriptions</span>
          <strong>{prescriptions.length}</strong>
        </div>
      </div>

      {error && <div className="prescriptions-error">{error}</div>}

      {prescriptions.length === 0 ? (
        <div className="prescriptions-empty">
          <FileText size={40} />
          <h3>No prescriptions yet</h3>
          <p>
            Prescriptions provided by your doctor after a consultation will
            appear here.
          </p>
        </div>
      ) : (
        <div className="prescription-list">
          {prescriptions.map((prescription) => (
            <article className="prescription-card" key={prescription.id}>
              <div className="prescription-card-header">
                <div className="prescription-doctor">
                  <div className="prescription-doctor-icon">
                    <Stethoscope size={21} />
                  </div>
                  <div>
                    <h3>{prescription.doctor.user.name}</h3>
                    <p>{prescription.doctor.specialization}</p>
                  </div>
                </div>

                <span className="prescription-date">
                  <CalendarDays size={15} />
                  {formatDate(prescription.appointment.date)}
                </span>
              </div>

              <div className="prescription-diagnosis">
                <span>DIAGNOSIS</span>
                <h3>{prescription.diagnosis}</h3>
                {prescription.notes && <p>{prescription.notes}</p>}
              </div>

              <div className="prescription-medicines-heading">
                <Pill size={17} />
                <h4>Prescribed Medicines</h4>
                <span>{prescription.items.length} items</span>
              </div>

              <div className="prescription-medicine-list">
                {prescription.items.map((item) => (
                  <div className="prescription-medicine" key={item.id}>
                    <div className="medicine-name">
                      <Pill size={17} />
                      <strong>{item.medicineName}</strong>
                    </div>

                    <div className="medicine-details">
                      <div>
                        <span>Dosage</span>
                        <strong>{item.dosage}</strong>
                      </div>
                      <div>
                        <span>Frequency</span>
                        <strong>{item.frequency}</strong>
                      </div>
                      <div>
                        <span>Duration</span>
                        <strong>{item.duration}</strong>
                      </div>
                    </div>

                    {item.instructions && (
                      <p className="medicine-instructions">
                        <strong>Instructions:</strong> {item.instructions}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="prescription-footer">
                <Clock size={15} />
                Consultation time: {prescription.appointment.startTime}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

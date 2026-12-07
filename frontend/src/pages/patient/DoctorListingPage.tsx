import { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  Clock3,
  Search,
  SlidersHorizontal,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { getDoctors, type Doctor } from "../../services/doctor.service";
import "./DoctorListingPage.css";

type SortOption = "experience" | "fee-low" | "fee-high" | "name";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function DoctorListingPage() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [sort, setSort] = useState<SortOption>("experience");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getDoctors({
          search: search.trim() || undefined,
          specialization: specialization || undefined,
          page,
          limit: 10,
        });

        if (!active) return;

        setDoctors(result.data);
        setTotalDoctors(result.pagination.total);
        setTotalPages(Math.max(1, result.pagination.totalPages));
      } catch (err: any) {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            "Unable to load doctors. Please try again.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, specialization, page]);

  const specializations = useMemo(
    () => [...new Set(doctors.map((doctor) => doctor.specialization))].sort(),
    [doctors],
  );

  const sortedDoctors = useMemo(() => {
    const list = [...doctors];

    switch (sort) {
      case "fee-low":
        return list.sort(
          (a, b) => Number(a.consultationFee) - Number(b.consultationFee),
        );
      case "fee-high":
        return list.sort(
          (a, b) => Number(b.consultationFee) - Number(a.consultationFee),
        );
      case "name":
        return list.sort((a, b) => a.user.name.localeCompare(b.user.name));
      case "experience":
      default:
        return list.sort((a, b) => b.experience - a.experience);
    }
  }, [doctors, sort]);

  const clearFilters = () => {
    setSearch("");
    setSpecialization("");
    setSort("experience");
    setPage(1);
  };

  return (
    <div className="doctor-page">
      <header className="doctor-page-header">
        <button
          className="doctor-back-button"
          onClick={() => navigate("/patient")}
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>
        <div className="doctor-page-brand">
          <div className="doctor-brand-mark">
            <Stethoscope size={20} />
          </div>
          <span>MediCare</span>
        </div>
      </header>

      <main className="doctor-page-content">
        <section className="doctor-intro">
          <div className="doctor-eyebrow">FIND THE RIGHT CARE</div>
          <h1>
            Find your doctor<span>.</span>
          </h1>
          <p>
            Connect with experienced healthcare professionals and take the next
            step towards better health.
          </p>
        </section>

        <section className="doctor-search-panel">
          <div className="doctor-search-box">
            <Search size={20} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search doctor by name..."
              aria-label="Search doctors by name"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </div>

          <div className="doctor-filter-row">
            <div className="doctor-filter-label">
              <SlidersHorizontal size={16} />
              <span>Specialization</span>
            </div>
            <select
              value={specialization}
              onChange={(event) => {
                setSpecialization(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by specialization"
            >
              <option value="">All specializations</option>
              {specializations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <div className="doctor-sort-control">
              <ArrowUpDown size={15} />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                aria-label="Sort doctors"
              >
                <option value="experience">Most experienced</option>
                <option value="fee-low">Fee: Low to high</option>
                <option value="fee-high">Fee: High to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            {(search || specialization || sort !== "experience") && (
              <button className="doctor-clear-button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </section>

        <section className="doctor-results-heading">
          <div>
            <h2>Available specialists</h2>
            <p>
              {loading
                ? "Finding doctors for you..."
                : `${totalDoctors} doctor${totalDoctors === 1 ? "" : "s"} found`}
            </p>
          </div>
          <span className="doctor-results-count">
            Page {page} of {totalPages}
          </span>
        </section>

        {error && (
          <div className="doctor-error">
            {error}
            <button onClick={() => setPage(1)}>Try again</button>
          </div>
        )}

        {loading ? (
          <div className="doctor-grid">
            {Array.from({ length: 6 }).map((_, index) => (
              <div className="doctor-card doctor-card-loading" key={index}>
                <div className="doctor-loading-avatar" />
                <div className="doctor-loading-line" />
                <div className="doctor-loading-line short" />
                <div className="doctor-loading-line" />
              </div>
            ))}
          </div>
        ) : !error && sortedDoctors.length === 0 ? (
          <div className="doctor-empty">
            <div>
              <UserRound size={30} />
            </div>
            <h3>No doctors found</h3>
            <p>Try another name or remove the specialization filter.</p>
            <button onClick={clearFilters}>Clear all filters</button>
          </div>
        ) : (
          <div className="doctor-grid">
            {sortedDoctors.map((doctor) => (
              <article className="doctor-card" key={doctor.id}>
                <div className="doctor-card-top">
                  <div className="doctor-avatar">
                    {initials(doctor.user.name)}
                  </div>
                  <span className="doctor-available">
                    <i /> Available
                  </span>
                </div>

                <div className="doctor-card-info">
                  <h3>{doctor.user.name}</h3>
                  <span className="doctor-specialization">
                    {doctor.specialization}
                  </span>
                  <p className="doctor-qualification">{doctor.qualification}</p>
                </div>

                <div className="doctor-meta">
                  <div>
                    <span className="doctor-meta-label">Experience</span>
                    <strong>{doctor.experience} years</strong>
                  </div>
                  <div>
                    <span className="doctor-meta-label">Consultation</span>
                    <strong>
                      ₹{Number(doctor.consultationFee).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>

                <div className="doctor-timing">
                  <Clock3 size={15} />
                  <span>
                    {doctor.availableFrom} – {doctor.availableTo}
                  </span>
                  <span className="doctor-slot-duration">
                    {doctor.slotDuration} min slots
                  </span>
                </div>

                <div className="doctor-card-actions">
                  <button
                    className="doctor-profile-button"
                    onClick={() => navigate(`/doctors/${doctor.id}`)}
                  >
                    View profile
                  </button>
                  <button
                    className="doctor-book-button"
                    onClick={() => navigate(`/doctors/${doctor.id}?book=true`)}
                  >
                    <CalendarDays size={16} />
                    Book now
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="doctor-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              <ArrowLeft size={16} /> Previous
            </button>
            <span>
              Page <strong>{page}</strong> of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next <ArrowRight size={16} />
            </button>
          </div>
        )}

        <footer className="doctor-page-footer">
          <span>© {new Date().getFullYear()} MediCare</span>
          <span>Better care starts with the right doctor.</span>
        </footer>
      </main>
    </div>
  );
}

export default DoctorListingPage;

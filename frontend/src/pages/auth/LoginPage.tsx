import { useState, type FormEvent } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../services/auth.service";

const roles: { label: string; value: UserRole }[] = [
  { label: "Patient", value: "PATIENT" },
  { label: "Doctor", value: "DOCTOR" },
  { label: "Admin", value: "ADMIN" },
  { label: "Pharmacist", value: "PHARMACIST" },
];

const dashboardPaths: Record<UserRole, string> = {
  PATIENT: "/patient",
  DOCTOR: "/doctor",
  ADMIN: "/admin",
  PHARMACIST: "/pharmacist",
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, logout, isAuthenticated, user } = useAuth();

  const [role, setRole] = useState<UserRole>("PATIENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={dashboardPaths[user.role]} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInfo("");
    setIsSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);

      if (loggedInUser.role !== role) {
        logout();
        setError(
          `This account belongs to the ${loggedInUser.role.toLowerCase()} role. Please select the correct role.`,
        );
        return;
      }

      navigate(dashboardPaths[loggedInUser.role], { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          typeof message === "string"
            ? message
            : "Unable to sign in. Please check your details and try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    setError("");
    setInfo("Google sign-in will be available soon.");
  }

  return (
    <main className="min-h-screen bg-[#f4f8f7] p-4 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <section className="flex flex-col justify-between bg-[#087f73] p-8 text-white md:p-12">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/15 p-3">
                <HeartPulse size={28} />
              </div>
              <span className="text-2xl font-bold">MediCare</span>
            </div>

            <div className="mt-20">
              <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
                Smart Healthcare Management
              </span>

              <h1 className="mt-8 max-w-md text-4xl font-bold leading-tight md:text-5xl">
                Your health, our priority.
              </h1>

              <p className="mt-6 max-w-md leading-7 text-teal-50">
                Manage appointments, connect with doctors, access prescriptions
                and take control of your healthcare journey.
              </p>
            </div>
          </div>

          <div className="mt-16 flex items-center gap-3 text-sm text-teal-50">
            <ShieldCheck size={20} />
            Secure and reliable healthcare management
          </div>
        </section>

        <section className="flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <div className="mb-5 inline-flex rounded-xl bg-teal-50 p-3 text-[#087f73]">
                <Stethoscope size={26} />
              </div>

              <h2 className="text-3xl font-bold text-slate-800">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Sign in to your MediCare account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="role"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Select your role
                </label>

                <select
                  id="role"
                  value={role}
                  onChange={(event) => {
                    setRole(event.target.value as UserRole);
                    setError("");
                    setInfo("");
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#087f73] focus:ring-2 focus:ring-teal-50"
                >
                  {roles.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-[#087f73]">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    className="w-full border-0 bg-transparent px-3 py-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="flex items-center rounded-lg border border-slate-200 px-3 focus-within:border-[#087f73]">
                  <LockKeyhole size={18} className="text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="w-full border-0 bg-transparent px-3 py-3 outline-none"
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              {info && (
                <p
                  role="status"
                  className="rounded-lg bg-teal-50 p-3 text-sm text-[#087f73]"
                >
                  {info}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#087f73] py-3.5 font-semibold text-white transition hover:bg-[#066b61] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
                {!isSubmitting && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <span className="text-xl font-bold text-[#4285F4]">G</span>
              Continue with Google
            </button>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Activity size={15} />
              MediCare Healthcare Management System
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

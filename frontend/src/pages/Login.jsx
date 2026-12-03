import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api.js";
import { useAuth } from "../AuthContext.jsx";

export default function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      login(data.token);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" to="/login">
          <span className="brand-mark">C</span><span>CampusDesk</span>
        </Link>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to your workspace</h1>
        <p className="auth-subtitle">Manage your student records with ease.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field"><span>Email address</span>
            <input type="email" autoComplete="email" required maxLength={254}
              placeholder="you@college.edu" value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="field"><span>Password</span>
            <input type="password" autoComplete="current-password" required
              placeholder="Enter your password" value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          <button className="button button-primary button-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">New to CampusDesk? <Link to="/register">Create an account</Link></p>
      </section>
      <div className="auth-decoration"><span>01</span><p>One place for every<br />student record.</p></div>
    </main>
  );
}

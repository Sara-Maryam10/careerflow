import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { login } from "../services/authService";

export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={23} />
          </div>
          <span>CareerFlow</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">YOUR CAREER, ORGANIZED</span>
          <h1>Every application.<br />One clear direction.</h1>
          <p>
            Take control of your job search. Track applications, prepare
            for interviews and move closer to your next opportunity.
          </p>
          <div className="visual-stat">
            <div className="stat-avatars">
              <span>A</span><span>M</span><span>S</span>
            </div>
            <span>Build momentum in your job search.</span>
          </div>
        </div>

        <div className="visual-footer">
          CareerFlow · Your career command center
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-container">
          <div className="mobile-brand">
            <BriefcaseBusiness size={23} /> CareerFlow
          </div>

          <span className="form-eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="form-subtitle">
            Continue managing your career journey.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Email address</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>
            <div className="input-wrapper">
              <LockKeyhole size={18} />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>

            {error && <p className="form-message">{error}</p>}
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>
        </div>

        <span className="copyright">
          © 2026 CareerFlow. All rights reserved.
        </span>
      </section>
    </main>
  );
}
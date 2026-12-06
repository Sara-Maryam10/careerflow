
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, ArrowRight, Mail, Lock, User } from "lucide-react";
import { register } from "../services/authService";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(form);
      navigate("/login", {
        state: { message: "Account created successfully. Please log in." },
      });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <BriefcaseBusiness size={25} />
          </div>
          <span>CareerFlow</span>
        </div>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">YOUR CAREER, ORGANIZED</span>
          <h1>
            Every application.
            <br />
            One clear direction.
          </h1>
          <p>
            Take control of your job search. Track applications, prepare
            for interviews and move closer to your next opportunity.
          </p>

          <div className="auth-brand-footer">
            <div className="auth-avatar-stack">
              <span>A</span>
              <span>M</span>
              <span>S</span>
            </div>
            <span>Build momentum in your job search.</span>
          </div>
        </div>

        <div className="auth-brand-bottom">
          CareerFlow · Your career command center
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <span className="auth-eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Start organizing your career journey today.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="name">Full name</label>
              <div className="auth-input-wrap">
                <User size={19} />
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <div className="auth-input-wrap">
                <Mail size={19} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-input-wrap">
                <Lock size={19} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <div className="auth-copyright">
          © 2026 CareerFlow. All rights reserved.
        </div>
      </section>
    </div>
  );
}

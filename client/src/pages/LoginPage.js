import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../api";
import { FaRedditAlien } from "react-icons/fa";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "Enter a valid email address.";
    }
    if (!password) {
      errs.password = "Password is required.";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await loginUser(email.trim(), password);
      login(res.data);
      navigate("/");
    } catch (err) {
      setServerError(
        err.response?.data?.error || "Login failed. Check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "420px", margin: "40px auto", padding: "0 16px" }}>
      <div className="create-post-card" style={{ padding: "32px 24px", textAlign: "center" }}>
        <div
          className="reddit-logo-icon"
          style={{ margin: "0 auto 12px", width: "48px", height: "48px", fontSize: "24px" }}
        >
          <FaRedditAlien />
        </div>
        <h1 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "4px" }}>
          Log in to Student Reddit
        </h1>
        <p style={{ fontSize: "12px", color: "var(--reddit-meta)", marginBottom: "24px" }}>
          By continuing, you agree to our Student Forum Honor Code.
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ textAlign: "left" }}>
          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="login-email" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input-styled"
              placeholder="you@student.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="field-error-msg">{errors.email}</p>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="login-password" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input-styled"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && <p className="field-error-msg">{errors.password}</p>}
          </div>

          {serverError && <p className="field-error-msg" style={{ marginBottom: "14px" }}>{serverError}</p>}

          <button
            type="submit"
            className="btn-sidebar-primary"
            style={{ width: "100%", padding: "10px", fontSize: "15px", marginTop: "12px" }}
            disabled={submitting}
          >
            {submitting ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p style={{ marginTop: "24px", fontSize: "13px", color: "var(--reddit-meta)" }}>
          New to Student Reddit?{" "}
          <Link to="/register" style={{ color: "var(--reddit-orange)", fontWeight: 700 }}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;

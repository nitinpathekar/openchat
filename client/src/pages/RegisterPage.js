import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { registerUser } from "../api";
import { FaRedditAlien } from "react-icons/fa";

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!username.trim()) {
      errs.username = "Username is required.";
    } else if (username.includes(" ")) {
      errs.username = "Username must not contain spaces.";
    } else if (username.length < 6 || username.length > 30) {
      errs.username = "Username must be between 6 and 30 characters.";
    }

    if (!email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "Enter a valid email address.";
    }

    if (!password) {
      errs.password = "Password is required.";
    } else if (password.length < 8) {
      errs.password = "Password must be at least 8 characters.";
    }

    if (!confirmPassword) {
      errs.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match.";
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
      const res = await registerUser(username.trim(), email.trim(), password);
      login(res.data);
      navigate("/");
    } catch (err) {
      setServerError(
        err.response?.data?.error || "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "440px", margin: "36px auto", padding: "0 16px" }}>
      <div className="create-post-card" style={{ padding: "32px 24px", textAlign: "center" }}>
        <div
          className="reddit-logo-icon"
          style={{ margin: "0 auto 12px", width: "48px", height: "48px", fontSize: "24px" }}
        >
          <FaRedditAlien />
        </div>
        <h1 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "4px" }}>
          Join Student Reddit
        </h1>
        <p style={{ fontSize: "12px", color: "var(--reddit-meta)", marginBottom: "20px" }}>
          Create an account to ask questions, vote, and build your student karma.
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ textAlign: "left" }}>
          {/* Username */}
          <div style={{ marginBottom: "14px" }}>
            <label htmlFor="reg-username" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              className="form-input-styled"
              placeholder="e.g. cs_student99 (6–30 chars)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={6}
              maxLength={30}
            />
            {errors.username && <p className="field-error-msg">{errors.username}</p>}
          </div>

          {/* Email */}
          <div style={{ marginBottom: "14px" }}>
            <label htmlFor="reg-email" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              className="form-input-styled"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="field-error-msg">{errors.email}</p>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "14px" }}>
            <label htmlFor="reg-password" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              className="form-input-styled"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errors.password && <p className="field-error-msg">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: "14px" }}>
            <label htmlFor="reg-confirm-password" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "4px" }}>
              Confirm Password
            </label>
            <input
              id="reg-confirm-password"
              type="password"
              className="form-input-styled"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {errors.confirmPassword && (
              <p className="field-error-msg">{errors.confirmPassword}</p>
            )}
          </div>

          {serverError && <p className="field-error-msg" style={{ marginBottom: "14px" }}>{serverError}</p>}

          <button
            type="submit"
            className="btn-sidebar-primary"
            style={{ width: "100%", padding: "10px", fontSize: "15px", marginTop: "8px" }}
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p style={{ marginTop: "24px", fontSize: "13px", color: "var(--reddit-meta)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--reddit-orange)", fontWeight: 700 }}>
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;

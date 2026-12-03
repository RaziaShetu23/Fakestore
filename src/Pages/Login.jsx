
import React, { useState } from "react";
import { loginUser } from "../Services/AuthApi";
import { saveAuthData } from "../Services/AuthUtils";
import "./Login.css";

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState("mor_2314");
  const [password, setPassword] = useState("83r5^_");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await loginUser(username, password);

      if (data?.token) {
        saveAuthData(data.token);
        onLoginSuccess(data.token);
      } else {
        setError("Login failed. No authentication token received.");
      }
    } catch (err) {
      console.error("Login Error:", err);

      setError(
        err?.response?.data?.message ||
        "Invalid username or password! Please check and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="colorful-login-wrapper">

      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>
      <div className="bg-shape shape-3"></div>

      <div className="colorful-login-container">

        {/* LEFT BANNER */}
        <div className="colorful-left-banner">

          <div className="glass-badge">
            ✨ FakeStore Pro Dashboard
          </div>

          <h1>
            Elevate Your{" "}
            <span className="highlight-text">
              E-Commerce
            </span>{" "}
            Experience.
          </h1>

          <p>
            Manage products, inspect customer carts, and monitor
            registered users with a fast, secure, and modern interface.
          </p>

          <div className="stats-cards">

            <div className="mini-stat">
              <span className="stat-icon">🚀</span>

              <div>
                <strong>Fast Axios API</strong>
                <small>Real-time data sync</small>
              </div>
            </div>

            <div className="mini-stat">
              <span className="stat-icon">🔐</span>

              <div>
                <strong>JWT Protected</strong>
                <small>Decoded local session</small>
              </div>
            </div>

          </div>
        </div>

        {/* LOGIN FORM */}
        <div className="colorful-form-section">

          <div className="form-top-accent"></div>

          <div className="form-header">
            <h2>Welcome Back! 👋</h2>
            <p>
              Sign in with your account credentials to continue
            </p>
          </div>

          {error && (
            <div className="colorful-error" role="alert">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* USERNAME */}
            <div className="input-block">

              <label htmlFor="username">
                Username
              </label>

              <div className="input-field-wrap">

                <span className="input-emoji">👤</span>

                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />

              </div>
            </div>

            {/* PASSWORD */}
            <div className="input-block">

              <label htmlFor="password">
                Password
              </label>

              <div className="input-field-wrap">

                <span className="input-emoji">🔑</span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="show-hide-btn"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>

            {/* TEST ACCOUNT */}
            <div className="test-account-note">
              <span>
                💡 Test credentials are pre-filled for quick access
              </span>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="vibrant-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In Now 🚀"}
            </button>

          </form>

        </div>

      </div>
    </div>
  );
};

export default Login;

import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get("type") === "company" ? "company" : "user";
  const [loginType, setLoginType] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login, logout, loading } = useAuth();
  const navigate = useNavigate();

  const selectLoginType = (type) => {
    setLoginType(type);
    setError("");
    setSearchParams({ type });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login(email, password);

      // Admins are allowed to sign in through the normal login form.
      if (user.role === "admin") {
        navigate("/admin/dashboard");
        return;
      }

      // Prevent a company account from entering the job-seeker area and vice versa.
      if (loginType === "company" && user.role !== "company") {
        logout();
        setError("This is a Job Seeker account. Please choose 'Login as Job Seeker'.");
        return;
      }

      if (loginType === "user" && user.role === "company") {
        logout();
        setError("This is a Company account. Please choose 'Login as Company'.");
        return;
      }

      if (user.role === "company") navigate("/company/dashboard");
      else navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your email and password.");
    }
  };

  return (
    <div className="login-page container py-5">
      <div className="login-glass-card">
        <div className="text-center mb-4">
          <div className="login-brand-icon">💼</div>
          <h2 className="login-title">Login to JobPortal</h2>
          <p className="login-subtitle">Choose how you want to sign in.</p>
        </div>

        <div className="login-type-grid" role="tablist" aria-label="Login type">
          <button
            type="button"
            className={`login-type-card ${loginType === "user" ? "active" : ""}`}
            onClick={() => selectLoginType("user")}
            role="tab"
            aria-selected={loginType === "user"}
          >
            <span className="login-type-icon">👤</span>
            <span>
              <strong>Login as Job Seeker</strong>
              <small>Find jobs & apply</small>
            </span>
            <span className="login-type-check">{loginType === "user" ? "✓" : ""}</span>
          </button>

          <button
            type="button"
            className={`login-type-card ${loginType === "company" ? "active" : ""}`}
            onClick={() => selectLoginType("company")}
            role="tab"
            aria-selected={loginType === "company"}
          >
            <span className="login-type-icon">🏢</span>
            <span>
              <strong>Login as Company</strong>
              <small>Post jobs & manage applicants</small>
            </span>
            <span className="login-type-check">{loginType === "company" ? "✓" : ""}</span>
          </button>
        </div>

        <div className="login-selected-label">
          {loginType === "company" ? "Company Login" : "Job Seeker Login"}
        </div>

        {error && <div className="alert alert-danger py-2 login-alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={loginType === "company" ? "company@example.com" : "you@example.com"}
              autoComplete="email"
              required
            />
          </div>

          <div className="mb-2">
            <label className="form-label">Password</label>
            <div className="password-wrap">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control login-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="text-end mb-3">
            <span className="login-muted-link">Forgot Password?</span>
          </div>

          <button type="submit" className="btn btn-brand w-100 login-submit" disabled={loading}>
            {loading ? "Logging in..." : `Login as ${loginType === "company" ? "Company" : "Job Seeker"}`}
          </button>
        </form>

        <div className="login-divider"><span>New to JobPortal?</span></div>

        <div className="login-register-grid">
          <Link to="/register" className="login-secondary-link">Create Job Seeker Account</Link>
          <Link to="/register?type=company" className="login-secondary-link">Register Your Company</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;

import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Register = () => {
  const [searchParams] = useSearchParams();
  const [accountType, setAccountType] = useState(
    searchParams.get("type") === "company" ? "company" : "user"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLocation, setCompanyLocation] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companyDescription, setCompanyDescription] = useState("");
  const [error, setError] = useState("");
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const isCompany = accountType === "company";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { name, email, password, phone };
      if (isCompany) {
        Object.assign(payload, {
          accountType: "company",
          companyName,
          companyLocation,
          companyWebsite,
          companyDescription,
        });
      }
      await register(payload);
      navigate(isCompany ? "/company/dashboard" : "/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "460px" }}>
      <div className="bg-white p-4 rounded-3 shadow-sm">
        <h4 className="mb-3 text-center">Create an Account</h4>

        <div className="btn-group w-100 mb-4" role="group" aria-label="Account type">
          <button
            type="button"
            className={`btn ${!isCompany ? "btn-brand" : "btn-outline-secondary"}`}
            onClick={() => setAccountType("user")}
          >
            Job Seeker
          </button>
          <button
            type="button"
            className={`btn ${isCompany ? "btn-brand" : "btn-outline-secondary"}`}
            onClick={() => setAccountType("company")}
          >
            Company
          </button>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          {isCompany && (
            <>
              <div className="mb-3">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                />
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-control"
                    value={companyLocation}
                    onChange={(e) => setCompanyLocation(e.target.value)}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Website</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">About the Company</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={companyDescription}
                  onChange={(e) => setCompanyDescription(e.target.value)}
                />
              </div>
              <hr />
            </>
          )}

          <div className="mb-3">
            <label className="form-label">{isCompany ? "Contact Person Name" : "Full Name"}</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">{isCompany ? "Work Email" : "Email"}</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Mobile Number</label>
            <input
              type="tel"
              className="form-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\- ]/g, ""))}
              placeholder="10-digit mobile number"
              pattern="[0-9+\- ]{10,15}"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <button type="submit" className="btn btn-brand w-100" disabled={loading}>
            {loading
              ? "Creating account..."
              : isCompany
              ? "Register Company"
              : "Register"}
          </button>
        </form>
        <p className="text-center small mt-3">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

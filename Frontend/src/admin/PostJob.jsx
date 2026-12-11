import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];
const experiences = ["Fresher", "1-3 years", "3-5 years", "5+ years"];

const PostJob = () => {
  const { isCompany } = useAuth();
  // Company accounts always post under their own company (the server enforces this)
  const base = isCompany ? "/company" : "/admin";
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    company: "",
    location: "",
    jobType: "Full-time",
    category: "",
    experience: "Fresher",
    salaryMin: "",
    salaryMax: "",
  });

  useEffect(() => {
    if (isCompany) return;
    const fetchCompanies = async () => {
      try {
        const { data } = await api.get("/companies");
        setCompanies(data);
        if (data.length > 0) setForm((f) => ({ ...f, company: data[0]._id }));
      } catch (err) {
        console.error(err);
      }
    };
    fetchCompanies();
  }, [isCompany]);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/jobs", form);
      navigate(`${base}/jobs`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post job");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "700px" }}>
      <h4 className="mb-4">Post a New Job</h4>
      <div className="bg-white p-4 rounded-3 shadow-sm">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        {!isCompany && companies.length === 0 && (
          <div className="alert alert-warning py-2">
            You need to add a company before posting a job.
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Job Title</label>
            <input
              type="text"
              className="form-control"
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              required
            />
          </div>

          {!isCompany && (
            <div className="mb-3">
              <label className="form-label">Company</label>
              <select
                className="form-select"
                value={form.company}
                onChange={(e) => handleChange("company", e.target.value)}
                required
              >
                <option value="">Select a company</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                value={form.location}
                onChange={(e) => handleChange("location", e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Category</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. IT, Sales"
                value={form.category}
                onChange={(e) => handleChange("category", e.target.value)}
              />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Job Type</label>
              <select
                className="form-select"
                value={form.jobType}
                onChange={(e) => handleChange("jobType", e.target.value)}
              >
                {jobTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Experience</label>
              <select
                className="form-select"
                value={form.experience}
                onChange={(e) => handleChange("experience", e.target.value)}
              >
                {experiences.map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Min Salary (₹)</label>
              <input
                type="number"
                className="form-control"
                value={form.salaryMin}
                onChange={(e) => handleChange("salaryMin", e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Max Salary (₹)</label>
              <input
                type="number"
                className="form-control"
                value={form.salaryMax}
                onChange={(e) => handleChange("salaryMax", e.target.value)}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Job Description</label>
            <textarea
              className="form-control"
              rows="4"
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Requirements</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.requirements}
              onChange={(e) => handleChange("requirements", e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-brand w-100"
            disabled={saving || (!isCompany && companies.length === 0)}
          >
            {saving ? "Posting..." : "Post Job"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostJob;

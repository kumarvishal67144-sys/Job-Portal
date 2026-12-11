import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const CreateCompany = () => {
  const [form, setForm] = useState({ name: "", description: "", location: "", website: "" });
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      if (logo) formData.append("logo", logo);

      await api.post("/companies", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/admin/companies");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create company");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "600px" }}>
      <h4 className="mb-4">Add New Company</h4>
      <div className="bg-white p-4 rounded-3 shadow-sm">
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Company Name</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-control"
              value={form.location}
              onChange={(e) => handleChange("location", e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Website</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://..."
              value={form.website}
              onChange={(e) => handleChange("website", e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Company Logo</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(e) => setLogo(e.target.files[0])}
            />
          </div>
          <button type="submit" className="btn btn-brand w-100" disabled={saving}>
            {saving ? "Saving..." : "Create Company"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCompany;

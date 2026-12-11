import React from "react";

const jobTypes = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];
const experiences = ["Fresher", "1-3 years", "3-5 years", "5+ years"];

const JobFilter = ({ filters, onChange }) => {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="bg-white p-3 rounded-3 shadow-sm">
      <h6 className="mb-3">Filter Jobs</h6>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Job Type</label>
        <select
          className="form-select form-select-sm"
          value={filters.jobType || ""}
          onChange={(e) => handleChange("jobType", e.target.value)}
        >
          <option value="">All Types</option>
          {jobTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold">Experience</label>
        <select
          className="form-select form-select-sm"
          value={filters.experience || ""}
          onChange={(e) => handleChange("experience", e.target.value)}
        >
          <option value="">Any Experience</option>
          {experiences.map((exp) => (
            <option key={exp} value={exp}>
              {exp}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-2">
        <label className="form-label small fw-semibold">Category</label>
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="e.g. IT, Marketing"
          value={filters.category || ""}
          onChange={(e) => handleChange("category", e.target.value)}
        />
      </div>

      <button
        className="btn btn-outline-secondary btn-sm w-100 mt-2"
        onClick={() => onChange({})}
      >
        Clear Filters
      </button>
    </div>
  );
};

export default JobFilter;

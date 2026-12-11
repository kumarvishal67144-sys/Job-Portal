import React from "react";
import { Link } from "react-router-dom";

const fallbackLogo = "https://via.placeholder.com/48?text=Co";

const JobCard = ({ job, onSaveToggle, isSaved }) => {
  return (
    <div className="card job-card h-100 p-3">
      <div className="d-flex align-items-start justify-content-between">
        <div className="d-flex align-items-center mb-2">
          <img
            src={job.company?.logo ? `${job.company.logo}` : fallbackLogo}
            alt={job.company?.name || "Company"}
            className="company-logo me-3"
          />
          <div>
            <h5 className="mb-0">{job.title}</h5>
            <small className="text-muted">{job.company?.name || "Unknown Company"}</small>
          </div>
        </div>
        {onSaveToggle && (
          <button
            className={`btn btn-sm ${isSaved ? "btn-warning" : "btn-outline-secondary"}`}
            onClick={() => onSaveToggle(job._id)}
            title={isSaved ? "Unsave job" : "Save job"}
          >
            {isSaved ? "★" : "☆"}
          </button>
        )}
      </div>

      <div className="mb-2">
        <span className="badge bg-light text-dark border me-2">{job.jobType}</span>
        <span className="badge bg-light text-dark border me-2">{job.location}</span>
        <span className="badge bg-light text-dark border">{job.experience}</span>
      </div>

      <p className="text-muted small mb-3" style={{ minHeight: "40px" }}>
        {job.description?.slice(0, 100)}
        {job.description?.length > 100 ? "..." : ""}
      </p>

      <div className="mt-auto d-flex justify-content-between align-items-center">
        <span className="fw-semibold">
          {job.salaryMin || job.salaryMax
            ? `₹${job.salaryMin || 0} - ₹${job.salaryMax || 0}`
            : "Salary not disclosed"}
        </span>
        <Link to={`/jobs/${job._id}`} className="btn btn-brand btn-sm">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const Jobs = () => {
  const { isCompany } = useAuth();
  const base = isCompany ? "/company" : "/admin";
  const [jobs, setJobs] = useState([]);

  const fetchJobs = async () => {
    try {
      // Companies only see their own jobs; admins see everything
      const { data } = await api.get(isCompany ? "/jobs/mine" : "/jobs/admin/all");
      setJobs(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Closing a job hides it from the public listing; reopening publishes it again
  const handleToggleActive = async (job) => {
    try {
      const { data } = await api.put(`/jobs/${job._id}`, { isActive: !job.isActive });
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? { ...j, isActive: data.isActive } : j))
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update job");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job posting?")) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete job");
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">{isCompany ? "My Jobs" : "Manage Jobs"}</h4>
        <Link to={`${base}/post-job`} className="btn btn-brand btn-sm">
          + Post New Job
        </Link>
      </div>

      <div className="table-responsive bg-white rounded-3 shadow-sm">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              <th>Title</th>
              <th>Company</th>
              <th>Location</th>
              <th>Type</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td>{job.title}</td>
                <td>{job.company?.name}</td>
                <td>{job.location}</td>
                <td>{job.jobType}</td>
                <td>
                  <span className={`badge bg-${job.isActive ? "success" : "secondary"}`}>
                    {job.isActive ? "Active" : "Closed"}
                  </span>
                </td>
                <td className="d-flex gap-2">
                  <Link to={`${base}/applicants/${job._id}`} className="btn btn-sm btn-outline-primary">
                    Applicants
                  </Link>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => handleToggleActive(job)}
                  >
                    {job.isActive ? "Close" : "Reopen"}
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {jobs.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-muted py-4">
                  No jobs posted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Jobs;

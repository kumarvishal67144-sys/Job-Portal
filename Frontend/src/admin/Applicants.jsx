import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const Applicants = () => {
  const { jobId } = useParams();
  const { isCompany } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplicants = async () => {
    try {
      const { data } = await api.get(`/applications/job/${jobId}`);
      setApplications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const handleStatusChange = async (id, status) => {
    const action = status === "Accepted" ? "accept" : "reject";
    if (!window.confirm(`Are you sure you want to ${action} this application?`)) return;
    try {
      await api.put(`/applications/${id}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="container py-4">
      <Link to={isCompany ? "/company/jobs" : "/admin/jobs"} className="small text-decoration-none">
        ← Back to jobs
      </Link>
      <h4 className="mb-1 mt-2">Applicants</h4>
      <p className="text-muted small mb-4">Review applications and accept or reject candidates.</p>
      {loading && <p className="text-muted">Loading...</p>}
      {!loading && applications.length === 0 && (
        <p className="text-muted">No applications received for this job yet.</p>
      )}

      <div className="table-responsive bg-white rounded-3 shadow-sm">
        {applications.length > 0 && (
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Resume</th>
                <th>Applied On</th>
                <th>Cover Letter</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>{app.applicant?.name}</td>
                  <td>{app.applicant?.email}</td>
                  <td>{app.applicant?.phone || "-"}</td>
                  <td>
                    <a href={app.resume} target="_blank" rel="noopener noreferrer">
                      View Resume
                    </a>
                  </td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td style={{ maxWidth: 260 }}>
                    {app.coverLetter ? (
                      <span title={app.coverLetter}>{app.coverLetter.length > 90 ? `${app.coverLetter.slice(0, 90)}...` : app.coverLetter}</span>
                    ) : <span className="text-muted">Not provided</span>}
                  </td>
                  <td>
                    {app.status === "Accepted" ? (
                      <span className="badge bg-success fs-6 fw-normal">✓ Accepted</span>
                    ) : app.status === "Rejected" ? (
                      <span className="badge bg-danger fs-6 fw-normal">✕ Rejected</span>
                    ) : (
                      <div className="d-flex gap-2" style={{ minWidth: 170 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => handleStatusChange(app._id, "Accepted")}
                        >
                          ✓ Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleStatusChange(app._id, "Rejected")}
                        >
                          ✕ Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Applicants;

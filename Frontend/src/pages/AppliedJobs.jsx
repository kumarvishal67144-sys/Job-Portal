import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

const statusColors = {
  Applied: "secondary",
  Shortlisted: "info",
  Accepted: "success",
  Rejected: "danger",
  Hired: "success",
};

const AppliedJobs = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await api.get("/applications/my");
        setApplications(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="container py-4">
      <h4 className="mb-4">My Applied Jobs</h4>
      {loading && <p className="text-muted">Loading...</p>}
      {!loading && applications.length === 0 && (
        <p className="text-muted">You haven't applied to any jobs yet.</p>
      )}
      <div className="table-responsive bg-white rounded-3 shadow-sm">
        {applications.length > 0 && (
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Applied On</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>{app.job?.title}</td>
                  <td>{app.job?.company?.name}</td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge bg-${statusColors[app.status] || "secondary"}`}>
                      {app.status}
                    </span>
                    {app.status === "Accepted" && <div className="small text-success mt-1 fw-semibold">Company accepted your application.</div>}
                    {app.status === "Rejected" && <div className="small text-danger mt-1">Company rejected this application.</div>}
                  </td>
                  <td>
                    <Link to={`/jobs/${app.job?._id}`} className="btn btn-sm btn-outline-primary">
                      View Job
                    </Link>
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

export default AppliedJobs;

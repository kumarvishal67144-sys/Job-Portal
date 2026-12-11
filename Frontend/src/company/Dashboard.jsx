import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [companyName, setCompanyName] = useState("");
  const [stats, setStats] = useState({ total: 0, active: 0, closed: 0, applications: 0, pending: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsRes, companyRes] = await Promise.all([
          api.get("/jobs/mine"),
          user?.company ? api.get(`/companies/${user.company}`) : Promise.resolve(null),
        ]);
        const jobs = jobsRes.data;
        const active = jobs.filter((j) => j.isActive).length;
        const applicantResponses = await Promise.all(
          jobs.map((j) => api.get(`/applications/job/${j._id}`).catch(() => ({ data: [] })))
        );
        const applications = applicantResponses.reduce((sum, r) => sum + r.data.length, 0);
        const pending = applicantResponses.reduce((sum, r) => sum + r.data.filter((a) => a.status === "Applied").length, 0);
        setStats({ total: jobs.length, active, closed: jobs.length - active, applications, pending });
        if (companyRes) setCompanyName(companyRes.data.name);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [user]);

  return (
    <div className="container py-4">
      <h4 className="mb-1">Company Dashboard</h4>
      {companyName && <p className="text-muted mb-4">{companyName}</p>}

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.total}</h2>
            <p className="text-muted mb-0">Jobs Released</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.active}</h2>
            <p className="text-muted mb-0">Open for Applications</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.closed}</h2>
            <p className="text-muted mb-0">Closed</p>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.applications}</h2>
            <p className="text-muted mb-0">Total Applications</p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.pending}</h2>
            <p className="text-muted mb-0">Pending Review</p>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <Link to="/company/post-job" className="btn btn-brand">
          + Post a New Job
        </Link>
        <Link to="/company/jobs" className="btn btn-outline-secondary">
          Manage My Jobs &amp; Applicants
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

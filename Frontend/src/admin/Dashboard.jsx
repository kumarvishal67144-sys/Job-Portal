import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

const Dashboard = () => {
  const [stats, setStats] = useState({ jobs: 0, companies: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [jobsRes, companiesRes] = await Promise.all([
          api.get("/jobs/admin/all"),
          api.get("/companies"),
        ]);
        setStats({ jobs: jobsRes.data.length, companies: companiesRes.data.length });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="container py-4">
      <h4 className="mb-4">Admin Dashboard</h4>
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.jobs}</h2>
            <p className="text-muted mb-0">Total Jobs Posted</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm text-center">
            <h2 className="fw-bold">{stats.companies}</h2>
            <p className="text-muted mb-0">Registered Companies</p>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <Link to="/admin/post-job" className="btn btn-brand">
          + Post a New Job
        </Link>
        <Link to="/admin/create-company" className="btn btn-outline-primary">
          + Add Company
        </Link>
        <Link to="/admin/jobs" className="btn btn-outline-secondary">
          Manage Jobs
        </Link>
        <Link to="/admin/companies" className="btn btn-outline-secondary">
          Manage Companies
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

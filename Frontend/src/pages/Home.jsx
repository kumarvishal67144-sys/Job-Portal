import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";
import JobCard from "../components/JobCard.jsx";
import SearchBar from "../components/SearchBar.jsx";

const Home = () => {
  const [latestJobs, setLatestJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data } = await api.get("/jobs");
        setLatestJobs(data.slice(0, 6));
      } catch (err) {
        console.error(err);
      }
    };
    fetchJobs();
  }, []);

  const handleSearch = ({ keyword, location }) => {
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (location) params.set("location", location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      <section className="bg-white py-5 border-bottom">
        <div className="container text-center">
          <h1 className="fw-bold mb-3">Find Your Dream Job Today</h1>
          <p className="text-muted mb-4">
            Browse thousands of job listings from top companies and apply in a few clicks.
          </p>
          <div className="mx-auto" style={{ maxWidth: "700px" }}>
            <SearchBar onSearch={handleSearch} />
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="mb-0">Latest Job Openings</h3>
          <Link to="/jobs" className="btn btn-outline-primary btn-sm">
            View All Jobs
          </Link>
        </div>
        <div className="row g-4">
          {latestJobs.length === 0 && (
            <p className="text-muted">No jobs available right now. Check back soon!</p>
          )}
          {latestJobs.map((job) => (
            <div className="col-md-4" key={job._id}>
              <JobCard job={job} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;

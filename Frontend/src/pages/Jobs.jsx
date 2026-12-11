import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api.js";
import JobCard from "../components/JobCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import JobFilter from "../components/JobFilter.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Jobs = () => {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    keyword: searchParams.get("keyword") || "",
    location: searchParams.get("location") || "",
  });
  const [savedJobIds, setSavedJobIds] = useState([]);
  const { user } = useAuth();

  const fetchJobs = async (activeFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(
        Object.entries(activeFilters).filter(([, v]) => v)
      );
      const { data } = await api.get(`/jobs?${params.toString()}`);
      setJobs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSaved = async () => {
    if (!user) return;
    try {
      const { data } = await api.get("/users/saved-jobs");
      setSavedJobIds(data.map((j) => j._id));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs(filters);
    fetchSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (values) => {
    const updated = { ...filters, ...values };
    setFilters(updated);
    fetchJobs(updated);
  };

  const handleFilterChange = (values) => {
    const updated = { keyword: filters.keyword, location: filters.location, ...values };
    setFilters(updated);
    fetchJobs(updated);
  };

  const handleSaveToggle = async (jobId) => {
    if (!user) return alert("Please login to save jobs");
    try {
      await api.put(`/users/save-job/${jobId}`);
      setSavedJobIds((prev) =>
        prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <SearchBar onSearch={handleSearch} />
      </div>

      <div className="row g-4">
        <div className="col-md-3">
          <JobFilter filters={filters} onChange={handleFilterChange} />
        </div>
        <div className="col-md-9">
          {loading && <p className="text-muted">Loading jobs...</p>}
          {!loading && jobs.length === 0 && (
            <p className="text-muted">No jobs match your search.</p>
          )}
          <div className="row g-4">
            {jobs.map((job) => (
              <div className="col-md-6" key={job._id}>
                <JobCard
                  job={job}
                  onSaveToggle={handleSaveToggle}
                  isSaved={savedJobIds.includes(job._id)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Jobs;

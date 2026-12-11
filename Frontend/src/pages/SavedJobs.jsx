import React, { useEffect, useState } from "react";
import api from "../services/api.js";
import JobCard from "../components/JobCard.jsx";

const SavedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/users/saved-jobs");
      setJobs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleUnsave = async (jobId) => {
    try {
      await api.put(`/users/save-job/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container py-4">
      <h4 className="mb-4">Saved Jobs</h4>
      {loading && <p className="text-muted">Loading...</p>}
      {!loading && jobs.length === 0 && <p className="text-muted">No saved jobs yet.</p>}
      <div className="row g-4">
        {jobs.map((job) => (
          <div className="col-md-4" key={job._id}>
            <JobCard job={job} onSaveToggle={handleUnsave} isSaved={true} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedJobs;

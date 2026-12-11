import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { resumePdfBlob } from "../resume/resumePdf.js";
import { cleanResume } from "../resume/resumeDefaults.js";

const profileFallback = (u) => ({ name: u?.name || "", email: u?.email || "", phone: u?.phone || "" });

const JobDetails = () => {
  const { id } = useParams();
  const { user, isCompany } = useAuth();
  const [job, setJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [message, setMessage] = useState("");
  const [applying, setApplying] = useState(false);
  const [checkingApplication, setCheckingApplication] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState("");
  const [resumeReady, setResumeReady] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [savedResume, setSavedResume] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchJob();
  }, [id]);

  useEffect(() => {
    const checkResume = async () => {
      if (!user || isCompany) { setResumeReady(false); return; }
      try {
        const [{ data: profile }, { data: resume }] = await Promise.all([api.get("/users/profile"), api.get("/resume")]);
        setSavedResume(resume);
        setResumeReady(Boolean(profile?.resume || resume));
      } catch (_) { setResumeReady(Boolean(user.resume)); }
    };
    checkResume();
  }, [user, isCompany]);

  useEffect(() => {
    const checkApplication = async () => {
      if (!user || isCompany || !id) {
        setHasApplied(false);
        setApplicationStatus("");
        return;
      }

      setCheckingApplication(true);
      try {
        const { data } = await api.get(`/applications/check/${id}`);
        setHasApplied(Boolean(data.applied));
        setApplicationStatus(data.application?.status || "Applied");
      } catch (err) {
        console.error(err);
      } finally {
        setCheckingApplication(false);
      }
    };

    checkApplication();
  }, [id, user, isCompany]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return setMessage("Please login to apply for this job.");

    setApplying(true);
    setMessage("");
    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append("resume", resumeFile);
      } else if (!user.resume && resumeReady && savedResume) {
        setResumeLoading(true);
        const blob = await resumePdfBlob(cleanResume(savedResume, profileFallback(user)));
        formData.append("resume", blob, `${(user.name || "resume").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-resume.pdf`);
      }
      formData.append("coverLetter", coverLetter);

      await api.post(`/applications/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setHasApplied(true);
      setApplicationStatus("Applied");
      setMessage("Application submitted successfully!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to apply.");
    } finally {
      setApplying(false);
      setResumeLoading(false);
    }
  };

  if (!job) return <div className="container py-5">Loading job details...</div>;

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-md-8">
          <div className="bg-white p-4 rounded-3 shadow-sm">
            <h3>{job.title}</h3>
            <p className="text-muted mb-3">
              {job.company?.name} • {job.location}
            </p>
            <div className="mb-3">
              <span className="badge bg-light text-dark border me-2">{job.jobType}</span>
              <span className="badge bg-light text-dark border me-2">{job.experience}</span>
              <span className="badge bg-light text-dark border">{job.category}</span>
            </div>
            <h6>Job Description</h6>
            <p style={{ whiteSpace: "pre-line" }}>{job.description}</p>
            {job.requirements && (
              <>
                <h6>Requirements</h6>
                <p style={{ whiteSpace: "pre-line" }}>{job.requirements}</p>
              </>
            )}
            <p className="fw-semibold">
              Salary: ₹{job.salaryMin || 0} - ₹{job.salaryMax || 0}
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="bg-white p-4 rounded-3 shadow-sm">
            <h6 className="mb-3">Apply for this job</h6>
            {!user && (
              <p className="text-muted small">
                <Link to="/login">Login</Link> to apply for this job.
              </p>
            )}
            {isCompany && (
              <p className="text-muted small">
                Company accounts can't apply for jobs. Log in with a job seeker account to apply.
              </p>
            )}
            {user && !isCompany && checkingApplication && (
              <p className="text-muted small mb-0">Checking your application status...</p>
            )}

            {user && !isCompany && !checkingApplication && hasApplied && (
              <div className="alert alert-success mb-0">
                <div className="fw-semibold">You have already applied for this job.</div>
                <div className="small mt-1">Status: {applicationStatus || "Applied"}</div>
              </div>
            )}

            {user && !isCompany && !checkingApplication && !hasApplied && (
              <form onSubmit={handleApply}>
                <div className="mb-3">
                  <label className="form-label small">Resume</label>
                  <input
                    type="file"
                    className="form-control form-control-sm"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                  {resumeReady ? (
                    <div className="form-text text-success">✓ Your profile resume is ready. Leave this blank to use it automatically.</div>
                  ) : (
                    <div className="alert alert-warning py-2 mt-2 mb-0 small">
                      You don't have a resume yet. <Link to="/resume-builder">Create one now →</Link>
                    </div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label small">Cover Letter (optional)</label>
                  <textarea
                    className="form-control form-control-sm"
                    rows="4"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-brand w-100" disabled={applying}>
                  {applying || resumeLoading ? "Preparing application..." : "Apply Now"}
                </button>
              </form>
            )}
            {message && <p className="mt-3 small text-info">{message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;

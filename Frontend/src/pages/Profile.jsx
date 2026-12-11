import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const Profile = () => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const apiBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

  const load = async () => {
    try {
      const [{ data: profile }, { data: resumeData }] = await Promise.all([
        api.get("/users/profile"),
        api.get("/resume"),
      ]);
      setName(profile.name || "");
      setPhone(profile.phone || "");
      setResume(resumeData);
    } catch (_) {}
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setMessage("");
    try {
      const formData = new FormData();
      formData.append("name", name); formData.append("phone", phone);
      if (resumeFile) formData.append("resume", resumeFile);
      await api.put("/users/profile", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setMessage("Profile updated successfully!");
      setResumeFile(null); await load();
    } catch (err) { setMessage(err.response?.data?.message || "Failed to update profile"); }
    finally { setSaving(false); }
  };

  const hasResume = Boolean(user?.resume || resume);

  return <div className="container py-4" style={{ maxWidth: "850px" }}>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <div><h4 className="mb-1">My Profile</h4><p className="text-muted mb-0">Manage your profile and job application resume.</p></div>
      <Link to="/resume-builder" className="btn btn-brand">{resume ? "Edit Resume" : "Create Resume"}</Link>
    </div>
    {message && <div className="alert alert-info py-2">{message}</div>}
    <div className="row g-4">
      <div className="col-lg-7"><div className="bg-white p-4 rounded-3 shadow-sm">
        <form onSubmit={handleSubmit}>
          <div className="mb-3"><label className="form-label">Full Name</label><input type="text" className="form-control" value={name} onChange={e=>setName(e.target.value)} required /></div>
          <div className="mb-3"><label className="form-label">Email</label><input type="email" className="form-control" value={user?.email || ""} disabled /></div>
          <div className="mb-3"><label className="form-label">Phone</label><input type="text" className="form-control" value={phone} onChange={e=>setPhone(e.target.value)} /></div>
          <div className="mb-3"><label className="form-label">Upload existing resume</label><input type="file" className="form-control" accept=".pdf,.doc,.docx" onChange={e=>setResumeFile(e.target.files?.[0] || null)} /><div className="form-text">PDF, DOC or DOCX • max 5 MB</div></div>
          <button type="submit" className="btn btn-brand" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
        </form>
      </div></div>
      <div className="col-lg-5"><div className="bg-white p-4 rounded-3 shadow-sm h-100">
        <div className="d-flex align-items-center gap-3 mb-3"><div className={`resume-status-icon ${hasResume ? "ready" : "empty"}`}>{hasResume ? "✓" : "＋"}</div><div><h5 className="mb-1">Your Resume</h5><span className={`badge ${hasResume ? "text-bg-success" : "text-bg-warning"}`}>{hasResume ? "Ready" : "Not created"}</span></div></div>
        {hasResume ? <><p className="text-muted small">You can edit your resume, download a PDF, or upload a different file before applying.</p><div className="d-grid gap-2"><Link to="/resume-builder" className="btn btn-brand">Edit / Download Resume</Link>{user?.resume && <a className="btn btn-outline-secondary" href={`${apiBase}${user.resume}`} target="_blank" rel="noreferrer">View Uploaded Resume</a>}</div></> : <><p className="text-muted small">No resume yet. Build a professional, ATS-friendly resume directly inside JobPortal.</p><Link to="/resume-builder" className="btn btn-brand w-100">Create My Resume</Link></>}
      </div></div>
    </div>
  </div>;
};

export default Profile;

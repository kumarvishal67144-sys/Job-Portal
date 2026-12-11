import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ResumePreview from "./ResumePreview.jsx";
import { cleanResume } from "./resumeDefaults.js";
import { downloadResumePdf, resumePdfBlob } from "./resumePdf.js";

const colors = ["#2563eb", "#111827", "#0f766e", "#7c3aed", "#c2410c", "#be123c"];
const templates = [
  ["modern", "Modern"], ["professional", "Professional"], ["minimal", "Minimal"], ["executive", "Executive"], ["creative", "Creative"], ["ats", "ATS Friendly"]
];
const sections = ["Personal", "Summary", "Experience", "Education", "Projects", "Skills", "Certifications", "Languages", "Achievements", "Interests"];

const field = (label, value, onChange, props = {}) => (
  <div className="mb-3">
    <label className="form-label small fw-semibold">{label}</label>
    {props.as === "textarea" ? (
      <textarea className="form-control" value={value || ""} onChange={e => onChange(e.target.value)} {...Object.fromEntries(Object.entries(props).filter(([k]) => k !== "as"))} />
    ) : (
      <input className="form-control" value={value || ""} onChange={e => onChange(e.target.value)} {...props} />
    )}
  </div>
);

const ResumeBuilder = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resume, setResume] = useState(() => cleanResume(null, user));
  const [active, setActive] = useState("Personal");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/resume").then(({ data }) => {
      if (data) setResume(cleanResume(data, user));
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const update = (path, value) => {
    setResume(prev => {
      const next = structuredClone(prev);
      const keys = path.split(".");
      let obj = next;
      keys.slice(0, -1).forEach(k => { obj = obj[k]; });
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const updateArray = (key, index, fieldName, value) => {
    setResume(prev => {
      const next = structuredClone(prev);
      next[key][index][fieldName] = value;
      return next;
    });
  };

  const addArray = (key, item) => setResume(prev => ({ ...prev, [key]: [...prev[key], item] }));
  const removeArray = (key, index) => setResume(prev => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }));

  const save = async () => {
    setSaving(true); setMessage("");
    try {
      const { data } = await api.post("/resume", resume);
      setResume(cleanResume(data.resume, user));
      setMessage("Resume saved successfully.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Unable to save resume.");
    } finally { setSaving(false); }
  };

  const downloadPdf = () => downloadResumePdf(resume);

  const exportPdfBlob = async () => resumePdfBlob(resume);

  useEffect(() => {
    window.__jobPortalResumePdf = exportPdfBlob;
    return () => { delete window.__jobPortalResumePdf; };
  });

  const renderArray = (key, title, item, labels) => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3"><h5 className="mb-0">{title}</h5><button className="btn btn-sm btn-outline-primary" type="button" onClick={() => addArray(key, item)}>+ Add</button></div>
      {resume[key].map((x, i) => <div className="resume-form-card mb-3" key={i}>
        <div className="row g-2">{labels.map(([name, label, wide]) => <div className={wide ? "col-12" : "col-md-6"} key={name}>{field(label, x[name], v => updateArray(key,i,name,v))}</div>)}</div>
        <button className="btn btn-sm btn-link text-danger px-0" type="button" onClick={() => removeArray(key,i)}>Remove</button>
      </div>)}
    </div>
  );

  const renderActive = () => {
    if (active === "Personal") return <>
      {field("Full name", resume.personal.fullName, v => update("personal.fullName",v))}
      {field("Professional headline", resume.personal.headline, v => update("personal.headline",v), { placeholder: "MCA Student | Full Stack Developer" })}
      <div className="row">{[["email","Email"],["phone","Phone"],["location","Location"],["website","Website"],["linkedin","LinkedIn"],["github","GitHub"]].map(([k,l]) => <div className="col-md-6" key={k}>{field(l,resume.personal[k],v=>update(`personal.${k}`,v))}</div>)}</div>
    </>;
    if (active === "Summary") return <div>{field("Professional summary", resume.summary, v => update("summary",v), { as: "textarea", rows: 8, placeholder: "Tell employers what you bring to the role..." })}</div>;
    if (active === "Experience") return renderArray("experience","Experience",{company:"",role:"",start:"",end:"",description:""},[["role","Job title"],["company","Company"],["start","Start"],["end","End"],["description","Description",true]]);
    if (active === "Education") return renderArray("education","Education",{institution:"",degree:"",start:"",end:"",description:""},[["degree","Degree"],["institution","Institution"],["start","Start"],["end","End"],["description","Description",true]]);
    if (active === "Projects") return renderArray("projects","Projects",{name:"",link:"",description:""},[["name","Project name"],["link","Project link"],["description","Description",true]]);
    if (active === "Certifications") return renderArray("certifications","Certifications",{name:"",issuer:"",year:"",link:""},[["name","Certificate"],["issuer","Issuer"],["year","Year"],["link","Credential link"]]);
    if (active === "Skills") return <TagEditor title="Skills" items={resume.skills} setItems={v=>setResume(p=>({...p,skills:v}))} placeholder="React" />;
    if (active === "Languages") return <TagEditor title="Languages" items={resume.languages} setItems={v=>setResume(p=>({...p,languages:v}))} placeholder="English" />;
    if (active === "Achievements") return <TagEditor title="Achievements" items={resume.achievements} setItems={v=>setResume(p=>({...p,achievements:v}))} placeholder="Achievement or award" multiline />;
    if (active === "Interests") return <TagEditor title="Interests" items={resume.interests} setItems={v=>setResume(p=>({...p,interests:v}))} placeholder="Open source" />;
    return null;
  };

  if (loading) return <div className="container py-5 text-center">Loading Resume Builder...</div>;
  return <div className="resume-builder-page">
    <div className="container-fluid py-3 px-lg-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><Link to="/profile" className="text-decoration-none small">← Back to Profile</Link><h3 className="mb-0 mt-1">Resume Builder</h3><small className="text-muted">Create a polished, ATS-friendly resume in minutes.</small></div>
        <div className="d-flex gap-2"><button className="btn btn-outline-secondary" onClick={downloadPdf}>Preview PDF</button><button className="btn btn-brand" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Resume"}</button></div>
      </div>
      {message && <div className="alert alert-info py-2">{message}</div>}
      <div className="row g-3 align-items-start">
        <aside className="col-lg-2"><div className="resume-sidebar bg-white border rounded-3 p-2 sticky-lg-top"><div className="small text-muted px-2 py-2 fw-semibold">SECTIONS</div>{sections.map(s=><button type="button" key={s} className={`resume-section-btn ${active===s?"active":""}`} onClick={()=>setActive(s)}>{s}</button>)}<hr/><div className="small text-muted px-2">DESIGN</div><select className="form-select form-select-sm mt-2" value={resume.template} onChange={e=>setResume(p=>({...p,template:e.target.value}))}>{templates.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><div className="small fw-semibold mt-3 px-2">Accent</div><div className="d-flex gap-2 flex-wrap px-2 mt-2">{colors.map(c=><button aria-label={c} type="button" key={c} className="resume-color-dot" style={{background:c,outline:resume.themeColor===c?`3px solid ${c}`:"none"}} onClick={()=>setResume(p=>({...p,themeColor:c}))}/>)}</div></div></aside>
        <section className="col-lg-4"><div className="bg-white border rounded-3 p-3"><div className="d-flex justify-content-between mb-3"><h5 className="mb-0">Edit</h5><span className="badge text-bg-light">Auto preview</span></div>{renderActive()}</div></section>
        <section className="col-lg-6"><div className="resume-preview-shell"><div className="d-flex justify-content-between align-items-center mb-2"><span className="small text-muted">Live preview</span><button className="btn btn-sm btn-outline-secondary" onClick={()=>navigate("/profile")}>Done</button></div><div className="resume-preview-scroll"><ResumePreview resume={resume}/></div></div></section>
      </div>
    </div>
  </div>;
};

const TagEditor = ({ title, items, setItems, placeholder, multiline }) => {
  const [value, setValue] = useState("");
  const add = () => { if (value.trim()) { setItems([...items, value.trim()]); setValue(""); } };
  return <div><h5>{title}</h5><div className="input-group mb-3">{multiline ? <textarea className="form-control" rows="2" value={value} onChange={e=>setValue(e.target.value)} placeholder={placeholder}/> : <input className="form-control" value={value} onChange={e=>setValue(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();add();}}} placeholder={placeholder}/>}<button className="btn btn-brand" type="button" onClick={add}>Add</button></div><div className="d-flex flex-wrap gap-2">{items.map((x,i)=><span className="badge rounded-pill text-bg-light border p-2" key={i}>{x}<button className="btn btn-sm p-0 ms-2 text-danger" type="button" onClick={()=>setItems(items.filter((_,j)=>j!==i))}>×</button></span>)}</div></div>;
};

export { ResumeBuilder };
export default ResumeBuilder;

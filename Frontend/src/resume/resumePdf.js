import { jsPDF } from "jspdf";

export const createResumePdf = (resume) => {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const p = resume.personal || {};
  const margin = 42; let y = 48; const width = 510;
  const rgb = (resume.themeColor || "#2563eb").match(/[a-f\d]{2}/gi)?.slice(0, 3).map(x => parseInt(x, 16)) || [37,99,235];
  const lines = (v, size=10) => { doc.setFont("helvetica", "normal"); doc.setFontSize(size); return doc.splitTextToSize(String(v || ""), width); };
  const ensure = h => { if (y+h>790) { doc.addPage(); y=42; } };
  const para = (v,size=10) => { if(!v)return; const ls=lines(v,size); ensure(ls.length*14+6); doc.setTextColor(30,41,59); doc.text(ls,margin,y); y+=ls.length*14+6; };
  const heading = t => { ensure(30); doc.setFont("helvetica","bold");doc.setFontSize(12);doc.setTextColor(...rgb);doc.text(t.toUpperCase(),margin,y);y+=17; };
  doc.setFillColor(...rgb);doc.rect(0,0,595,6,"F");doc.setFont("helvetica","bold");doc.setFontSize(24);doc.setTextColor(15,23,42);doc.text(p.fullName||"Your Name",margin,y);y+=20;
  if(p.headline){doc.setFont("helvetica","normal");doc.setFontSize(11);doc.text(p.headline,margin,y);y+=16;}
  para([p.email,p.phone,p.location,p.website,p.linkedin,p.github].filter(Boolean).join(" | "),8.5); y+=6;
  if(resume.summary){heading("Professional Summary");para(resume.summary);}
  const entries=(title,arr,a,b,c)=>{const v=(arr||[]).filter(x=>x[a]||x[b]||x[c]);if(!v.length)return;heading(title);v.forEach(x=>{ensure(40);doc.setFont("helvetica","bold");doc.setFontSize(10.5);doc.setTextColor(30,41,59);doc.text([x[a],x[b]].filter(Boolean).join(" — ")||title,margin,y);y+=14;if(x.start||x.end){doc.setFont("helvetica","normal");doc.setFontSize(8.5);doc.text([x.start,x.end].filter(Boolean).join(" – "),553,y-14,{align:"right"});}para(x[c],9.5);y+=2;});};
  entries("Experience",resume.experience,"role","company","description"); entries("Education",resume.education,"degree","institution","description"); entries("Projects",resume.projects,"name","link","description");
  if(resume.skills?.length){heading("Skills");para(resume.skills.join(" • "));} if(resume.certifications?.some(x=>x.name)){heading("Certifications");resume.certifications.filter(x=>x.name).forEach(x=>para(`${x.name}${x.issuer?` — ${x.issuer}`:""}${x.year?` (${x.year})`:""}`));} if(resume.languages?.length){heading("Languages");para(resume.languages.join(" • "));} if(resume.achievements?.length){heading("Achievements");resume.achievements.forEach(x=>para(`• ${x}`));} if(resume.interests?.length){heading("Interests");para(resume.interests.join(" • "));}
  return doc;
};

export const downloadResumePdf = (resume) => {
  const p = resume.personal || {};
  const doc = createResumePdf(resume);
  doc.save(`${(p.fullName || "resume").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-resume.pdf`);
};

export const resumePdfBlob = (resume) => createResumePdf(resume).output("blob");

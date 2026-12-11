export const emptyResume = (user = {}) => ({
  template: "modern",
  themeColor: "#2563eb",
  font: "Inter",
  personal: {
    fullName: user.name || "",
    headline: "",
    email: user.email || "",
    phone: user.phone || "",
    location: "",
    website: "",
    linkedin: "",
    github: "",
  },
  summary: "",
  education: [{ institution: "", degree: "", start: "", end: "", description: "" }],
  experience: [{ company: "", role: "", start: "", end: "", description: "" }],
  projects: [{ name: "", link: "", description: "" }],
  skills: [],
  certifications: [{ name: "", issuer: "", year: "", link: "" }],
  languages: [],
  achievements: [],
  interests: [],
});

export const cleanResume = (resume, user = {}) => {
  const base = emptyResume(user);
  return {
    ...base,
    ...resume,
    personal: { ...base.personal, ...(resume?.personal || {}) },
    education: resume?.education?.length ? resume.education : base.education,
    experience: resume?.experience?.length ? resume.experience : base.experience,
    projects: resume?.projects?.length ? resume.projects : base.projects,
    certifications: resume?.certifications?.length ? resume.certifications : base.certifications,
    skills: resume?.skills || [],
    languages: resume?.languages || [],
    achievements: resume?.achievements || [],
    interests: resume?.interests || [],
  };
};
